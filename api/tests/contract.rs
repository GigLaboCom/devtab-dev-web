//! The contract with the extension, from the server's side
//! (`contract/licence-v1/`):
//!
//! - `server-vectors.json`: tokens this server signs, one per row of the
//!   issuing rules' table of cases and per revoke reason, plus broken ones,
//!   each with what the extension's `verifyToken` and `evaluate` must say.
//!   They are signed by a test key made for one run, whose public half is in
//!   the file and whose private half was never stored. The test checks that
//!   every token verifies with that public key, that its claims are what the
//!   code issues for its case, and the stated outcome and state;
//!   `DEVTAB_WRITE_VECTORS=1` makes a new key and writes the file again.
//!   `contract/licence-v1/verify.test.ts` runs the same file through the copy
//!   of the extension's own check.
//!   The same file carries `roots` (a test root made for the run) and
//!   `lists`: key lists that root signed (or broken ones), each with what
//!   the extension's list check must say and, when it verifies, the keys it
//!   trusts at `now`.
//! - `extension-vectors.json` (copied by `script/contract-sync`): the
//!   extension's tokens, and its key lists when it has them, through this
//!   server's checks.
//! - `errors.json` against the API's error codes, the schemas against
//!   samples, `production-roots.json` against the built-in roots.
#![allow(clippy::unwrap_used, clippy::too_many_lines)]

mod support;

use axum::http::StatusCode;
use base64::Engine as _;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use devtab_api::http::error::AppError;
use devtab_api::licence::keylist::{self, RootEntry, RootSigner, Roots};
use devtab_api::licence::signer::{self, Jwk, Signer};
use devtab_api::licence::token::{self, Entitlement, RevokeReason, Spans, Standing, Term};
use serde_json::{Map, Value, json};
use support::schema::{assert_valid, load, problems};

const IAT: i64 = 1_795_392_000;
const LID: &str = "lic_0000000000000000000000TEST";
const INST: &str = "q3V2mZ0bTEST0000000000";
const DAY: i64 = 86_400;

/// A licence as the vectors describe it (the shape the extension's
/// reference `issueClaims` takes): `status`, `reason`, `paid`, and `term`
/// and `renews` for a subscription.
fn licence_json(rights: &Entitlement) -> Value {
    let mut object = Map::new();
    let (status, reason) = match rights.standing {
        Standing::Active => ("active", None),
        Standing::Ended => ("ended", None),
        Standing::Revoked(reason) => ("revoked", Some(reason.as_str())),
    };
    object.insert("status".into(), status.into());
    if let Some(reason) = reason {
        object.insert("reason".into(), reason.into());
    }
    object.insert("paid".into(), rights.paid.map_or(Value::Null, Value::from));
    if let Some(term) = rights.term {
        object.insert("term".into(), serde_json::to_value(term).unwrap());
        object.insert("renews".into(), rights.renews.into());
    }
    Value::Object(object)
}

fn subscription(paid_in_seconds: i64, term: Term, renews: bool) -> Entitlement {
    Entitlement {
        standing: Standing::Active,
        paid: Some(IAT + paid_in_seconds),
        term: Some(term),
        renews,
    }
}

fn complimentary(end_in_seconds: Option<i64>) -> Entitlement {
    Entitlement {
        standing: Standing::Active,
        paid: end_in_seconds.map(|s| IAT + s),
        term: None,
        renews: false,
    }
}

