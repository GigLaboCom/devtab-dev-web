//! `process_event`: what a stored provider event changes, in the caller's
//! transaction.
//!
//! Nothing changes a licence without a verified event, and nothing is taken
//! from the event's body but ids: for each subscription it names, the
//! provider's state now is read and [`reconcile`](super::reconcile) decides.
//! Events arrive out of order and repeat; the state does not.
//!
//! Each subscription is handled under a transaction-scoped advisory lock on
//! its provider and id, taken before anything is read, so that two events of
//! one purchase processed at once (a completed checkout and its paid
//! invoice, which arrive together in either order) cannot both find no
//! licence and issue two.
//!
//! The provider account may be shared with other stores (D84): a
//! subscription that is not ours ([`SubscriptionSnapshot::ours`]) is skipped
//! before its price is looked up, and the event is `ignored`, not an alarm.
//!
//! A one-time purchase (the lifetime plan) has no subscription: a completed
//! one-time checkout of ours makes the provider's checkout be read, and once
//! it is paid a licence of kind `one_time` with no end is issued, its order
//! the provider's payment; a full refund or a lost dispute of that payment
//! revokes it. Under an advisory lock on the checkout, so that the completed
//! checkout and its delayed payment cannot both issue.
//!
//! A change of plan to the lifetime one is such a checkout too, of the
//! subscription's licence (`for_licence_id`): paid, it turns that licence
//! into the lifetime plan's, the same key and browsers, and queues the
//! cancellation of the subscription ([`CANCEL_SUBSCRIPTION`]), whose events
//! change nothing from then on: no "your subscription ended" mail, no alarm.
//!
//! A licence is issued only from one of our checkouts, to the person who
//! started it (never by an address in the event): the provider's customer is
//! tied to that person, the key is kept to be shown once, and the checkout is
//! completed.
//!
//! A guest checkout (started without an account) has no person yet: when its
//! subscription is paid, the buyer is the user of the address they typed in
//! the provider's checkout (read from the provider): the account with that
//! exact address, else the first with the same canonical inbox
//! ([`canonical_email`]: `a.b+x@gmail.com` is `ab@gmail.com`), else a new one
//! invited by mail ([`Accounts`]), never invited twice. That happens inside the subscription's lock and the job's
//! transaction, and the lookup comes first, so a job tried again after a
//! failure finds the user the first attempt invited instead of inviting
//! again. A buyer who had an account gets no invite; a `licence-added` mail
//! is queued for them instead, which waits for the mailer.

use sqlx::PgConnection;
use time::{Duration, OffsetDateTime};
use uuid::Uuid;

use super::biz::{self, BizEvent};
use super::reconcile::{Decision, LicenceState, LicenceStatus, reconcile};
use super::{
    EventSource, PaymentSnapshot, ProviderError, Signal, SubscriptionSnapshot, SubscriptionStatus,
};
use crate::accounts::{AccountError, Accounts, Invitation, canonical_email, normal_email};
use crate::licence::key;
use crate::mail::queue::{self, To};
use crate::mail::{MailKind, MailSchedule};
use crate::store::licences::{NewLicence, SubscriptionLicence};
use crate::store::{checkouts, customers, events, jobs, licences, plans, reveals, users};

/// The job that cancels the subscription a licence's lifetime plan replaced:
/// `{"licence": <uuid>}`. Tried again until the provider answers; a
/// subscription cancelled already is done.
pub const CANCEL_SUBSCRIPTION: &str = "cancel_subscription";

/// How long a new key waits to be shown.
pub const REVEAL_FOR: Duration = Duration::hours(24);

/// Why processing stopped.
#[derive(Debug, thiserror::Error)]
pub enum ProcessError {
    /// Worth trying again later: the provider or the database could not be
    /// reached.
    #[error("{0}")]
    Retry(String),
    /// Trying again cannot help; someone has to look (an alarm).
    #[error("{0}")]
    Permanent(String),
}

impl From<sqlx::Error> for ProcessError {
    fn from(err: sqlx::Error) -> Self {
        Self::Retry(format!("database: {err}"))
    }
}

impl From<ProviderError> for ProcessError {
    fn from(err: ProviderError) -> Self {
        match err {
            ProviderError::Unavailable(_) => Self::Retry(err.to_string()),
            _ => Self::Permanent(err.to_string()),
        }
    }
}

/// What processing did.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Processed {
    /// The event changed or confirmed something.
    Processed,
    /// The event means nothing to us.
    Ignored,
    /// Processed before (a repeated job).
    AlreadyDone,
}

/// What happened to one subscription's licence.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LicenceChange {
    Issued(Uuid),
    Updated(Uuid),
    Unchanged,
    /// No licence, and none due yet.
    Waiting,
    /// Not our subscription: another store's on a shared account, or one made
    /// by hand at the provider. Nothing was read or changed.
    Foreign,
}

