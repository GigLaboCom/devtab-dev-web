//! `devtab-api serve` refuses to start with a signing key it may not sign
//! with or a key list it may not serve, before it opens a listener or touches
//! the database: a private key that is not the list's key of its id, an id
//! the list does not name, a standby key without `--emergency-key`, an
//! expired list, a list signed by a root nobody trusts, no key or no list at
//! all, a test key or a test root outside `dev`, and a developer's roots file
//! outside `dev`; nor does it start with the fake payment provider in `prod`.
//! The keys are made for each test in a temporary folder.
#![allow(clippy::unwrap_used)]

mod support;

use std::path::PathBuf;
use std::process::{Command, Output};

use devtab_api::licence::keylist::RootSigner;
use devtab_api::licence::signer::{self, PublicEntry};
use serde_json::Value;

/// A temporary folder with a fresh test signing key, a test root and a list
/// naming the key current, signed by the root.
struct Keys {
    dir: PathBuf,
    kid: String,
    entry: PublicEntry,
    root: RootSigner,
    pem: String,
    roots: String,
    list: String,
}

impl Keys {
    fn new() -> Self {
        let dir = std::env::temp_dir().join(format!("devtab-startup-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        let (pem, entry) = signer::generate(None, true).unwrap();
        std::fs::write(dir.join("key.pem"), pem).unwrap();
        let root = support::new_root();
        std::fs::write(dir.join("roots.json"), support::roots_file(&root)).unwrap();
        let path = |name: &str| dir.join(name).to_str().unwrap().to_owned();
        let keys = Self {
            pem: path("key.pem"),
            roots: path("roots.json"),
            list: path("keys.jws"),
            kid: entry.kid.clone(),
            entry,
            root,
            dir,
        };
        keys.write_list(&support::list_payload(vec![keys.current()]));
        keys
    }

    fn current(&self) -> Value {
        support::list_entry(&self.kid, &self.entry.jwk, "current")
    }

    fn write_list(&self, payload: &Value) {
        std::fs::write(&self.list, format!("{}\n", self.root.sign(payload))).unwrap();
    }
}

impl Drop for Keys {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.dir);
    }
}

fn serve(env: &[(&str, &str)]) -> Output {
    serve_with(env, &[])
}

fn serve_with(env: &[(&str, &str)], args: &[&str]) -> Output {
    let mut command = Command::new(env!("CARGO_BIN_EXE_devtab-api"));
    command
        .arg("serve")
        .args(args)
        .env_clear()
        .env("PATH", std::env::var("PATH").unwrap_or_default())
        // Nothing listens there: the start must fail before the database matters.
        .env("DEVTAB_DATABASE_URL", "postgres://nobody@127.0.0.1:1/none")
        .env("DEVTAB_PUBLIC_ADDR", "127.0.0.1:0")
        .env("DEVTAB_INTERNAL_ADDR", "127.0.0.1:0");
    for (key, value) in env {
        command.env(key, value);
    }
    command.output().unwrap()
}

fn refused(output: &Output, words: &str) {
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert!(!output.status.success(), "it started: {stderr}");
    assert!(stderr.contains(words), "expected `{words}` in: {stderr}");
    assert!(!stderr.contains("api started"), "{stderr}");
}

const HOST: (&str, &str) = ("DEVTAB_LICENCE_HOST", "licence.example.invalid");
const ORIGINS: (&str, &str) = (
    "DEVTAB_EXTENSION_ORIGINS",
    "chrome-extension://abcdefghijklmnopabcdefghijklmnop",
);
const SITE: (&str, &str) = ("DEVTAB_SITE_URL", "https://web.example.invalid");
const SUPABASE: (&str, &str) = ("DEVTAB_SUPABASE_URL", "https://project.example.invalid");

fn serve_dev(keys: &Keys, extra: &[(&str, &str)], args: &[&str]) -> Output {
    let mut env = vec![
        ("DEVTAB_SIGNING_KEY_FILE", keys.pem.as_str()),
        ("DEVTAB_SIGNING_KID", keys.kid.as_str()),
        ("DEVTAB_KEY_LIST_FILE", keys.list.as_str()),
        ("DEVTAB_DEV_ROOT_KEYS_FILE", keys.roots.as_str()),
    ];
    env.extend_from_slice(extra);
    serve_with(&env, args)
}

#[test]
fn a_private_key_that_is_not_the_lists_stops_the_start() {
    let trusted = Keys::new();
    let other = Keys::new();
    // The other key's PEM under the trusted key's id.
    let output = serve_dev(&trusted, &[("DEVTAB_SIGNING_KEY_FILE", &other.pem)], &[]);
    refused(&output, "does not match the public key");
}

#[test]
fn an_id_the_list_does_not_name_stops_the_start() {
    let keys = Keys::new();
    let output = serve_dev(&keys, &[("DEVTAB_SIGNING_KID", "p1")], &[]);
    refused(&output, "is not in the key list");
}