/// The table of cases of the issuing rules, in its order.
fn cases() -> Vec<(String, Entitlement)> {
    let mut cases = vec![
        (
            "case-01 subscription paid 30 days ahead",
            subscription(30 * DAY, Term::Month, true),
        ),
        (
            "case-02 annual subscription paid 365 days ahead",
            subscription(365 * DAY, Term::Year, true),
        ),
        (
            "case-03 cancelled, paid 20 days ahead",
            subscription(20 * DAY, Term::Month, false),
        ),
        (
            "case-04 paid 10 days ahead",
            subscription(10 * DAY, Term::Month, true),
        ),
        (
            "case-05 paid until today",
            subscription(0, Term::Month, true),
        ),
        (
            "case-06 payment 3 days overdue",
            subscription(-3 * DAY, Term::Month, true),
        ),
        (
            "case-07 payment 8 days overdue",
            subscription(-8 * DAY, Term::Month, true),
        ),
        (
            "case-08 payment 13.5 days overdue",
            subscription(-27 * DAY / 2, Term::Month, true),
        ),
        (
            "case-09 payment exactly 14 days overdue",
            subscription(-14 * DAY, Term::Month, true),
        ),
        (
            "case-10 payment 20 days overdue",
            subscription(-20 * DAY, Term::Month, true),
        ),
        ("case-11 complimentary without an end", complimentary(None)),
        (
            "case-12 complimentary until 3 days ahead",
            complimentary(Some(3 * DAY)),
        ),
        (
            "case-13 complimentary until 40 days ahead",
            complimentary(Some(40 * DAY)),
        ),
        (
            "case-14 complimentary until yesterday",
            complimentary(Some(-DAY)),
        ),
        (
            "case-15 subscription ended",
            Entitlement {
                standing: Standing::Ended,
                ..subscription(-40 * DAY, Term::Year, false)
            },
        ),
    ]
    .into_iter()
    .map(|(name, rights)| (name.to_owned(), rights))
    .collect::<Vec<_>>();
    for reason in RevokeReason::ALL {
        let paid = if reason == RevokeReason::Refund {
            Some(IAT + 10 * DAY)
        } else {
            None
        };
        cases.push((
            format!("case-16 revoked: {}", reason.as_str()),
            Entitlement {
                standing: Standing::Revoked(reason),
                paid,
                term: None,
                renews: false,
            },
        ));
    }
    cases
}

/// When a case's state is read: a day after `iat` for two cases, eight days
/// for the others, so that the states cover active (due or not), grace,
/// expired, ended and revoked.
fn now_ms(case: &str) -> i64 {
    let days = if case.starts_with("case-01") || case.starts_with("case-11") {
        1
    } else {
        8
    };
    (IAT + days * DAY) * 1000
}

/// What the extension's `evaluate` gives for a verified token at `now` with
/// the clock mark `seen` (the table of states, pro-entitlement §4.1), in the
/// shape of its result without the licence facts.
fn state_of(claims: &Value, now: i64, seen: i64) -> Value {
    let ms = |name: &str| claims[name].as_i64().unwrap() * 1000;
    match claims["status"].as_str().unwrap() {
        "ended" => json!({ "kind": "ended" }),
        "revoked" => json!({ "kind": "revoked", "reason": claims["reason"] }),
        _ => {
            let t = now.max(seen).max(ms("iat"));
            if t >= ms("exp") {
                json!({ "kind": "expired" })
            } else if t >= ms("warn") {
                json!({ "kind": "grace" })
            } else {
                json!({ "kind": "active", "due": t >= ms("chk") })
            }
        }
    }
}

