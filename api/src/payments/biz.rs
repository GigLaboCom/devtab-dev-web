//! Business events: one line `BIZEVENT {json}` on the standard output for
//! each thing that happens to a licence and is worth the owner's attention (a
//! trial, a sale, a renewal, a cancellation, a refund), the format the
//! owner's other products use (smblob-cluster's `docs/business-events.md`):
//! the marker, one space, compact JSON as the last thing on the line. Grafana
//! reads them from the logs into a chat and a dashboard.
//!
//! The line is written bare, not as a log record: the record is JSON outside
//! dev, where the line would be a string with its quotes escaped, which
//! Grafana's rule cannot read.
//!
//! An event is queued as a job ([`queue`]) in the transaction that makes it
//! true, and written once that has committed. Nothing about the buyer
//! (`backend.md` §8.4): the plan, the licence's id, and of a sale or a refund
//! the catalogue's price without tax. `subject`, which the chat shows, is the
//! plan and the licence's id: it also tells apart two events of a kind within
//! a few minutes, which Grafana would otherwise take for one.

use std::io::Write as _;

use serde::Serialize;
use serde_json::{Value, json};
use sqlx::PgExecutor;
use time::OffsetDateTime;
use uuid::Uuid;

use super::check::Paid;
use crate::store::jobs;
use crate::store::licences::{MailLicence, Sale, SubscriptionLicence};

/// The product's name in the lines.
pub const PRODUCT: &str = "devtab";

/// The job that writes an event's line:
/// `{"event": "trial-started", "licence": <uuid>}`.
pub const BIZ_EVENT: &str = "biz_event";

/// What happened.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BizEvent {
    /// A trial without a card started.
    TrialStarted,
    /// A trial came to its end without a purchase.
    TrialExpired,
    /// A licence was issued from a paid checkout, or a subscription became
    /// the lifetime plan.
    Purchased,
    /// A subscription's next period was paid.
    Renewed,
    /// A subscription moved to another plan.
    PlanChanged,
    /// A subscription will not renew.
    Cancelled,
    /// A cancelled subscription renews again.
    Resumed,
    /// A subscription ended.
    Ended,
    /// A renewal's payment failed.
    PaymentFailed,
    /// A failed payment went through after all.
    PaymentRecovered,
    /// A refund or a lost dispute revoked a licence.
    Refund,
}

impl BizEvent {
    const ALL: [Self; 11] = [
        Self::TrialStarted,
        Self::TrialExpired,
        Self::Purchased,
        Self::Renewed,
        Self::PlanChanged,
        Self::Cancelled,
        Self::Resumed,
        Self::Ended,
        Self::PaymentFailed,
        Self::PaymentRecovered,
        Self::Refund,
    ];

    /// Its name in a job's payload.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::TrialStarted => "trial-started",
            Self::TrialExpired => "trial-expired",
            Self::Purchased => "purchased",
            Self::Renewed => "renewed",
            Self::PlanChanged => "plan-changed",
            Self::Cancelled => "cancelled",
            Self::Resumed => "resumed",
            Self::Ended => "ended",
            Self::PaymentFailed => "payment-failed",
            Self::PaymentRecovered => "payment-recovered",
            Self::Refund => "refund",
        }
    }

    pub fn parse(name: &str) -> Option<Self> {
        Self::ALL.into_iter().find(|event| event.as_str() == name)
    }

    /// Its name in the line, from the products' common vocabulary.
    fn name(self, kind: &str) -> &'static str {
        match self {
            Self::TrialStarted => "trial_started",
            Self::TrialExpired => "trial_expired",
            Self::Purchased if kind == "one_time" => "lifetime_purchased",
            Self::Purchased => "subscription_created",
            Self::Renewed => "subscription_paid",
            Self::PlanChanged => "subscription_plan_changed",
            Self::Cancelled => "subscription_cancelled",
            Self::Resumed => "subscription_resumed",
            Self::Ended => "subscription_expired",
            Self::PaymentFailed => "payment_failed",
            Self::PaymentRecovered => "payment_recovered",
            Self::Refund => "refund",
        }
    }

    /// Whether what the licence's checkout paid is this event's amount: a
    /// later payment may be of another price.
    fn has_amount(self) -> bool {
        matches!(self, Self::Purchased | Self::Refund)
    }

    /// Whether the event still holds when its line is due: a trial a purchase
    /// replaced has not expired.
    pub fn holds(self, licence: &MailLicence) -> bool {
        self != Self::TrialExpired || (licence.kind == "trial" && licence.status == "active")
    }
}

