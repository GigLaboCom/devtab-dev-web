//! Business events: one log line `BIZEVENT {json}` per sale and per refund,
//! the format the owner's other products use (giglabo, after smblob-cluster's
//! `docs/business-events.md`): the marker, one space, compact JSON as the
//! last thing on the line, logged as the message itself. `product` and
//! `event` come first; empty fields are left out.
//!
//! Written once, after the transaction that changed the licence committed,
//! never on a repeated event. Nothing about the buyer (`backend.md` §8.4):
//! the plan, the licence's id, and the catalogue's price without tax.

use serde::Serialize;

use crate::store::licences::Sale;

/// The product's name in the lines.
pub const PRODUCT: &str = "devtab";

/// What happened.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BizEvent {
    /// A licence was issued from a paid checkout.
    Purchased,
    /// A refund or a lost dispute revoked a licence.
    Refund,
}

/// The line for `event` about `sale`.
pub fn line(event: BizEvent, sale: &Sale) -> String {
    let name = match (event, sale.kind.as_str()) {
        (BizEvent::Refund, _) => "refund",
        (BizEvent::Purchased, "one_time") => "lifetime_purchased",
        (BizEvent::Purchased, _) => "subscription_purchased",
    };
    // Major units, as the other products send them.
    #[allow(clippy::cast_precision_loss)]
    let amount = sale
        .amount_minor
        .filter(|_| sale.currency.is_some())
        .map(|minor| minor as f64 / 100.0);
    let fields = Fields {
        product: PRODUCT,
        event: name,
        plan: &sale.plan_id,
        lid: &sale.lid,
        amount,
        currency: amount.and(sale.currency.as_deref()),
    };
    // A struct of strings and a number always serializes.
    let json = serde_json::to_string(&fields).unwrap_or_default();
    format!("BIZEVENT {json}")
}

/// The line's fields, in their order.
#[derive(Serialize)]
struct Fields<'a> {
    product: &'a str,
    event: &'a str,
    plan: &'a str,
    lid: &'a str,
    #[serde(skip_serializing_if = "Option::is_none")]
    amount: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    currency: Option<&'a str>,
}

#[cfg(test)]
mod tests {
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

    #[test]
    fn a_line_is_the_marker_and_compact_json_product_and_event_first() {
        assert_eq!(
            line(BizEvent::Purchased, &sale("one_time", Some(14_900))),
            r#"BIZEVENT {"product":"devtab","event":"lifetime_purchased","plan":"pro-lifetime","lid":"lic_X","amount":149.0,"currency":"EUR"}"#
        );
        assert_eq!(
            line(BizEvent::Refund, &sale("subscription", None)),
            r#"BIZEVENT {"product":"devtab","event":"refund","plan":"pro-lifetime","lid":"lic_X"}"#
        );
        assert!(
            line(BizEvent::Purchased, &sale("subscription", Some(600)))
                .contains(r#""event":"subscription_purchased""#)
        );
    }
}
