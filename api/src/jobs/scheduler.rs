//! The periodic tasks: one tick an hour, the first right after start.
//!
//! A task runs in a transaction that first takes its advisory lock with
//! `pg_try_advisory_xact_lock`: whoever does not get it skips this tick, and
//! the lock goes away with the transaction even if the process dies.

use std::time::Duration;

use tokio::sync::watch;
use tokio::task::JoinHandle;

use super::{RECONCILE_LOCK, RELEASE_INACTIVE_LOCK};
use crate::licence::seats;
use crate::payments::check;
use crate::payments::process::Hooks;
use crate::state::AppState;
use crate::store::installations::Released;

/// How often the scheduler wakes up.
pub const TICK: Duration = Duration::from_secs(60 * 60);

/// How often the daily tasks run: every 24th tick, the first right after
/// start.
pub const DAILY_EVERY: u32 = 24;

/// What one run of a task did.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Run {
    Done(Vec<Released>),
    /// Another process holds the task's lock.
    Skipped,
}

/// Releases the seats of installations not seen for `release_after_days`
/// days, by the state's clock, under the task's advisory lock.
pub async fn release_inactive(state: &AppState) -> Result<Run, sqlx::Error> {
    let mut tx = state.store.pool().begin().await?;
    let locked = sqlx::query_scalar!(
        r#"select pg_try_advisory_xact_lock($1) as "locked!""#,
        RELEASE_INACTIVE_LOCK,
    )
    .fetch_one(&mut *tx)
    .await?;
    if !locked {
        tx.rollback().await?;
        return Ok(Run::Skipped);
    }
    let released = seats::release_inactive(&mut tx, state.clock.now(), &state.licence).await?;
    tx.commit().await?;
    Ok(Run::Done(released))
}

/// The daily payment checks, `reconcile_daily` then `reconcile_payments`,
/// under their advisory lock (held by a transaction of its own while each
/// payment is checked in its own); false when another process holds it or
/// no payment provider is configured.
pub async fn daily(state: &AppState) -> Result<bool, sqlx::Error> {
    let Some(payments) = state.payments.as_ref() else {
        return Ok(false);
    };
    let pool = state.store.pool();
    let mut lock = pool.begin().await?;
    let locked = sqlx::query_scalar!(
        r#"select pg_try_advisory_xact_lock($1) as "locked!""#,
        RECONCILE_LOCK,
    )
    .fetch_one(&mut *lock)
    .await?;
    if !locked {
        lock.rollback().await?;
        return Ok(false);
    }
    let hooks = Hooks {
        accounts: state.accounts.as_deref(),
        schedule: &state.mail_schedule,
    };
    let now = state.clock.now();
    match check::reconcile_daily(pool, &payments.stripe, &hooks, now).await {
        Ok(tally) => tracing::info!(?tally, "reconcile_daily"),
        Err(err) => tracing::warn!(error = %err, "reconcile_daily failed"),
    }
    match check::reconcile_payments(pool, &payments.stripe, &hooks, now).await {
        Ok(tally) => tracing::info!(?tally, "reconcile_payments"),
        Err(err) => tracing::warn!(error = %err, "reconcile_payments failed"),
    }
    lock.rollback().await?;
    Ok(true)
}

/// One tick: every task, each failure logged and left for the next tick.
pub async fn tick(state: &AppState) {
    match release_inactive(state).await {
        Ok(Run::Done(released)) if !released.is_empty() => {
            tracing::info!(released = released.len(), "released inactive installations");
        }
        Ok(_) => {}
        Err(err) => tracing::warn!(error = %err, "releasing inactive installations failed"),
    }
    state.limits.housekeeping();
}

/// Runs [`tick`] every [`TICK`] until `stop` changes.
pub fn spawn(state: AppState, mut stop: watch::Receiver<()>) -> JoinHandle<()> {
    tokio::spawn(async move {
        let mut interval = tokio::time::interval(TICK);
        interval.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
        let mut ticks: u32 = 0;
        loop {
            tokio::select! {
                _ = interval.tick() => {
                    tick(&state).await;
                    if ticks.is_multiple_of(DAILY_EVERY)
                        && let Err(err) = daily(&state).await
                    {
                        tracing::warn!(error = %err, "the daily payment checks failed");
                    }
                    ticks = ticks.wrapping_add(1);
                }
                _ = stop.changed() => break,
            }
        }
    })
}