/// The broken tokens: a changed signature, a key id nobody knows, `alg:
/// none`, a DER-sized signature, a payload that parses but is not an object,
/// and a payload that is not UTF-8; each with the extension's reason.
fn broken(signer: &Signer, good: &str) -> Vec<(&'static str, String, &'static str)> {
    let parts: Vec<&str> = good.split('.').collect();
    let mut signature = URL_SAFE_NO_PAD.decode(parts[2]).unwrap();
    let tail = signature.len() - 1;
    signature[tail] ^= 0x01;
    let encode = |bytes: &[u8]| URL_SAFE_NO_PAD.encode(bytes);
    let header = |value: Value| encode(value.to_string().as_bytes());
    let with_payload =
        |payload: &[u8]| signer.sign_input(&format!("{}.{}", parts[0], encode(payload)));
    vec![
        (
            "broken: one bit of the signature flipped",
            format!("{}.{}.{}", parts[0], parts[1], encode(&signature)),
            "signature",
        ),
        (
            "broken: a key id no build knows",
            format!(
                "{}.{}.{}",
                header(json!({ "alg": "ES256", "kid": "test-00000000", "typ": "devtab-licence" })),
                parts[1],
                parts[2]
            ),
            "unknown-key",
        ),
        (
            "broken: alg none without a signature",
            format!(
                "{}.{}.",
                header(json!({ "alg": "none", "kid": signer.kid(), "typ": "devtab-licence" })),
                parts[1]
            ),
            "unsupported",
        ),
        (
            "broken: a 70-byte signature",
            format!("{}.{}.{}", parts[0], parts[1], encode(&[7_u8; 70])),
            "malformed",
        ),
        (
            "broken: a signed payload that is JSON but not an object",
            with_payload(b"[1]"),
            "malformed",
        ),
        (
            "broken: a signed payload that is not UTF-8",
            with_payload(&[0xff, 0xfe, 0x7b]),
            "malformed",
        ),
    ]
}

/// A list entry for a key made now (only its public half is used).
fn list_key(kid: &str, status: &str, not_after: Option<i64>) -> Value {
    let (_, entry) = signer::generate(Some(kid), false).unwrap();
    let mut value = json!({ "kid": kid, "jwk": entry.jwk, "status": status });
    if let Some(end) = not_after {
        value["notAfter"] = end.into();
    }
    value
}

/// The key list vectors, signed by `root`: a good list and broken ones, each
/// with the extension's outcome and, when it verifies, the kids trusted at
/// `now`.
fn list_vectors(root: &RootSigner) -> Vec<Value> {
    let now = (IAT + DAY) * 1000;
    let good = json!({
        "v": 1,
        "keys": [
            list_key("p1", "current", None),
            list_key("p2", "standby", None),
            list_key("p0", "retired", None),
            list_key("p3", "standby", Some(IAT)),
            list_key("p4", "standby", Some(IAT + 30 * DAY)),
        ],
        "issued": IAT,
        "expires": IAT + 365 * DAY,
    });
    let encode = |value: &Value| URL_SAFE_NO_PAD.encode(value.to_string());
    let header = |typ: &str| encode(&json!({ "alg": "ES256", "kid": root.kid(), "typ": typ }));
    let signed = root.sign(&good);
    let parts: Vec<&str> = signed.split('.').collect();
    let with = |edit: &dyn Fn(&mut Value)| {
        let mut value = good.clone();
        edit(&mut value);
        value
    };
    let mut tampered = good.clone();
    tampered["issued"] = (IAT + 1).into();
    let stranger = {
        let (pem, entry) = keylist::generate_root(None, true).unwrap();
        RootSigner::from_pkcs8_pem(&entry.kid, &pem).unwrap()
    };
    let cases: Vec<(&str, String, &str)> = vec![
        (
            "list: current, standby, retired, and standby keys whose notAfter passed and has not",
            signed.clone(),
            "ok",
        ),
        (
            "list broken: a payload byte changed after signing",
            format!("{}.{}.{}", parts[0], encode(&tampered), parts[2]),
            "signature",
        ),
        (
            "list broken: signed by a root no build knows",
            stranger.sign(&good),
            "unknown-root",
        ),
        (
            "list broken: typ devtab-licence",
            root.sign_input(&format!("{}.{}", header("devtab-licence"), parts[1])),
            "unsupported",
        ),
        (
            "list broken: v 2",
            root.sign(&with(&|v| v["v"] = 2.into())),
            "unsupported",
        ),
        (
            "list broken: two current keys",
            root.sign(&with(&|v| v["keys"][1]["status"] = "current".into())),
            "claims",
        ),
        (
            "list broken: a root- kid among the keys",
            root.sign(&with(&|v| v["keys"][1]["kid"] = "root-x".into())),
            "claims",
        ),
        (
            "list broken: a 70-byte (DER-sized) signature",
            format!(
                "{}.{}.{}",
                parts[0],
                parts[1],
                URL_SAFE_NO_PAD.encode([7_u8; 70])
            ),
            "malformed",
        ),
        (
            "list broken: a 63-byte signature",
            format!(
                "{}.{}.{}",
                parts[0],
                parts[1],
                URL_SAFE_NO_PAD.encode([7_u8; 63])
            ),
            "malformed",
        ),
    ];
    cases
        .into_iter()
        .map(|(name, list, verify)| {
            let mut vector = json!({ "name": name, "list": list, "now": now, "verify": verify });
            if verify == "ok" {
                vector["trusted"] = json!(["p1", "p2", "p4"]);
            }
            vector
        })
        .collect()
}

