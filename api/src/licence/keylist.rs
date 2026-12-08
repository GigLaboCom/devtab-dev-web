//! The signed list of signing keys and its root keys of trust.
//!
//! The extension bakes only root public keys. The API serves the list of the
//! public keys that sign licence tokens (`GET /v1/keys`), and that list is
//! signed by a root key the API never holds: the owner signs it offline with
//! `script/licence-root` and hands the API the result
//! (`DEVTAB_KEY_LIST_FILE`).
//!
//! The list is a compact JWS encoded as the licence token is (strict
//! base64url without padding, ES256, a 64-byte `r‖s` signature over the ASCII
//! `<header>.<payload>`). The header is exactly
//! `{"alg":"ES256","kid":"root-…","typ":"devtab-keys"}`; the payload is
//! `{"v":1,"keys":[{"kid","jwk","status","notAfter"?}],"issued","expires"}`,
//! times in whole Unix seconds (`contract/licence-v1/keylist.*.schema.json`).
//!
//! A token key is trusted at time `t` when its status is not `retired` and
//! it has no `notAfter` or `t` is before it. A retired or removed key's
//! tokens are refused.
//!
//! The trusted roots are `config/root-keys.json`, built into the binary and
//! empty until the owner's offline ceremony, plus in `dev` the developer's
//! own test roots (`DEVTAB_DEV_ROOT_KEYS_FILE`, only `root-test-…`); `staging`
//! and `prod` refuse that setting, test roots, test signing keys and a list
//! that names a test key.

use std::path::Path;

use anyhow::Context as _;
use base64::Engine as _;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use p256::ecdsa::signature::{Signer as _, Verifier as _};
use p256::ecdsa::{Signature, SigningKey, VerifyingKey};
use p256::pkcs8::{DecodePrivateKey as _, EncodePrivateKey as _, LineEnding};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};
use time::OffsetDateTime;

use super::random_bytes;
use super::signer::{Jwk, Signer, TEST_KID_PREFIX};
use crate::config::Env;

/// The trusted root public keys, as built into this binary.
pub const BUILT_IN_ROOTS: &str = include_str!("../../../config/root-keys.json");
pub const ALGORITHM: &str = "ES256";
pub const LIST_TYPE: &str = "devtab-keys";
/// A longer list is malformed.
pub const MAX_LIST_LEN: usize = 16_384;
pub const MAX_KEYS: usize = 16;
pub const ROOT_PREFIX: &str = "root-";
pub const TEST_ROOT_PREFIX: &str = "root-test-";
/// `serve` warns when the list expires sooner than this.
pub const WARN_DAYS: i64 = 30;
const DAY: i64 = 86_400;
/// The largest number of seconds whose milliseconds are a safe integer in
/// JavaScript (2^53 − 1).
const MAX_SECONDS: i64 = 9_007_199_254_740;

/// Why a list is refused, in the order the extension checks it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Refusal {
    Malformed,
    Unsupported,
    UnknownRoot,
    Signature,
    Claims,
}

impl Refusal {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Malformed => "malformed",
            Self::Unsupported => "unsupported",
            Self::UnknownRoot => "unknown-root",
            Self::Signature => "signature",
            Self::Claims => "claims",
        }
    }
}

impl std::fmt::Display for Refusal {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(self.as_str())
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Status {
    Current,
    Standby,
    Retired,
}

impl Status {
    fn parse(text: &str) -> Option<Self> {
        match text {
            "current" => Some(Self::Current),
            "standby" => Some(Self::Standby),
            "retired" => Some(Self::Retired),
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Current => "current",
            Self::Standby => "standby",
            Self::Retired => "retired",
        }
    }
}

/// One signing key of the list.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ListKey {
    pub kid: String,
    pub jwk: Jwk,
    pub status: Status,
    /// Unix seconds: the key's tokens are trusted only before then.
    pub not_after: Option<i64>,
}

impl ListKey {
    /// The trust rule: not retired, and before `notAfter` when it has one.
    pub fn trusted_at(&self, seconds: i64) -> bool {
        self.status != Status::Retired && self.not_after.is_none_or(|end| seconds < end)
    }

    /// The same rule at a time in milliseconds, as the extension reads it.
    pub fn trusted_at_ms(&self, ms: i64) -> bool {
        self.status != Status::Retired
            && self
                .not_after
                .is_none_or(|end| i128::from(ms) < i128::from(end) * 1000)
    }
}

/// A list's payload, checked by the contract's rules.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct KeyList {
    pub keys: Vec<ListKey>,
    pub issued: i64,
    pub expires: i64,
}

impl KeyList {
    pub fn find(&self, kid: &str) -> Option<&ListKey> {
        self.keys.iter().find(|k| k.kid == kid)
    }

    /// The one key with status `current`.
    pub fn current(&self) -> Option<&ListKey> {
        self.keys.iter().find(|k| k.status == Status::Current)
    }

    /// The keys a token is checked against at `seconds`; a point that is not
    /// on the curve is left out.
    pub fn verifiers_at(&self, seconds: i64) -> Vec<(String, VerifyingKey)> {
        self.keys
            .iter()
            .filter(|k| k.trusted_at(seconds))
            .filter_map(|k| Some((k.kid.clone(), k.jwk.verifying_key().ok()?)))
            .collect()
    }

    /// The payload as JSON, the shape the list carries.
    pub fn to_json(&self) -> Value {
        let keys: Vec<Value> = self
            .keys
            .iter()
            .map(|k| {
                let mut entry = json!({ "kid": k.kid, "jwk": k.jwk, "status": k.status.as_str() });
                if let Some(end) = k.not_after {
                    entry["notAfter"] = end.into();
                }
                entry
            })
            .collect();
        json!({ "v": 1, "keys": Value::Array(keys), "issued": self.issued, "expires": self.expires })
    }
}

