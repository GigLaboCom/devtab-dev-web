//! What Stripe's events mean to us ([`signals`], without the network), a
//! subscription's state now, and which subscription a refunded charge or a
//! closed dispute belongs to: Stripe as an [`EventSource`].
//!
//! Since the API version `2025-03-31.basil` a subscription's period lives on
//! its item and an invoice names its subscription under `parent`; a charge
//! no longer names its invoice, which is found through the invoice payment
//! of its payment intent.

use serde_json::Value;
use time::OffsetDateTime;
use uuid::Uuid;

use super::{CHECKOUT_METADATA_KEY, STORE_METADATA_KEY, StripeProvider, is_object_id, text};
use crate::payments::check::Paid;
use crate::payments::{
    EventSource, OrderSnapshot, PaymentSnapshot, ProviderError, ProviderFuture, Signal,
    SubscriptionSnapshot, SubscriptionStatus,
};

/// What an event of `kind` about `object` (its `data.object`) means to
/// `store`: a session counts only with our store in its metadata; a
/// subscription or invoice whose metadata names another store is skipped
/// here, and one that names none is read and skipped unless it is ours
/// ([`SubscriptionSnapshot::ours`]).
pub fn signals(kind: &str, object: &Value, store: &str) -> Vec<Signal> {
    let str_field = |name: &str| object.get(name).and_then(Value::as_str).map(str::to_owned);
    let signal = match kind {
        "checkout.session.completed" => {
            order_completed(object, store).or_else(|| checkout_completed(object, store))
        }
        "checkout.session.async_payment_succeeded" => {
            order_completed(object, store).or_else(|| {
                ours(object, store)
                    .and(str_field("subscription"))
                    .map(|subscription| Signal::SubscriptionChanged { subscription })
            })
        }
        "checkout.session.async_payment_failed" => ours(object, store)
            .and(str_field("subscription"))
            .map(|subscription| Signal::SubscriptionChanged { subscription }),
        "customer.subscription.created"
        | "customer.subscription.updated"
        | "customer.subscription.deleted"
        | "customer.subscription.paused"
        | "customer.subscription.resumed" => str_field("id")
            .filter(|_| !of_another_store(object.get("metadata"), store))
            .map(|subscription| Signal::SubscriptionChanged { subscription }),
        "invoice.paid" => invoice_subscription(object, store)
            .map(|subscription| Signal::InvoicePaid { subscription }),
        "invoice.payment_failed" | "invoice.payment_action_required" => {
            invoice_subscription(object, store)
                .map(|subscription| Signal::PaymentFailed { subscription })
        }
        "charge.refunded" => str_field("id").map(|charge| Signal::Refunded { charge }),
        "charge.dispute.closed" => str_field("id").map(|dispute| Signal::DisputeClosed { dispute }),
        _ => None,
    };
    vec![signal.unwrap_or(Signal::Ignored)]
}

/// The store `metadata` names.
fn store_of(metadata: Option<&Value>) -> Option<&str> {
    metadata?.get(STORE_METADATA_KEY)?.as_str()
}

/// `metadata` names a store, and not `store`.
fn of_another_store(metadata: Option<&Value>, store: &str) -> bool {
    store_of(metadata).is_some_and(|named| named != store)
}

/// Our checkout id, when the session is ours (a subscription checkout of
/// our store, with our id as its client reference).
fn ours(session: &Value, store: &str) -> Option<Uuid> {
    if session.get("mode").and_then(Value::as_str) != Some("subscription")
        || store_of(session.get("metadata")) != Some(store)
    {
        return None;
    }
    session
        .get("client_reference_id")
        .and_then(Value::as_str)
        .and_then(|id| Uuid::parse_str(id).ok())
}

