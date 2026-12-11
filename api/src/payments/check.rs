//! The checks from money to licence (`backend.md` §7.3): a paid payment must
//! have its licence. The direct reconcile goes from our licences and cannot
//! see a payment we never heard of; these go the other way.
//!
//! - `payment_check`, a job queued two minutes after an event that says
//!   money was taken (a paid invoice, a completed checkout): the payment's
//!   licence is there and covers the paid period.
//! - `reconcile_payments`, once a day: every payment of this store in
//!   `[now − 3 days, now − 3 hours]` (the window starts late so that events
//!   still on their way are not caught) gets the same check.
//! - `reconcile_daily`, once a day: every active subscription licence whose
//!   paid period ended more than two days ago is read again and reconciled,
//!   which closes webhooks missed for longer than the provider retries.
//!
//! A check repairs nothing itself but by processing the payment once more,
//! as an event would; money without a licence after that is an alarm, a
//! `payment_outcome` line with `paid-without-licence` at level error, for an
//! administrator to settle (`admin licence comp` or a refund).

use sqlx::PgConnection;
use time::OffsetDateTime;
use uuid::Uuid;

use super::biz;
use super::process::{self, Hooks, LicenceChange, ProcessError};
use super::{EventSource, SubscriptionStatus};
use crate::store::licences;

/// What a check found.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Verdict {
    /// The payment has its licence.
    Covered,
    /// It had none, or one behind the paid period; processing it again
    /// brought it in line (a missed event).
    Repaired,
    /// Paid, and still no licence: an alarm.
    PaidWithoutLicence,
    /// Not paid (yet), or not of this store: nothing to check.
    NothingDue,
}

impl Verdict {
    /// The `outcome` of the `payment_outcome` line.
    pub fn outcome(self) -> &'static str {
        match self {
            Self::Covered | Self::NothingDue => "unchanged",
            Self::Repaired => "repaired",
            Self::PaidWithoutLicence => "paid-without-licence",
        }
    }
}

/// A payment the provider reports as paid.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Paid {
    /// A subscription's invoice.
    Subscription(String),
    /// A one-time checkout of ours.
    Order { checkout: Uuid, session: String },
}

impl From<process::Check> for Paid {
    fn from(check: process::Check) -> Self {
        match check {
            process::Check::Subscription(id) => Self::Subscription(id),
            process::Check::Order { checkout, session } => Self::Order { checkout, session },
        }
    }
}

/// Checks one paid payment in the caller's transaction.
pub async fn check(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    paid: &Paid,
    now: OffsetDateTime,
) -> Result<Verdict, ProcessError> {
    match paid {
        Paid::Subscription(id) => check_subscription(conn, source, hooks, id, now).await,
        Paid::Order { checkout, session } => {
            check_order(conn, source, hooks, *checkout, session, now).await
        }
    }
}

/// The subscription's paid period has an active licence that reaches its
/// end (or a licence that ended or was revoked since).
async fn check_subscription(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    subscription: &str,
    now: OffsetDateTime,
) -> Result<Verdict, ProcessError> {
    let snapshot = source.subscription(subscription).await?;
    if !snapshot.ours || !snapshot.period_paid || snapshot.status != SubscriptionStatus::Active {
        return Ok(Verdict::NothingDue);
    }
    let covered = |licence: Option<&licences::SubscriptionLicence>| {
        licence.is_some_and(|l| {
            // The lifetime plan replaced the subscription.
            l.kind == "one_time"
                || l.status != "active"
                || l.paid_until
                    .is_some_and(|until| until >= snapshot.current_period_end)
        })
    };
    let provider = source.id();
    let licence =
        licences::find_by_subscription_for_update(&mut *conn, provider, subscription).await?;
    if covered(licence.as_ref()) {
        return Ok(Verdict::Covered);
    }
    match process::sync_subscription(conn, source, hooks, subscription, None, now).await {
        Ok(_) => {}
        Err(ProcessError::Permanent(why)) => {
            tracing::warn!(
                subscription,
                why,
                "processing a paid subscription again failed"
            );
        }
        Err(err) => return Err(err),
    }
    let licence =
        licences::find_by_subscription_for_update(&mut *conn, provider, subscription).await?;
    Ok(if covered(licence.as_ref()) {
        Verdict::Repaired
    } else {
        Verdict::PaidWithoutLicence
    })
}