/// The vectors file, signed by `signer`, its lists by `root`.
fn vectors(signer: &Signer, root: &RootSigner) -> Value {
    let spans = Spans::default();
    let mut list = Vec::new();
    let mut first = None;
    for (name, rights) in cases() {
        let issued = token::issue(LID, INST, IAT, &rights, &spans);
        let claims = serde_json::to_value(&issued).unwrap();
        let token = signer.sign(&issued);
        first.get_or_insert_with(|| token.clone());
        let now = now_ms(&name);
        list.push(json!({
            "name": name,
            "licence": licence_json(&rights),
            "token": token,
            "inst": INST,
            "now": now,
            "seen": 0,
            "verify": "ok",
            "state": state_of(&claims, now, 0),
        }));
    }
    for (name, token, reason) in broken(signer, &first.unwrap()) {
        list.push(json!({
            "name": name,
            "token": token,
            "inst": INST,
            "now": (IAT + DAY) * 1000,
            "seen": 0,
            "verify": reason,
            "state": { "kind": "invalid", "reason": reason },
        }));
    }
    json!({
        "note": "DEVTAB_LICENCE_TEST. Test vectors of the licence token from the licence server: a public key made for one run of the backend's contract test (its private key was never stored) and tokens it signed, one per case of the issuing rules and per revoke reason, plus broken ones. Not a key or a token of the product. `roots` is a test root made for the same run and `lists` key lists it signed (or broken ones): `verify` is the outcome of the list check against `roots` and `trusted` the kids trusted at `now` (ms) when it verifies. For `vectors`, `verify` is the outcome of verifyToken against `keys` (\"ok\" or the reason); `state` is what evaluate gives for the record { inst, token } at `now` with the clock mark `seen` (ms). Write a new file with DEVTAB_WRITE_VECTORS=1 cargo test -p devtab-api --test contract server_vectors.",
        "iat": IAT,
        "keys": [{ "kid": signer.kid(), "jwk": signer.jwk() }],
        "vectors": list,
        "roots": [root.entry()],
        "lists": list_vectors(root),
    })
}

fn vectors_path() -> std::path::PathBuf {
    support::repo("contract/licence-v1/server-vectors.json")
}

/// `DEVTAB_WRITE_VECTORS=1`: a key made now, the file written, the key gone.
fn write_vectors_when_asked() {
    static ONCE: std::sync::Once = std::sync::Once::new();
    ONCE.call_once(write_vectors);
}

fn write_vectors() {
    if std::env::var("DEVTAB_WRITE_VECTORS").is_ok_and(|v| v == "1") {
        let (pem, entry) = signer::generate(None, true).unwrap();
        let signer = Signer::from_pkcs8_pem(&entry.kid, &pem).unwrap();
        let (root_pem, root_entry) = keylist::generate_root(None, true).unwrap();
        let root = RootSigner::from_pkcs8_pem(&root_entry.kid, &root_pem).unwrap();
        let text = format!(
            "{}\n",
            serde_json::to_string_pretty(&vectors(&signer, &root)).unwrap()
        );
        std::fs::write(vectors_path(), text).unwrap();
    }
}