/// A one-time checkout of our store with our id as its client reference.
fn order_completed(session: &Value, store: &str) -> Option<Signal> {
    if session.get("mode").and_then(Value::as_str) != Some("payment")
        || store_of(session.get("metadata")) != Some(store)
    {
        return None;
    }
    let checkout = session
        .get("client_reference_id")
        .and_then(Value::as_str)
        .and_then(|id| Uuid::parse_str(id).ok())?;
    let session = session.get("id").and_then(Value::as_str)?.to_owned();
    Some(Signal::OrderCompleted { checkout, session })
}

fn checkout_completed(session: &Value, store: &str) -> Option<Signal> {
    let checkout = ours(session, store)?;
    let id_of = |name: &str| {
        session.get(name).and_then(|value| match value {
            Value::String(id) => Some(id.clone()),
            // An expanded object.
            Value::Object(_) => value.get("id").and_then(Value::as_str).map(str::to_owned),
            _ => None,
        })
    };
    Some(Signal::CheckoutCompleted {
        checkout,
        customer: id_of("customer")?,
        subscription: id_of("subscription")?,
    })
}

/// `parent.subscription_details.subscription` of an invoice whose parent is
/// a subscription, unless the subscription's metadata (which Stripe copies
/// there) names another store than `store`.
fn invoice_subscription(invoice: &Value, store: &str) -> Option<String> {
    let parent = invoice.get("parent")?;
    if parent.get("type").and_then(Value::as_str) != Some("subscription_details") {
        return None;
    }
    let details = parent.get("subscription_details")?;
    if of_another_store(details.get("metadata"), store) {
        return None;
    }
    details
        .get("subscription")
        .and_then(Value::as_str)
        .map(str::to_owned)
}

impl StripeProvider {
    /// The subscription's state now, with its latest invoice.
    pub async fn fetch_subscription(
        &self,
        id: &str,
    ) -> Result<SubscriptionSnapshot, ProviderError> {
        let subscription = self.subscription_object(id).await?;
        let mut snapshot = read_subscription(&subscription, &self.settings.store)?;
        if snapshot.ours
            && let Some(schedule) = subscription.get("schedule").and_then(Value::as_str)
        {
            snapshot.next_price_id = self
                .scheduled_price(schedule)
                .await?
                .filter(|price| *price != snapshot.price_id);
        }
        Ok(snapshot)
    }

    /// The price the subscription schedule `id` moves its subscription to
    /// next. A refusal (the key may not read schedules) is logged and read
    /// as none: it must not hold up the subscription's licence.
    async fn scheduled_price(&self, id: &str) -> Result<Option<String>, ProviderError> {
        if !is_object_id(id) {
            return Ok(None);
        }
        match self
            .client
            .get(&format!("/v1/subscription_schedules/{id}"), &[])
            .await
        {
            Ok(schedule) => Ok(next_price(&schedule)),
            Err(err @ ProviderError::Unavailable(_)) => Err(err),
            Err(err) => {
                tracing::warn!(error = %err, "the subscription's schedule could not be read");
                Ok(None)
            }
        }
    }

    /// The payment behind a refunded charge.
    pub async fn fetch_charge(&self, id: &str) -> Result<PaymentSnapshot, ProviderError> {
        if !is_object_id(id) {
            return Err(ProviderError::NotFound(format!("charge `{id}`")));
        }
        let charge = self.client.get(&format!("/v1/charges/{id}"), &[]).await?;
        let refunded_fully = charge.get("refunded").and_then(Value::as_bool) == Some(true);
        Ok(PaymentSnapshot {
            subscription: self.subscription_of_payment(&charge).await?,
            order: payment_intent(&charge),
            refunded_fully,
            dispute_lost: false,
        })
    }

    /// The payment behind a closed dispute.
    pub async fn fetch_dispute(&self, id: &str) -> Result<PaymentSnapshot, ProviderError> {
        if !is_object_id(id) {
            return Err(ProviderError::NotFound(format!("dispute `{id}`")));
        }
        let dispute = self.client.get(&format!("/v1/disputes/{id}"), &[]).await?;
        let dispute_lost = dispute.get("status").and_then(Value::as_str) == Some("lost");
        Ok(PaymentSnapshot {
            subscription: self.subscription_of_payment(&dispute).await?,
            order: payment_intent(&dispute),
            refunded_fully: false,
            dispute_lost,
        })
    }

