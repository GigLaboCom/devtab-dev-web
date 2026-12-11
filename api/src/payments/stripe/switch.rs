//! Changing a personal plan at Stripe.
//!
//! - From one subscription to another: the customer portal's
//!   `subscription_update_confirm` page ([`StripeProvider::switch_url`]), in
//!   a portal configuration of this store's own
//!   ([`StripeProvider::put_portal_configuration`], `admin stripe portal`),
//!   never the account's default one, which other stores may share. Stripe
//!   shows the amount and takes the payment: a longer period at once, less
//!   the unused part of the paid one; a shorter period once the paid one is
//!   over.
//! - From a subscription to the lifetime plan: a one-time checkout of the
//!   lifetime price less [`unused`], the part of the paid period still to
//!   come, at what was paid for it without tax; once paid, the subscription
//!   is cancelled ([`StripeProvider::cancel_subscription`]).

use serde_json::Value;
use time::OffsetDateTime;
use uuid::Uuid;

use super::{STORE_METADATA_KEY, StripeProvider, is_object_id, text};
use crate::payments::ProviderError;

/// The least a payment may be, in the currency's minor units: Stripe's own
/// minimum for EUR and USD.
pub const MINIMUM_MINOR: i64 = 50;

/// What a subscription's paid period cost, as its invoice says it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PaidPeriod {
    /// The invoice that paid it.
    pub invoice: String,
    pub currency: String,
    /// Without tax and after discounts.
    pub net_minor: i64,
    pub start: OffsetDateTime,
    pub end: OffsetDateTime,
}

/// What became of the money an invoice took.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Charged {
    pub charged_minor: i64,
    pub refunded_minor: i64,
    pub disputed: bool,
}

/// The unused part of a paid period, without tax.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Unused {
    pub amount_minor: i64,
    pub currency: String,
}

/// The period a subscription (its `latest_invoice` expanded) has paid and is
/// in at `now`; none when it is overdue, unpaid, ended or paused.
pub fn paid_period(subscription: &Value, now: OffsetDateTime) -> Option<PaidPeriod> {
    if subscription.get("status")?.as_str()? != "active" {
        return None;
    }
    let [item] = subscription
        .get("items")?
        .get("data")?
        .as_array()?
        .as_slice()
    else {
        return None;
    };
    let end = item.get("current_period_end")?.as_i64()?;
    let price = item.get("price")?.get("id")?.as_str()?;
    let invoice = subscription.get("latest_invoice")?;
    if invoice.get("status")?.as_str()? != "paid" {
        return None;
    }
    let mut start: Option<i64> = None;
    let mut net_minor = 0;
    for line in invoice.get("lines")?.get("data")?.as_array()? {
        let Some(period) = line.get("period") else {
            continue;
        };
        let ends = period.get("end").and_then(Value::as_i64);
        let starts = period.get("start").and_then(Value::as_i64);
        let of_price = line
            .get("pricing")
            .and_then(|p| p.get("price_details"))
            .and_then(|p| p.get("price"))
            .and_then(Value::as_str)
            == Some(price);
        let amount = line.get("amount").and_then(Value::as_i64).unwrap_or(0);
        // What this period costs; the credit of a plan left (negative) was
        // paid before, so it is paid money too.
        let (Some(starts), Some(ends)) = (starts, ends) else {
            continue;
        };
        if !of_price || amount <= 0 || ends != end {
            continue;
        }
        net_minor += amount
            - minor_sum(line, "discount_amounts", |_| true)
            - minor_sum(line, "taxes", |tax| {
                tax.get("tax_behavior").and_then(Value::as_str) == Some("inclusive")
            });
        start = Some(start.map_or(starts, |s| s.min(starts)));
    }
    let (start, end) = (
        OffsetDateTime::from_unix_timestamp(start?).ok()?,
        OffsetDateTime::from_unix_timestamp(end).ok()?,
    );
    if net_minor <= 0 || !(start..end).contains(&now) {
        return None;
    }
    Some(PaidPeriod {
        invoice: invoice.get("id")?.as_str()?.to_owned(),
        currency: invoice.get("currency")?.as_str()?.to_ascii_uppercase(),
        net_minor,
        start,
        end,
    })
}

/// The sum of `amount` in the entries of `line[field]` that `counts`.
fn minor_sum(line: &Value, field: &str, counts: impl Fn(&Value) -> bool) -> i64 {
    line.get(field)
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .filter(|entry| counts(entry))
        .filter_map(|entry| entry.get("amount").and_then(Value::as_i64))
        .sum()
}