/// Strict base64url: the alphabet only, no padding, no length ≡ 1 (mod 4).
fn decode_part(part: &str) -> Option<Vec<u8>> {
    if !is_base64url(part) || part.len() % 4 == 1 {
        return None;
    }
    URL_SAFE_NO_PAD.decode(part).ok()
}

fn is_base64url(text: &str) -> bool {
    text.bytes()
        .all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
}

fn is_kid(kid: &str) -> bool {
    (1..=32).contains(&kid.len())
        && kid
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
}

/// `^root-[a-z0-9-]{1,27}$`.
pub fn is_root_kid(kid: &str) -> bool {
    kid.strip_prefix(ROOT_PREFIX)
        .is_some_and(|rest| (1..=27).contains(&rest.len()) && is_kid(rest))
}

/// A signing key's id in the list: `[a-z0-9-]{1,32}`, never `root-…`.
pub fn is_list_kid(kid: &str) -> bool {
    is_kid(kid) && !kid.starts_with(ROOT_PREFIX)
}

/// A whole number of seconds that JavaScript reads safely in milliseconds.
fn seconds(value: &Value) -> Option<i64> {
    let n = if let Some(n) = value.as_i64() {
        n
    } else {
        let f = value.as_f64()?;
        if f.fract() != 0.0 || !(0.0..=9.1e12).contains(&f) {
            return None;
        }
        // In range and whole: the cast is exact.
        #[allow(clippy::cast_possible_truncation)]
        let n = f as i64;
        n
    };
    (0..=MAX_SECONDS).contains(&n).then_some(n)
}

fn header_is_valid(header: &Value) -> bool {
    let Some(fields) = header.as_object() else {
        return false;
    };
    fields.len() == 3
        && fields.get("alg").and_then(Value::as_str) == Some(ALGORITHM)
        && fields.get("typ").and_then(Value::as_str) == Some(LIST_TYPE)
        && fields
            .get("kid")
            .and_then(Value::as_str)
            .is_some_and(is_root_kid)
}

/// The payload's rules: `unsupported` for a `v` other than 1, `claims` for
/// any other break, with a sentence saying which. The point on the curve is
/// not checked here (the extension cannot cheaply); [`check_points`] does.
pub fn check_payload(payload: &Value) -> Result<KeyList, (Refusal, String)> {
    let claims = |why: String| (Refusal::Claims, why);
    let fields = payload
        .as_object()
        .ok_or_else(|| claims("the payload is not an object".to_owned()))?;
    let v = fields.get("v");
    if let Some(v) = v
        && v.is_number()
        && v.as_f64() != Some(1.0)
    {
        return Err((Refusal::Unsupported, format!("v is {v}, not 1")));
    }
    if v.is_none() {
        return Err(claims("v is missing".to_owned()));
    }
    if !v.is_some_and(Value::is_number) {
        return Err(claims("v is not a number".to_owned()));
    }
    let time = |name: &str| {
        fields
            .get(name)
            .and_then(seconds)
            .ok_or_else(|| claims(format!("{name} is not a whole number of seconds")))
    };
    let issued = time("issued")?;
    let expires = time("expires")?;
    if issued >= expires {
        return Err(claims("issued is not before expires".to_owned()));
    }
    let entries = fields
        .get("keys")
        .and_then(Value::as_array)
        .ok_or_else(|| claims("keys is not an array".to_owned()))?;
    if entries.is_empty() || entries.len() > MAX_KEYS {
        return Err(claims(format!("keys holds 1 to {MAX_KEYS} entries")));
    }
    let mut keys: Vec<ListKey> = Vec::with_capacity(entries.len());
    for (i, entry) in entries.iter().enumerate() {
        let key = list_key(entry).map_err(|why| claims(format!("keys[{i}]: {why}")))?;
        if keys.iter().any(|k| k.kid == key.kid) {
            return Err(claims(format!("kid `{}` appears twice", key.kid)));
        }
        keys.push(key);
    }
    let currents = keys.iter().filter(|k| k.status == Status::Current).count();
    if currents != 1 {
        return Err(claims(format!(
            "exactly one key is current, not {currents}"
        )));
    }
    Ok(KeyList {
        keys,
        issued,
        expires,
    })
}

fn list_key(entry: &Value) -> Result<ListKey, String> {
    let fields = entry.as_object().ok_or("not an object")?;
    let kid = fields
        .get("kid")
        .and_then(Value::as_str)
        .filter(|kid| is_list_kid(kid))
        .ok_or("kid breaks [a-z0-9-]{1,32} or starts with root-")?;
    let jwk = fields.get("jwk").ok_or("no jwk")?;
    let jwk = jwk_of(jwk).ok_or_else(|| {
        format!("`{kid}`: jwk is not {{kty: EC, crv: P-256, x, y}} with 43-character x and y")
    })?;
    let status = fields
        .get("status")
        .and_then(Value::as_str)
        .and_then(Status::parse)
        .ok_or_else(|| format!("`{kid}`: status is not current, standby or retired"))?;
    let not_after = match fields.get("notAfter") {
        None => None,
        Some(value) => Some(
            seconds(value)
                .ok_or_else(|| format!("`{kid}`: notAfter is not a whole number of seconds"))?,
        ),
    };
    Ok(ListKey {
        kid: kid.to_owned(),
        jwk,
        status,
        not_after,
    })
}

/// A JWK as the list carries it; unknown fields are ignored.
fn jwk_of(value: &Value) -> Option<Jwk> {
    let fields = value.as_object()?;
    let text = |name: &str| fields.get(name).and_then(Value::as_str);
    let coordinate = |name: &str| text(name).filter(|c| c.len() == 43 && is_base64url(c));
    (text("kty") == Some("EC") && text("crv") == Some("P-256")).then_some(())?;
    Some(Jwk {
        kty: "EC".to_owned(),
        crv: "P-256".to_owned(),
        x: coordinate("x")?.to_owned(),
        y: coordinate("y")?.to_owned(),
    })
}