/// A paid one-time checkout has its licence.
async fn check_order(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    checkout: Uuid,
    session: &str,
    now: OffsetDateTime,
) -> Result<Verdict, ProcessError> {
    let order = source.order(session).await?;
    let Some(order_id) = order.order.as_deref().filter(|_| order.paid) else {
        return Ok(Verdict::NothingDue);
    };
    let provider = source.id();
    if licences::find_by_order_for_update(&mut *conn, provider, order_id)
        .await?
        .is_some()
    {
        return Ok(Verdict::Covered);
    }
    match process::sync_order(conn, source, hooks, checkout, session, now).await {
        Ok(LicenceChange::Issued(_)) => return Ok(Verdict::Repaired),
        Ok(_) => {}
        Err(ProcessError::Permanent(why)) => {
            tracing::warn!(%checkout, why, "processing a paid order again failed");
        }
        Err(err) => return Err(err),
    }
    Ok(Verdict::PaidWithoutLicence)
}

/// How far back `reconcile_payments` looks, and how recent a payment it
/// leaves to its events.
pub const PAID_WINDOW: (time::Duration, time::Duration) =
    (time::Duration::days(3), time::Duration::hours(3));

/// How long after its paid period an active subscription licence is read
/// again by `reconcile_daily`.
pub const OVERDUE_AFTER: time::Duration = time::Duration::days(2);

/// What a daily task did.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Tally {
    pub checked: usize,
    pub repaired: usize,
    pub unpaid: usize,
    /// Could not be checked now (the provider or the database); tried again
    /// the next day.
    pub failed: usize,
}

/// `reconcile_payments`: checks every payment of this store in the window
/// before `now`, each in its own transaction.
pub async fn reconcile_payments(
    pool: &sqlx::PgPool,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    now: OffsetDateTime,
) -> Result<Tally, ProcessError> {
    let (back, recent) = PAID_WINDOW;
    let paid = source.paid_between(now - back, now - recent).await?;
    let mut tally = Tally::default();
    for payment in paid {
        let mut tx = pool.begin().await?;
        match check(&mut tx, source, hooks, &payment, now).await {
            Ok(verdict) => {
                tx.commit().await?;
                log_check(source.id(), "reconcile_payments", &payment, verdict);
                tally.checked += 1;
                tally.repaired += usize::from(verdict == Verdict::Repaired);
                tally.unpaid += usize::from(verdict == Verdict::PaidWithoutLicence);
            }
            Err(err) => {
                tracing::warn!(error = %err, "reconcile_payments: a payment could not be checked");
                tally.failed += 1;
            }
        }
    }
    Ok(tally)
}

/// `reconcile_daily`: every active subscription licence whose paid period
/// ended before `now` − [`OVERDUE_AFTER`] is read again and reconciled, each
/// in its own transaction.
pub async fn reconcile_daily(
    pool: &sqlx::PgPool,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    now: OffsetDateTime,
) -> Result<Tally, ProcessError> {
    let overdue = licences::overdue_subscriptions(pool, source.id(), now - OVERDUE_AFTER).await?;
    let mut tally = Tally::default();
    for subscription in overdue {
        let mut tx = pool.begin().await?;
        match process::sync_subscription(&mut tx, source, hooks, &subscription, None, now).await {
            Ok(change) => {
                tx.commit().await?;
                tally.checked += 1;
                tally.repaired += usize::from(matches!(change, LicenceChange::Updated(_)));
            }
            Err(err) => {
                tracing::warn!(error = %err, subscription, "reconcile_daily: a subscription could not be reconciled");
                tally.failed += 1;
            }
        }
    }
    Ok(tally)
}

/// Writes the `payment_outcome` line of a check: at level error, and as a
/// business event too, when money has no licence.
pub fn log_check(provider: &str, task: &str, paid: &Paid, verdict: Verdict) {
    let (subscription, checkout) = match paid {
        Paid::Subscription(id) => (Some(id.as_str()), None),
        Paid::Order { checkout, .. } => (None, Some(checkout.to_string())),
    };
    let outcome = verdict.outcome();
    if verdict == Verdict::PaidWithoutLicence {
        biz::write(&biz::access_failed(paid));
        tracing::error!(
            provider,
            event_type = task,
            outcome,
            subscription,
            checkout,
            "payment_outcome"
        );
    } else {
        tracing::info!(
            provider,
            event_type = task,
            outcome,
            subscription,
            checkout,
            "payment_outcome"
        );
    }
}
