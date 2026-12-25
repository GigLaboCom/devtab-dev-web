//! `devtab-api admin …`: administration from the command line on the server,
//! never a web page. Every change is recorded in `app.admin_audit` with the
//! machine's user name, in the same transaction as the change.
//!
//! Licence keys are printed once, when made; only their hashes are stored.

use std::collections::BTreeMap;
use std::fmt::Write as _;
use std::io::Write;
use std::path::{Path, PathBuf};

use anyhow::{Context as _, bail, ensure};
use clap::Subcommand;
use serde_json::json;
use sqlx::PgConnection;
use time::OffsetDateTime;
use uuid::Uuid;

use crate::clock::{parse_rfc3339, rfc3339};
use crate::config::{Config, Env};
use crate::licence::key;
use crate::licence::keylist::{self, Roots};
use crate::licence::signer::{self, Signer};
use crate::mail::MailSettings;
use crate::mail::listmonk::{Listmonk, ListmonkSettings};
use crate::mail::panel::{self, Letter};
use crate::mail::templates::{self, Template};
use crate::payments::PaymentProvider;
use crate::payments::stripe::switch::PortalPlans;
use crate::payments::stripe::{self, CheckoutUi, StripeProvider, keys::WebhookSecret};
use crate::plans::catalogue::CatalogueSettings;
use crate::plans::{file as plans_file, sync as plans_sync};
use crate::store::licences::{LicenceRow, NewLicence};
use crate::store::{audit, installations, licences, plans, users};
use crate::versions;

#[derive(Debug, Subcommand)]
pub enum AdminCommand {
    /// Licences: issue one free of charge, show, block, revoke, replace the key.
    #[command(subcommand)]
    Licence(LicenceCommand),
    /// Users: block or unblock a user of the site.
    #[command(subcommand)]
    User(UserCommand),
    /// Installations: free a seat.
    #[command(subcommand)]
    Installation(InstallationCommand),
    /// Plans: create or update them from config/plans.toml.
    #[command(subcommand)]
    Plans(PlansCommand),
    /// Signing keys: make a key pair, check the server's key.
    #[command(subcommand)]
    Keys(KeysCommand),
    /// Stripe: check the settings, the secrets and the plans' prices; the
    /// customer portal's configuration.
    #[command(subcommand)]
    Stripe(StripeCommand),
    /// Mail: the templates of the mail provider.
    #[command(subcommand)]
    Mail(MailCommand),
}

#[derive(Debug, Subcommand)]
pub enum MailCommand {
    /// Compare the listmonk transactional templates of every kind and
    /// language, matched by name, with the letters built into the binary
    /// (mail/listmonk/), and print `DEVTAB_MAIL_LISTMONK_TEMPLATES` for the
    /// deploy configuration. For each letter: up to date, ours has changed,
    /// edited in the panel by hand, without a mark, or missing, and the lines
    /// that differ. Without `--apply` it only reads (the instance, when
    /// `DEVTAB_MAIL=listmonk` names one). It changes listmonk alone, nothing
    /// in the database.
    Templates(TemplatesArgs),
}

#[derive(Debug, Clone, Default, clap::Args)]
pub struct TemplatesArgs {
    /// Create the missing letters, update those whose text we changed, and
    /// mark those without a mark. A letter whose text in the panel is not
    /// the one we wrote is kept and named.
    #[arg(long)]
    pub apply: bool,
    /// Write also over the letters edited in the panel, and over those that
    /// differ without a mark to say who changed them.
    #[arg(long)]
    pub overwrite: bool,
    /// These letters only, `<kind>.<locale>`, comma-separated
    /// (`welcome.en,welcome.ru`).
    #[arg(long, value_name = "LETTER", value_delimiter = ',')]
    pub only: Vec<String>,
}

#[derive(Debug, Subcommand)]
pub enum StripeCommand {
    /// Check the Stripe settings and both secret files as `serve` does, then
    /// find every Stripe price of the plans file at Stripe (by id or lookup
    /// key) and check its billing against its plan. Changes nothing.
    Check {
        #[arg(long, default_value = "config/plans.toml")]
        file: PathBuf,
    },
    /// Create this store's customer portal configuration at Stripe, or
    /// update it (the one `DEVTAB_STRIPE_PORTAL_CONFIGURATION` names, else
    /// the one made here before): a person moves between the plans file's
    /// personal subscription plans there. Prints the setting. Without
    /// `--apply` it only reads and says what it would do; the account's
    /// default configuration is never touched.
    Portal {
        #[arg(long, default_value = "config/plans.toml")]
        file: PathBuf,
        #[arg(long)]
        apply: bool,
    },
}

