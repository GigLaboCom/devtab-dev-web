//! The queue's worker: runs the jobs of `app.jobs` as they come due, one per
//! transaction, each in a savepoint so that a failed job leaves nothing but
//! the record of its failure. A webhook wakes it at once; otherwise it looks
//! every few seconds.
//!
//! A job that fails is tried again after 1, 5 and 30 minutes, then 2, 6 and
//! 24 hours; then, or at once when trying again cannot help, it is given up
//! and logged as an error (an alarm). The same holds for a mail: a provider's
//! refusal gives it up at once, an outage retries it.

use std::time::Duration as StdDuration;

use serde_json::Value;
use sqlx::{Connection as _, PgConnection};
use time::{Duration, OffsetDateTime};
use tokio::sync::watch;
use tokio::task::JoinHandle;

use crate::mail::{MailError, compose};
use crate::payments::biz::{self, BIZ_EVENT};
use crate::payments::check::{self, Paid};
use crate::payments::process::{self, CANCEL_SUBSCRIPTION, ProcessError};
use crate::state::AppState;
use crate::store::{events, jobs, licences};

/// Processing a stored provider event: `{"event": <provider_events.id>}`.
pub const PROCESS_EVENT: &str = "process_event";

/// Checking that a paid payment has its licence, two minutes after the
/// event that said it was paid: `{"subscription": "sub_…"}` or
/// `{"checkout": <uuid>, "session": "cs_…"}` (`crate::payments::check`).
pub const PAYMENT_CHECK: &str = "payment_check";

/// How long after a payment's event its check runs.
pub const PAYMENT_CHECK_AFTER: Duration = Duration::minutes(2);

/// A mail of a kind to a user or a team member, in a language, with record
/// ids (`crate::mail::queue`); run only when a mailer is configured
/// (`DEVTAB_MAIL`), otherwise it waits in the queue.
pub use crate::mail::queue::MAIL;

/// The kinds of jobs this worker runs now; a job of any other kind waits.
pub fn runs(state: &AppState) -> Vec<&'static str> {
    let mut kinds = vec![PROCESS_EVENT, PAYMENT_CHECK, CANCEL_SUBSCRIPTION, BIZ_EVENT];
    if state.mailer.is_some() {
        kinds.push(MAIL);
    }
    kinds
}

/// How often the worker looks for due jobs when nothing wakes it.
pub const POLL: StdDuration = StdDuration::from_secs(5);

/// The pauses before each retry of a failed job.
pub const RETRIES: [Duration; 6] = [
    Duration::minutes(1),
    Duration::minutes(5),
    Duration::minutes(30),
    Duration::hours(2),
    Duration::hours(6),
    Duration::hours(24),
];

/// At most this many jobs per run, so that a long queue does not starve the
/// stop signal.
const MAX_PER_RUN: usize = 100;

/// Runs the jobs due now, by the state's clock; how many ran.
pub async fn run_due(state: &AppState) -> Result<usize, sqlx::Error> {
    let mut ran = 0;
    let kinds = runs(state);
    while ran < MAX_PER_RUN {
        let now = state.clock.now();
        let mut tx = state.store.pool().begin().await?;
        let Some(job) = jobs::claim_due(&mut *tx, now, 1, &kinds)
            .await?
            .into_iter()
            .next()
        else {
            tx.rollback().await?;
            break;
        };
        let line = run_one(state, &mut tx, &job, now).await?;
        tx.commit().await?;
        // Only once the job is committed as done, so that none is written twice.
        if let Some(line) = line {
            biz::write(&line);
        }
        ran += 1;
    }
    Ok(ran)
}