/// What processing uses besides the provider: `accounts` invites the buyers
/// of guest checkouts (none: such a checkout waits), `schedule` says when
/// the reminders go out.
#[derive(Debug, Clone, Copy)]
pub struct Hooks<'a> {
    pub accounts: Option<&'a Accounts>,
    pub schedule: &'a MailSchedule,
}

/// A payment to check a little later: that it has its licence
/// ([`super::check`]).
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Check {
    /// A subscription whose period was paid.
    Subscription(String),
    /// A one-time checkout of ours, by the provider's checkout `session`.
    Order { checkout: Uuid, session: String },
}

/// What processing an event did, for its `payment_outcome` log line and the
/// checks to queue.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Report {
    /// The provider's id of the event (`evt_…`) and its type.
    pub event_id: String,
    pub event_type: String,
    pub changes: Vec<LicenceChange>,
    /// The licences a refund or a lost dispute revoked now (not before).
    pub revoked: Vec<Uuid>,
    pub checks: Vec<Check>,
}

impl Report {
    /// The outcome the log line names (`backend.md` §8.4): issued, updated,
    /// revoked, or nothing changed.
    pub fn outcome(&self, processed: &Processed) -> &'static str {
        if *processed == Processed::Ignored {
            "ignored"
        } else if !self.revoked.is_empty() {
            "revoked-refund"
        } else if self
            .changes
            .iter()
            .any(|c| matches!(c, LicenceChange::Issued(_)))
        {
            "licence-issued"
        } else if self
            .changes
            .iter()
            .any(|c| matches!(c, LicenceChange::Updated(_)))
        {
            "updated"
        } else {
            "unchanged"
        }
    }
}

/// Processes the stored event `id` in the caller's transaction.
pub async fn process_event(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    id: i64,
    now: OffsetDateTime,
) -> Result<Processed, ProcessError> {
    process_event_reporting(conn, source, hooks, id, now)
        .await
        .map(|(processed, _)| processed)
}

/// [`process_event`], with what it did.
pub async fn process_event_reporting(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    id: i64,
    now: OffsetDateTime,
) -> Result<(Processed, Report), ProcessError> {
    let event = events::find_for_update(&mut *conn, id)
        .await?
        .ok_or_else(|| ProcessError::Permanent(format!("no event {id}")))?;
    let mut report = Report {
        event_id: event.event_id.clone(),
        event_type: event.event_type.clone(),
        ..Report::default()
    };
    if matches!(event.status.as_str(), "processed" | "ignored") {
        return Ok((Processed::AlreadyDone, report));
    }
    if event.provider != source.id() {
        return Err(ProcessError::Permanent(format!(
            "event {id} is from {}, this server takes {}",
            event.provider,
            source.id()
        )));
    }
    let object = event
        .payload
        .as_ref()
        .and_then(|payload| payload.get("data"))
        .and_then(|data| data.get("object"))
        .ok_or_else(|| ProcessError::Permanent(format!("event {id} has no body to process")))?;
    let mut acted = false;
    for signal in source.signals(&event.event_type, object) {
        match signal {
            Signal::Ignored => {}
            Signal::CheckoutCompleted {
                checkout,
                subscription,
                ..
            } => {
                let change =
                    sync_subscription(conn, source, hooks, &subscription, Some(checkout), now)
                        .await?;
                if change != LicenceChange::Foreign {
                    acted = true;
                    report.checks.push(Check::Subscription(subscription));
                }
                report.changes.push(change);
            }
            Signal::SubscriptionChanged { subscription }
            | Signal::PaymentFailed { subscription } => {
                let change =
                    sync_subscription(conn, source, hooks, &subscription, None, now).await?;
                acted |= change != LicenceChange::Foreign;
                report.changes.push(change);
            }
            Signal::InvoicePaid { subscription } => {
                let change =
                    sync_subscription(conn, source, hooks, &subscription, None, now).await?;
                if change != LicenceChange::Foreign {
                    acted = true;
                    report.checks.push(Check::Subscription(subscription));
                }
                report.changes.push(change);
            }
            Signal::OrderCompleted { checkout, session } => {
                acted = true;
                let change = sync_order(conn, source, hooks, checkout, &session, now).await?;
                report.changes.push(change);
                report.checks.push(Check::Order { checkout, session });
            }
            Signal::Refunded { charge } => {
                acted = true;
                let payment = source.charge(&charge).await?;
                if payment.refunded_fully {
                    report
                        .revoked
                        .extend(revoke(conn, source, &payment, now).await?);
                }
            }
            Signal::DisputeClosed { dispute } => {
                acted = true;
                let payment = source.dispute(&dispute).await?;
                if payment.dispute_lost {
                    report
                        .revoked
                        .extend(revoke(conn, source, &payment, now).await?);
                }
            }
        }
    }
    let outcome = if acted {
        Processed::Processed
    } else {
        Processed::Ignored
    };
    let status = if acted { "processed" } else { "ignored" };
    events::finish(&mut *conn, id, status, now).await?;
    Ok((outcome, report))
}