#[derive(Debug, Subcommand)]
pub enum LicenceCommand {
    /// Issue a licence without payment (a store reviewer, the owner); prints
    /// its key once.
    Comp {
        /// The plan whose seats the licence gets, such as pro-monthly.
        #[arg(long)]
        plan: String,
        /// Issue it to the account with this e-mail address (shown on the
        /// account's pages); without it, to nobody.
        #[arg(long)]
        user: Option<String>,
        /// When it ends: a date (midnight UTC at its start) or an RFC 3339
        /// time. Without it, never.
        #[arg(long)]
        until: Option<String>,
        /// A note for administrators, at most 500 characters, no personal data.
        #[arg(long)]
        note: Option<String>,
    },
    /// Show a licence by its id, or the licences of an account by its e-mail
    /// address: installations and recent administrator actions.
    Show { target: String },
    /// Block the licence's key (abuse): installations get `revoked:
    /// key-blocked` at their next check, and the key activates nothing.
    Block {
        lid: String,
        #[arg(long)]
        reason: String,
    },
    /// Record a refund that the provider did not report: the licence is
    /// revoked (`refund`).
    Revoke {
        lid: String,
        #[arg(long, required = true)]
        refund: bool,
    },
    /// Replace the key and print the new one once; the old key stops
    /// activating, activated installations keep working.
    RotateKey { lid: String },
}

#[derive(Debug, Subcommand)]
pub enum UserCommand {
    /// Block the user: 403 on the site's pages. Their licences keep working
    /// (`licence block` stops a key).
    Block {
        email: String,
    },
    Unblock {
        email: String,
    },
}

#[derive(Debug, Subcommand)]
pub enum InstallationCommand {
    /// Free the seat of an active installation (its id from `licence show`);
    /// its next check gets `revoked: deactivated`.
    Release { id: Uuid },
}

#[derive(Debug, Subcommand)]
pub enum PlansCommand {
    /// Make the catalogue what the file says for the plans it lists: their
    /// rows, their cards' texts, and their prices read from the provider by
    /// price id (the fake provider's from the file). Prints the changes and
    /// asks first; writes a new catalogue version.
    Sync {
        #[arg(long, default_value = "config/plans.toml")]
        file: PathBuf,
        /// Apply without asking.
        #[arg(long)]
        yes: bool,
    },
}

#[derive(Debug, Subcommand)]
pub enum KeysCommand {
    /// Make an ES256 signing key pair: the private key into `--out` (PKCS#8
    /// PEM, a new file, mode 600), the public entry `{kid, jwk}` printed for
    /// config/key-plan.json.
    Generate {
        /// The key's id: p1, p2, … never reused.
        #[arg(long)]
        kid: Option<String>,
        /// A test key instead (id test-<hex>): development and tests only.
        #[arg(long)]
        test: bool,
        #[arg(long)]
        out: PathBuf,
        /// Also write the public entry, on one line, into a new file.
        #[arg(long)]
        entry_out: Option<PathBuf>,
    },
    /// Check `DEVTAB_SIGNING_KEY_FILE`, `DEVTAB_SIGNING_KID` and
    /// `DEVTAB_KEY_LIST_FILE` against config/root-keys.json (in dev, plus
    /// `DEVTAB_DEV_ROOT_KEYS_FILE`) as `serve` does at start.
    Check,
    /// The payload of a new key list from a plan (`{"keys": [{kid, jwk,
    /// status, notAfter?}]}`), issued now and expiring `--days` later,
    /// checked by every rule; written into a new file for
    /// `script/licence-root sign`.
    Draft {
        #[arg(long, default_value = "config/key-plan.json")]
        plan: PathBuf,
        #[arg(long, default_value_t = 365)]
        days: u32,
        #[arg(long)]
        out: PathBuf,
    },
    /// Verify a signed key list against the trusted roots (in dev, plus
    /// `DEVTAB_DEV_ROOT_KEYS_FILE`) and print it.
    Show {
        /// The list file; `DEVTAB_KEY_LIST_FILE` when absent.
        file: Option<PathBuf>,
    },
}