    /// A one-time Checkout Session now: paid or not, its payment intent and
    /// customer.
    pub async fn fetch_order(&self, id: &str) -> Result<OrderSnapshot, ProviderError> {
        if !is_object_id(id) {
            return Err(ProviderError::NotFound(format!("checkout session `{id}`")));
        }
        let session = self
            .client
            .get(&format!("/v1/checkout/sessions/{id}"), &[])
            .await?;
        Ok(read_order(&session))
    }

    /// The address the buyer typed in a Checkout Session: its
    /// `customer_details.email` (Stripe collects one in every subscription
    /// checkout without a customer), else `customer_email`. A Checkout
    /// Session is readable with the key's write permission on Checkout
    /// Sessions; no permission on Customers is needed.
    pub async fn fetch_checkout_email(&self, id: &str) -> Result<Option<String>, ProviderError> {
        if !is_object_id(id) {
            return Err(ProviderError::NotFound(format!("checkout session `{id}`")));
        }
        let session = self
            .client
            .get(&format!("/v1/checkout/sessions/{id}"), &[])
            .await?;
        Ok(checkout_email(&session))
    }

    /// The subscription a charge or dispute paid for: its payment intent →
    /// the paid invoice payment → the invoice's subscription. `None` for a
    /// payment no subscription invoice holds.
    async fn subscription_of_payment(
        &self,
        object: &Value,
    ) -> Result<Option<String>, ProviderError> {
        let Some(intent) = object.get("payment_intent").and_then(Value::as_str) else {
            return Ok(None);
        };
        let payments = self
            .client
            .get(
                "/v1/invoice_payments",
                &[
                    ("payment[type]", "payment_intent"),
                    ("payment[payment_intent]", intent),
                    ("status", "paid"),
                ],
            )
            .await?;
        let invoice = payments
            .get("data")
            .and_then(Value::as_array)
            .and_then(|list| list.first())
            .and_then(|payment| payment.get("invoice"))
            .and_then(Value::as_str);
        let Some(invoice) = invoice.filter(|id| is_object_id(id)) else {
            return Ok(None);
        };
        let invoice = self
            .client
            .get(&format!("/v1/invoices/{invoice}"), &[])
            .await?;
        // A refund or a dispute changes only a licence this server issued for
        // the subscription; another store's invoice finds none.
        Ok(invoice_subscription(&invoice, &self.settings.store))
    }
}

impl EventSource for StripeProvider {
    fn id(&self) -> &'static str {
        super::ID
    }

    fn signals(&self, kind: &str, object: &Value) -> Vec<Signal> {
        signals(kind, object, &self.settings.store)
    }

    fn subscription<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, SubscriptionSnapshot> {
        Box::pin(self.fetch_subscription(id))
    }

    fn charge<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, PaymentSnapshot> {
        Box::pin(self.fetch_charge(id))
    }

    fn dispute<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, PaymentSnapshot> {
        Box::pin(self.fetch_dispute(id))
    }

    fn checkout_email<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, Option<String>> {
        Box::pin(self.fetch_checkout_email(id))
    }

    fn order<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, OrderSnapshot> {
        Box::pin(self.fetch_order(id))
    }

    fn paid_between(
        &self,
        from: OffsetDateTime,
        to: OffsetDateTime,
    ) -> ProviderFuture<'_, Vec<Paid>> {
        Box::pin(self.fetch_paid_between(from, to))
    }
}

/// At most this many pages of 100 per list: a day of a small store's sales
/// is far less.
const MAX_PAGES: usize = 20;