/// Runs one job in a savepoint; the business event's line to write once the
/// caller's transaction commits.
async fn run_one(
    state: &AppState,
    conn: &mut PgConnection,
    job: &jobs::JobRow,
    now: OffsetDateTime,
) -> Result<Option<String>, sqlx::Error> {
    let mut savepoint = conn.begin().await?;
    let result = match job.kind.as_str() {
        PROCESS_EVENT => process_event(state, &mut savepoint, &job.payload, now)
            .await
            .map(|()| None),
        BIZ_EVENT => biz_event(&mut savepoint, &job.payload).await,
        PAYMENT_CHECK => payment_check(state, &mut savepoint, &job.payload, now)
            .await
            .map(|()| None),
        CANCEL_SUBSCRIPTION => cancel_subscription(state, &mut savepoint, &job.payload)
            .await
            .map(|()| None),
        MAIL => send_mail(state, &mut savepoint, job, now)
            .await
            .map(|()| None),
        other => Err(ProcessError::Permanent(format!(
            "unknown job kind `{other}`"
        ))),
    };
    match result {
        Ok(line) => {
            savepoint.commit().await?;
            jobs::complete(&mut *conn, job.id, now).await?;
            Ok(line)
        }
        Err(err) => {
            savepoint.rollback().await?;
            let attempt = usize::try_from(job.attempts).unwrap_or(usize::MAX);
            let retry = match &err {
                ProcessError::Retry(_) => RETRIES.get(attempt).copied(),
                ProcessError::Permanent(_) => None,
            };
            let message = err.to_string();
            if let Some(pause) = retry {
                tracing::warn!(job = job.id, kind = %job.kind, attempt = attempt + 1, error = %message, "job failed, will retry");
                jobs::fail(&mut *conn, job.id, &message, now + pause).await?;
            } else {
                tracing::error!(job = job.id, kind = %job.kind, attempt = attempt + 1, error = %message, "job failed for good");
                jobs::give_up(&mut *conn, job.id, &message, now).await?;
            }
            if job.kind == PROCESS_EVENT
                && let Some(event) = job.payload.get("event").and_then(Value::as_i64)
            {
                let outcome = if retry.is_some() { "retry" } else { "failed" };
                if retry.is_some() {
                    tracing::warn!(event, outcome, attempt = attempt + 1, "payment_outcome");
                } else {
                    tracing::error!(event, outcome, attempt = attempt + 1, "payment_outcome");
                }
                events::fail(&mut *conn, event, &message, retry.is_none()).await?;
            }
            Ok(None)
        }
    }
}

/// Processes a stored event.
async fn process_event(
    state: &AppState,
    conn: &mut PgConnection,
    payload: &Value,
    now: OffsetDateTime,
) -> Result<(), ProcessError> {
    let id = payload
        .get("event")
        .and_then(Value::as_i64)
        .ok_or_else(|| ProcessError::Permanent("the job names no event".to_owned()))?;
    let payments = state
        .payments
        .as_ref()
        .ok_or_else(|| ProcessError::Retry("no payment provider is configured".to_owned()))?;
    let hooks = process::Hooks {
        accounts: state.accounts.as_deref(),
        schedule: &state.mail_schedule,
    };
    let (processed, report) =
        process::process_event_reporting(conn, &payments.stripe, &hooks, id, now).await?;
    if processed != process::Processed::AlreadyDone {
        tracing::info!(
            provider = crate::payments::stripe::ID,
            event_id = %report.event_id,
            event_type = %report.event_type,
            outcome = report.outcome(&processed),
            "payment_outcome"
        );
    }
    for paid in report.checks {
        let payload = match paid {
            process::Check::Subscription(id) => serde_json::json!({ "subscription": id }),
            process::Check::Order { checkout, session } => {
                serde_json::json!({ "checkout": checkout, "session": session })
            }
        };
        jobs::enqueue(
            &mut *conn,
            PAYMENT_CHECK,
            &payload,
            now + PAYMENT_CHECK_AFTER,
        )
        .await?;
    }
    Ok(())
}

/// The line of a business event, when it still holds: none when its licence
/// is gone, or when a purchase replaced the trial that would have expired.
async fn biz_event(
    conn: &mut PgConnection,
    payload: &Value,
) -> Result<Option<String>, ProcessError> {
    let (event, id) = biz::parse(payload)
        .ok_or_else(|| ProcessError::Permanent("the job names no business event".to_owned()))?;
    let Some(licence) = licences::find_for_mail(&mut *conn, id).await? else {
        return Ok(None);
    };
    if !event.holds(&licence) {
        tracing::info!(event = event.as_str(), "business event skipped");
        return Ok(None);
    }
    Ok(licences::sale_of(&mut *conn, id)
        .await?
        .map(|sale| biz::line(event, &sale)))
}

/// Reads a `payment_check` job's payment.
fn paid_of(payload: &Value) -> Option<Paid> {
    let text = |name: &str| payload.get(name).and_then(Value::as_str).map(str::to_owned);
    if let Some(id) = text("subscription") {
        return Some(Paid::Subscription(id));
    }
    Some(Paid::Order {
        checkout: text("checkout").and_then(|id| uuid::Uuid::parse_str(&id).ok())?,
        session: text("session")?,
    })
}