/// Writes `bytes` into the new file `path` with `mode`; never overwrites.
pub fn create_new(path: &Path, mode: u32, bytes: &[u8]) -> anyhow::Result<()> {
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

/// Who runs a command and where its output goes.
pub struct Context<'a> {
    pub actor: String,
    pub now: OffsetDateTime,
    pub out: &'a mut dyn Write,
}

/// The machine's user name the command runs as.
pub fn actor() -> String {
    std::env::var("USER")
        .or_else(|_| std::env::var("LOGNAME"))
        .ok()
        .filter(|name| !name.trim().is_empty())
        .unwrap_or_else(|| "unknown".to_owned())
}

/// Runs a command that uses the database, in the caller's transaction.
/// `confirm` is asked before `plans sync` changes anything; `providers` are
/// the real providers whose prices it may read.
pub async fn execute(
    command: &AdminCommand,
    conn: &mut PgConnection,
    ctx: &mut Context<'_>,
    confirm: &mut dyn FnMut() -> bool,
    providers: &[&dyn PaymentProvider],
) -> anyhow::Result<()> {
    match command {
        AdminCommand::Licence(command) => licence(command, conn, ctx).await,
        AdminCommand::User(UserCommand::Block { email }) => {
            user_status(email, "blocked", conn, ctx).await
        }
        AdminCommand::User(UserCommand::Unblock { email }) => {
            user_status(email, "active", conn, ctx).await
        }
        AdminCommand::Installation(InstallationCommand::Release { id }) => {
            release(*id, conn, ctx).await
        }
        AdminCommand::Plans(PlansCommand::Sync { file, yes }) => {
            let wanted = plans_file::read(file)?;
            let mut ask = || *yes || confirm();
            plans_sync::sync(
                &wanted,
                providers,
                &CatalogueSettings::default(),
                conn,
                ctx,
                &mut ask,
            )
            .await
        }
        AdminCommand::Keys(_) | AdminCommand::Stripe(_) | AdminCommand::Mail(_) => {
            bail!("the keys, stripe and mail commands do not use the database")
        }
    }
}

async fn licence(
    command: &LicenceCommand,
    conn: &mut PgConnection,
    ctx: &mut Context<'_>,
) -> anyhow::Result<()> {
    match command {
        LicenceCommand::Comp {
            plan,
            user,
            until,
            note,
        } => {
            comp(
                plan,
                user.as_deref(),
                until.as_deref(),
                note.as_deref(),
                conn,
                ctx,
            )
            .await
        }
        LicenceCommand::Show { target } => show(target, conn, ctx).await,
        LicenceCommand::Block { lid, reason } => {
            let licence = find_licence(conn, lid).await?;
            licences::block_key(&mut *conn, licence.id, ctx.now).await?;
            audit::record(
                &mut *conn,
                &ctx.actor,
                "licence.block",
                Some(licence.id),
                &json!({ "reason": reason }),
                ctx.now,
            )
            .await?;
            writeln!(
                ctx.out,
                "{lid}: key blocked; installations get revoked: key-blocked"
            )?;
            Ok(())
        }
        LicenceCommand::Revoke { lid, refund } => {
            ensure!(*refund, "say why: --refund");
            let licence = find_licence(conn, lid).await?;
            licences::revoke_for_refund(&mut *conn, licence.id, ctx.now).await?;
            audit::record(
                &mut *conn,
                &ctx.actor,
                "licence.revoke",
                Some(licence.id),
                &json!({ "reason": "refund" }),
                ctx.now,
            )
            .await?;
            writeln!(ctx.out, "{lid}: revoked (refund)")?;
            Ok(())
        }
        LicenceCommand::RotateKey { lid } => {
            let licence = find_licence(conn, lid).await?;
            ensure!(
                licence.status != "revoked" && licence.key_blocked_at.is_none(),
                "{lid} is revoked or its key is blocked: a new key would activate nothing"
            );
            let new_key = key::generate()?;
            let version =
                licences::replace_key(&mut *conn, licence.id, &new_key.hash, &new_key.hint).await?;
            audit::record(
                &mut *conn,
                &ctx.actor,
                "licence.rotate-key",
                Some(licence.id),
                &json!({ "key_version": version }),
                ctx.now,
            )
            .await?;
            writeln!(
                ctx.out,
                "{lid}: new key (version {version}); the old one no longer activates"
            )?;
            writeln!(ctx.out, "key  {}", new_key.display)?;
            writeln!(ctx.out, "     shown once: it is not stored")?;
            Ok(())
        }
    }
}