fn key_entries(file: &Value) -> Vec<(String, p256::ecdsa::VerifyingKey)> {
    file["keys"]
        .as_array()
        .unwrap()
        .iter()
        .map(|entry| {
            let jwk: Jwk = serde_json::from_value(entry["jwk"].clone()).unwrap();
            (
                entry["kid"].as_str().unwrap().to_owned(),
                jwk.verifying_key().unwrap(),
            )
        })
        .collect()
}

/// `expected` holds a part of `actual` (the extension's `toMatchObject`).
fn holds(actual: &Value, expected: &Value) -> bool {
    expected
        .as_object()
        .unwrap()
        .iter()
        .all(|(name, value)| actual.get(name) == Some(value))
}

/// The committed vectors: each token verifies with the file's public key (or
/// is refused for its stated reason), its claims are what the code issues
/// for its case now, and its stated state follows from them.
#[test]
fn server_vectors_hold() {
    write_vectors_when_asked();
    let file: Value =
        serde_json::from_str(&std::fs::read_to_string(vectors_path()).unwrap()).unwrap();
    assert_eq!(file["iat"], IAT);
    let keys = key_entries(&file);
    assert_eq!(keys.len(), 1);
    assert!(keys[0].0.starts_with("test-"), "a test key id");

    let spans = Spans::default();
    let cases = cases();
    let vectors = file["vectors"].as_array().unwrap();
    assert_eq!(
        vectors.len(),
        cases.len() + 6,
        "20 cases and 6 broken tokens"
    );
    let mut statuses = std::collections::BTreeSet::new();
    for (vector, (name, rights)) in vectors.iter().zip(&cases) {
        assert_eq!(vector["name"], name.as_str());
        assert_eq!(vector["licence"], licence_json(rights), "{name}");
        let (header, claims) = token::verify(vector["token"].as_str().unwrap(), &keys)
            .unwrap_or_else(|refusal| panic!("{name}: {}", refusal.as_str()));
        assert_valid("token.header.schema.json", &header);
        assert_valid("token.claims.schema.json", &claims);
        let issued = serde_json::to_value(token::issue(LID, INST, IAT, rights, &spans)).unwrap();
        assert_eq!(claims, issued, "{name}: what the code issues now");
        assert_eq!(vector["verify"], "ok");
        let now = vector["now"].as_i64().unwrap();
        assert_eq!(vector["state"], state_of(&claims, now, 0), "{name}");
        statuses.insert(format!("{}:{}", claims["status"], claims["reason"]));
    }
    // active, ended, and revoked with each of the five reasons.
    assert_eq!(statuses.len(), 7, "{statuses:?}");
    for vector in &vectors[cases.len()..] {
        let name = vector["name"].as_str().unwrap();
        let expected = vector["verify"].as_str().unwrap();
        let refusal = token::verify(vector["token"].as_str().unwrap(), &keys).unwrap_err();
        assert_eq!(refusal.as_str(), expected, "{name}");
        assert_eq!(
            vector["state"],
            json!({ "kind": "invalid", "reason": expected })
        );
    }
}

/// The extension's own vectors (copied by `script/contract-sync`): every
/// token gets the stated outcome from this server's check, and every
/// verified one the stated state.
#[test]
fn extension_vectors_pass_the_rust_check() {
    let sources =
        std::fs::read_to_string(support::repo("contract/licence-v1/SOURCES.sha256")).unwrap();
    assert!(
        sources.contains("  extension-vectors.json"),
        "copied with a checksum"
    );
    let text = std::fs::read_to_string(support::repo("contract/licence-v1/extension-vectors.json"))
        .unwrap();
    let file: Value = serde_json::from_str(&text).unwrap();
    let keys = key_entries(&file);
    let vectors = file["vectors"].as_array().unwrap();
    assert!(vectors.len() >= 8);
    for vector in vectors {
        let name = vector["name"].as_str().unwrap();
        match token::verify(vector["token"].as_str().unwrap(), &keys) {
            Ok((_, claims)) => {
                assert_eq!(vector["verify"], "ok", "{name}");
                assert_eq!(claims["inst"], vector["inst"], "{name}");
                let state = state_of(
                    &claims,
                    vector["now"].as_i64().unwrap(),
                    vector["seen"].as_i64().unwrap(),
                );
                assert!(
                    holds(&state, &vector["state"]),
                    "{name}: {state} vs {}",
                    vector["state"]
                );
            }
            Err(refusal) => assert_eq!(vector["verify"], refusal.as_str(), "{name}"),
        }
    }
}