/// Takes the subscription's advisory lock for the rest of the transaction.
async fn lock(
    conn: &mut PgConnection,
    provider: &str,
    subscription: &str,
) -> Result<(), sqlx::Error> {
    lock_key(conn, &format!("payments:{provider}:{subscription}")).await
}

/// Takes the advisory lock named `key` for the rest of the transaction.
async fn lock_key(conn: &mut PgConnection, key: &str) -> Result<(), sqlx::Error> {
    sqlx::query!("select pg_advisory_xact_lock(hashtextextended($1, 0))", key)
        .execute(&mut *conn)
        .await
        .map(|_| ())
}

/// Reads the subscription's state and brings its licence in line;
/// `checkout` is ours when the event names it.
pub async fn sync_subscription(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    subscription: &str,
    checkout: Option<Uuid>,
    now: OffsetDateTime,
) -> Result<LicenceChange, ProcessError> {
    let provider = source.id();
    lock(conn, provider, subscription).await?;
    let snapshot = source.subscription(subscription).await?;
    if !snapshot.ours {
        tracing::info!(
            provider,
            subscription,
            "not a subscription of this store: skipped"
        );
        return Ok(LicenceChange::Foreign);
    }
    let price = plans::find_price(&mut *conn, provider, &snapshot.price_id)
        .await?
        .ok_or_else(|| {
            ProcessError::Permanent(format!(
                "subscription {subscription} bills price {}, which no plan has",
                snapshot.price_id
            ))
        })?;
    let checkout_id = checkout.or(snapshot.checkout);
    let checkout = match checkout_id {
        Some(id) => checkouts::find_for_update(&mut *conn, id).await?,
        None => None,
    };
    let licence =
        licences::find_by_subscription_for_update(&mut *conn, provider, subscription).await?;
    if let Some(licence) = licence.as_ref().filter(|l| l.kind == "one_time") {
        // The lifetime plan replaced it: it decides nothing any more.
        if snapshot.status != SubscriptionStatus::Ended {
            queue_cancel(conn, licence.id, snapshot.current_period_end, now).await?;
        }
        return Ok(LicenceChange::Unchanged);
    }
    let before = licence.as_ref().map(state_of).transpose()?;
    let change = match (reconcile(before.as_ref(), &snapshot, now), licence) {
        (Decision::Wait, _) => LicenceChange::Waiting,
        (Decision::Issue(state), None) => {
            let checkout = checkout.ok_or_else(|| {
                ProcessError::Permanent(match checkout_id {
                    Some(id) => format!(
                        "subscription {subscription} is paid, but its checkout {id} is gone \
                         (the account was deleted?): no one to give the key to"
                    ),
                    None => format!(
                        "subscription {subscription} is paid, but names no checkout of ours"
                    ),
                })
            })?;
            let purchase = Purchase::of_subscription(&snapshot, &state);
            let id = issue_from_checkout(
                conn,
                source,
                hooks,
                &purchase,
                &checkout,
                &price.plan_id,
                now,
            )
            .await?;
            LicenceChange::Issued(id)
        }
        (decision, Some(mut licence)) => {
            let state = match decision {
                Decision::Update(state) => Some(state),
                _ => None,
            };
            // A switch of price changes the plan, and a team's size its seats,
            // whatever else changed.
            let (members, seats) = team_size(conn, &price.plan_id, snapshot.quantity).await?;
            let resized = licence.members != members || licence.seats != seats;
            let plan_moved = licence.plan_id != price.plan_id;
            let next_plan = next_plan(conn, provider, &snapshot).await?;
            let next_moved = licence.next_plan_id != next_plan;
            if state.is_none() && !plan_moved && !resized && !next_moved {
                LicenceChange::Unchanged
            } else {
                let was = licence.clone();
                if let Some(state) = state {
                    state.status.as_str().clone_into(&mut licence.status);
                    licence.paid_until = state.paid_until;
                    licence.cancel_at_period_end = state.cancel_at_period_end;
                    licence.past_due_since = state.past_due_since;
                    licence.ended_at = state.ended_at;
                }
                licence.plan_id.clone_from(&price.plan_id);
                licence.members = members;
                licence.seats = seats;
                licence.next_plan_id = next_plan;
                licences::apply_subscription(&mut *conn, &licence).await?;
                tell_of_subscription(conn, hooks.schedule, Some(&was), &licence, now).await?;
                LicenceChange::Updated(licence.id)
            }
        }
        // `Issue` only comes without a licence; `Keep` and `Update` with one.
        (_, None) => LicenceChange::Waiting,
    };
    if let Some(checkout) = checkout_id {
        complete_of_subscription(conn, checkout, change, provider, subscription, now).await?;
    }
    Ok(change)
}

