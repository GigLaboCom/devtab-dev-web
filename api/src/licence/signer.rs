//! The key the server signs licence tokens with.
//!
//! The private key is a PKCS#8 PEM file on the server (`DEVTAB_SIGNING_KEY_FILE`,
//! id `DEVTAB_SIGNING_KID`), never in the repository, the environment, the
//! database or CI. Which public keys the extension trusts is the signed key
//! list (`keylist.rs`); before it serves, the API checks that its private key
//! is the list's current key of that id.
//!
//! No private key is ever in the repository, not even a test one. In `dev`
//! `script/api-dev` makes a test key on first use in the ignored `.state/`;
//! `staging` and `prod` refuse any test key. Tests make their keys in memory.

use std::path::Path;

use anyhow::Context as _;
use base64::Engine as _;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use p256::ecdsa::signature::Signer as _;
use p256::ecdsa::{Signature, SigningKey, VerifyingKey};
use p256::pkcs8::{DecodePrivateKey as _, EncodePrivateKey as _, LineEnding};
use serde::{Deserialize, Serialize};

use super::random_bytes;
use super::token::{Claims, Header, signing_input};

/// The id of every test key starts with this.
pub const TEST_KID_PREFIX: &str = "test-";

/// A P-256 public key as a JWK (the extension's `PublicKeyEntry.jwk`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Jwk {
    pub kty: String,
    pub crv: String,
    pub x: String,
    pub y: String,
}

impl Jwk {
    pub fn of(key: &VerifyingKey) -> Self {
        let point = key.to_sec1_point(false);
        let coordinate = |c: Option<&[u8]>| URL_SAFE_NO_PAD.encode(c.unwrap_or_default());
        Self {
            kty: "EC".to_owned(),
            crv: "P-256".to_owned(),
            x: coordinate(point.x().map(AsRef::as_ref)),
            y: coordinate(point.y().map(AsRef::as_ref)),
        }
    }

    pub fn verifying_key(&self) -> anyhow::Result<VerifyingKey> {
        anyhow::ensure!(self.kty == "EC" && self.crv == "P-256", "not a P-256 key");
        let x = URL_SAFE_NO_PAD
            .decode(&self.x)
            .context("x is not base64url")?;
        let y = URL_SAFE_NO_PAD
            .decode(&self.y)
            .context("y is not base64url")?;
        anyhow::ensure!(x.len() == 32 && y.len() == 32, "x and y must be 32 bytes");
        let mut sec1 = Vec::with_capacity(65);
        sec1.push(0x04);
        sec1.extend_from_slice(&x);
        sec1.extend_from_slice(&y);
        VerifyingKey::from_sec1_bytes(&sec1).context("not a point on P-256")
    }
}

/// A signing key's public entry: its id and its JWK, as a key plan
/// (`config/key-plan.json`) takes it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PublicEntry {
    pub kid: String,
    pub jwk: Jwk,
}

fn is_kid(kid: &str) -> bool {
    (1..=32).contains(&kid.len())
        && kid
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
}

/// The key the server signs tokens with.
pub struct Signer {
    kid: String,
    key: SigningKey,
}

// The private key never reaches a log.
impl std::fmt::Debug for Signer {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("Signer")
            .field("kid", &self.kid)
            .finish_non_exhaustive()
    }
}

impl Signer {
    pub fn from_pkcs8_pem(kid: &str, pem: &str) -> anyhow::Result<Self> {
        anyhow::ensure!(is_kid(kid), "kid `{kid}` breaks [a-z0-9-]{{1,32}}");
        let key = SigningKey::from_pkcs8_pem(pem)
            .map_err(|err| anyhow::anyhow!("not a PKCS#8 P-256 private key: {err}"))?;
        Ok(Self {
            kid: kid.to_owned(),
            key,
        })
    }

    pub fn load(kid: &str, path: &Path) -> anyhow::Result<Self> {
        let pem = std::fs::read_to_string(path)
            .with_context(|| format!("reading the signing key {}", path.display()))?;
        Self::from_pkcs8_pem(kid, &pem).with_context(|| path.display().to_string())
    }

    pub fn kid(&self) -> &str {
        &self.kid
    }

    pub fn jwk(&self) -> Jwk {
        Jwk::of(self.key.verifying_key())
    }

    pub fn verifying_key(&self) -> VerifyingKey {
        *self.key.verifying_key()
    }

    /// The compact token: deterministic ECDSA (RFC 6979), so the same claims
    /// always give the same token.
    pub fn sign(&self, claims: &Claims) -> String {
        self.sign_input(&signing_input(&Header::new(&self.kid), claims))
    }

    /// `input` (`<header>.<payload>`, as sent) with its signature appended:
    /// for tests that need tokens the issuing code would never make.
    pub fn sign_input(&self, input: &str) -> String {
        let signature: Signature = self.key.sign(input.as_bytes());
        format!("{input}.{}", URL_SAFE_NO_PAD.encode(signature.to_bytes()))
    }
}