/// The roots of a vectors file.
fn roots_of(file: &Value) -> Roots {
    let entries: Vec<RootEntry> = serde_json::from_value(file["roots"].clone()).unwrap();
    Roots::of(&entries).unwrap()
}

/// Each list vector gets its stated outcome from the Rust list check, and a
/// verified one trusts exactly the stated kids at `now`.
fn lists_hold(file: &Value) -> usize {
    let roots = roots_of(file);
    let lists = file["lists"].as_array().unwrap();
    for vector in lists {
        let name = vector["name"].as_str().unwrap();
        let now = vector["now"].as_i64().unwrap();
        match keylist::verify(vector["list"].as_str().unwrap(), &roots) {
            Ok(list) => {
                assert_eq!(vector["verify"], "ok", "{name}");
                let trusted: Vec<&str> = list
                    .keys
                    .iter()
                    .filter(|k| k.trusted_at_ms(now))
                    .map(|k| k.kid.as_str())
                    .collect();
                assert_eq!(vector["trusted"], json!(trusted), "{name}");
            }
            Err(refusal) => {
                assert_eq!(vector["verify"], refusal.as_str(), "{name}");
                assert!(vector.get("trusted").is_none(), "{name}");
            }
        }
    }
    lists.len()
}

/// The server's key list vectors: a test root, and every list with its
/// outcome; the good list's header and payload follow the schemas.
#[test]
fn server_list_vectors_hold() {
    write_vectors_when_asked();
    let file: Value =
        serde_json::from_str(&std::fs::read_to_string(vectors_path()).unwrap()).unwrap();
    let roots = file["roots"].as_array().unwrap();
    assert_eq!(roots.len(), 1);
    assert!(
        roots[0]["kid"].as_str().unwrap().starts_with("root-test-"),
        "a test root"
    );
    assert_eq!(lists_hold(&file), 9);
    let good = file["lists"][0]["list"].as_str().unwrap();
    let parts: Vec<&str> = good.split('.').collect();
    let part = |i: usize| -> Value {
        serde_json::from_slice(&URL_SAFE_NO_PAD.decode(parts[i]).unwrap()).unwrap()
    };
    assert_valid("keylist.header.schema.json", &part(0));
    assert_valid("keylist.claims.schema.json", &part(1));
    assert_valid("keys.response.schema.json", &json!({ "list": good }));
    let outcomes: std::collections::BTreeSet<&str> = file["lists"]
        .as_array()
        .unwrap()
        .iter()
        .map(|v| v["verify"].as_str().unwrap())
        .collect();
    assert_eq!(
        outcomes.into_iter().collect::<Vec<_>>(),
        [
            "claims",
            "malformed",
            "ok",
            "signature",
            "unknown-root",
            "unsupported"
        ]
    );
}

/// The extension's key lists (in `extension-vectors.json` once the extension
/// adds them) through the Rust list check.
#[test]
fn extension_list_vectors_pass_the_rust_check() {
    let text = std::fs::read_to_string(support::repo("contract/licence-v1/extension-vectors.json"))
        .unwrap();
    let file: Value = serde_json::from_str(&text).unwrap();
    if file.get("lists").is_none() {
        eprintln!(
            "extension-vectors.json has no `lists` yet (the extension adds them; \
             script/contract-sync copies them): skipping"
        );
        return;
    }
    assert!(lists_hold(&file) >= 1);
}