/// A date (midnight UTC at its start) or an RFC 3339 time.
fn parse_until(text: &str) -> anyhow::Result<OffsetDateTime> {
    if let Ok(at) = parse_rfc3339(text) {
        return Ok(at);
    }
    let date = || -> Option<time::Date> {
        let mut parts = text.split('-');
        let year = parts.next().filter(|y| y.len() == 4)?.parse().ok()?;
        let month = parts.next().filter(|m| m.len() == 2)?.parse::<u8>().ok()?;
        let day = parts.next().filter(|d| d.len() == 2)?.parse().ok()?;
        if parts.next().is_some() {
            return None;
        }
        time::Date::from_calendar_date(year, time::Month::try_from(month).ok()?, day).ok()
    };
    let date = date().with_context(|| {
        format!("--until `{text}` is neither a date (2027-01-01) nor an RFC 3339 time")
    })?;
    Ok(date.midnight().assume_utc())
}

async fn find_licence(conn: &mut PgConnection, lid: &str) -> anyhow::Result<LicenceRow> {
    licences::find_by_lid(&mut *conn, lid)
        .await?
        .with_context(|| format!("no licence {lid}"))
}

async fn user_by_email(conn: &mut PgConnection, email: &str) -> anyhow::Result<Uuid> {
    users::id_by_email(&mut *conn, email)
        .await?
        .context("no user with this e-mail address")
}

async fn comp(
    plan_id: &str,
    user: Option<&str>,
    until: Option<&str>,
    note: Option<&str>,
    conn: &mut PgConnection,
    ctx: &mut Context<'_>,
) -> anyhow::Result<()> {
    let plan = plans::find(&mut *conn, plan_id)
        .await?
        .with_context(|| format!("no plan `{plan_id}`: run `devtab-api admin plans sync` first"))?;
    let seats = plan
        .seats
        .with_context(|| format!("plan `{plan_id}` has no seats (a free plan)"))?;
    let user_id = match user {
        Some(email) => Some(user_by_email(conn, email).await?),
        None => None,
    };
    let paid_until = until.map(parse_until).transpose()?;
    if let Some(end) = paid_until {
        ensure!(end > ctx.now, "--until {end} has passed");
    }
    if let Some(note) = note {
        ensure!(
            note.chars().count() <= 500,
            "--note is longer than 500 characters"
        );
    }
    let lid = key::new_lid()?;
    let new_key = key::generate()?;
    let id = licences::insert(
        &mut *conn,
        &NewLicence {
            lid: &lid,
            user_id,
            customer_id: None,
            plan_id,
            kind: "complimentary",
            seats,
            members: 1,
            paid_until,
            cancel_at_period_end: false,
            provider: None,
            provider_subscription_id: None,
            provider_order_id: None,
            key_hash: &new_key.hash,
            key_hint: &new_key.hint,
            note,
        },
    )
    .await?;
    audit::record(
        &mut *conn,
        &ctx.actor,
        "licence.comp",
        Some(id),
        &json!({
            "plan": plan_id,
            "user": user_id,
            "until": paid_until.map(rfc3339),
            "note": note.is_some(),
        }),
        ctx.now,
    )
    .await?;
    writeln!(ctx.out, "lid  {lid}")?;
    writeln!(ctx.out, "key  {}", new_key.display)?;
    writeln!(ctx.out, "     shown once: it is not stored")?;
    Ok(())
}

fn when(at: Option<OffsetDateTime>) -> String {
    at.map_or_else(|| "-".to_owned(), |t| rfc3339(t).replace('T', " "))
}

async fn show(target: &str, conn: &mut PgConnection, ctx: &mut Context<'_>) -> anyhow::Result<()> {
    let found = if target.starts_with("lic_") {
        vec![find_licence(conn, target).await?]
    } else if target.contains('@') {
        let user_id = user_by_email(conn, target).await?;
        let found = licences::of_user(&mut *conn, user_id).await?;
        if found.is_empty() {
            writeln!(ctx.out, "user {user_id}: no licences")?;
        }
        found
    } else {
        bail!("name a licence (lic_…) or an account's e-mail address");
    };
    for licence in found {
        let list = installations::of_licence(&mut *conn, licence.id).await?;
        let recent = audit::of_licence(&mut *conn, licence.id, 10).await?;
        ctx.out
            .write_all(describe_licence(&licence, &list, &recent)?.as_bytes())?;
    }
    Ok(())
}

