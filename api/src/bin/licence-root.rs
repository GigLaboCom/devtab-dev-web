//! `licence-root`: the offline tool of the root keys that sign the key list
//! (`devtab_api::licence::keylist`). It never runs as part of the API and
//! needs no database, no network and no setting of the API: the owner runs it
//! on an offline machine, where the root's private key lives
//! (`script/licence-root`).
//!
//!   licence-root init --kid root-1 --out root-1.pem [--roots-out roots.json]
//!   licence-root init --test --out test-root.pem [--roots-out test-roots.json]
//!   licence-root sign draft.json --root root-1.pem --kid root-1 --out keys.jws
//!   licence-root verify keys.jws --roots roots.json [--now <RFC 3339>] [--require-current <kid>]
#![forbid(unsafe_code)]

use std::io::Write as _;
use std::path::{Path, PathBuf};
use std::process::ExitCode;

use anyhow::Context as _;
use clap::{Parser, Subcommand};
use devtab_api::licence::keylist::{self, RootSigner, Roots, WARN_DAYS};
use serde_json::{Value, json};
use time::OffsetDateTime;

#[derive(Parser)]
#[command(
    name = "licence-root",
    about = "The offline root keys of the licence key list"
)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    /// Make a root key pair: the private key into `--out` (PKCS#8 PEM, a new
    /// file, mode 600), the public entry {kid, jwk} printed for
    /// config/root-keys.json and the extension.
    Init {
        /// The root's id: root-1, root-2, … never reused.
        #[arg(long)]
        kid: Option<String>,
        /// A test root instead (id root-test-<hex>): development and tests only.
        #[arg(long)]
        test: bool,
        #[arg(long)]
        out: PathBuf,
        /// Also write a roots file {"keys": [{kid, jwk}]} with the public
        /// entry (a new file).
        #[arg(long)]
        roots_out: Option<PathBuf>,
    },
    /// Check a draft (`devtab-api admin keys draft`) by every rule and sign
    /// it into a compact JWS (a new file).
    Sign {
        draft: PathBuf,
        /// The root's private key.
        #[arg(long)]
        root: PathBuf,
        /// The root's id.
        #[arg(long)]
        kid: String,
        #[arg(long)]
        out: PathBuf,
    },
    /// Verify a signed list against a roots file and print it.
    Verify {
        list: PathBuf,
        #[arg(long)]
        roots: PathBuf,
        /// The time to judge expiry and trust at; now when absent.
        #[arg(long)]
        now: Option<String>,
        /// Fail unless the list is valid for 30 more days and this key is
        /// its current key (what script/api-dev asks before re-signing).
        #[arg(long)]
        require_current: Option<String>,
    },
}

fn main() -> ExitCode {
    let cli = Cli::parse();
    let mut out = std::io::stdout().lock();
    let result = match cli.command {
        Command::Init {
            kid,
            test,
            out: path,
            roots_out,
        } => init(kid.as_deref(), test, &path, roots_out.as_deref(), &mut out),
        Command::Sign {
            draft,
            root,
            kid,
            out: path,
        } => sign(&draft, &root, &kid, &path, &mut out),
        Command::Verify {
            list,
            roots,
            now,
            require_current,
        } => verify(
            &list,
            &roots,
            now.as_deref(),
            require_current.as_deref(),
            &mut out,
        ),
    };
    match result {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            eprintln!("{err:#}");
            ExitCode::FAILURE
        }
    }
}

/// Writes `bytes` into the new file `path` with `mode`; never overwrites.
fn create_new(path: &Path, mode: u32, bytes: &[u8]) -> anyhow::Result<()> {
    let mut options = std::fs::OpenOptions::new();
    options.write(true).create_new(true);
    #[cfg(unix)]
    std::os::unix::fs::OpenOptionsExt::mode(&mut options, mode);
    #[cfg(not(unix))]
    let _ = mode;
    let mut file = options
        .open(path)
        .with_context(|| format!("creating {} (it must not exist yet)", path.display()))?;
    file.write_all(bytes)?;
    file.sync_all()?;
    Ok(())
}