/// The unused part of `period` at `now`: its price less what was refunded,
/// times the share of the period still to come, to the nearest minor unit.
/// Nothing for a disputed payment; never negative, never above what was
/// paid.
pub fn unused(period: &PaidPeriod, charged: Charged, now: OffsetDateTime) -> i64 {
    if charged.disputed {
        return 0;
    }
    let kept = if charged.charged_minor > 0 {
        let refunded = charged.refunded_minor.clamp(0, charged.charged_minor);
        share(
            period.net_minor,
            charged.charged_minor - refunded,
            charged.charged_minor,
        )
    } else {
        period.net_minor
    };
    let whole = (period.end - period.start).whole_seconds();
    let left = (period.end - now).whole_seconds().clamp(0, whole.max(0));
    share(kept, left, whole).clamp(0, kept.max(0))
}

/// `amount` × `part` / `whole`, to the nearest unit.
fn share(amount: i64, part: i64, whole: i64) -> i64 {
    if whole <= 0 {
        return 0;
    }
    let (amount, part, whole) = (i128::from(amount), i128::from(part), i128::from(whole));
    i64::try_from((amount * part * 2 + whole).div_euclid(whole * 2)).unwrap_or(0)
}

/// What `price_minor` costs after `unused_minor`: never below Stripe's
/// minimum, never above the price.
pub fn reduced_price(price_minor: i64, unused_minor: i64) -> i64 {
    (price_minor - unused_minor.max(0))
        .max(MINIMUM_MINOR)
        .min(price_minor)
}

/// The prices a portal configuration lets a customer move between.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PortalPlans {
    pub product: String,
    /// The personal subscription plans' prices.
    pub prices: Vec<String>,
}

/// The form of this store's portal configuration: a subscription moves to
/// a longer period at once (a new period, charged at once less the unused
/// part of the old one) and to a shorter one when the paid period ends; it
/// is cancelled at the period's end; the card, the address and the invoices
/// are there too. `site_url` without a slash at the end.
pub fn portal_configuration_form(
    store: &str,
    site_url: &str,
    plans: &PortalPlans,
) -> Vec<(String, String)> {
    let update = "features[subscription_update]";
    let mut form: Vec<(String, String)> = [
        (
            "business_profile[privacy_policy_url]",
            format!("{site_url}/privacy/"),
        ),
        (
            "business_profile[terms_of_service_url]",
            format!("{site_url}/terms/"),
        ),
        ("features[invoice_history][enabled]", "true".to_owned()),
        (
            "features[payment_method_update][enabled]",
            "true".to_owned(),
        ),
        ("features[customer_update][enabled]", "true".to_owned()),
        (
            "features[customer_update][allowed_updates][0]",
            "name".to_owned(),
        ),
        (
            "features[customer_update][allowed_updates][1]",
            "email".to_owned(),
        ),
        (
            "features[customer_update][allowed_updates][2]",
            "address".to_owned(),
        ),
        ("features[subscription_cancel][enabled]", "true".to_owned()),
        (
            "features[subscription_cancel][mode]",
            "at_period_end".to_owned(),
        ),
        (
            "features[subscription_cancel][proration_behavior]",
            "none".to_owned(),
        ),
    ]
    .into_iter()
    .map(|(key, value)| (key.to_owned(), value))
    .collect();
    form.extend([
        (format!("{update}[enabled]"), "true".to_owned()),
        (
            format!("{update}[default_allowed_updates][0]"),
            "price".to_owned(),
        ),
        (
            format!("{update}[proration_behavior]"),
            "always_invoice".to_owned(),
        ),
        // A yearly plan bought in a month's middle runs a year from then.
        (format!("{update}[billing_cycle_anchor]"), "now".to_owned()),
        (
            format!("{update}[schedule_at_period_end][conditions][0][type]"),
            "shortening_interval".to_owned(),
        ),
        (
            format!("{update}[products][0][product]"),
            plans.product.clone(),
        ),
    ]);
    for (i, price) in plans.prices.iter().enumerate() {
        form.push((format!("{update}[products][0][prices][{i}]"), price.clone()));
    }
    form.push((format!("metadata[{STORE_METADATA_KEY}]"), store.to_owned()));
    form
}