/// Completes the checkout of a subscription whose licence exists, whichever
/// event came first.
async fn complete_of_subscription(
    conn: &mut PgConnection,
    checkout: Uuid,
    change: LicenceChange,
    provider: &str,
    subscription: &str,
    now: OffsetDateTime,
) -> Result<(), sqlx::Error> {
    let licence = match change {
        LicenceChange::Issued(id) | LicenceChange::Updated(id) => Some(id),
        _ => licences::find_by_subscription_for_update(&mut *conn, provider, subscription)
            .await?
            .map(|l| l.id),
    };
    if let Some(licence) = licence {
        complete_open(conn, checkout, licence, now).await?;
    }
    Ok(())
}

fn state_of(licence: &SubscriptionLicence) -> Result<LicenceState, ProcessError> {
    Ok(LicenceState {
        status: LicenceStatus::parse(&licence.status).ok_or_else(|| {
            ProcessError::Permanent(format!("licence {}: status {}", licence.id, licence.status))
        })?,
        paid_until: licence.paid_until,
        cancel_at_period_end: licence.cancel_at_period_end,
        past_due_since: licence.past_due_since,
        ended_at: licence.ended_at,
    })
}

async fn complete_open(
    conn: &mut PgConnection,
    checkout: Uuid,
    licence: Uuid,
    now: OffsetDateTime,
) -> Result<(), sqlx::Error> {
    if let Some(row) = checkouts::find_for_update(&mut *conn, checkout).await?
        && row.status == "open"
    {
        checkouts::complete(&mut *conn, checkout, licence, now).await?;
    }
    Ok(())
}

/// What a licence is issued for: a paid subscription or a paid one-time
/// order.
#[derive(Debug, Clone, Copy)]
pub struct Purchase<'a> {
    /// `subscription` or `one_time`.
    pub kind: &'a str,
    /// The provider's customer.
    pub customer: &'a str,
    pub quantity: u32,
    pub subscription: Option<&'a str>,
    pub order: Option<&'a str>,
    /// None for a one-time purchase: no end.
    pub paid_until: Option<OffsetDateTime>,
    pub cancel_at_period_end: bool,
}

impl<'a> Purchase<'a> {
    /// A paid subscription in `state`.
    fn of_subscription(snapshot: &'a SubscriptionSnapshot, state: &LicenceState) -> Self {
        Self {
            kind: "subscription",
            customer: &snapshot.customer,
            quantity: snapshot.quantity,
            subscription: Some(&snapshot.id),
            order: None,
            paid_until: state.paid_until,
            cancel_at_period_end: state.cancel_at_period_end,
        }
    }
}

/// Reads our one-time checkout `session` and, once paid, issues its licence
/// (once: a second event finds it by its order).
pub async fn sync_order(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    checkout_id: Uuid,
    session: &str,
    now: OffsetDateTime,
) -> Result<LicenceChange, ProcessError> {
    let provider = source.id();
    lock_key(conn, &format!("payments:{provider}:checkout:{checkout_id}")).await?;
    let snapshot = source.order(session).await?;
    if !snapshot.paid {
        return Ok(LicenceChange::Waiting);
    }
    let order = snapshot.order.as_deref().ok_or_else(|| {
        ProcessError::Permanent(format!("checkout {session} is paid but names no payment"))
    })?;
    if let Some(id) = licences::find_by_order_for_update(&mut *conn, provider, order).await? {
        complete_open(conn, checkout_id, id, now).await?;
        return Ok(LicenceChange::Unchanged);
    }
    let checkout = checkouts::find_for_update(&mut *conn, checkout_id)
        .await?
        .ok_or_else(|| {
            ProcessError::Permanent(format!(
                "order {order} is paid, but its checkout {checkout_id} is gone \
                 (the account was deleted?): no one to give the key to"
            ))
        })?;
    if checkout.provider_checkout_id.as_deref() != Some(session) {
        return Err(ProcessError::Permanent(format!(
            "checkout {checkout_id} was started as another session than {session}"
        )));
    }
    let plan = plans::find(&mut *conn, &checkout.plan_id)
        .await?
        .ok_or_else(|| ProcessError::Permanent(format!("no plan `{}`", checkout.plan_id)))?;
    if plan.kind != "one_time" {
        return Err(ProcessError::Permanent(format!(
            "checkout {checkout_id} paid once for plan `{}`, which is not one-time",
            plan.id
        )));
    }
    if let Some(id) = replace_subscription(conn, source, &checkout, &plan, order, now).await? {
        complete_open(conn, checkout_id, id, now).await?;
        return Ok(LicenceChange::Issued(id));
    }
    let customer = snapshot.customer.as_deref().ok_or_else(|| {
        ProcessError::Permanent(format!("checkout {session} is paid but names no customer"))
    })?;
    let purchase = Purchase {
        kind: "one_time",
        customer,
        quantity: 1,
        subscription: None,
        order: Some(order),
        paid_until: None,
        cancel_at_period_end: false,
    };
    let id = issue_from_checkout(conn, source, hooks, &purchase, &checkout, &plan.id, now).await?;
    complete_open(conn, checkout_id, id, now).await?;
    Ok(LicenceChange::Issued(id))
}