fn init(
    kid: Option<&str>,
    test: bool,
    path: &Path,
    roots_out: Option<&Path>,
    out: &mut dyn std::io::Write,
) -> anyhow::Result<()> {
    let (pem, entry) = keylist::generate_root(kid, test)?;
    anyhow::ensure!(!path.exists(), "{} exists already", path.display());
    if let Some(roots_path) = roots_out {
        anyhow::ensure!(
            !roots_path.exists(),
            "{} exists already",
            roots_path.display()
        );
    }
    create_new(path, 0o600, pem.as_bytes())?;
    if let Some(roots_path) = roots_out {
        let file = json!({ "keys": [entry] });
        create_new(
            roots_path,
            0o644,
            format!("{}\n", serde_json::to_string_pretty(&file)?).as_bytes(),
        )?;
        writeln!(out, "roots file: {}", roots_path.display())?;
    }
    writeln!(out, "private key: {} (kid {})", path.display(), entry.kid)?;
    writeln!(
        out,
        "the public entry for config/root-keys.json and the extension:"
    )?;
    writeln!(out, "{}", serde_json::to_string_pretty(&entry)?)?;
    Ok(())
}

fn sign(
    draft: &Path,
    root: &Path,
    kid: &str,
    path: &Path,
    out: &mut dyn std::io::Write,
) -> anyhow::Result<()> {
    let text =
        std::fs::read_to_string(draft).with_context(|| format!("reading {}", draft.display()))?;
    let payload: Value =
        serde_json::from_str(&text).with_context(|| format!("{} is not JSON", draft.display()))?;
    let pem = std::fs::read_to_string(root)
        .with_context(|| format!("reading the root key {}", root.display()))?;
    let signer =
        RootSigner::from_pkcs8_pem(kid, &pem).with_context(|| root.display().to_string())?;
    let list = signer
        .sign_checked(&payload)
        .with_context(|| draft.display().to_string())?;
    // What was signed must verify with the root's public key.
    let roots = Roots::of(&[signer.entry()])?;
    let verified = keylist::verify(&list, &roots).map_err(|refusal| {
        anyhow::anyhow!("the signed list does not verify ({refusal}): nothing written")
    })?;
    create_new(path, 0o644, format!("{list}\n").as_bytes())?;
    writeln!(out, "signed list: {}", path.display())?;
    write!(
        out,
        "{}",
        keylist::summary(&verified, kid, OffsetDateTime::now_utc())
    )?;
    Ok(())
}

fn verify(
    list: &Path,
    roots: &Path,
    now: Option<&str>,
    require_current: Option<&str>,
    out: &mut dyn std::io::Write,
) -> anyhow::Result<()> {
    let now = match now {
        Some(text) => devtab_api::clock::parse_rfc3339(text)
            .map_err(|_| anyhow::anyhow!("--now is not RFC 3339"))?,
        None => OffsetDateTime::now_utc(),
    };
    let roots = Roots::load(roots)?;
    let text = keylist::read_list(list)?;
    let verified = keylist::verify_explained(&text, &roots).map_err(|(refusal, why)| {
        anyhow::anyhow!("{} is refused ({refusal}): {why}", list.display())
    })?;
    let root = keylist::signed_by(&text).unwrap_or_default();
    write!(out, "{}", keylist::summary(&verified, &root, now))?;
    if let Some(kid) = require_current {
        let current = verified.current().map(|k| k.kid.as_str());
        anyhow::ensure!(
            current == Some(kid),
            "the current key is {}, not `{kid}`",
            current.unwrap_or("none")
        );
        anyhow::ensure!(
            verified.expires - now.unix_timestamp() >= WARN_DAYS * 86_400,
            "the list expires within {WARN_DAYS} days"
        );
    }
    Ok(())
}