/// Checks that a paid payment has its licence; money without one is logged
/// as an alarm, and the job is done either way (repeating cannot help).
async fn payment_check(
    state: &AppState,
    conn: &mut PgConnection,
    payload: &Value,
    now: OffsetDateTime,
) -> Result<(), ProcessError> {
    let paid = paid_of(payload)
        .ok_or_else(|| ProcessError::Permanent("the job names no payment".to_owned()))?;
    let payments = state
        .payments
        .as_ref()
        .ok_or_else(|| ProcessError::Retry("no payment provider is configured".to_owned()))?;
    let hooks = process::Hooks {
        accounts: state.accounts.as_deref(),
        schedule: &state.mail_schedule,
    };
    let verdict = check::check(conn, &payments.stripe, &hooks, &paid, now).await?;
    check::log_check(crate::payments::stripe::ID, PAYMENT_CHECK, &paid, verdict);
    Ok(())
}

/// Cancels, at the provider, the subscription a licence's lifetime plan
/// replaced. Cancelled already is done; a refusal is tried again too, since
/// what it leaves running would charge the buyer.
async fn cancel_subscription(
    state: &AppState,
    conn: &mut PgConnection,
    payload: &Value,
) -> Result<(), ProcessError> {
    let licence = payload
        .get("licence")
        .and_then(Value::as_str)
        .and_then(|id| uuid::Uuid::parse_str(id).ok())
        .ok_or_else(|| ProcessError::Permanent("the job names no licence".to_owned()))?;
    let payments = state
        .payments
        .as_ref()
        .ok_or_else(|| ProcessError::Retry("no payment provider is configured".to_owned()))?;
    let Some(subscription) = licences::replaced_subscription(&mut *conn, licence).await? else {
        return Err(ProcessError::Permanent(format!(
            "licence {licence} is no lifetime plan that replaced a subscription"
        )));
    };
    let cancelled = payments
        .stripe
        .cancel_subscription(&subscription)
        .await
        .map_err(|err| ProcessError::Retry(err.to_string()))?;
    tracing::info!(
        provider = crate::payments::stripe::ID,
        subscription,
        cancelled,
        "the subscription the lifetime plan replaced is cancelled"
    );
    Ok(())
}

/// Sends a due mail, or skips it when its reason has gone
/// (`crate::mail::compose`). Sent at least once: a mail sent just before the
/// transaction failed would go again at the retry.
async fn send_mail(
    state: &AppState,
    conn: &mut PgConnection,
    job: &jobs::JobRow,
    now: OffsetDateTime,
) -> Result<(), ProcessError> {
    let mailer = state
        .mailer
        .as_ref()
        .ok_or_else(|| ProcessError::Retry("no mailer is configured".to_owned()))?;
    let composed = compose::compose(
        conn,
        &job.payload,
        &state.catalogue.site_url,
        state.mail_schedule.owner_address.as_deref(),
        now,
    )
    .await
    .map_err(mail_error)?;
    match composed {
        compose::Composed::Skip(reason) => {
            tracing::info!(job = job.id, reason, "mail skipped");
            Ok(())
        }
        compose::Composed::Send(mail) => {
            mailer.send(&mail).await.map_err(mail_error)?;
            tracing::info!(job = job.id, kind = %mail.kind, locale = %mail.locale, provider = mailer.name(), "mail sent");
            Ok(())
        }
    }
}

fn mail_error(err: MailError) -> ProcessError {
    match err {
        MailError::Retry(message) => ProcessError::Retry(message),
        MailError::Permanent(message) => ProcessError::Permanent(message),
    }
}

/// Runs [`run_due`] whenever the state's wake-up is notified, every
/// [`POLL`] otherwise, until `stop` changes.
pub fn spawn(state: AppState, mut stop: watch::Receiver<()>) -> JoinHandle<()> {
    tokio::spawn(async move {
        loop {
            if let Err(err) = run_due(&state).await {
                tracing::warn!(error = %err, "running due jobs failed");
            }
            tokio::select! {
                () = state.wake.notified() => {}
                () = tokio::time::sleep(POLL) => {}
                _ = stop.changed() => break,
            }
        }
    })
}