/// A paid change of a subscription to the lifetime `plan`: its licence
/// becomes the plan's, and the subscription's cancellation is queued. None
/// when the checkout changes no plan, or its licence is no active
/// subscription any more (it ended meanwhile, or a second such checkout was
/// paid): then the payment gets a licence of its own.
async fn replace_subscription(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    checkout: &checkouts::CheckoutRow,
    plan: &plans::PlanRow,
    order: &str,
    now: OffsetDateTime,
) -> Result<Option<Uuid>, ProcessError> {
    let (Some(licence), Some(user)) = (checkout.for_licence_id, checkout.user_id) else {
        return Ok(None);
    };
    let provider = source.id();
    let Some(subscription) =
        licences::subscription_to_replace(&mut *conn, licence, user, provider).await?
    else {
        tracing::warn!(
            checkout = %checkout.id,
            "a change to the lifetime plan was paid, but its subscription is not active any \
             more: the buyer gets a licence of its own"
        );
        return Ok(None);
    };
    let seats = plan
        .seats
        .ok_or_else(|| ProcessError::Permanent(format!("plan `{}` has no seats", plan.id)))?;
    licences::make_lifetime(&mut *conn, licence, &plan.id, seats, order).await?;
    licences::set_locale(&mut *conn, licence, &checkout.locale).await?;
    licences::end_trials_of(&mut *conn, user, now).await?;
    queue_cancel(conn, licence, now, now).await?;
    queue::queue(
        &mut *conn,
        MailKind::Welcome,
        To::User(user),
        Some(&checkout.locale),
        serde_json::json!({ "licence": licence, "checkout": checkout.id }),
        now,
        &format!("{licence}:lifetime"),
    )
    .await?;
    queue_owner_mail(
        conn,
        licence,
        "sale",
        &format!("{licence}:lifetime"),
        None,
        now,
    )
    .await?;
    biz::queue(&mut *conn, BizEvent::Purchased, licence, now).await?;
    tracing::info!(plan = %plan.id, provider, subscription, "a subscription became the lifetime plan");
    Ok(Some(licence))
}

/// Queues the cancellation of the subscription `licence`'s lifetime plan
/// replaced, once for `period` (the purchase, or a period the provider still
/// runs after it).
async fn queue_cancel(
    conn: &mut PgConnection,
    licence: Uuid,
    period: OffsetDateTime,
    now: OffsetDateTime,
) -> Result<(), sqlx::Error> {
    jobs::enqueue_once(
        &mut *conn,
        CANCEL_SUBSCRIPTION,
        &serde_json::json!({ "licence": licence }),
        now,
        &format!(
            "{CANCEL_SUBSCRIPTION}:{licence}:{}",
            period.unix_timestamp()
        ),
    )
    .await
    .map(|_| ())
}

/// The first licence of a paid purchase from our `checkout`: for the
/// person who started it, or a guest checkout's buyer, found or invited now.
/// A buyer who had an account gets no invite, and the mail that says the
/// licence is in their account is queued (a `licence-added` mail).
async fn issue_from_checkout(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    hooks: &Hooks<'_>,
    purchase: &Purchase<'_>,
    checkout: &checkouts::CheckoutRow,
    plan_id: &str,
    now: OffsetDateTime,
) -> Result<Uuid, ProcessError> {
    let provider = source.id();
    let (owner, buyer) = if let Some(user) = checkout.user_id {
        (user, None)
    } else {
        let buyer = ensure_buyer(conn, source, hooks.accounts, checkout).await?;
        checkouts::set_buyer(&mut *conn, checkout.id, buyer.user(), buyer.as_str()).await?;
        (buyer.user(), Some(buyer))
    };
    let second = second_plan(conn, owner, plan_id).await?;
    let id = issue(conn, provider, purchase, checkout, owner, plan_id, now).await?;
    if let Some(held) = &second {
        tracing::warn!(
            checkout = %checkout.id,
            guest = checkout.is_guest(),
            plan = plan_id,
            held,
            "a buyer who has a paid plan bought another one"
        );
    }
    licences::set_locale(&mut *conn, id, &checkout.locale).await?;
    // A purchase replaces a running trial.
    let trials = licences::end_trials_of(&mut *conn, owner, now).await?;
    if trials > 0 {
        tracing::info!(trials, "a purchase ended the buyer's trial");
    }
    // One mail for the purchase: an address that had an account gets no
    // invite, so it learns that the licence is in its account; everyone else
    // is welcomed (an invited buyer's invite is Supabase Auth's own mail).
    let kind = match buyer {
        Some(Buyer::Existing(_)) => MailKind::LicenceAdded,
        _ => MailKind::Welcome,
    };
    queue::queue(
        &mut *conn,
        kind,
        To::User(owner),
        Some(&checkout.locale),
        serde_json::json!({ "licence": id, "checkout": checkout.id }),
        now,
        &id.to_string(),
    )
    .await?;
    let key = id.to_string();
    queue_owner_mail(conn, id, "sale", &key, second.as_deref(), now).await?;
    biz::queue(&mut *conn, BizEvent::Purchased, id, now).await?;
    if let Some(subscription) = purchase.subscription
        && let Some(licence) =
            licences::find_by_subscription_for_update(&mut *conn, provider, subscription).await?
    {
        tell_of_subscription(conn, hooks.schedule, None, &licence, now).await?;
    }
    Ok(id)
}