impl StripeProvider {
    /// Every object of the list at `path` created in `[from, to]`, page by
    /// page.
    async fn list_created(
        &self,
        path: &str,
        extra: &[(&str, &str)],
        from: OffsetDateTime,
        to: OffsetDateTime,
    ) -> Result<Vec<Value>, ProviderError> {
        let (gte, lte) = (
            from.unix_timestamp().to_string(),
            to.unix_timestamp().to_string(),
        );
        let mut all = Vec::new();
        let mut after: Option<String> = None;
        for _ in 0..MAX_PAGES {
            let mut query: Vec<(&str, &str)> = vec![
                ("created[gte]", gte.as_str()),
                ("created[lte]", lte.as_str()),
                ("limit", "100"),
            ];
            query.extend_from_slice(extra);
            if let Some(id) = &after {
                query.push(("starting_after", id.as_str()));
            }
            let page = self.client.get(path, &query).await?;
            let data = page
                .get("data")
                .and_then(Value::as_array)
                .cloned()
                .unwrap_or_default();
            after = data
                .last()
                .and_then(|o| o.get("id"))
                .and_then(Value::as_str)
                .map(str::to_owned);
            all.extend(data);
            if page.get("has_more").and_then(Value::as_bool) != Some(true) || after.is_none() {
                return Ok(all);
            }
        }
        tracing::warn!(
            path,
            "more than {MAX_PAGES} pages of payments: the rest is left"
        );
        Ok(all)
    }

    /// The payments of this store paid in `[from, to]`.
    pub async fn fetch_paid_between(
        &self,
        from: OffsetDateTime,
        to: OffsetDateTime,
    ) -> Result<Vec<Paid>, ProviderError> {
        let store = self.settings.store.as_str();
        let invoices = self
            .list_created("/v1/invoices", &[("status", "paid")], from, to)
            .await?;
        let sessions = self
            .list_created("/v1/checkout/sessions", &[("status", "complete")], from, to)
            .await?;
        Ok(paid_of(&invoices, &sessions, store))
    }
}

/// The payments of `store` among paid invoices and completed sessions: each
/// subscription once, and the paid one-time sessions of ours.
pub fn paid_of(invoices: &[Value], sessions: &[Value], store: &str) -> Vec<Paid> {
    let mut paid: Vec<Paid> = Vec::new();
    for invoice in invoices {
        if let Some(subscription) = invoice_subscription(invoice, store) {
            let item = Paid::Subscription(subscription);
            if !paid.contains(&item) {
                paid.push(item);
            }
        }
    }
    for session in sessions {
        if session.get("payment_status").and_then(Value::as_str) != Some("paid") {
            continue;
        }
        if let Some(Signal::OrderCompleted { checkout, session }) = order_completed(session, store)
        {
            paid.push(Paid::Order { checkout, session });
        }
    }
    paid
}

/// The payment intent a charge or dispute belongs to.
fn payment_intent(object: &Value) -> Option<String> {
    match object.get("payment_intent")? {
        Value::String(id) => Some(id.clone()),
        object @ Value::Object(_) => object.get("id").and_then(Value::as_str).map(str::to_owned),
        _ => None,
    }
}

/// A one-time Checkout Session: paid when its `payment_status` is `paid`.
pub fn read_order(session: &Value) -> OrderSnapshot {
    let id_of = |name: &str| match session.get(name) {
        Some(Value::String(id)) => Some(id.clone()),
        Some(object @ Value::Object(_)) => {
            object.get("id").and_then(Value::as_str).map(str::to_owned)
        }
        _ => None,
    };
    OrderSnapshot {
        paid: session.get("payment_status").and_then(Value::as_str) == Some("paid"),
        order: id_of("payment_intent"),
        customer: id_of("customer"),
    }
}

/// The buyer's address in a Checkout Session.
pub fn checkout_email(session: &Value) -> Option<String> {
    session
        .get("customer_details")
        .and_then(|details| details.get("email"))
        .and_then(Value::as_str)
        .or_else(|| session.get("customer_email").and_then(Value::as_str))
        .filter(|email| !email.trim().is_empty())
        .map(str::to_owned)
}