/// Queues `event` of `licence`, to be written at `at` once the caller's
/// transaction has committed.
pub async fn queue(
    db: impl PgExecutor<'_>,
    event: BizEvent,
    licence: Uuid,
    at: OffsetDateTime,
) -> Result<(), sqlx::Error> {
    let payload = json!({ "event": event.as_str(), "licence": licence });
    jobs::enqueue(db, BIZ_EVENT, &payload, at).await.map(|_| ())
}

/// The event and the licence a job's `payload` names.
pub fn parse(payload: &Value) -> Option<(BizEvent, Uuid)> {
    let text = |name: &str| payload.get(name).and_then(Value::as_str);
    Some((
        BizEvent::parse(text("event")?)?,
        Uuid::parse_str(text("licence")?).ok()?,
    ))
}

/// What a change of a subscription's licence from `was` to `is` means. Its
/// first payment is not here (it issues the licence), nor a refund (it
/// revokes it).
pub fn happened(was: &SubscriptionLicence, is: &SubscriptionLicence) -> Vec<BizEvent> {
    let mut events = Vec::new();
    let active = is.status == "active";
    let recovered = active && was.past_due_since.is_some() && is.past_due_since.is_none();
    if was.plan_id != is.plan_id {
        events.push(BizEvent::PlanChanged);
    } else if active && !recovered && is.paid_until > was.paid_until {
        events.push(BizEvent::Renewed);
    }
    if recovered {
        events.push(BizEvent::PaymentRecovered);
    }
    if was.past_due_since.is_none() && is.past_due_since.is_some() {
        events.push(BizEvent::PaymentFailed);
    }
    if active && is.cancel_at_period_end && !was.cancel_at_period_end {
        events.push(BizEvent::Cancelled);
    }
    if active && was.cancel_at_period_end && !is.cancel_at_period_end {
        events.push(BizEvent::Resumed);
    }
    if was.status == "active" && is.status == "ended" {
        events.push(BizEvent::Ended);
    }
    events
}

/// The line for `event` about `sale`.
pub fn line(event: BizEvent, sale: &Sale) -> String {
    // Major units, as the other products send them.
    #[allow(clippy::cast_precision_loss)]
    let amount = sale
        .amount_minor
        .filter(|_| event.has_amount() && sale.currency.is_some())
        .map(|minor| minor as f64 / 100.0);
    marked(&Fields {
        product: PRODUCT,
        event: event.name(&sale.kind),
        subject: &format!("{} {}", sale.plan_id, sale.lid),
        plan: &sale.plan_id,
        lid: &sale.lid,
        amount,
        currency: amount.and(sale.currency.as_deref()),
    })
}

/// The line for a payment that has no licence: somebody paid and has nothing.
pub fn access_failed(paid: &Paid) -> String {
    let subject = match paid {
        Paid::Subscription(id) => id.clone(),
        Paid::Order { checkout, .. } => checkout.to_string(),
    };
    marked(&json!({
        "product": PRODUCT,
        "event": "access_failed",
        "subject": subject,
        "reason": "paid-without-licence",
    }))
}

fn marked(fields: &impl Serialize) -> String {
    // Structs of strings and numbers always serialize.
    let json = serde_json::to_string(fields).unwrap_or_default();
    format!("BIZEVENT {json}")
}

/// Writes a line to the standard output, whole.
pub fn write(line: &str) {
    let mut out = std::io::stdout().lock();
    if let Err(err) = out
        .write_all(format!("{line}\n").as_bytes())
        .and_then(|()| out.flush())
    {
        drop(out);
        tracing::warn!(error = %err, "a business event could not be written");
    }
}

/// The line's fields, in their order.
#[derive(Serialize)]
struct Fields<'a> {
    product: &'a str,
    event: &'a str,
    subject: &'a str,
    plan: &'a str,
    lid: &'a str,
    #[serde(skip_serializing_if = "Option::is_none")]
    amount: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    currency: Option<&'a str>,
}

#[cfg(test)]
mod tests {
    use time::macros::datetime;

    use super::*;

    fn sale(kind: &str, amount: Option<i64>) -> Sale {
        Sale {
            lid: "lic_X".to_owned(),
            plan_id: "pro-lifetime".to_owned(),
            kind: kind.to_owned(),
            amount_minor: amount,
            currency: amount.map(|_| "EUR".to_owned()),
        }
    }