#[test]
fn the_error_table_is_the_apis() {
    let errors = load("errors.json");
    let api = [
        AppError::BadRequest(String::new()),
        AppError::KeyBlocked,
        AppError::LicenceInactive,
        AppError::KeyUnknown,
        AppError::SeatLimit,
        AppError::PayloadTooLarge,
        AppError::RateLimited { retry_after_s: 1 },
        AppError::Unavailable,
        AppError::NotFound,
        AppError::NoLicence,
    ];
    let codes = errors["codes"].as_object().unwrap();
    assert_eq!(codes.len(), api.len());
    for error in &api {
        assert_eq!(
            codes[error.code()],
            error.status().as_u16(),
            "{}",
            error.code()
        );
    }
    assert_eq!(
        AppError::UnavailableFor { retry_after_s: 1 }.status(),
        StatusCode::SERVICE_UNAVAILABLE
    );
    for (endpoint, list) in errors["endpoints"].as_object().unwrap() {
        for code in list.as_array().unwrap() {
            assert!(
                codes.contains_key(code.as_str().unwrap()),
                "{endpoint}: {code}"
            );
        }
    }
}

#[test]
fn the_schemas_accept_good_bodies_and_refuse_broken_ones() {
    let inst = INST;
    let secret = "S".repeat(43);
    let good = [
        (
            "activate.request.schema.json",
            json!({ "key": "DTD-ABCD-EFGH-JKMN-PQRS-TVWX", "inst": inst }),
        ),
        (
            "activate.response.schema.json",
            json!({ "token": "a.b.c", "secret": secret }),
        ),
        (
            "refresh.request.schema.json",
            json!({ "lid": LID, "inst": inst, "secret": secret }),
        ),
        (
            "deactivate.request.schema.json",
            json!({ "lid": LID, "inst": inst, "secret": secret }),
        ),
        ("refresh.response.schema.json", json!({ "token": "a.b.c" })),
        (
            "error.schema.json",
            json!({ "error": "seat-limit", "message": "Full." }),
        ),
    ];
    for (name, body) in &good {
        assert_valid(name, body);
    }
    let broken = [
        (
            "activate.request.schema.json",
            json!({ "key": "DTD-ABCD-EFGH-JKMN-PQRS-TVWX" }),
        ),
        (
            "activate.request.schema.json",
            json!({ "key": "DTD ABCD EFGH JKMN PQRS", "inst": inst }),
        ),
        (
            "activate.request.schema.json",
            json!({ "key": "DTD-ABCD-EFGH-JKMN", "inst": "short", "x": 1 }),
        ),
        (
            "activate.response.schema.json",
            json!({ "token": "a.b.c", "secret": "short" }),
        ),
        (
            "refresh.request.schema.json",
            json!({ "lid": "lic", "inst": inst, "secret": secret }),
        ),
        (
            "error.schema.json",
            json!({ "error": "Seat Limit", "message": "x" }),
        ),
        ("error.schema.json", json!({ "error": "seat-limit" })),
        (
            "token.header.schema.json",
            json!({ "alg": "none", "kid": "p1", "typ": "devtab-licence" }),
        ),
        (
            "token.header.schema.json",
            json!({ "alg": "ES256", "kid": "p1", "typ": "devtab-licence", "x5u": "x" }),
        ),
    ];
    for (name, body) in &broken {
        assert!(
            !problems(&load(name), body).is_empty(),
            "{name} accepted {body}"
        );
    }

    let spans = Spans::default();
    let active =
        serde_json::to_value(token::issue(LID, INST, IAT, &complimentary(None), &spans)).unwrap();
    assert_valid("token.claims.schema.json", &active);
    let revoked =
        serde_json::to_value(token::unknown_installation(LID, INST, IAT, &spans)).unwrap();
    assert_valid("token.claims.schema.json", &revoked);
    let claims_schema = load("token.claims.schema.json");
    let mut cases = Vec::new();
    let mut with_reason = active.clone();
    with_reason["reason"] = "refund".into();
    cases.push(with_reason);
    let mut without_reason = revoked.clone();
    without_reason.as_object_mut().unwrap().remove("reason");
    cases.push(without_reason);
    let mut with_term = revoked;
    with_term["term"] = "month".into();
    cases.push(with_term);
    for (field, value) in [
        ("v", json!(2)),
        ("plan", json!("free")),
        ("paid", json!("soon")),
        ("iat", json!(-1)),
    ] {
        let mut broken = active.clone();
        broken[field] = value;
        cases.push(broken);
    }
    let mut missing_paid = active.clone();
    missing_paid.as_object_mut().unwrap().remove("paid");
    cases.push(missing_paid);
    for case in &cases {
        assert!(
            !problems(&claims_schema, case).is_empty(),
            "accepted {case}"
        );
    }
    let mut extra = active;
    extra["later"] = json!(true);
    assert_valid("token.claims.schema.json", &extra);
}