/// What `licence show` prints of one licence: never the key, only its hint,
/// and only the first four characters of an installation id.
fn describe_licence(
    licence: &LicenceRow,
    list: &[installations::InstallationRow],
    recent: &[audit::AuditRow],
) -> Result<String, std::fmt::Error> {
    let in_brackets = |text: Option<&str>| text.map(|t| format!(" ({t})")).unwrap_or_default();
    let or_dash = |id: Option<Uuid>| id.map_or("-".to_owned(), |id| id.to_string());
    let active = list.iter().filter(|i| i.status == "active").count();
    let term = licence
        .term
        .as_deref()
        .filter(|_| licence.kind == "subscription")
        .map(|t| format!(", {t}"))
        .unwrap_or_default();
    let mut text = String::new();
    writeln!(text, "licence {}", licence.lid)?;
    writeln!(
        text,
        "  plan          {} ({}{term})",
        licence.plan_id, licence.kind
    )?;
    writeln!(
        text,
        "  status        {}{}",
        licence.status,
        in_brackets(licence.revoke_reason.as_deref())
    )?;
    writeln!(text, "  seats         {} ({active} active)", licence.seats)?;
    writeln!(text, "  paid until    {}", when(licence.paid_until))?;
    if licence.kind == "subscription" {
        writeln!(text, "  renews        {}", !licence.cancel_at_period_end)?;
    }
    writeln!(
        text,
        "  key           DTD-…-{} (version {})",
        licence.key_hint, licence.key_version
    )?;
    writeln!(text, "  key blocked   {}", when(licence.key_blocked_at))?;
    writeln!(text, "  user          {}", or_dash(licence.user_id))?;
    writeln!(text, "  customer      {}", or_dash(licence.customer_id))?;
    writeln!(text, "  created       {}", when(Some(licence.created_at)))?;
    if let Some(note) = &licence.note {
        writeln!(text, "  note          {note}")?;
    }
    writeln!(text, "  installations")?;
    if list.is_empty() {
        writeln!(text, "    none")?;
    }
    for i in list {
        writeln!(
            text,
            "    {}  {}…  {}{}  activated {}  last seen {}",
            i.id,
            crate::licence::wire::short(&i.inst),
            i.status,
            in_brackets(i.released_reason.as_deref()),
            when(Some(i.activated_at)),
            when(Some(i.last_seen_at)),
        )?;
    }
    writeln!(text, "  recent administrator actions")?;
    if recent.is_empty() {
        writeln!(text, "    none")?;
    }
    for entry in recent {
        writeln!(
            text,
            "    {}  {}  {}",
            when(Some(entry.at)),
            entry.actor,
            entry.action
        )?;
    }
    Ok(text)
}

async fn user_status(
    email: &str,
    status: &str,
    conn: &mut PgConnection,
    ctx: &mut Context<'_>,
) -> anyhow::Result<()> {
    let user_id = user_by_email(conn, email).await?;
    ensure!(
        users::set_status(&mut *conn, user_id, status).await?,
        "user {user_id} has no row in app.users"
    );
    let action = if status == "blocked" {
        "user.block"
    } else {
        "user.unblock"
    };
    audit::record(
        &mut *conn,
        &ctx.actor,
        action,
        None,
        &json!({ "user": user_id }),
        ctx.now,
    )
    .await?;
    writeln!(ctx.out, "user {user_id}: {status}")?;
    Ok(())
}

async fn release(id: Uuid, conn: &mut PgConnection, ctx: &mut Context<'_>) -> anyhow::Result<()> {
    let licence_id = installations::release(&mut *conn, id, "admin", ctx.now)
        .await?
        .with_context(|| format!("no active installation {id}"))?;
    audit::record(
        &mut *conn,
        &ctx.actor,
        "installation.release",
        Some(licence_id),
        &json!({ "installation": id }),
        ctx.now,
    )
    .await?;
    writeln!(ctx.out, "installation {id}: released; its seat is free")?;
    Ok(())
}