/// Every key of the list is a point on P-256.
pub fn check_points(list: &KeyList) -> anyhow::Result<()> {
    for key in &list.keys {
        key.jwk
            .verifying_key()
            .with_context(|| format!("kid `{}`", key.kid))?;
    }
    Ok(())
}

/// Checks a list as the extension does: size and parts, header, signature
/// size, root, signature, payload.
pub fn verify(list: &str, roots: &Roots) -> Result<KeyList, Refusal> {
    verify_explained(list, roots).map_err(|(refusal, _)| refusal)
}

/// [`verify`] with a sentence for a person.
pub fn verify_explained(list: &str, roots: &Roots) -> Result<KeyList, (Refusal, String)> {
    let malformed = |why: &str| (Refusal::Malformed, why.to_owned());
    if list.len() > MAX_LIST_LEN {
        return Err(malformed("longer than 16384 characters"));
    }
    let parts: Vec<&str> = list.split('.').collect();
    let [head, body, sig] = parts.as_slice() else {
        return Err(malformed("not three parts"));
    };
    let (Some(head_bytes), Some(body_bytes), Some(sig_bytes)) =
        (decode_part(head), decode_part(body), decode_part(sig))
    else {
        return Err(malformed("a part is not strict base64url"));
    };
    let header: Value =
        serde_json::from_slice(&head_bytes).map_err(|_| malformed("the header is not JSON"))?;
    let payload: Value =
        serde_json::from_slice(&body_bytes).map_err(|_| malformed("the payload is not JSON"))?;
    if !header.is_object() || !payload.is_object() {
        return Err(malformed("the header or the payload is not an object"));
    }
    if !header_is_valid(&header) {
        return Err((
            Refusal::Unsupported,
            format!("the header is not {{alg: ES256, kid: root-…, typ: {LIST_TYPE}}}"),
        ));
    }
    if sig_bytes.len() != 64 {
        return Err(malformed("the signature is not 64 bytes"));
    }
    let kid = header["kid"].as_str().unwrap_or_default();
    let key = roots.find(kid).ok_or_else(|| {
        (
            Refusal::UnknownRoot,
            format!("`{kid}` is not a trusted root"),
        )
    })?;
    let signature = Signature::from_slice(&sig_bytes)
        .map_err(|_| (Refusal::Signature, "the signature is invalid".to_owned()))?;
    key.verify(format!("{head}.{body}").as_bytes(), &signature)
        .map_err(|_| {
            (
                Refusal::Signature,
                format!("the signature is not `{kid}`'s"),
            )
        })?;
    check_payload(&payload)
}

/// The root kid that signed `list`, read without checking anything else.
pub fn signed_by(list: &str) -> Option<String> {
    let head = list.split('.').next()?;
    let header: Value = serde_json::from_slice(&decode_part(head)?).ok()?;
    header.get("kid")?.as_str().map(str::to_owned)
}

/// A root's public entry: `config/root-keys.json` and the extension.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RootEntry {
    pub kid: String,
    pub jwk: Jwk,
}

#[derive(Debug, Clone, Deserialize)]
struct RootsFile {
    #[serde(default)]
    #[allow(dead_code)]
    note: Option<String>,
    keys: Vec<RootEntry>,
}

/// The root public keys a list is checked against.
#[derive(Debug, Clone, Default)]
pub struct Roots {
    keys: Vec<(String, VerifyingKey)>,
}

impl Roots {
    /// Parses and checks a roots file: root ids, unique, points on the curve.
    pub fn parse(text: &str) -> anyhow::Result<Self> {
        let file: RootsFile = serde_json::from_str(text).context("not a roots file")?;
        let mut roots = Self::default();
        for entry in file.keys {
            anyhow::ensure!(
                is_root_kid(&entry.kid),
                "kid `{}` breaks ^root-[a-z0-9-]{{1,27}}$",
                entry.kid
            );
            let key = entry
                .jwk
                .verifying_key()
                .with_context(|| format!("kid `{}`", entry.kid))?;
            roots.add(entry.kid, key)?;
        }
        Ok(roots)
    }

    fn add(&mut self, kid: String, key: VerifyingKey) -> anyhow::Result<()> {
        anyhow::ensure!(self.find(&kid).is_none(), "kid `{kid}` appears twice");
        self.keys.push((kid, key));
        Ok(())
    }

    /// The roots built into this binary: never a test root.
    pub fn built_in() -> anyhow::Result<Self> {
        let roots = Self::parse(BUILT_IN_ROOTS).context("config/root-keys.json")?;
        if let Some(kid) = roots.kids().find(|k| k.starts_with(TEST_ROOT_PREFIX)) {
            anyhow::bail!(
                "config/root-keys.json: `{kid}` is a test root; test roots are never built in"
            );
        }
        Ok(roots)
    }

    /// A file of roots, such as `--roots` of the offline tool.
    pub fn load(path: &Path) -> anyhow::Result<Self> {
        let text =
            std::fs::read_to_string(path).with_context(|| format!("reading {}", path.display()))?;
        Self::parse(&text).with_context(|| path.display().to_string())
    }

    /// A developer's own test roots (`DEVTAB_DEV_ROOT_KEYS_FILE`): only test roots.
    pub fn load_dev(path: &Path) -> anyhow::Result<Self> {
        let roots = Self::load(path)?;
        if let Some(kid) = roots.kids().find(|k| !k.starts_with(TEST_ROOT_PREFIX)) {
            anyhow::bail!("{}: `{kid}` is not a test root", path.display());
        }
        Ok(roots)
    }

    /// What the API trusts in `env`: the built-in roots, plus in `dev` the
    /// developer's test roots when `dev_roots` names them. Outside `dev` a
    /// `dev_roots` file is refused.
    pub fn trusted(env: Env, dev_roots: Option<&Path>) -> anyhow::Result<Self> {
        let mut roots = Self::built_in()?;
        match dev_roots {
            None => {}
            Some(path) if env.is_dev() => {
                for (kid, key) in Self::load_dev(path)?.keys {
                    roots.add(kid, key)?;
                }
            }
            Some(_) => anyhow::bail!("DEVTAB_DEV_ROOT_KEYS_FILE is accepted only in dev"),
        }
        Ok(roots)
    }