/// The paid personal plan `owner` has already when `plan_id` is one too. The
/// API refuses a second one to a signed-in person; a guest's account is
/// known only once they paid, and two checkouts may be open at once: such a
/// sale is the operator's to settle (its mail says so).
async fn second_plan(
    conn: &mut PgConnection,
    owner: Uuid,
    plan_id: &str,
) -> Result<Option<String>, sqlx::Error> {
    let personal = plans::find(&mut *conn, plan_id)
        .await?
        .is_some_and(|plan| plan.min_members.is_none());
    if !personal {
        return Ok(None);
    }
    Ok(licences::live_plan_of(&mut *conn, owner)
        .await?
        .map(|held| held.plan_id))
}

/// The plan the subscription changes to at the end of the paid period, if
/// it does: not when it ends there, nor when no plan has the price.
async fn next_plan(
    conn: &mut PgConnection,
    provider: &str,
    snapshot: &SubscriptionSnapshot,
) -> Result<Option<String>, sqlx::Error> {
    let ends = snapshot.cancel_at_period_end || snapshot.status == SubscriptionStatus::Ended;
    let Some(price) = snapshot.next_price_id.as_deref().filter(|_| !ends) else {
        return Ok(None);
    };
    Ok(plans::find_price(&mut *conn, provider, price)
        .await?
        .map(|price| price.plan_id))
}

/// The business events ([`biz::happened`]) and the mails a change of a
/// subscription's licence from `was` (none: just issued) to `now_licence`
/// calls for, each mail once: payment failed (it became
/// overdue), cancelled (it stopped renewing), ended, and, for a yearly plan,
/// the reminder `schedule.renewal_remind_days` before a renewal (for each new
/// period end). Whether each is still due is checked again when it is sent.
async fn tell_of_subscription(
    conn: &mut PgConnection,
    schedule: &MailSchedule,
    was: Option<&SubscriptionLicence>,
    now_licence: &SubscriptionLicence,
    now: OffsetDateTime,
) -> Result<(), ProcessError> {
    if let Some(was) = was {
        for event in biz::happened(was, now_licence) {
            biz::queue(&mut *conn, event, now_licence.id, now).await?;
        }
    }
    let (Some(user), Some(mail)) = (
        now_licence.user_id,
        licences::find_for_mail(&mut *conn, now_licence.id).await?,
    ) else {
        return Ok(());
    };
    let id = now_licence.id;
    let locale = mail.locale.as_deref();
    let to = To::User(user);
    let data = serde_json::json!({ "licence": id });
    let unix = |at: Option<OffsetDateTime>| at.map_or(0, OffsetDateTime::unix_timestamp);
    let active = now_licence.status == "active";
    if let Some(since) = now_licence.past_due_since
        && was.is_some_and(|w| w.past_due_since.is_none())
    {
        let key = format!("{id}:{}", since.unix_timestamp());
        queue::queue(
            &mut *conn,
            MailKind::PaymentFailed,
            to,
            locale,
            data.clone(),
            now,
            &key,
        )
        .await?;
    }
    if active && now_licence.cancel_at_period_end && was.is_some_and(|w| !w.cancel_at_period_end) {
        let key = format!("{id}:{}", unix(now_licence.paid_until));
        queue::queue(
            &mut *conn,
            MailKind::SubscriptionCancelled,
            to,
            locale,
            data.clone(),
            now,
            &key,
        )
        .await?;
    }
    if now_licence.status == "ended" && was.is_some_and(|w| w.status != "ended") {
        let key = format!("{id}:{}", unix(now_licence.ended_at));
        queue::queue(
            &mut *conn,
            MailKind::SubscriptionEnded,
            to,
            locale,
            data.clone(),
            now,
            &key,
        )
        .await?;
    }
    if let Some(end) = now_licence.paid_until
        && active
        && !now_licence.cancel_at_period_end
        && mail.term.as_deref() == Some("year")
        && was.is_none_or(|w| w.paid_until != now_licence.paid_until)
    {
        let at = end - time::Duration::days(i64::from(schedule.renewal_remind_days));
        if at > now {
            let key = format!("{id}:{}", end.unix_timestamp());
            let data = serde_json::json!({ "licence": id, "period_end": end.unix_timestamp() });
            queue::queue(
                &mut *conn,
                MailKind::RenewalReminder,
                to,
                locale,
                data,
                at,
                &key,
            )
            .await?;
        }
    }
    Ok(())
}