/// `keys generate`: writes the private key into a new file (mode 600) and
/// prints the public entry for config/key-plan.json.
pub fn keys_generate(
    kid: Option<&str>,
    test: bool,
    out_path: &Path,
    entry_out: Option<&Path>,
    out: &mut dyn Write,
) -> anyhow::Result<()> {
    let (pem, entry) = signer::generate(kid, test)?;
    if let Some(entry_path) = entry_out {
        ensure!(
            !entry_path.exists(),
            "{} exists already",
            entry_path.display()
        );
    }
    create_new(out_path, 0o600, pem.as_bytes())?;
    if let Some(entry_path) = entry_out {
        create_new(
            entry_path,
            0o644,
            format!("{}\n", serde_json::to_string(&entry)?).as_bytes(),
        )?;
        writeln!(out, "public entry: {}", entry_path.display())?;
    }
    writeln!(
        out,
        "private key: {} (kid {})",
        out_path.display(),
        entry.kid
    )?;
    writeln!(
        out,
        "the public entry for config/key-plan.json (add \"status\"):"
    )?;
    writeln!(out, "{}", serde_json::to_string_pretty(&entry)?)?;
    if !test {
        writeln!(
            out,
            "keep the private key off this repository; it signs once a list signed by a root \
             names it current"
        )?;
    }
    Ok(())
}

/// `keys check`: the server's key and list against the trusted roots, as
/// `serve` checks them at start.
pub fn keys_check(
    env: Env,
    key_file: Option<&Path>,
    kid: Option<&str>,
    list_file: Option<&Path>,
    dev_roots: Option<&Path>,
    now: OffsetDateTime,
    out: &mut dyn Write,
) -> anyhow::Result<()> {
    let (Some(key_file), Some(kid)) = (key_file, kid) else {
        bail!("set DEVTAB_SIGNING_KEY_FILE and DEVTAB_SIGNING_KID");
    };
    let Some(list_file) = list_file else {
        bail!("set DEVTAB_KEY_LIST_FILE");
    };
    let signer = Signer::load(kid, key_file)?;
    let (_, warnings) = keylist::start_check(&signer, list_file, env, dev_roots, now, false)?;
    for warning in warnings {
        writeln!(out, "warning: {warning}")?;
    }
    writeln!(
        out,
        "signing key `{kid}` is the current key of the key list and may sign now"
    )?;
    Ok(())
}

/// `keys draft`: the payload to sign, from a plan, into a new file.
pub fn keys_draft(
    plan: &Path,
    days: u32,
    out_path: &Path,
    now: OffsetDateTime,
    out: &mut dyn Write,
) -> anyhow::Result<()> {
    let text =
        std::fs::read_to_string(plan).with_context(|| format!("reading {}", plan.display()))?;
    let payload = keylist::draft(&text, now, days).with_context(|| plan.display().to_string())?;
    create_new(
        out_path,
        0o644,
        format!("{}\n", serde_json::to_string_pretty(&payload)?).as_bytes(),
    )?;
    let list = keylist::check_payload(&payload).map_err(|(_, why)| anyhow::anyhow!(why))?;
    writeln!(out, "draft: {}", out_path.display())?;
    write!(out, "{}", keylist::summary(&list, "(not signed yet)", now))?;
    writeln!(
        out,
        "sign it offline: script/licence-root sign {} --root <root.pem> --kid <root kid> --out <list.jws>",
        out_path.display()
    )?;
    Ok(())
}

/// `keys show`: a list verified against the trusted roots, printed.
pub fn keys_show(
    env: Env,
    file: &Path,
    dev_roots: Option<&Path>,
    now: OffsetDateTime,
    out: &mut dyn Write,
) -> anyhow::Result<()> {
    let roots = Roots::trusted(env, dev_roots)?;
    let text = keylist::read_list(file)?;
    let list = keylist::verify_explained(&text, &roots).map_err(|(refusal, why)| {
        anyhow::anyhow!("{} is refused ({refusal}): {why}", file.display())
    })?;
    let root = keylist::signed_by(&text).unwrap_or_default();
    write!(out, "{}", keylist::summary(&list, &root, now))?;
    Ok(())
}

/// The real providers the configuration names, for `plans sync`: Stripe's
/// with its key read from its file.
pub fn providers(config: &Config) -> anyhow::Result<Vec<Box<dyn PaymentProvider>>> {
    let mut providers: Vec<Box<dyn PaymentProvider>> = Vec::new();
    if let Some(settings) = &config.stripe {
        providers.push(Box::new(StripeProvider::connect(settings.clone())?));
    }
    Ok(providers)
}