/// A new key pair: the private key as PKCS#8 PEM, and its public entry. A
/// test key gets the id `test-<8 hex>`.
pub fn generate(kid: Option<&str>, test: bool) -> anyhow::Result<(String, PublicEntry)> {
    let kid = match (kid, test) {
        (Some(kid), false) => {
            anyhow::ensure!(is_kid(kid), "kid `{kid}` breaks [a-z0-9-]{{1,32}}");
            anyhow::ensure!(
                !kid.starts_with(TEST_KID_PREFIX),
                "`{TEST_KID_PREFIX}…` is for test keys: use --test"
            );
            anyhow::ensure!(
                !kid.starts_with(super::keylist::ROOT_PREFIX),
                "`root-…` names root keys, not signing keys"
            );
            kid.to_owned()
        }
        (None, true) => {
            let [a, b, c, d] = random_bytes::<4>()?;
            format!("{TEST_KID_PREFIX}{a:02x}{b:02x}{c:02x}{d:02x}")
        }
        (Some(_), true) => anyhow::bail!("a test key gets its own id: drop --kid"),
        (None, false) => anyhow::bail!("name the key with --kid (p1, p2, …) or make a --test key"),
    };
    let key = loop {
        // Almost every 32 random bytes are a valid scalar.
        if let Ok(key) = SigningKey::from_slice(&random_bytes::<32>()?) {
            break key;
        }
    };
    let pem = key
        .to_pkcs8_pem(LineEnding::LF)
        .map_err(|err| anyhow::anyhow!("encoding the private key: {err}"))?;
    let entry = PublicEntry {
        kid,
        jwk: Jwk::of(key.verifying_key()),
    };
    Ok((pem.to_string(), entry))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::licence::token::{self, Entitlement, Refusal, Spans, Standing};

    fn pair() -> (Signer, Vec<(String, VerifyingKey)>) {
        let (pem, entry) = generate(None, true).unwrap();
        let signer = Signer::from_pkcs8_pem(&entry.kid, &pem).unwrap();
        let keys = vec![(entry.kid.clone(), entry.jwk.verifying_key().unwrap())];
        (signer, keys)
    }

    fn claims() -> Claims {
        let licence = Entitlement {
            standing: Standing::Active,
            paid: None,
            term: None,
            renews: false,
        };
        token::issue(
            "lic_0000000000000000000000TEST",
            "q3V2mZ0bTEST0000000000",
            1_795_392_000,
            &licence,
            &Spans::default(),
        )
    }
    #[test]
    fn a_signed_token_has_three_base64url_parts_a_64_byte_signature_and_verifies() {
        let (signer, keys) = pair();
        let token = signer.sign(&claims());
        assert!(!token.contains('='));
        let parts: Vec<&str> = token.split('.').collect();
        assert_eq!(parts.len(), 3);
        assert_eq!(URL_SAFE_NO_PAD.decode(parts[2]).unwrap().len(), 64);
        let header: serde_json::Value =
            serde_json::from_slice(&URL_SAFE_NO_PAD.decode(parts[0]).unwrap()).unwrap();
        assert_eq!(header.as_object().unwrap().len(), 3);
        assert_eq!(header["kid"], signer.kid());
        let (_, verified) = token::verify(&token, &keys).unwrap();
        assert_eq!(verified, serde_json::to_value(claims()).unwrap());
    }

    #[test]
    fn signing_is_deterministic() {
        let (signer, _) = pair();
        assert_eq!(signer.sign(&claims()), signer.sign(&claims()));
    }

    #[test]
    fn a_changed_byte_or_another_key_fails() {
        let (signer, keys) = pair();
        let (_, unrelated) = pair();
        let token = signer.sign(&claims());
        let mut bytes = token.clone().into_bytes();
        let tail = bytes.len() - 2;
        bytes[tail] = if bytes[tail] == b'A' { b'B' } else { b'A' };
        let broken = String::from_utf8(bytes).unwrap();
        assert_eq!(token::verify(&broken, &keys), Err(Refusal::Signature));
        let renamed: Vec<_> = unrelated
            .iter()
            .map(|(_, key)| (signer.kid().to_owned(), *key))
            .collect();
        assert_eq!(token::verify(&token, &renamed), Err(Refusal::Signature));
        assert_eq!(token::verify(&token, &unrelated), Err(Refusal::UnknownKey));
    }

    #[test]
    fn the_extension_order_of_refusals() {
        let (signer, keys) = pair();
        let token = signer.sign(&claims());
        let parts: Vec<&str> = token.split('.').collect();
        let none = URL_SAFE_NO_PAD.encode(r#"{"alg":"none","kid":"x","typ":"devtab-licence"}"#);
        assert_eq!(
            token::verify(&format!("{none}.{}.", parts[1]), &keys),
            Err(Refusal::Unsupported)
        );
        let short_sig = URL_SAFE_NO_PAD.encode([1_u8; 63]);
        assert_eq!(
            token::verify(&format!("{}.{}.{short_sig}", parts[0], parts[1]), &keys),
            Err(Refusal::Malformed)
        );
        assert_eq!(token::verify("a.b", &keys), Err(Refusal::Malformed));
        assert_eq!(
            token::verify(&"a".repeat(4097), &keys),
            Err(Refusal::Malformed)
        );
        assert_eq!(
            token::verify(&format!("{token}="), &keys),
            Err(Refusal::Malformed)
        );
    }

    #[test]
    fn a_pem_round_trip_keeps_the_key() {
        let (pem, entry) = generate(None, true).unwrap();
        assert!(pem.starts_with(concat!("-----BEGIN", " PRIV", "ATE KEY-----")));
        assert!(entry.kid.starts_with("test-") && entry.kid.len() == 13);
        let signer = Signer::from_pkcs8_pem(&entry.kid, &pem).unwrap();
        assert_eq!(signer.jwk(), entry.jwk);
        assert_eq!(entry.jwk.x.len(), 43);
        assert!(!format!("{signer:?}").contains("BEGIN"));
    }

    #[test]
    fn generate_names_keys_by_their_kind() {
        assert!(generate(Some("test-x"), false).is_err());
        assert!(generate(Some("root-1"), false).is_err());
        assert!(generate(Some("p1"), true).is_err());
        assert!(generate(None, false).is_err());
        assert_eq!(generate(Some("p1"), false).unwrap().1.kid, "p1");
    }
}