    /// Roots from entries made in memory (tests, vectors).
    pub fn of(entries: &[RootEntry]) -> anyhow::Result<Self> {
        let mut roots = Self::default();
        for entry in entries {
            roots.add(entry.kid.clone(), entry.jwk.verifying_key()?)?;
        }
        Ok(roots)
    }

    pub fn find(&self, kid: &str) -> Option<&VerifyingKey> {
        self.keys.iter().find(|(k, _)| k == kid).map(|(_, key)| key)
    }

    pub fn kids(&self) -> impl Iterator<Item = &str> {
        self.keys.iter().map(|(kid, _)| kid.as_str())
    }

    pub fn is_empty(&self) -> bool {
        self.keys.is_empty()
    }
}

/// A root's private key: only in the offline tool and in tests, never in the
/// API.
pub struct RootSigner {
    kid: String,
    key: SigningKey,
}

// The private key never reaches a log.
impl std::fmt::Debug for RootSigner {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("RootSigner")
            .field("kid", &self.kid)
            .finish_non_exhaustive()
    }
}

impl RootSigner {
    pub fn from_pkcs8_pem(kid: &str, pem: &str) -> anyhow::Result<Self> {
        anyhow::ensure!(
            is_root_kid(kid),
            "kid `{kid}` breaks ^root-[a-z0-9-]{{1,27}}$"
        );
        let key = SigningKey::from_pkcs8_pem(pem)
            .map_err(|err| anyhow::anyhow!("not a PKCS#8 P-256 private key: {err}"))?;
        Ok(Self {
            kid: kid.to_owned(),
            key,
        })
    }

    pub fn kid(&self) -> &str {
        &self.kid
    }

    pub fn entry(&self) -> RootEntry {
        RootEntry {
            kid: self.kid.clone(),
            jwk: Jwk::of(self.key.verifying_key()),
        }
    }

    /// The compact list of `payload`, which this does not check: deterministic
    /// ECDSA (RFC 6979), as the token signer.
    pub fn sign(&self, payload: &Value) -> String {
        let header = json!({ "alg": ALGORITHM, "kid": self.kid, "typ": LIST_TYPE });
        // Plain JSON values always serialise.
        let encode = |value: &Value| URL_SAFE_NO_PAD.encode(value.to_string());
        self.sign_input(&format!("{}.{}", encode(&header), encode(payload)))
    }

    /// `input` (`<header>.<payload>`, as sent) with its signature appended:
    /// for tests that need lists the tool would never make.
    pub fn sign_input(&self, input: &str) -> String {
        let signature: Signature = self.key.sign(input.as_bytes());
        format!("{input}.{}", URL_SAFE_NO_PAD.encode(signature.to_bytes()))
    }

    /// Checks `payload` by every rule, points on the curve included, then
    /// signs it.
    pub fn sign_checked(&self, payload: &Value) -> anyhow::Result<String> {
        let list = check_payload(payload).map_err(|(refusal, why)| {
            anyhow::anyhow!("the draft breaks the rules ({refusal}): {why}")
        })?;
        check_points(&list)?;
        Ok(self.sign(payload))
    }
}

/// A new root key pair: the private key as PKCS#8 PEM and its public entry.
/// A test root gets the id `root-test-<8 hex>`.
pub fn generate_root(kid: Option<&str>, test: bool) -> anyhow::Result<(String, RootEntry)> {
    let kid = match (kid, test) {
        (Some(kid), false) => {
            anyhow::ensure!(
                is_root_kid(kid),
                "kid `{kid}` breaks ^root-[a-z0-9-]{{1,27}}$"
            );
            anyhow::ensure!(
                !kid.starts_with(TEST_ROOT_PREFIX),
                "`{TEST_ROOT_PREFIX}…` is for test roots: use --test"
            );
            kid.to_owned()
        }
        (None, true) => {
            let [a, b, c, d] = random_bytes::<4>()?;
            format!("{TEST_ROOT_PREFIX}{a:02x}{b:02x}{c:02x}{d:02x}")
        }
        (Some(_), true) => anyhow::bail!("a test root gets its own id: drop --kid"),
        (None, false) => {
            anyhow::bail!("name the root with --kid (root-1, root-2, …) or make a --test root")
        }
    };
    let key = loop {
        if let Ok(key) = SigningKey::from_slice(&random_bytes::<32>()?) {
            break key;
        }
    };
    let pem = key
        .to_pkcs8_pem(LineEnding::LF)
        .map_err(|err| anyhow::anyhow!("encoding the private key: {err}"))?;
    let entry = RootEntry {
        kid,
        jwk: Jwk::of(key.verifying_key()),
    };
    Ok((pem.to_string(), entry))
}

/// The plan of a list (`config/key-plan.json`): the keys, without the times.
#[derive(Debug, Deserialize)]
struct Plan {
    keys: Vec<Value>,
}

/// `admin keys draft`: the payload to sign from a plan, issued at `now` and
/// expiring `days` later, checked by every rule and with every point on the
/// curve.
pub fn draft(plan: &str, now: OffsetDateTime, days: u32) -> anyhow::Result<Value> {
    anyhow::ensure!((1..=3650).contains(&days), "--days is 1 to 3650");
    let plan: Plan = serde_json::from_str(plan).context("not a plan: {\"keys\": [...]}")?;
    let issued = now.unix_timestamp();
    let mut keys = Vec::with_capacity(plan.keys.len());
    for (i, entry) in plan.keys.iter().enumerate() {
        // Only the fields of the contract go into the list.
        let fields = entry
            .as_object()
            .with_context(|| format!("keys[{i}] is not an object"))?;
        let mut kept = Map::new();
        for name in ["kid", "jwk", "status", "notAfter"] {
            if let Some(value) = fields.get(name) {
                let value = if name == "jwk" {
                    jwk_of(value).map_or_else(|| value.clone(), |jwk| json!(jwk))
                } else {
                    value.clone()
                };
                kept.insert(name.to_owned(), value);
            }
        }
        keys.push(Value::Object(kept));
    }
    let payload = json!({
        "v": 1,
        "keys": Value::Array(keys),
        "issued": issued,
        "expires": issued + i64::from(days) * DAY,
    });
    let list = check_payload(&payload).map_err(|(refusal, why)| {
        anyhow::anyhow!("the plan breaks the rules ({refusal}): {why}")
    })?;
    check_points(&list)?;
    Ok(payload)
}