/// `admin stripe check`: the settings, the secrets, and every Stripe price
/// of `file` found at Stripe.
pub async fn stripe_check(config: &Config, file: &Path, out: &mut dyn Write) -> anyhow::Result<()> {
    let Some(settings) = &config.stripe else {
        bail!("DEVTAB_PAYMENTS is not `stripe`: nothing to check");
    };
    writeln!(out, "mode:             {}", settings.mode)?;
    writeln!(
        out,
        "seller:           {}",
        if settings.managed_payments {
            "Stripe (Managed Payments)"
        } else if settings.automatic_tax {
            "the account (Stripe Tax on)"
        } else {
            "the account (no Stripe Tax)"
        }
    )?;
    writeln!(
        out,
        "checkout:         {}",
        match settings.checkout_ui {
            CheckoutUi::Hosted => "hosted page",
            CheckoutUi::Embedded => "embedded form",
        }
    )?;
    writeln!(
        out,
        "api:              {} ({})",
        settings.api_url, settings.api_version
    )?;
    let stripe = StripeProvider::connect(settings.clone())?;
    writeln!(
        out,
        "api key:          {} (restricted, {})",
        settings.api_key_file.display(),
        settings.mode
    )?;
    match &settings.webhook_secret_file {
        Some(path) => {
            WebhookSecret::read(path)?;
            writeln!(out, "webhook secret:   {}", path.display())?;
        }
        None => writeln!(
            out,
            "webhook secret:   not set: `serve` refuses to start without \
             DEVTAB_PAYMENTS_WEBHOOK_SECRET_FILE"
        )?,
    }
    let wanted = plans_file::read(file)?;
    let named = wanted
        .plans
        .iter()
        .flat_map(|entry| &entry.prices)
        .filter(|price| price.provider == stripe::ID)
        .count();
    if named == 0 {
        writeln!(
            out,
            "prices:           {} names no Stripe price",
            file.display()
        )?;
        return Ok(());
    }
    let prices = plans_sync::resolve_prices(&wanted, &[&stripe]).await?;
    for price in prices.iter().filter(|p| p.provider == stripe::ID) {
        writeln!(
            out,
            "price:            {} → {} {} {}",
            price.plan_id, price.provider_price_id, price.amount_minor, price.currency
        )?;
    }
    Ok(())
}

/// `admin stripe portal [--apply]`: this store's customer portal
/// configuration, made or updated with the plans file's personal
/// subscription plans, and the setting that names it.
pub async fn stripe_portal(
    config: &Config,
    file: &Path,
    apply: bool,
    out: &mut dyn Write,
) -> anyhow::Result<()> {
    let Some(settings) = &config.stripe else {
        bail!("DEVTAB_PAYMENTS is not `stripe`: there is no portal");
    };
    let stripe = StripeProvider::connect(settings.clone())?;
    // The personal subscription plans and their Stripe prices alone: what
    // else the file sells is not for the portal.
    let mut wanted = plans_file::read(file)?;
    wanted
        .plans
        .retain(|entry| entry.plan.kind == "subscription" && entry.plan.min_members.is_none());
    for entry in &mut wanted.plans {
        entry.prices.retain(|price| price.provider == stripe::ID);
    }
    let prices: Vec<String> = plans_sync::resolve_prices(&wanted, &[&stripe])
        .await?
        .into_iter()
        .map(|price| price.provider_price_id)
        .collect();
    let Some(first) = prices.first() else {
        bail!(
            "{} names no Stripe price of a personal subscription plan",
            file.display()
        );
    };
    let product = stripe.product_of(first).await?;
    for price in &prices {
        // Stripe moves a subscription to a shorter period at the period's
        // end only within one product.
        anyhow::ensure!(
            stripe.product_of(price).await? == product,
            "price {price} is of another product than {first}: the personal plans are one product"
        );
    }
    let existing = stripe.portal_configuration().await?;
    writeln!(out, "mode:             {}", settings.mode)?;
    writeln!(out, "product:          {product}")?;
    writeln!(out, "prices:           {}", prices.join(", "))?;
    if !apply {
        writeln!(
            out,
            "dry run: --apply would {}",
            existing.map_or_else(
                || "create the configuration".to_owned(),
                |id| format!("update {id}")
            )
        )?;
        return Ok(());
    }
    let plans = PortalPlans { product, prices };
    let id = stripe
        .put_portal_configuration(existing.as_deref(), &config.catalogue().site_url, &plans)
        .await?;
    writeln!(out, "DEVTAB_STRIPE_PORTAL_CONFIGURATION={id}")?;
    Ok(())
}