#[test]
#[should_panic(expected = "does not know")]
fn the_validator_refuses_a_keyword_it_does_not_know() {
    problems(&json!({ "type": "string", "format": "email" }), &json!("x"));
}

#[test]
fn production_roots_are_the_built_in_roots_and_never_a_test_root() {
    let production = load("production-roots.json");
    let built_in = Roots::built_in().unwrap();
    let entries: Vec<RootEntry> = serde_json::from_value(production["keys"].clone()).unwrap();
    let production_roots = Roots::of(&entries).unwrap();
    for entry in &entries {
        assert!(keylist::is_root_kid(&entry.kid), "{}", entry.kid);
        assert!(!entry.kid.starts_with("root-test-"), "{}", entry.kid);
        assert_eq!(
            built_in.find(&entry.kid),
            Some(&entry.jwk.verifying_key().unwrap()),
            "{} is not in config/root-keys.json",
            entry.kid
        );
    }
    assert_eq!(
        production_roots.kids().collect::<Vec<_>>(),
        built_in.kids().collect::<Vec<_>>()
    );
}

#[test]
fn the_key_list_schemas_accept_good_bodies_and_refuse_broken_ones() {
    let jwk = signer::generate(Some("p1"), false).unwrap().1.jwk;
    let claims = json!({
        "v": 1,
        "keys": [{ "kid": "p1", "jwk": jwk, "status": "current", "notAfter": IAT }],
        "issued": IAT,
        "expires": IAT + DAY,
    });
    assert_valid("keylist.claims.schema.json", &claims);
    assert_valid(
        "keylist.header.schema.json",
        &json!({ "alg": "ES256", "kid": "root-1", "typ": "devtab-keys" }),
    );
    let schema = load("keylist.claims.schema.json");
    for (pointer, value) in [
        ("/v", json!(2)),
        ("/keys/0/kid", json!("root-1")),
        ("/keys/0/status", json!("old")),
        ("/keys/0/jwk/x", json!("short")),
        ("/issued", json!(-1)),
    ] {
        let mut broken = claims.clone();
        *broken.pointer_mut(pointer).unwrap() = value;
        assert!(!problems(&schema, &broken).is_empty(), "accepted {broken}");
    }
    let header = load("keylist.header.schema.json");
    for broken in [
        json!({ "alg": "ES256", "kid": "p1", "typ": "devtab-keys" }),
        json!({ "alg": "ES256", "kid": "root-1", "typ": "devtab-licence" }),
        json!({ "alg": "ES256", "kid": "root-1", "typ": "devtab-keys", "x": 1 }),
    ] {
        assert!(!problems(&header, &broken).is_empty(), "accepted {broken}");
    }
    let response = load("keys.response.schema.json");
    assert!(!problems(&response, &json!({ "list": "a.b" })).is_empty());
    assert!(!problems(&response, &json!({ "list": "a.b.c", "x": 1 })).is_empty());
}