/// What the start check found: the problems that stop the start, and the
/// warnings to log.
#[derive(Debug, Default, PartialEq, Eq)]
pub struct Findings {
    pub problems: Vec<String>,
    pub warnings: Vec<String>,
}

/// Whether `signer` may sign here and now by the verified `list` signed by
/// `root`: the list has not expired, the signer's id is in it as `current`
/// (or `standby` with `emergency`), with its own public key and before its
/// `notAfter`; outside `dev` no test signing key, no test root and no test
/// key in the list.
pub fn check_signer(
    signer: &Signer,
    list: &KeyList,
    root: &str,
    env: Env,
    now: OffsetDateTime,
    emergency: bool,
) -> Findings {
    let mut found = Findings::default();
    let now_s = now.unix_timestamp();
    let kid = signer.kid();
    if !env.is_dev() {
        if kid.starts_with(TEST_KID_PREFIX) {
            found
                .problems
                .push(format!("`{kid}` is a test key: refused outside dev"));
        }
        if root.starts_with(TEST_ROOT_PREFIX) {
            found.problems.push(format!(
                "the key list is signed by the test root `{root}`: refused outside dev"
            ));
        }
        for key in list
            .keys
            .iter()
            .filter(|k| k.kid.starts_with(TEST_KID_PREFIX))
        {
            found.problems.push(format!(
                "the key list names the test key `{}`: refused outside dev",
                key.kid
            ));
        }
    }
    if list.expires <= now_s {
        found.problems.push(format!(
            "the key list expired at {}: sign a new one (script/licence-root sign)",
            time_text(list.expires)
        ));
    } else if list.expires - now_s < WARN_DAYS * DAY {
        found.warnings.push(format!(
            "the key list expires at {}, in less than {WARN_DAYS} days: sign a new one",
            time_text(list.expires)
        ));
    }
    let Some(entry) = list.find(kid) else {
        found.problems.push(format!(
            "the signing key `{kid}` is not in the key list (DEVTAB_KEY_LIST_FILE)"
        ));
        return found;
    };
    match (entry.status, emergency) {
        (Status::Current, _) | (Status::Standby, true) => {}
        (Status::Standby, false) => found.problems.push(format!(
            "`{kid}` is standby in the key list: only the current key signs (--emergency-key allows a standby key)"
        )),
        (Status::Retired, _) => found
            .problems
            .push(format!("`{kid}` is retired in the key list")),
    }
    if entry.jwk != signer.jwk() {
        found.problems.push(format!(
            "the private key in DEVTAB_SIGNING_KEY_FILE does not match the public key `{kid}` in the key list"
        ));
    }
    if let Some(end) = entry.not_after
        && end <= now_s
    {
        found.problems.push(format!(
            "`{kid}` may sign only before {} (notAfter in the key list)",
            time_text(end)
        ));
    }
    found
}

fn time_text(seconds: i64) -> String {
    OffsetDateTime::from_unix_timestamp(seconds)
        .map_or_else(|_| seconds.to_string(), crate::clock::rfc3339)
}

/// The list file as configured: its text without surrounding whitespace.
pub fn read_list(path: &Path) -> anyhow::Result<String> {
    let text = std::fs::read_to_string(path)
        .with_context(|| format!("reading the key list {}", path.display()))?;
    Ok(text.trim().to_owned())
}

/// What `serve` and `admin keys check` check at start: the list verifies
/// against the trusted roots and the signer may sign by it. Returns the
/// list's text and the warnings.
pub fn start_check(
    signer: &Signer,
    list_file: &Path,
    env: Env,
    dev_roots: Option<&Path>,
    now: OffsetDateTime,
    emergency: bool,
) -> anyhow::Result<(String, Vec<String>)> {
    let roots = Roots::trusted(env, dev_roots)?;
    let text = read_list(list_file)?;
    let list = verify_explained(&text, &roots).map_err(|(refusal, why)| {
        let hint = if roots.is_empty() {
            " (no root is trusted yet; in dev, script/api-dev makes a local test root)"
        } else {
            ""
        };
        anyhow::anyhow!(
            "the key list {} is refused ({refusal}): {why}{hint}",
            list_file.display()
        )
    })?;
    let root = signed_by(&text).unwrap_or_default();
    let found = check_signer(signer, &list, &root, env, now, emergency);
    if !found.problems.is_empty() {
        anyhow::bail!(
            "the signing key cannot be used:\n  - {}",
            found.problems.join("\n  - ")
        );
    }
    Ok((text, found.warnings))
}