impl StripeProvider {
    /// The unused part of what the subscription paid for its period, none
    /// when nothing of it is paid (see [`paid_period`]).
    pub async fn unused_part(
        &self,
        subscription: &str,
        now: OffsetDateTime,
    ) -> Result<Option<Unused>, ProviderError> {
        let subscription = self.subscription_object(subscription).await?;
        let Some(period) = paid_period(&subscription, now) else {
            return Ok(None);
        };
        let charged = self.charged_by(&period.invoice).await?;
        let amount_minor = unused(&period, charged, now);
        Ok((amount_minor > 0).then_some(Unused {
            amount_minor,
            currency: period.currency,
        }))
    }

    /// The charges that paid `invoice`.
    async fn charged_by(&self, invoice: &str) -> Result<Charged, ProviderError> {
        let payments = self
            .client
            .get(
                "/v1/invoice_payments",
                &[("invoice", invoice), ("status", "paid")],
            )
            .await?;
        let mut charged = Charged::default();
        let list = payments.get("data").and_then(Value::as_array);
        for payment in list.into_iter().flatten() {
            let Some(intent) = payment
                .get("payment")
                .and_then(|p| p.get("payment_intent"))
                .and_then(Value::as_str)
            else {
                continue;
            };
            let answer = self
                .client
                .get("/v1/charges", &[("payment_intent", intent)])
                .await?;
            let taken = answer.get("data").and_then(Value::as_array);
            for charge in taken.into_iter().flatten() {
                if charge.get("status").and_then(Value::as_str) != Some("succeeded") {
                    continue;
                }
                let minor = |name: &str| charge.get(name).and_then(Value::as_i64).unwrap_or(0);
                charged.charged_minor += minor("amount");
                charged.refunded_minor += minor("amount_refunded");
                charged.disputed |= charge.get("disputed").and_then(Value::as_bool) == Some(true);
            }
        }
        Ok(charged)
    }

    /// The portal's page that moves `subscription` to `price_id`, returning
    /// to `return_url`, in `locale`. Needs this store's portal configuration.
    pub async fn switch_url(
        &self,
        customer: &str,
        subscription: &str,
        price_id: &str,
        return_url: &str,
        locale: &str,
    ) -> Result<String, ProviderError> {
        let configuration = self.settings.portal_configuration.clone().ok_or_else(|| {
            ProviderError::Unsupported(
                "changing plans without DEVTAB_STRIPE_PORTAL_CONFIGURATION".to_owned(),
            )
        })?;
        let object = self.subscription_object(subscription).await?;
        let item = object
            .get("items")
            .and_then(|items| items.get("data"))
            .and_then(Value::as_array)
            .and_then(|items| items.first())
            .ok_or_else(|| {
                ProviderError::Refused(format!("subscription {subscription} has no item"))
            })?;
        let confirm = "flow_data[subscription_update_confirm]";
        let form: Vec<(String, String)> = vec![
            ("customer".into(), customer.to_owned()),
            ("configuration".into(), configuration),
            ("return_url".into(), return_url.to_owned()),
            ("locale".into(), locale.to_owned()),
            (
                "flow_data[type]".into(),
                "subscription_update_confirm".into(),
            ),
            (format!("{confirm}[subscription]"), subscription.to_owned()),
            (format!("{confirm}[items][0][id]"), text(item, "id")?),
            (format!("{confirm}[items][0][price]"), price_id.to_owned()),
            (format!("{confirm}[items][0][quantity]"), "1".into()),
            (
                "flow_data[after_completion][type]".into(),
                "redirect".into(),
            ),
            (
                "flow_data[after_completion][redirect][return_url]".into(),
                return_url.to_owned(),
            ),
        ];
        let key = format!("switch-{}", Uuid::new_v4());
        let session = self
            .client
            .post("/v1/billing_portal/sessions", &form, &key)
            .await?;
        text(&session, "url")
    }

    /// Cancels the subscription now, with no refund and no further invoice;
    /// true when it was still there. One already cancelled (Stripe answers
    /// 404 then) is the result asked for.
    pub async fn cancel_subscription(&self, id: &str) -> Result<bool, ProviderError> {
        if !is_object_id(id) {
            return Err(ProviderError::Refused(format!("subscription `{id}`")));
        }
        match self
            .client
            .delete(
                &format!("/v1/subscriptions/{id}"),
                &[("prorate", "false"), ("invoice_now", "false")],
            )
            .await
        {
            Ok(_) => Ok(true),
            Err(ProviderError::NotFound(_)) => Ok(false),
            Err(err) => Err(err),
        }
    }

    /// Closes an open Checkout Session, so that it cannot be paid any more;
    /// Stripe refuses for one that is paid or closed.
    pub async fn expire_checkout(&self, id: &str) -> Result<(), ProviderError> {
        if !is_object_id(id) {
            return Err(ProviderError::NotFound(format!("checkout session `{id}`")));
        }
        self.client
            .post(
                &format!("/v1/checkout/sessions/{id}/expire"),
                &[],
                &format!("expire-{id}"),
            )
            .await
            .map(|_| ())
    }