/// The first licence of a paid purchase, for `owner`: the person who
/// started the checkout, or a guest checkout's buyer.
async fn issue(
    conn: &mut PgConnection,
    provider: &str,
    purchase: &Purchase<'_>,
    checkout: &checkouts::CheckoutRow,
    owner: Uuid,
    plan_id: &str,
    now: OffsetDateTime,
) -> Result<Uuid, ProcessError> {
    if checkout.provider != provider {
        return Err(ProcessError::Permanent(format!(
            "checkout {} was started at {}, the subscription is at {provider}",
            checkout.id, checkout.provider
        )));
    }
    let (members, seats) = team_size(conn, plan_id, purchase.quantity).await?;
    let customer = customer_of(
        conn,
        provider,
        purchase.customer,
        owner,
        checkout.is_guest(),
    )
    .await?;
    let lid = key::new_lid().map_err(|err| ProcessError::Retry(err.to_string()))?;
    let new_key = key::generate().map_err(|err| ProcessError::Retry(err.to_string()))?;
    let id = licences::insert(
        &mut *conn,
        &NewLicence {
            lid: &lid,
            user_id: Some(owner),
            customer_id: Some(customer),
            plan_id,
            kind: purchase.kind,
            seats,
            members,
            paid_until: purchase.paid_until,
            cancel_at_period_end: purchase.cancel_at_period_end,
            provider: Some(provider),
            provider_subscription_id: purchase.subscription,
            provider_order_id: purchase.order,
            key_hash: &new_key.hash,
            key_hint: &new_key.hint,
            note: None,
        },
    )
    .await?;
    reveals::insert(&mut *conn, id, &new_key.display, now, now + REVEAL_FOR).await?;
    tracing::info!(lid = %lid, plan = plan_id, provider, "licence issued from a checkout");
    Ok(id)
}

/// A licence's members and seats for `quantity` of `plan_id`: a team plan
/// gives its seats to each member; a personal plan is one person, whatever the
/// quantity.
async fn team_size(
    conn: &mut PgConnection,
    plan_id: &str,
    quantity: u32,
) -> Result<(i32, i32), ProcessError> {
    let plan = plans::find(&mut *conn, plan_id)
        .await?
        .ok_or_else(|| ProcessError::Permanent(format!("no plan `{plan_id}`")))?;
    let per_member = plan
        .seats
        .ok_or_else(|| ProcessError::Permanent(format!("plan `{plan_id}` has no seats")))?;
    if plan.min_members.is_none() {
        return Ok((1, per_member));
    }
    let members = i32::try_from(quantity.clamp(1, 1000)).unwrap_or(1);
    Ok((members, per_member.saturating_mul(members)))
}

/// The provider's customer of `user_id`: found, or recorded now. A customer
/// tied to someone else stops the issue, and so does a second customer of a
/// person who bought signed in (the checkout named their customer). A guest
/// checkout could name none, so its buyer may have had one already.
async fn customer_of(
    conn: &mut PgConnection,
    provider: &str,
    provider_customer_id: &str,
    user_id: Uuid,
    guest: bool,
) -> Result<Uuid, ProcessError> {
    if let Some(customer) =
        customers::find_by_provider_id(&mut *conn, provider, provider_customer_id).await?
    {
        return if customer.user_id == Some(user_id) {
            Ok(customer.id)
        } else {
            Err(ProcessError::Permanent(format!(
                "customer {provider_customer_id} at {provider} belongs to another account"
            )))
        };
    }
    if !guest
        && customers::find_of_user(&mut *conn, user_id, provider)
            .await?
            .is_some()
    {
        return Err(ProcessError::Permanent(format!(
            "the account already has another customer at {provider} than {provider_customer_id}"
        )));
    }
    Ok(customers::insert(&mut *conn, user_id, provider, provider_customer_id).await?)
}

/// How a guest checkout's buyer got the account the licence goes to.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Buyer {
    /// A new user, invited by mail now.
    Invited(Uuid),
    /// The address had an account already: nobody is invited.
    Existing(Uuid),
}

impl Buyer {
    pub fn user(self) -> Uuid {
        match self {
            Self::Invited(id) | Self::Existing(id) => id,
        }
    }

    /// As `app.checkouts.buyer` records it.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Invited(_) => "invited",
            Self::Existing(_) => "existing",
        }
    }
}