    fn subscription() -> SubscriptionLicence {
        SubscriptionLicence {
            id: Uuid::nil(),
            user_id: None,
            plan_id: "pro-monthly".to_owned(),
            kind: "subscription".to_owned(),
            status: "active".to_owned(),
            revoke_reason: None,
            seats: 3,
            members: 1,
            paid_until: Some(datetime!(2026-12-01 0:00 UTC)),
            cancel_at_period_end: false,
            past_due_since: None,
            ended_at: None,
            next_plan_id: None,
        }
    }

    /// What a change of `subscription()` by `change` means.
    fn after(change: impl FnOnce(&mut SubscriptionLicence)) -> Vec<BizEvent> {
        let was = subscription();
        let mut is = was.clone();
        change(&mut is);
        happened(&was, &is)
    }

    #[test]
    fn a_line_is_the_marker_and_compact_json_product_and_event_first() {
        assert_eq!(
            line(BizEvent::Purchased, &sale("one_time", Some(14_900))),
            r#"BIZEVENT {"product":"devtab","event":"lifetime_purchased","subject":"pro-lifetime lic_X","plan":"pro-lifetime","lid":"lic_X","amount":149.0,"currency":"EUR"}"#
        );
        assert_eq!(
            line(BizEvent::Refund, &sale("subscription", None)),
            r#"BIZEVENT {"product":"devtab","event":"refund","subject":"pro-lifetime lic_X","plan":"pro-lifetime","lid":"lic_X"}"#
        );
        assert!(
            line(BizEvent::Purchased, &sale("subscription", Some(600)))
                .contains(r#""event":"subscription_created""#)
        );
        assert_eq!(
            access_failed(&Paid::Subscription("sub_X".to_owned())),
            r#"BIZEVENT {"event":"access_failed","product":"devtab","reason":"paid-without-licence","subject":"sub_X"}"#
        );
    }

    #[test]
    fn only_a_sale_and_a_refund_say_an_amount() {
        for event in BizEvent::ALL {
            let says = line(event, &sale("subscription", Some(600))).contains("amount");
            assert_eq!(
                says,
                matches!(event, BizEvent::Purchased | BizEvent::Refund),
                "{event:?}"
            );
        }
    }

    #[test]
    fn a_job_names_its_event_and_licence() {
        let id = Uuid::from_u128(7);
        for event in BizEvent::ALL {
            let payload = json!({ "event": event.as_str(), "licence": id });
            assert_eq!(parse(&payload), Some((event, id)));
        }
        assert_eq!(parse(&json!({ "event": "no-such", "licence": id })), None);
        assert_eq!(parse(&json!({ "event": "refund" })), None);
    }

    #[test]
    fn a_change_of_a_subscription_says_what_happened() {
        let later = Some(datetime!(2027-01-01 0:00 UTC));
        assert_eq!(after(|_| ()), []);
        assert_eq!(after(|l| l.seats = 5), []);
        assert_eq!(after(|l| l.paid_until = later), [BizEvent::Renewed]);
        assert_eq!(
            after(|l| l.past_due_since = Some(datetime!(2026-12-01 1:00 UTC))),
            [BizEvent::PaymentFailed]
        );
        assert_eq!(
            after(|l| l.cancel_at_period_end = true),
            [BizEvent::Cancelled]
        );
        assert_eq!(after(|l| l.status = "ended".to_owned()), [BizEvent::Ended]);
        // A scheduled change of plan comes with the next period.
        assert_eq!(
            after(|l| {
                l.plan_id = "pro-yearly".to_owned();
                l.paid_until = later;
            }),
            [BizEvent::PlanChanged]
        );
    }

    #[test]
    fn what_was_wrong_and_is_undone_says_so_once() {
        let mut was = subscription();
        was.past_due_since = Some(datetime!(2026-12-01 1:00 UTC));
        was.cancel_at_period_end = true;
        let mut is = subscription();
        is.paid_until = Some(datetime!(2027-01-01 0:00 UTC));
        assert_eq!(
            happened(&was, &is),
            [BizEvent::PaymentRecovered, BizEvent::Resumed]
        );
        // A licence revoked by a refund has not expired as well.
        was.status = "revoked".to_owned();
        is.status = "ended".to_owned();
        assert_eq!(happened(&was, &is), []);
    }
}