    /// The product a price is of.
    pub async fn product_of(&self, price_id: &str) -> Result<String, ProviderError> {
        if !is_object_id(price_id) {
            return Err(ProviderError::NotFound(format!("price `{price_id}`")));
        }
        let price = self
            .client
            .get(&format!("/v1/prices/{price_id}"), &[])
            .await?;
        text(&price, "product")
    }

    /// This store's portal configuration: the one the settings name, else
    /// the one whose metadata names the store.
    pub async fn portal_configuration(&self) -> Result<Option<String>, ProviderError> {
        if let Some(id) = &self.settings.portal_configuration {
            return Ok(Some(id.clone()));
        }
        let list = self
            .client
            .get(
                "/v1/billing_portal/configurations",
                &[("active", "true"), ("limit", "100")],
            )
            .await?;
        Ok(list
            .get("data")
            .and_then(Value::as_array)
            .into_iter()
            .flatten()
            .find(|c| {
                c.get("is_default").and_then(Value::as_bool) != Some(true)
                    && c.get("metadata")
                        .and_then(|m| m.get(STORE_METADATA_KEY))
                        .and_then(Value::as_str)
                        == Some(self.settings.store.as_str())
            })
            .and_then(|c| c.get("id"))
            .and_then(Value::as_str)
            .map(str::to_owned))
    }

    /// Creates this store's portal configuration, or updates `existing`; its
    /// id (`bpc_…`).
    pub async fn put_portal_configuration(
        &self,
        existing: Option<&str>,
        site_url: &str,
        plans: &PortalPlans,
    ) -> Result<String, ProviderError> {
        let form = portal_configuration_form(&self.settings.store, site_url, plans);
        let path = match existing {
            Some(id) if is_object_id(id) => format!("/v1/billing_portal/configurations/{id}"),
            Some(id) => return Err(ProviderError::NotFound(format!("configuration `{id}`"))),
            None => "/v1/billing_portal/configurations".to_owned(),
        };
        let key = format!("portal-configuration-{}", Uuid::new_v4());
        let saved = self.client.post(&path, &form, &key).await?;
        text(&saved, "id")
    }

    /// The subscription as Stripe has it, its latest invoice expanded.
    pub(super) async fn subscription_object(&self, id: &str) -> Result<Value, ProviderError> {
        if !is_object_id(id) {
            return Err(ProviderError::NotFound(format!("subscription `{id}`")));
        }
        self.client
            .get(
                &format!("/v1/subscriptions/{id}"),
                &[("expand[]", "latest_invoice")],
            )
            .await
    }
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    const START: i64 = 1_796_083_200;
    const DAY: i64 = 86_400;

    fn at(day: i64) -> OffsetDateTime {
        OffsetDateTime::from_unix_timestamp(START + day * DAY).unwrap()
    }

    fn line(amount: i64, price: &str, days: i64) -> Value {
        json!({
            "amount": amount, "discount_amounts": [], "taxes": [
                { "amount": amount * 19 / 100, "tax_behavior": "exclusive" }
            ],
            "period": { "start": START, "end": START + days * DAY },
            "pricing": { "type": "price_details", "price_details": { "price": price } },
        })
    }

    fn subscription(lines: &[Value], days: i64) -> Value {
        json!({
            "id": "sub_1", "status": "active",
            "items": { "data": [{
                "id": "si_1", "price": { "id": "price_now" },
                "current_period_start": START, "current_period_end": START + days * DAY,
            }] },
            "latest_invoice": {
                "id": "in_1", "status": "paid", "currency": "eur",
                "lines": { "data": lines },
            },
        })
    }

    fn left(subscription: &Value, charged: Charged, day: i64) -> i64 {
        paid_period(subscription, at(day)).map_or(0, |p| unused(&p, charged, at(day)))
    }

    /// An untouched payment of `charged` with tax.
    fn paid(charged: i64) -> Charged {
        Charged {
            charged_minor: charged,
            ..Charged::default()
        }
    }