#[test]
fn a_standby_key_signs_only_with_emergency_key() {
    let keys = Keys::new();
    let (_, other) = signer::generate(Some("p2"), false).unwrap();
    let mut standby = keys.current();
    standby["status"] = "standby".into();
    keys.write_list(&support::list_payload(vec![
        support::list_entry("p2", &other.jwk, "current"),
        standby,
    ]));
    refused(&serve_dev(&keys, &[], &[]), "is standby in the key list");
    // With the flag it gets past the key check, logs it, and stops only at a
    // public address it cannot bind (a documentation address, not this
    // machine's).
    let output = serve_dev(
        &keys,
        &[("DEVTAB_PUBLIC_ADDR", "192.0.2.1:9")],
        &["--emergency-key"],
    );
    refused(&output, "binding the public listener");
    let all = format!(
        "{}{}",
        String::from_utf8_lossy(&output.stdout),
        String::from_utf8_lossy(&output.stderr)
    );
    assert!(all.contains("a standby key may sign"), "{all}");
}

#[test]
fn an_expired_list_stops_the_start() {
    let keys = Keys::new();
    let mut payload = support::list_payload(vec![keys.current()]);
    payload["issued"] = 1_700_000_000.into();
    payload["expires"] = 1_700_086_400.into();
    keys.write_list(&payload);
    refused(&serve_dev(&keys, &[], &[]), "the key list expired");
}

#[test]
fn a_list_of_an_untrusted_root_stops_the_start() {
    let keys = Keys::new();
    let other = Keys::new();
    let output = serve_dev(&keys, &[("DEVTAB_DEV_ROOT_KEYS_FILE", &other.roots)], &[]);
    refused(&output, "(unknown-root)");
    // Without the developer's roots the built-in production ones (root-1, root-2) are all there is, and a test
    // root is never among them.
    let output = serve(&[
        ("DEVTAB_SIGNING_KEY_FILE", &keys.pem),
        ("DEVTAB_SIGNING_KID", &keys.kid),
        ("DEVTAB_KEY_LIST_FILE", &keys.list),
    ]);
    refused(&output, "(unknown-root)");
}

#[test]
fn no_signing_key_or_list_stops_the_start() {
    refused(
        &serve(&[]),
        "DEVTAB_SIGNING_KEY_FILE and DEVTAB_SIGNING_KID are required",
    );
    let keys = Keys::new();
    let output = serve(&[
        ("DEVTAB_SIGNING_KEY_FILE", &keys.pem),
        ("DEVTAB_SIGNING_KID", &keys.kid),
    ]);
    refused(&output, "DEVTAB_KEY_LIST_FILE is required");
    let output = serve_dev(
        &keys,
        &[("DEVTAB_SIGNING_KEY_FILE", "/nonexistent/signing.pem")],
        &[],
    );
    refused(&output, "reading the signing key");
    let output = serve_dev(
        &keys,
        &[("DEVTAB_KEY_LIST_FILE", "/nonexistent/keys.jws")],
        &[],
    );
    refused(&output, "reading the key list");
}

#[test]
fn a_test_key_stops_the_start_in_staging_and_prod() {
    let keys = Keys::new();
    for env in ["staging", "prod"] {
        let output = serve(&[
            ("DEVTAB_ENV", env),
            ("DEVTAB_SIGNING_KEY_FILE", &keys.pem),
            ("DEVTAB_SIGNING_KID", &keys.kid),
            ("DEVTAB_KEY_LIST_FILE", &keys.list),
            HOST,
            ORIGINS,
            SITE,
            SUPABASE,
        ]);
        // The test root is not built in, so the list is refused first.
        refused(&output, "(unknown-root)");
    }
}

#[test]
fn the_fake_payment_provider_stops_the_start_in_prod() {
    let keys = Keys::new();
    let output = serve(&[
        ("DEVTAB_ENV", "prod"),
        ("DEVTAB_SIGNING_KEY_FILE", &keys.pem),
        ("DEVTAB_SIGNING_KID", &keys.kid),
        ("DEVTAB_KEY_LIST_FILE", &keys.list),
        HOST,
        ORIGINS,
        SITE,
        SUPABASE,
        ("DEVTAB_PAYMENTS", "fake"),
    ]);
    refused(&output, "DEVTAB_PAYMENTS=fake is refused in prod");
}

#[test]
fn a_developers_roots_file_stops_the_start_in_staging_and_prod() {
    let keys = Keys::new();
    for env in ["staging", "prod"] {
        let output = serve(&[
            ("DEVTAB_ENV", env),
            ("DEVTAB_SIGNING_KEY_FILE", &keys.pem),
            ("DEVTAB_SIGNING_KID", &keys.kid),
            ("DEVTAB_KEY_LIST_FILE", &keys.list),
            ("DEVTAB_DEV_ROOT_KEYS_FILE", &keys.roots),
            HOST,
            ORIGINS,
        ]);
        refused(&output, "accepted only in dev");
    }
}

#[test]
fn no_private_key_is_in_the_repository() {
    for dir in ["config", "contract/licence-v1", "api"] {
        for entry in walk(&support::repo(dir)) {
            let text = std::fs::read(&entry).unwrap_or_default();
            let text = String::from_utf8_lossy(&text);
            // Split so that this file does not match itself.
            assert!(
                !text.contains(concat!("BEGIN", " PRIV", "ATE KEY")),
                "{}",
                entry.display()
            );
        }
    }
}

fn walk(dir: &std::path::Path) -> Vec<PathBuf> {
    let mut found = Vec::new();
    for entry in std::fs::read_dir(dir).into_iter().flatten().flatten() {
        let path = entry.path();
        if path.is_dir() {
            found.extend(walk(&path));
        } else {
            found.push(path);
        }
    }
    found
}