/// A summary of a verified list for a person.
pub fn summary(list: &KeyList, root: &str, now: OffsetDateTime) -> String {
    use std::fmt::Write as _;
    let now_s = now.unix_timestamp();
    let mut text = String::new();
    let _ = writeln!(text, "signed by: {root}");
    let _ = writeln!(text, "issued:    {}", time_text(list.issued));
    let state = if list.expires <= now_s {
        "EXPIRED"
    } else if list.expires - now_s < WARN_DAYS * DAY {
        "expires soon"
    } else {
        "valid"
    };
    let _ = writeln!(text, "expires:   {} ({state})", time_text(list.expires));
    for key in &list.keys {
        let end = key
            .not_after
            .map(|end| format!(", notAfter {}", time_text(end)))
            .unwrap_or_default();
        let trust = if key.trusted_at(now_s) {
            "trusted"
        } else {
            "not trusted"
        };
        let _ = writeln!(
            text,
            "  {} {}{end} ({trust} now)",
            key.kid,
            key.status.as_str()
        );
    }
    text
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::licence::signer;

    const NOW: i64 = 1_795_392_000;

    fn now() -> OffsetDateTime {
        OffsetDateTime::from_unix_timestamp(NOW).unwrap()
    }

    fn root() -> RootSigner {
        let (pem, entry) = generate_root(None, true).unwrap();
        RootSigner::from_pkcs8_pem(&entry.kid, &pem).unwrap()
    }

    fn roots(root: &RootSigner) -> Roots {
        Roots::of(&[root.entry()]).unwrap()
    }

    fn signing(kid: &str) -> Signer {
        let (pem, entry) = if kid.starts_with(TEST_KID_PREFIX) {
            signer::generate(None, true).unwrap()
        } else {
            signer::generate(Some(kid), false).unwrap()
        };
        Signer::from_pkcs8_pem(&entry.kid, &pem).unwrap()
    }

    fn entry(signer: &Signer, status: &str) -> Value {
        json!({ "kid": signer.kid(), "jwk": signer.jwk(), "status": status })
    }

    fn payload(keys: Vec<Value>) -> Value {
        json!({ "v": 1, "keys": Value::Array(keys), "issued": NOW, "expires": NOW + 365 * DAY })
    }

    fn good() -> (RootSigner, Signer, Value) {
        let signer = signing("p1");
        let root = root();
        let body = payload(vec![
            entry(&signer, "current"),
            entry(&signing("p2"), "standby"),
        ]);
        (root, signer, body)
    }

    #[test]
    fn a_signed_list_verifies_and_reads_back() {
        let (root, signer, body) = good();
        let text = root.sign(&body);
        let list = verify(&text, &roots(&root)).unwrap();
        assert_eq!(list.keys.len(), 2);
        assert_eq!(list.current().unwrap().kid, signer.kid());
        assert_eq!(list.to_json(), body);
        assert_eq!(signed_by(&text).as_deref(), Some(root.kid()));
        assert_eq!(root.sign(&body), text, "deterministic");
        let parts: Vec<&str> = text.split('.').collect();
        let header: Value =
            serde_json::from_slice(&URL_SAFE_NO_PAD.decode(parts[0]).unwrap()).unwrap();
        assert_eq!(
            header,
            json!({ "alg": "ES256", "kid": root.kid(), "typ": "devtab-keys" })
        );
        assert_eq!(URL_SAFE_NO_PAD.decode(parts[2]).unwrap().len(), 64);
    }

    fn header(value: &Value) -> String {
        URL_SAFE_NO_PAD.encode(value.to_string())
    }

    #[test]
    fn each_reason_in_its_order() {
        let (root, _, body) = good();
        let trusted = roots(&root);
        let text = root.sign(&body);
        let parts: Vec<&str> = text.split('.').collect();
        let reason = |list: &str| verify(list, &trusted).unwrap_err();
        // 1. Malformed.
        assert_eq!(reason(&"a".repeat(MAX_LIST_LEN + 1)), Refusal::Malformed);
        assert_eq!(reason("a.b"), Refusal::Malformed);
        assert_eq!(reason(&format!("{text}=")), Refusal::Malformed);
        assert_eq!(
            reason(&root.sign_input(&format!("{}.{}", parts[0], URL_SAFE_NO_PAD.encode("[1]")))),
            Refusal::Malformed
        );
        // 2. Unsupported header, before the signature's size.
        let typ = header(&json!({ "alg": "ES256", "kid": root.kid(), "typ": "devtab-licence" }));
        assert_eq!(
            reason(&format!("{typ}.{}.", parts[1])),
            Refusal::Unsupported
        );
        let extra = header(&json!({ "alg": "ES256", "kid": root.kid(), "typ": LIST_TYPE, "x": 1 }));
        assert_eq!(
            reason(&root.sign_input(&format!("{extra}.{}", parts[1]))),
            Refusal::Unsupported
        );
        let not_root = header(&json!({ "alg": "ES256", "kid": "p1", "typ": LIST_TYPE }));
        assert_eq!(
            reason(&root.sign_input(&format!("{not_root}.{}", parts[1]))),
            Refusal::Unsupported
        );
        // 3. A signature of another size, before the root.
        let short = URL_SAFE_NO_PAD.encode([1_u8; 70]);
        assert_eq!(
            reason(&format!("{}.{}.{short}", parts[0], parts[1])),
            Refusal::Malformed
        );
        // 4. An unknown root, before the signature.
        assert_eq!(reason(&self::root().sign(&body)), Refusal::UnknownRoot);
        assert_eq!(
            verify(&root.sign(&body), &Roots::default()),
            Err(Refusal::UnknownRoot)
        );
        // 5. The signature, before the payload.
        let mut changed = payload(vec![]);
        changed["v"] = json!(2);
        let tampered = format!("{}.{}.{}", parts[0], header(&changed), parts[2]);
        assert_eq!(reason(&tampered), Refusal::Signature);
        // 6. The payload.
        assert_eq!(reason(&root.sign(&changed)), Refusal::Unsupported);
    }

    #[test]
    fn a_root_with_the_same_kid_but_another_key_fails_on_the_signature() {
        let (root, _, body) = good();
        let (pem, _) = generate_root(None, true).unwrap();
        let impostor = RootSigner::from_pkcs8_pem(root.kid(), &pem).unwrap();
        assert_eq!(
            verify(&impostor.sign(&body), &roots(&root)),
            Err(Refusal::Signature)
        );
    }

    #[test]
    fn the_payload_rules() {
        let (_, signer, body) = good();
        let claims = |value: &Value| check_payload(value).map(|_| ()).map_err(|(r, _)| r);
        assert_eq!(claims(&body), Ok(()));
        let mut cases: Vec<(Value, Refusal)> = Vec::new();
        let mut with = |edit: &dyn Fn(&mut Value), expected: Refusal| {
            let mut value = body.clone();
            edit(&mut value);
            cases.push((value, expected));
        };
        with(&|v| v["v"] = json!(2), Refusal::Unsupported);
        with(&|v| v["v"] = json!(1.5), Refusal::Unsupported);
        with(&|v| v["v"] = json!("1"), Refusal::Claims);
        with(
            &|v| {
                v.as_object_mut().unwrap().remove("v");
            },
            Refusal::Claims,
        );
        with(&|v| v["issued"] = json!(-1), Refusal::Claims);
        with(&|v| v["issued"] = json!(1.5), Refusal::Claims);
        with(&|v| v["expires"] = json!(NOW), Refusal::Claims);
        with(&|v| v["expires"] = json!(MAX_SECONDS + 1), Refusal::Claims);
        with(&|v| v["keys"] = json!([]), Refusal::Claims);
        with(
            &|v| v["keys"][1]["status"] = json!("current"),
            Refusal::Claims,
        );
        with(
            &|v| v["keys"][0]["status"] = json!("standby"),
            Refusal::Claims,
        );
        with(&|v| v["keys"][1]["status"] = json!("old"), Refusal::Claims);
        with(&|v| v["keys"][1]["kid"] = json!("root-x"), Refusal::Claims);
        with(&|v| v["keys"][1]["kid"] = json!("P2"), Refusal::Claims);
        with(
            &|v| v["keys"][1]["kid"] = v["keys"][0]["kid"].clone(),
            Refusal::Claims,
        );
        with(
            &|v| v["keys"][1]["jwk"]["crv"] = json!("P-384"),
            Refusal::Claims,
        );
        with(
            &|v| v["keys"][1]["jwk"]["x"] = json!("AAAA"),
            Refusal::Claims,
        );
        with(&|v| v["keys"][1]["notAfter"] = json!(null), Refusal::Claims);
        with(
            &|v| v["keys"][1]["notAfter"] = json!("soon"),
            Refusal::Claims,
        );
        with(&|v| v["keys"][1] = json!("p2"), Refusal::Claims);
        let many: Vec<Value> = (0..17)
            .map(|i| json!({ "kid": format!("k{i}"), "jwk": signer.jwk(), "status": if i == 0 { "current" } else { "standby" } }))
            .collect();
        with(&move |v| v["keys"] = json!(many), Refusal::Claims);
        for (value, expected) in &cases {
            assert_eq!(claims(value), Err(*expected), "{value}");
        }
        // Unknown fields are ignored; 1.0 is 1; notAfter may be there.
        let mut extra = body.clone();
        extra["later"] = json!(true);
        extra["keys"][0]["note"] = json!("x");
        extra["keys"][0]["jwk"]["use"] = json!("sig");
        extra["keys"][1]["notAfter"] = json!(NOW + 1);
        extra["v"] = json!(1.0);
        assert_eq!(claims(&extra), Ok(()));
        // Off the curve passes the contract's rules but not check_points.
        let mut off = body.clone();
        off["keys"][1]["jwk"]["y"] = off["keys"][1]["jwk"]["x"].clone();
        let list = check_payload(&off).unwrap();
        assert!(check_points(&list).is_err());
    }

    #[test]
    fn the_trust_rule() {
        let jwk = signing("p1").jwk();
        let key = |status, not_after| ListKey {
            kid: "p1".to_owned(),
            jwk: jwk.clone(),
            status,
            not_after,
        };
        assert!(key(Status::Current, None).trusted_at(NOW));
        assert!(key(Status::Standby, None).trusted_at(NOW));
        assert!(!key(Status::Retired, None).trusted_at(NOW));
        assert!(key(Status::Standby, Some(NOW + 1)).trusted_at(NOW));
        assert!(!key(Status::Standby, Some(NOW)).trusted_at(NOW));
        assert!(!key(Status::Current, Some(NOW - 1)).trusted_at(NOW));
        assert!(key(Status::Standby, Some(NOW)).trusted_at_ms(NOW * 1000 - 1));
        assert!(!key(Status::Standby, Some(NOW)).trusted_at_ms(NOW * 1000));
        let list = KeyList {
            keys: vec![key(Status::Current, None), {
                let mut k = key(Status::Retired, None);
                k.kid = "p0".to_owned();
                k
            }],
            issued: NOW,
            expires: NOW + DAY,
        };
        let kids: Vec<String> = list.verifiers_at(NOW).into_iter().map(|(k, _)| k).collect();
        assert_eq!(kids, ["p1"]);
    }

    #[test]
    fn a_draft_adds_the_times_and_checks_every_rule() {
        let p1 = signing("p1");
        let p2 = signing("p2");
        let plan = json!({ "note": "x", "keys": [
            { "kid": "p1", "jwk": p1.jwk(), "status": "current", "comment": "dropped" },
            { "kid": "p2", "jwk": p2.jwk(), "status": "standby", "notAfter": NOW + 10 },
        ]});
        let drafted = draft(&plan.to_string(), now(), 365).unwrap();
        assert_eq!(drafted["issued"], NOW);
        assert_eq!(drafted["expires"], NOW + 365 * DAY);
        assert_eq!(drafted["v"], 1);
        assert!(drafted["keys"][0].get("comment").is_none());
        assert_eq!(drafted["keys"][1]["notAfter"], NOW + 10);
        assert!(draft(&plan.to_string(), now(), 0).is_err());
        assert!(
            draft(r#"{"keys":[]}"#, now(), 365).is_err(),
            "no current key"
        );
        let mut off = plan.clone();
        off["keys"][1]["jwk"]["y"] = off["keys"][1]["jwk"]["x"].clone();
        let err = draft(&off.to_string(), now(), 365).unwrap_err();
        assert!(format!("{err:#}").contains("p2"), "{err:#}");
        // The root signs what it re-checks.
        let root = root();
        let text = root.sign_checked(&drafted).unwrap();
        assert!(verify(&text, &roots(&root)).is_ok());
        let mut broken = drafted;
        broken["keys"][1]["status"] = json!("current");
        assert!(root.sign_checked(&broken).is_err());
    }

    fn list_of(body: &Value) -> KeyList {
        check_payload(body).unwrap()
    }

    #[test]
    fn the_start_check() {
        let (root, signer, body) = good();
        let rk = root.kid().to_owned();
        let list = list_of(&body);
        assert_eq!(
            check_signer(&signer, &list, "root-1", Env::Prod, now(), false),
            Findings::default()
        );
        // A standby key signs only with --emergency-key.
        let standby = signing("p2");
        let mut with_standby = body.clone();
        with_standby["keys"][1] = entry(&standby, "standby");
        let list2 = list_of(&with_standby);
        let found = check_signer(&standby, &list2, "root-1", Env::Prod, now(), false);
        assert!(found.problems[0].contains("standby"), "{found:?}");
        assert!(
            check_signer(&standby, &list2, "root-1", Env::Prod, now(), true)
                .problems
                .is_empty()
        );
        // Retired, never.
        let mut retired = with_standby.clone();
        retired["keys"][1]["status"] = json!("retired");
        assert!(
            !check_signer(
                &standby,
                &list_of(&retired),
                "root-1",
                Env::Prod,
                now(),
                true
            )
            .problems
            .is_empty()
        );
        // Expired, and soon.
        let later = now() + time::Duration::days(366);
        let found = check_signer(&signer, &list, "root-1", Env::Prod, later, false);
        assert!(found.problems[0].contains("expired"), "{found:?}");
        let soon = now() + time::Duration::days(350);
        let found = check_signer(&signer, &list, "root-1", Env::Prod, soon, false);
        assert!(
            found.problems.is_empty() && found.warnings[0].contains("30 days"),
            "{found:?}"
        );
        // Another private key under the same id.
        let impostor =
            Signer::from_pkcs8_pem("p1", &signer::generate(Some("p1"), false).unwrap().0).unwrap();
        let found = check_signer(&impostor, &list, "root-1", Env::Prod, now(), false);
        assert!(found.problems[0].contains("does not match"), "{found:?}");
        // Not in the list.
        let found = check_signer(&signing("p9"), &list, "root-1", Env::Prod, now(), false);
        assert!(
            found.problems[0].contains("not in the key list"),
            "{found:?}"
        );
        // notAfter passed.
        let mut ended = body.clone();
        ended["keys"][0]["notAfter"] = json!(NOW);
        let found = check_signer(&signer, &list_of(&ended), "root-1", Env::Prod, now(), false);
        assert!(found.problems[0].contains("notAfter"), "{found:?}");
        // Test keys and roots outside dev.
        let test = signing("test-x");
        let test_body = payload(vec![entry(&test, "current")]);
        let test_list = list_of(&test_body);
        assert!(
            check_signer(&test, &test_list, &rk, Env::Dev, now(), false)
                .problems
                .is_empty()
        );
        for env in [Env::Staging, Env::Prod] {
            let found = check_signer(&test, &test_list, &rk, env, now(), false);
            assert_eq!(found.problems.len(), 3, "{found:?}");
            let found = check_signer(&signer, &list, &rk, env, now(), false);
            assert!(found.problems[0].contains("test root"), "{found:?}");
            let mut naming_test = body.clone();
            naming_test["keys"][1] = entry(&test, "standby");
            let found = check_signer(&signer, &list_of(&naming_test), "root-1", env, now(), false);
            assert!(
                found.problems[0].contains("names the test key"),
                "{found:?}"
            );
        }
    }

    #[test]
    fn the_roots() {
        let built_in = Roots::built_in().unwrap();
        assert!(built_in.kids().all(|k| !k.starts_with(TEST_ROOT_PREFIX)));
        let root = root();
        let dir = std::env::temp_dir().join(format!("devtab-roots-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("roots.json");
        std::fs::write(&path, json!({ "keys": [root.entry()] }).to_string()).unwrap();
        let trusted = Roots::trusted(Env::Dev, Some(&path)).unwrap();
        assert!(trusted.find(root.kid()).is_some());
        for env in [Env::Staging, Env::Prod] {
            let err = Roots::trusted(env, Some(&path)).unwrap_err();
            assert!(err.to_string().contains("only in dev"), "{err}");
        }
        let (_, production) = generate_root(Some("root-1"), false).unwrap();
        std::fs::write(&path, json!({ "keys": [production] }).to_string()).unwrap();
        assert!(
            Roots::load_dev(&path).is_err(),
            "a production root in the dev file"
        );
        assert!(Roots::load(&path).is_ok());
        let twice = json!({ "keys": [root.entry(), root.entry()] });
        assert!(Roots::parse(&twice.to_string()).is_err());
        let bad = json!({ "keys": [{ "kid": "p1", "jwk": root.entry().jwk }] });
        assert!(Roots::parse(&bad.to_string()).is_err());
        std::fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn root_ids() {
        assert!(is_root_kid("root-1"));
        assert!(is_root_kid("root-test-0a1b2c3d"));
        assert!(is_root_kid(&format!("root-{}", "a".repeat(27))));
        assert!(!is_root_kid(&format!("root-{}", "a".repeat(28))));
        assert!(!is_root_kid("root-"));
        assert!(!is_root_kid("root-A"));
        assert!(!is_root_kid("p1"));
        assert!(generate_root(Some("root-test-1"), false).is_err());
        assert!(generate_root(Some("root-1"), true).is_err());
        assert!(generate_root(None, false).is_err());
        let (pem, entry) = generate_root(None, true).unwrap();
        assert!(entry.kid.starts_with(TEST_ROOT_PREFIX) && entry.kid.len() == 18);
        let signer = RootSigner::from_pkcs8_pem(&entry.kid, &pem).unwrap();
        assert_eq!(signer.entry(), entry);
        assert!(!format!("{signer:?}").contains("BEGIN"));
    }
}
