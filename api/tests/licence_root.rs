//! The offline root tool (`licence-root`): `init` writes a new private key
//! (mode 600) and never overwrites one, `sign` signs a draft it re-checks,
//! `verify` reads the result back. It runs with an empty environment: no
//! database, no network, no setting of the API.
#![allow(clippy::unwrap_used, clippy::too_many_lines)]

mod support;

use std::path::{Path, PathBuf};
use std::process::{Command, Output};

use devtab_api::licence::signer;
use serde_json::{Value, json};

fn tool(args: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_licence-root"))
        .args(args)
        .env_clear()
        .output()
        .unwrap()
}

fn ok(output: &Output) -> String {
    assert!(
        output.status.success(),
        "{}",
        String::from_utf8_lossy(&output.stderr)
    );
    String::from_utf8(output.stdout.clone()).unwrap()
}

fn failed(output: &Output, words: &str) {
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert!(!output.status.success(), "it succeeded");
    assert!(stderr.contains(words), "expected `{words}` in: {stderr}");
}

struct Dir(PathBuf);

impl Dir {
    fn new() -> Self {
        let dir = std::env::temp_dir().join(format!("devtab-root-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        Self(dir)
    }

    fn path(&self, name: &str) -> String {
        self.0.join(name).to_str().unwrap().to_owned()
    }
}

impl Drop for Dir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn mode(path: &str) -> u32 {
    use std::os::unix::fs::PermissionsExt as _;
    std::fs::metadata(Path::new(path))
        .unwrap()
        .permissions()
        .mode()
        & 0o777
}

#[test]
fn init_writes_a_new_key_and_never_overwrites() {
    let dir = Dir::new();
    let pem = dir.path("root-1.pem");
    let printed = ok(&tool(&["init", "--kid", "root-1", "--out", &pem]));
    assert!(printed.contains("\"kid\": \"root-1\""), "{printed}");
    assert!(
        !printed.contains("PRIVATE"),
        "the private key goes only into the file"
    );
    assert_eq!(mode(&pem), 0o600);
    let before = std::fs::read(&pem).unwrap();
    failed(
        &tool(&["init", "--kid", "root-1", "--out", &pem]),
        "exists already",
    );
    assert_eq!(std::fs::read(&pem).unwrap(), before, "untouched");
    failed(
        &tool(&["init", "--kid", "root-test-1", "--out", &dir.path("x.pem")]),
        "use --test",
    );
    failed(
        &tool(&["init", "--kid", "p1", "--out", &dir.path("x.pem")]),
        "breaks",
    );
    let roots = dir.path("test-roots.json");
    let printed = ok(&tool(&[
        "init",
        "--test",
        "--out",
        &dir.path("test.pem"),
        "--roots-out",
        &roots,
    ]));
    assert!(printed.contains("root-test-"), "{printed}");
    let file: Value = serde_json::from_str(&std::fs::read_to_string(&roots).unwrap()).unwrap();
    assert!(
        file["keys"][0]["kid"]
            .as_str()
            .unwrap()
            .starts_with("root-test-")
    );
}

#[test]
fn sign_then_verify_round_trip() {
    let dir = Dir::new();
    let pem = dir.path("root.pem");
    let roots = dir.path("roots.json");
    ok(&tool(&[
        "init",
        "--kid",
        "root-7",
        "--out",
        &pem,
        "--roots-out",
        &roots,
    ]));
    let (_, p1) = signer::generate(Some("p1"), false).unwrap();
    let (_, p2) = signer::generate(Some("p2"), false).unwrap();
    let draft = support::list_payload(vec![
        support::list_entry("p1", &p1.jwk, "current"),
        support::list_entry("p2", &p2.jwk, "standby"),
    ]);
    let draft_path = dir.path("draft.json");
    std::fs::write(&draft_path, draft.to_string()).unwrap();
    let list = dir.path("keys.jws");
    ok(&tool(&[
        "sign",
        &draft_path,
        "--root",
        &pem,
        "--kid",
        "root-7",
        "--out",
        &list,
    ]));
    failed(
        &tool(&[
            "sign",
            &draft_path,
            "--root",
            &pem,
            "--kid",
            "root-7",
            "--out",
            &list,
        ]),
        "must not exist yet",
    );
    let shown = ok(&tool(&["verify", &list, "--roots", &roots]));
    assert!(shown.contains("signed by: root-7"), "{shown}");
    assert!(
        shown.contains("p1 current") && shown.contains("p2 standby"),
        "{shown}"
    );
    ok(&tool(&[
        "verify",
        &list,
        "--roots",
        &roots,
        "--require-current",
        "p1",
    ]));
    failed(
        &tool(&[
            "verify",
            &list,
            "--roots",
            &roots,
            "--require-current",
            "p2",
        ]),
        "not `p2`",
    );
    let shown = ok(&tool(&[
        "verify",
        &list,
        "--roots",
        &roots,
        "--now",
        "2099-01-01T00:00:00Z",
    ]));
    assert!(shown.contains("EXPIRED"), "{shown}");
    failed(
        &tool(&[
            "verify",
            &list,
            "--roots",
            &roots,
            "--now",
            "2099-01-01T00:00:00Z",
            "--require-current",
            "p1",
        ]),
        "expires within",
    );

    // Another root does not verify it.
    let other = dir.path("other.json");
    ok(&tool(&[
        "init",
        "--test",
        "--out",
        &dir.path("other.pem"),
        "--roots-out",
        &other,
    ]));
    failed(
        &tool(&["verify", &list, "--roots", &other]),
        "(unknown-root)",
    );

    // A draft that breaks a rule is not signed.
    let mut broken = draft;
    broken["keys"][1]["status"] = json!("current");
    let broken_path = dir.path("broken.json");
    std::fs::write(&broken_path, broken.to_string()).unwrap();
    let out = dir.path("broken.jws");
    failed(
        &tool(&[
            "sign",
            &broken_path,
            "--root",
            &pem,
            "--kid",
            "root-7",
            "--out",
            &out,
        ]),
        "exactly one key is current",
    );
    assert!(!Path::new(&out).exists());
}