/// The user a paid guest checkout belongs to: the account of the address the
/// buyer typed at the provider, or a new one invited by mail.
///
/// The account with the exact address (trimmed, lower case) comes first;
/// else the first account of the same canonical inbox, so that one inbox is
/// one account whatever its spelling (the trial without a card is once per
/// inbox, D35); only then is the typed address invited, as typed. Under an
/// advisory lock on the inbox, so that two purchases of one inbox never both
/// invite it; the lookups come before the invite, so a retry after a failed
/// transaction finds the user instead of inviting again (Supabase Auth would
/// send an unconfirmed address another invite).
async fn ensure_buyer(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    accounts: Option<&Accounts>,
    checkout: &checkouts::CheckoutRow,
) -> Result<Buyer, ProcessError> {
    let accounts = accounts.ok_or_else(|| {
        ProcessError::Retry(format!(
            "checkout {} was started without an account, and no Supabase secret key is set to \
             invite its buyer (DEVTAB_SUPABASE_SECRET_KEY_FILE)",
            checkout.id
        ))
    })?;
    let session = checkout.provider_checkout_id.as_deref().ok_or_else(|| {
        ProcessError::Permanent(format!(
            "guest checkout {} has no checkout at the provider to read the buyer's address from",
            checkout.id
        ))
    })?;
    let typed = source.checkout_email(session).await?.ok_or_else(|| {
        ProcessError::Permanent(format!(
            "guest checkout {}: the provider has no address of the buyer",
            checkout.id
        ))
    })?;
    let email = normal_email(&typed).ok_or_else(|| {
        ProcessError::Permanent(format!(
            "guest checkout {}: the buyer's address at the provider is not an address",
            checkout.id
        ))
    })?;
    let inbox = canonical_email(&email).unwrap_or_else(|| email.clone());
    lock_key(conn, &format!("accounts:{inbox}")).await?;
    if let Some(user) = find_buyer(conn, &email, &inbox).await? {
        tracing::info!(checkout = %checkout.id, "a guest checkout's buyer has an account: no invite");
        return Ok(Buyer::Existing(user));
    }
    let team = plans::find(&mut *conn, &checkout.plan_id)
        .await?
        .is_some_and(|plan| plan.min_members.is_some());
    let invitation = Invitation {
        locale: &checkout.locale,
        checkout: checkout.id,
        team,
    };
    match accounts.invite(&email, &invitation).await {
        Ok(user) => {
            tracing::info!(checkout = %checkout.id, "a guest checkout's buyer was invited");
            Ok(Buyer::Invited(user))
        }
        // Made in the meantime, elsewhere (a sign-up): theirs, uninvited.
        Err(AccountError::Exists) => find_buyer(conn, &email, &inbox)
            .await?
            .map(Buyer::Existing)
            .ok_or_else(|| {
                ProcessError::Retry(format!(
                    "guest checkout {}: Supabase Auth says the buyer's address has an account, \
                     which is not found yet",
                    checkout.id
                ))
            }),
        Err(err @ AccountError::Unavailable(_)) => Err(ProcessError::Retry(err.to_string())),
        Err(err @ AccountError::Refused(_)) => Err(ProcessError::Permanent(err.to_string())),
    }
}

/// The account of `email` exactly, else the first of its canonical `inbox`.
async fn find_buyer(
    conn: &mut PgConnection,
    email: &str,
    inbox: &str,
) -> Result<Option<Uuid>, sqlx::Error> {
    if let Some(user) = users::id_by_email(&mut *conn, email).await? {
        return Ok(Some(user));
    }
    users::id_by_canonical_email(&mut *conn, inbox).await
}

/// The operator's mail about a licence's `event` (`sale`, `refund`), once per
/// event and `key` (the licence; its change to the lifetime plan is a sale of
/// its own), as giglabo's stores do (D84). `second_plan`: the paid plan the
/// buyer had already.
async fn queue_owner_mail(
    conn: &mut PgConnection,
    licence: Uuid,
    event: &str,
    key: &str,
    second_plan: Option<&str>,
    now: OffsetDateTime,
) -> Result<(), sqlx::Error> {
    let mut data = serde_json::json!({ "licence": licence, "event": event });
    if let Some(held) = second_plan {
        data["second_plan"] = held.into();
    }
    queue::queue(
        &mut *conn,
        MailKind::OwnerPayment,
        To::Owner,
        None,
        data,
        now,
        &format!("{event}:{key}"),
    )
    .await
    .map(|_| ())
}

/// A full refund or a lost dispute revokes the licence of the subscription
/// the payment paid for, or of the one-time order that is the payment; the
/// licence revoked now, if one was (none when it was revoked already).
pub async fn revoke(
    conn: &mut PgConnection,
    source: &dyn EventSource,
    payment: &PaymentSnapshot,
    now: OffsetDateTime,
) -> Result<Option<Uuid>, ProcessError> {
    let licence = if let Some(subscription) = payment.subscription.as_deref() {
        lock(conn, source.id(), subscription).await?;
        // A subscription the lifetime plan replaced: its refund is no
        // refund of that plan.
        licences::find_by_subscription_for_update(&mut *conn, source.id(), subscription)
            .await?
            .filter(|l| l.kind == "subscription")
            .map(|l| l.id)
    } else if let Some(order) = payment.order.as_deref() {
        licences::find_by_order_for_update(&mut *conn, source.id(), order).await?
    } else {
        None
    };
    let Some(licence) = licence else {
        return Ok(None);
    };
    if !licences::revoke_for_refund(&mut *conn, licence, now).await? {
        return Ok(None);
    }
    queue_owner_mail(conn, licence, "refund", &licence.to_string(), None, now).await?;
    biz::queue(&mut *conn, BizEvent::Refund, licence, now).await?;
    tracing::info!(
        provider = source.id(),
        "licence revoked after a refund or a lost dispute"
    );
    Ok(Some(licence))
}