/// `admin mail templates [--apply] [--overwrite] [--only …]`: how each of
/// the panel's letters stands to ours (`mail::panel`), the writes that
/// `apply` allows, and the mapping for `DEVTAB_MAIL_LISTMONK_TEMPLATES`.
/// Without `apply`, reads only.
pub async fn mail_templates(
    config: &Config,
    args: &TemplatesArgs,
    out: &mut dyn Write,
) -> anyhow::Result<()> {
    let keys: Vec<String> = templates::keys()
        .into_iter()
        .map(|(kind, locale)| format!("{kind}.{locale}"))
        .collect();
    if let Some(unknown) = args.only.iter().find(|key| !keys.contains(key)) {
        bail!(
            "--only {unknown}: no such letter; the letters are {}",
            keys.join(", ")
        );
    }
    let settings = match &config.mail {
        MailSettings::Listmonk(settings) => Some(settings),
        _ if args.apply => bail!(
            "--apply needs DEVTAB_MAIL=listmonk with DEVTAB_MAIL_LISTMONK_URL, _API_USER and \
             _API_TOKEN_FILE"
        ),
        _ => None,
    };
    let instance = settings.map(Listmonk::connect).transpose()?;
    let stored = if let Some(listmonk) = &instance {
        listmonk.tx_templates().await?
    } else {
        writeln!(
            out,
            "DEVTAB_MAIL names no listmonk: nothing to compare the letters with"
        )?;
        BTreeMap::default()
    };

    let mut letters = panel::compare(stored)?;
    let mut counts: BTreeMap<&str, usize> = BTreeMap::new();
    let mut kept = Vec::new();
    for letter in &mut letters {
        let key = letter.template.key();
        if !args.only.is_empty() && !args.only.contains(&key) {
            continue;
        }
        let written = letter.standing.is_written(args.overwrite);
        if let (Some(listmonk), true, true) = (&instance, args.apply, written) {
            let Template { name, subject, .. } = &letter.template;
            let body = letter.template.marked();
            letter.id = Some(
                listmonk
                    .put_tx_template(letter.id, name, subject, &body)
                    .await?,
            );
        }
        let verb = letter.standing.verb(args.apply, args.overwrite);
        *counts.entry(verb).or_default() += 1;
        if verb.ends_with("kept") {
            kept.push(key);
        }
        writeln!(
            out,
            "{verb:<15} {}{}: {}",
            letter.template.name,
            letter.id.map(|id| format!(" #{id}")).unwrap_or_default(),
            letter.why()
        )?;
        for line in letter.difference() {
            writeln!(out, "    {line}")?;
        }
    }

    let counts: Vec<String> = counts
        .iter()
        .map(|(verb, n)| format!("{n} {verb}"))
        .collect();
    writeln!(out, "release {}: {}", versions::RELEASE, counts.join("; "))?;
    if !kept.is_empty() {
        writeln!(
            out,
            "kept: {0}. `-` is the panel's line, `+` ours. To keep an edit, copy it into \
             mail/listmonk/; to write ours over it: --apply --overwrite --only {0}",
            kept.join(",")
        )?;
    }
    if let Some(settings) = settings {
        mail_mapping(settings, &letters, out)?;
    }
    if !args.apply {
        writeln!(out, "dry run: nothing changed; --apply writes")?;
    }
    Ok(())
}

/// The setting that sends each letter with the template of its name, once
/// the panel has them all, and the letters sent with another one now.
fn mail_mapping(
    settings: &ListmonkSettings,
    letters: &[Letter],
    out: &mut dyn Write,
) -> anyhow::Result<()> {
    let another = panel::sent_with_another(settings, letters);
    if !another.is_empty() {
        writeln!(
            out,
            "DEVTAB_MAIL_LISTMONK_TEMPLATES sends these with another template than the one of \
             their name: {}",
            another.join(",")
        )?;
    }
    let mapping: Option<Vec<String>> = letters
        .iter()
        .map(|letter| Some(format!("{}={}", letter.template.key(), letter.id?)))
        .collect();
    if let Some(mapping) = mapping {
        writeln!(out, "DEVTAB_MAIL_LISTMONK_TEMPLATES={}", mapping.join(","))?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn until_takes_a_date_or_a_time() {
        assert_eq!(
            rfc3339(parse_until("2027-01-01").unwrap()),
            "2027-01-01T00:00:00Z"
        );
        assert_eq!(
            rfc3339(parse_until("2027-01-01T12:30:00+02:00").unwrap()),
            "2027-01-01T10:30:00Z"
        );
        assert!(parse_until("next year").is_err());
        assert!(parse_until("2027-02-30").is_err());
        assert!(parse_until("2027-1-1").is_err());
    }
}