/// The price of the phase after the current one of a Subscription Schedule
/// object that runs; none when no phase follows. The portal's "change at
/// the end of the period" makes such a schedule of two phases.
pub fn next_price(schedule: &Value) -> Option<String> {
    if schedule.get("status")?.as_str()? != "active" {
        return None;
    }
    let now = schedule.get("current_phase")?.get("start_date")?.as_i64()?;
    let starts = |phase: &Value| phase.get("start_date").and_then(Value::as_i64);
    let next = schedule
        .get("phases")?
        .as_array()?
        .iter()
        .filter(|phase| starts(phase).is_some_and(|start| start > now))
        .min_by_key(|phase| starts(phase))?;
    let [item] = next.get("items")?.as_array()?.as_slice() else {
        return None;
    };
    match item.get("price")? {
        Value::String(id) => Some(id.clone()),
        price => price.get("id").and_then(Value::as_str).map(str::to_owned),
    }
}

/// A Subscription object with `latest_invoice` expanded, as `store` sees it.
pub fn read_subscription(
    subscription: &Value,
    store: &str,
) -> Result<SubscriptionSnapshot, ProviderError> {
    let id = text(subscription, "id")?;
    let status = match text(subscription, "status")?.as_str() {
        // No trials are offered; a trialing subscription would be running.
        "active" | "trialing" => SubscriptionStatus::Active,
        "past_due" => SubscriptionStatus::PastDue,
        "incomplete" => SubscriptionStatus::Incomplete,
        "paused" => SubscriptionStatus::Paused,
        // canceled, unpaid (retries over), incomplete_expired.
        _ => SubscriptionStatus::Ended,
    };
    let item = subscription
        .get("items")
        .and_then(|items| items.get("data"))
        .and_then(Value::as_array)
        .and_then(|data| match data.as_slice() {
            [item] => Some(item),
            _ => None,
        })
        .ok_or_else(|| {
            ProviderError::Refused(format!("subscription {id} does not have exactly one item"))
        })?;
    let price_id = item
        .get("price")
        .and_then(|price| price.get("id"))
        .and_then(Value::as_str)
        .map(str::to_owned)
        .ok_or_else(|| ProviderError::Unavailable(format!("subscription {id}: no price")))?;
    let current_period_end = item
        .get("current_period_end")
        .and_then(Value::as_i64)
        .and_then(|seconds| OffsetDateTime::from_unix_timestamp(seconds).ok())
        .ok_or_else(|| {
            ProviderError::Unavailable(format!("subscription {id}: no current_period_end"))
        })?;
    let quantity = item
        .get("quantity")
        .and_then(Value::as_u64)
        .and_then(|q| u32::try_from(q).ok())
        .filter(|q| *q > 0)
        .unwrap_or(1);
    let cancel_at_period_end = subscription
        .get("cancel_at_period_end")
        .and_then(Value::as_bool)
        == Some(true)
        || subscription
            .get("cancel_at")
            .is_some_and(|at| !at.is_null());
    let customer = match subscription.get("customer") {
        Some(Value::String(id)) => id.clone(),
        Some(object @ Value::Object(_)) => text(object, "id")?,
        _ => {
            return Err(ProviderError::Unavailable(format!(
                "subscription {id}: no customer"
            )));
        }
    };
    let period_paid = subscription
        .get("latest_invoice")
        .and_then(|invoice| invoice.get("status"))
        .and_then(Value::as_str)
        == Some("paid");
    let checkout = subscription
        .get("metadata")
        .and_then(|metadata| metadata.get(CHECKOUT_METADATA_KEY))
        .and_then(Value::as_str)
        .and_then(|id| Uuid::parse_str(id).ok());
    let ours = match store_of(subscription.get("metadata")) {
        Some(named) => named == store,
        None => checkout.is_some(),
    };
    Ok(SubscriptionSnapshot {
        id,
        status,
        price_id,
        quantity,
        current_period_end,
        cancel_at_period_end,
        next_price_id: None,
        customer,
        period_paid,
        checkout,
        ours,
    })
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    const CHECKOUT: &str = "00000000-0000-0000-0000-000000000001";
    const STORE: &str = "devtab";

    fn one(kind: &str, object: &Value) -> Signal {
        let mut list = signals(kind, object, STORE);
        assert_eq!(list.len(), 1);
        list.remove(0)
    }

    #[test]
    fn a_completed_checkout_of_ours_is_read_and_others_are_ignored() {
        let session = json!({
            "id": "cs_1", "mode": "subscription", "metadata": {"store_id": "devtab"}, "client_reference_id": CHECKOUT,
            "customer": "cus_1", "subscription": {"id": "sub_1"},
        });
        assert_eq!(
            one("checkout.session.completed", &session),
            Signal::CheckoutCompleted {
                checkout: Uuid::parse_str(CHECKOUT).unwrap(),
                customer: "cus_1".to_owned(),
                subscription: "sub_1".to_owned(),
            }
        );
        for other in [
            json!({"mode": "payment", "client_reference_id": CHECKOUT, "customer": "c", "subscription": "s"}),
            json!({"mode": "subscription", "client_reference_id": "not-ours", "customer": "c", "subscription": "s"}),
            json!({"mode": "subscription", "customer": "c", "subscription": "s"}),
        ] {
            assert_eq!(one("checkout.session.completed", &other), Signal::Ignored);
        }
    }

    #[test]
    fn subscription_invoice_and_payment_events() {
        let sub = |subscription: &str| Signal::SubscriptionChanged {
            subscription: subscription.to_owned(),
        };
        assert_eq!(
            one("customer.subscription.updated", &json!({"id": "sub_1"})),
            sub("sub_1")
        );
        assert_eq!(
            one(
                "checkout.session.async_payment_succeeded",
                &json!({"mode": "subscription", "metadata": {"store_id": "devtab"}, "client_reference_id": CHECKOUT, "subscription": "sub_2"})
            ),
            sub("sub_2")
        );
        let invoice = json!({"id": "in_1", "parent": {"type": "subscription_details",
                             "subscription_details": {"subscription": "sub_3"}}});
        assert_eq!(
            one("invoice.paid", &invoice),
            Signal::InvoicePaid {
                subscription: "sub_3".to_owned()
            }
        );
        assert_eq!(
            one("invoice.payment_failed", &invoice),
            Signal::PaymentFailed {
                subscription: "sub_3".to_owned()
            }
        );
        let one_off = json!({"id": "in_2", "parent": {"type": "quote_details"}});
        assert_eq!(one("invoice.paid", &one_off), Signal::Ignored);
        assert_eq!(
            one("charge.refunded", &json!({"id": "ch_1"})),
            Signal::Refunded {
                charge: "ch_1".to_owned()
            }
        );
        assert_eq!(
            one("charge.dispute.closed", &json!({"id": "dp_1"})),
            Signal::DisputeClosed {
                dispute: "dp_1".to_owned()
            }
        );
        for ignored in [
            "charge.dispute.created",
            "checkout.session.expired",
            "customer.updated",
        ] {
            assert_eq!(
                one(ignored, &json!({"id": "x"})),
                Signal::Ignored,
                "{ignored}"
            );
        }
    }

    #[test]
    fn the_buyer_s_address_is_the_one_typed_in_the_checkout() {
        let session = json!({"customer_details": {"email": "Buyer@Example.invalid"},
                             "customer_email": "other@example.invalid"});
        assert_eq!(
            checkout_email(&session).as_deref(),
            Some("Buyer@Example.invalid")
        );
        let prefilled = json!({"customer_details": null, "customer_email": "a@example.invalid"});
        assert_eq!(
            checkout_email(&prefilled).as_deref(),
            Some("a@example.invalid")
        );
        assert_eq!(
            checkout_email(&json!({"customer_details": {"email": ""}})),
            None
        );
    }

    #[test]
    fn a_one_time_checkout_of_ours_is_an_order() {
        let session = json!({"id": "cs_9", "mode": "payment", "client_reference_id": CHECKOUT,
                             "metadata": {"store_id": STORE}, "payment_intent": "pi_1"});
        let want = Signal::OrderCompleted {
            checkout: Uuid::parse_str(CHECKOUT).unwrap(),
            session: "cs_9".to_owned(),
        };
        assert_eq!(one("checkout.session.completed", &session), want);
        assert_eq!(
            one("checkout.session.async_payment_succeeded", &session),
            want
        );
        let mut theirs = session.clone();
        theirs["metadata"]["store_id"] = json!("giglabo-mp");
        assert_eq!(one("checkout.session.completed", &theirs), Signal::Ignored);
        let order = read_order(
            &json!({"payment_status": "paid", "payment_intent": {"id": "pi_1"},
                                       "customer": "cus_1"}),
        );
        assert!(order.paid);
        assert_eq!(order.order.as_deref(), Some("pi_1"));
        assert_eq!(order.customer.as_deref(), Some("cus_1"));
        assert!(!read_order(&json!({"payment_status": "unpaid"})).paid);
        assert_eq!(
            payment_intent(&json!({"payment_intent": "pi_2"})).as_deref(),
            Some("pi_2")
        );
    }

    #[test]
    fn the_paid_payments_are_this_store_s_subscriptions_and_paid_orders() {
        let invoice = |sub: &str, store: &str| {
            json!({"parent": {"type": "subscription_details", "subscription_details":
                   {"subscription": sub, "metadata": {"store_id": store}}}})
        };
        let invoices = [
            invoice("sub_1", STORE),
            invoice("sub_1", STORE),
            invoice("sub_2", "giglabo-mp"),
            json!({"parent": {"type": "quote_details"}}),
        ];
        let session = |status: &str, store: &str| {
            json!({"id": "cs_1", "mode": "payment", "payment_status": status,
                   "client_reference_id": CHECKOUT, "metadata": {"store_id": store}})
        };
        let sessions = [
            session("paid", STORE),
            session("unpaid", STORE),
            session("paid", "giglabo-mp"),
        ];
        assert_eq!(
            paid_of(&invoices, &sessions, STORE),
            [
                Paid::Subscription("sub_1".to_owned()),
                Paid::Order {
                    checkout: Uuid::parse_str(CHECKOUT).unwrap(),
                    session: "cs_1".to_owned()
                },
            ]
        );
    }

    #[test]
    fn events_about_another_store_s_objects_are_ignored() {
        let session = |metadata: Value| {
            json!({"id": "cs_1", "mode": "subscription", "client_reference_id": CHECKOUT,
                   "metadata": metadata, "customer": "c", "subscription": "s"})
        };
        for metadata in [
            json!({"store_id": "giglabo-mp"}),
            json!({}),
            json!({"devtab_checkout": CHECKOUT}),
        ] {
            assert_eq!(
                one("checkout.session.completed", &session(metadata.clone())),
                Signal::Ignored,
                "{metadata}"
            );
        }
        let theirs = json!({"id": "sub_9", "metadata": {"store_id": "giglabo-mp"}});
        assert_eq!(
            one("customer.subscription.updated", &theirs),
            Signal::Ignored
        );
        // No store named: read, and skipped then unless ours.
        assert_eq!(
            one(
                "customer.subscription.updated",
                &json!({"id": "sub_9", "metadata": {}})
            ),
            Signal::SubscriptionChanged {
                subscription: "sub_9".to_owned()
            }
        );
        let invoice = json!({"id": "in_9", "parent": {"type": "subscription_details",
            "subscription_details": {"subscription": "sub_9", "metadata": {"store_id": "other"}}}});
        assert_eq!(one("invoice.paid", &invoice), Signal::Ignored);
        assert_eq!(one("invoice.payment_failed", &invoice), Signal::Ignored);
    }

    #[test]
    fn a_subscription_is_ours_by_its_store_or_without_one_by_our_checkout() {
        let mut ours = subscription("active", "paid");
        ours["metadata"]["store_id"] = json!(STORE);
        assert!(read_subscription(&ours, STORE).unwrap().ours);
        assert!(
            read_subscription(&subscription("active", "paid"), STORE)
                .unwrap()
                .ours
        );
        let mut theirs = subscription("active", "paid");
        theirs["metadata"]["store_id"] = json!("giglabo-mp");
        assert!(!read_subscription(&theirs, STORE).unwrap().ours);
        let mut by_hand = subscription("active", "paid");
        by_hand["metadata"] = json!({});
        assert!(!read_subscription(&by_hand, STORE).unwrap().ours);
    }

    fn subscription(status: &str, invoice: &str) -> Value {
        json!({
            "id": "sub_1", "status": status, "customer": "cus_1",
            "cancel_at_period_end": false, "cancel_at": null,
            "metadata": {"devtab_checkout": CHECKOUT},
            "items": {"data": [{"price": {"id": "price_month"}, "current_period_end": 1_796_083_200}]},
            "latest_invoice": {"id": "in_1", "status": invoice},
        })
    }

    #[test]
    fn a_subscription_s_state_is_read_from_its_item_and_latest_invoice() {
        let snapshot = read_subscription(&subscription("active", "paid"), STORE).unwrap();
        assert_eq!(snapshot.status, SubscriptionStatus::Active);
        assert_eq!(snapshot.price_id, "price_month");
        assert_eq!(snapshot.current_period_end.unix_timestamp(), 1_796_083_200);
        assert!(snapshot.period_paid);
        assert!(!snapshot.cancel_at_period_end);
        assert_eq!(snapshot.customer, "cus_1");
        assert_eq!(snapshot.checkout, Uuid::parse_str(CHECKOUT).ok());
        assert!(
            !read_subscription(&subscription("active", "open"), STORE)
                .unwrap()
                .period_paid
        );
        for (status, want) in [
            ("past_due", SubscriptionStatus::PastDue),
            ("incomplete", SubscriptionStatus::Incomplete),
            ("paused", SubscriptionStatus::Paused),
            ("canceled", SubscriptionStatus::Ended),
            ("unpaid", SubscriptionStatus::Ended),
            ("incomplete_expired", SubscriptionStatus::Ended),
        ] {
            assert_eq!(
                read_subscription(&subscription(status, "open"), STORE)
                    .unwrap()
                    .status,
                want
            );
        }
        let mut cancel_at = subscription("active", "paid");
        cancel_at["cancel_at"] = json!(1_796_083_200);
        assert!(
            read_subscription(&cancel_at, STORE)
                .unwrap()
                .cancel_at_period_end
        );
        let mut two_items = subscription("active", "paid");
        two_items["items"]["data"] = json!([{"price": {"id": "a"}}, {"price": {"id": "b"}}]);
        assert!(matches!(
            read_subscription(&two_items, STORE),
            Err(ProviderError::Refused(_))
        ));
    }

    #[test]
    fn a_schedule_s_next_price_is_its_next_phase_s() {
        let schedule = |status: &str, phases: Value| {
            json!({
                "status": status,
                "current_phase": { "start_date": 100, "end_date": 200 },
                "phases": phases,
            })
        };
        let phase =
            |start: i64, price: &str| json!({ "start_date": start, "items": [{ "price": price }] });
        let two = json!([phase(100, "price_year"), phase(200, "price_month")]);
        assert_eq!(
            next_price(&schedule("active", two.clone())).as_deref(),
            Some("price_month")
        );
        // Released or over, the last phase, and nothing readable: none.
        assert_eq!(next_price(&schedule("released", two)), None);
        let last = json!([phase(50, "price_year"), phase(100, "price_month")]);
        assert_eq!(next_price(&schedule("active", last)), None);
        assert_eq!(next_price(&json!({ "status": "active" })), None);
    }
}