    #[test]
    fn the_unused_part_is_the_share_of_the_paid_period_still_to_come_without_tax() {
        let monthly = subscription(&[line(600, "price_now", 30)], 30);
        assert_eq!(left(&monthly, paid(714), 0), 600);
        assert_eq!(left(&monthly, paid(714), 15), 300, "half a month");
        assert_eq!(left(&monthly, paid(714), 29), 20);
        let annual = subscription(&[line(4900, "price_now", 366)], 366);
        assert_eq!(left(&annual, paid(5831), 183), 2450, "half a year");
        assert_eq!(left(&annual, paid(5831), 366), 0, "over");
        assert_eq!(left(&annual, paid(5831), 400), 0, "long over");
    }

    #[test]
    fn a_plan_changed_before_counts_its_whole_new_period_at_what_it_cost() {
        // A month's plan left after a while for a year's: 49.00 less 5.99.
        let mut credit = line(-599, "price_before", 30);
        credit["taxes"] = json!([]);
        let switched = subscription(&[credit, line(4900, "price_now", 366)], 366);
        assert_eq!(left(&switched, paid(5118), 0), 4900);
        assert_eq!(left(&switched, paid(5118), 183), 2450);
    }

    #[test]
    fn a_discount_or_a_tax_within_the_price_is_not_money_kept() {
        let mut half = line(600, "price_now", 30);
        half["discount_amounts"] = json!([{ "amount": 300, "discount": "di_1" }]);
        assert_eq!(left(&subscription(&[half], 30), paid(357), 0), 300);
        let mut free = line(600, "price_now", 30);
        free["discount_amounts"] = json!([{ "amount": 600 }]);
        assert_eq!(left(&subscription(&[free], 30), Charged::default(), 0), 0);
        let mut inclusive = line(714, "price_now", 30);
        inclusive["taxes"] = json!([{ "amount": 114, "tax_behavior": "inclusive" }]);
        assert_eq!(left(&subscription(&[inclusive], 30), paid(714), 0), 600);
    }

    #[test]
    fn an_unpaid_overdue_refunded_or_disputed_period_has_nothing_unused() {
        let monthly = subscription(&[line(600, "price_now", 30)], 30);
        for status in ["past_due", "unpaid", "canceled", "incomplete", "paused"] {
            let mut overdue = monthly.clone();
            overdue["status"] = json!(status);
            assert_eq!(left(&overdue, paid(714), 1), 0, "{status}");
        }
        for status in ["draft", "open", "uncollectible", "void"] {
            let mut unpaid = monthly.clone();
            unpaid["latest_invoice"]["status"] = json!(status);
            assert_eq!(left(&unpaid, paid(714), 1), 0, "{status}");
        }
        let refunded = |refunded_minor| Charged {
            charged_minor: 714,
            refunded_minor,
            disputed: false,
        };
        assert_eq!(left(&monthly, refunded(714), 15), 0);
        assert_eq!(left(&monthly, refunded(357), 15), 150, "half refunded");
        assert_eq!(left(&monthly, refunded(900), 15), 0);
        let disputed = Charged {
            disputed: true,
            ..paid(714)
        };
        assert_eq!(left(&monthly, disputed, 15), 0);
    }

    #[test]
    fn the_price_left_to_pay_is_within_stripe_s_minimum_and_the_price() {
        assert_eq!(reduced_price(14_900, 300), 14_600);
        assert_eq!(reduced_price(14_900, 2450), 12_450);
        assert_eq!(reduced_price(14_900, 0), 14_900);
        assert_eq!(reduced_price(14_900, -5), 14_900);
        assert_eq!(reduced_price(14_900, 20_000), MINIMUM_MINOR);
        assert_eq!(reduced_price(30, 0), 30);
    }

    #[test]
    fn the_portal_moves_to_a_longer_period_at_once_and_to_a_shorter_one_at_its_end() {
        let form = portal_configuration_form(
            "devtab",
            "https://web.example.invalid",
            &PortalPlans {
                product: "prod_1".to_owned(),
                prices: vec!["price_m".to_owned(), "price_y".to_owned()],
            },
        );
        let value = |key: &str| form.iter().find(|(k, _)| k == key).map(|(_, v)| v.as_str());
        let update = |key: &str| value(&format!("features[subscription_update]{key}"));
        assert_eq!(update("[proration_behavior]"), Some("always_invoice"));
        assert_eq!(update("[billing_cycle_anchor]"), Some("now"));
        assert_eq!(
            update("[schedule_at_period_end][conditions][0][type]"),
            Some("shortening_interval")
        );
        assert_eq!(update("[products][0][prices][1]"), Some("price_y"));
        assert_eq!(
            value("features[subscription_cancel][mode]"),
            Some("at_period_end")
        );
        assert_eq!(value("metadata[store_id]"), Some("devtab"));
    }
}
