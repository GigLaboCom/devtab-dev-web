//! The purchase path against the test database: provider events turned into
//! licences (`process_event`), the webhook route, the queue's worker and the
//! checkout routes for the site.
//!
//! Stripe itself is never reached: `process_event` gets a provider double
//! whose subscription state the test sets (with Stripe's real mapping of
//! events to signals), and the routes that call Stripe's API get a stand-in
//! on a loopback port. Supabase Auth's admin API, which invites the buyers
//! of guest checkouts, is a stand-in too, which makes the invited user in
//! the test database as Auth would. Tests that need the database are skipped without
//! `DEVTAB_TEST_DATABASE_URL`; each makes its own plan, people and ids and
//! deletes them at the end.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::too_many_lines)]

mod support;

use std::collections::{HashMap, VecDeque};
use std::sync::{Arc, Mutex};

use axum::body::Body;
use axum::extract::{Path, Query, State};
use axum::http::{HeaderMap, Request, StatusCode};
use axum::routing::{get, post};
use axum::{Json, Router};
use base64::Engine as _;
use base64::engine::general_purpose::STANDARD;
use devtab_api::accounts::{Accounts, SecretKey};
use devtab_api::auth::Verifier;
use devtab_api::clock::{Clock as _, ManualClock, SharedClock};
use devtab_api::jobs::worker;
use devtab_api::licence::signer;
use devtab_api::mail::MailKind;
use devtab_api::payments::biz::BizEvent;
use devtab_api::payments::check::{self, Paid, Verdict};
use devtab_api::payments::process::{self, ProcessError, Processed};
use devtab_api::payments::stripe::keys::{ApiKey, WebhookSecret};
use devtab_api::payments::stripe::{
    self, CheckoutUi, StripeMode, StripeProvider, StripeSettings, subscriptions,
};
use devtab_api::payments::{
    EventSource, OrderSnapshot, PaymentSnapshot, Payments, ProviderError, ProviderFuture, Signal,
    SubscriptionSnapshot, SubscriptionStatus,
};
use devtab_api::store::{checkouts, events};
use devtab_api::{AppState, Config, internal_app, public_app};
use hmac::{Hmac, KeyInit as _, Mac as _};
use http_body_util::BodyExt as _;
use jsonwebtoken::{Algorithm, EncodingKey, Header};
use serde_json::{Value, json};
use sha2::Sha256;
use sqlx::{Connection as _, PgConnection, Row as _};
use time::{Duration, OffsetDateTime};
use tower::ServiceExt as _;
use uuid::Uuid;

const ISSUER: &str = "http://127.0.0.1:54332/auth/v1";
const WEBHOOK_SECRET: &str = "whsec_purchasetests";

fn shared(clock: &ManualClock) -> SharedClock {
    Arc::new(clock.clone())
}

// ---- a provider double ----

/// Stripe's mapping of events, with subscription and payment states the test
/// sets.
#[derive(Debug, Default)]
struct Double {
    subscriptions: Mutex<Vec<SubscriptionSnapshot>>,
    payment: Mutex<Option<PaymentSnapshot>>,
    /// The address typed in each provider checkout, by its id.
    emails: Mutex<HashMap<String, String>>,
    /// Each one-time checkout's state, by its id.
    orders: Mutex<HashMap<String, OrderSnapshot>>,
    /// The payments the provider reports as paid, whatever the window.
    paid: Mutex<Vec<Paid>>,
}

impl Double {
    fn set(&self, snapshot: SubscriptionSnapshot) {
        let mut all = self.subscriptions.lock().unwrap();
        all.retain(|s| s.id != snapshot.id);
        all.push(snapshot);
    }
}

impl EventSource for Double {
    fn id(&self) -> &'static str {
        stripe::ID
    }

    fn signals(&self, kind: &str, object: &Value) -> Vec<Signal> {
        subscriptions::signals(kind, object, "devtab")
    }

    fn subscription<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, SubscriptionSnapshot> {
        Box::pin(async move {
            // Give a parallel event the chance to run in between.
            tokio::task::yield_now().await;
            self.subscriptions
                .lock()
                .unwrap()
                .iter()
                .find(|s| s.id == id)
                .cloned()
                .ok_or_else(|| ProviderError::NotFound(format!("subscription {id}")))
        })
    }

    fn charge<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, PaymentSnapshot> {
        Box::pin(async move {
            self.payment
                .lock()
                .unwrap()
                .clone()
                .ok_or_else(|| ProviderError::NotFound(format!("charge {id}")))
        })
    }

    fn dispute<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, PaymentSnapshot> {
        self.charge(id)
    }

    fn checkout_email<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, Option<String>> {
        Box::pin(async move { Ok(self.emails.lock().unwrap().get(id).cloned()) })
    }

    fn order<'a>(&'a self, id: &'a str) -> ProviderFuture<'a, OrderSnapshot> {
        Box::pin(async move {
            tokio::task::yield_now().await;
            self.orders
                .lock()
                .unwrap()
                .get(id)
                .cloned()
                .ok_or_else(|| ProviderError::NotFound(format!("checkout session {id}")))
        })
    }

    fn paid_between(
        &self,
        _from: OffsetDateTime,
        _to: OffsetDateTime,
    ) -> ProviderFuture<'_, Vec<Paid>> {
        Box::pin(async move { Ok(self.paid.lock().unwrap().clone()) })
    }
}

// ---- the world of one test ----

struct World {
    url: String,
    owner: PgConnection,
    plan: String,
    price: String,
    people: Vec<Uuid>,
}

impl World {
    async fn new(available: bool) -> Option<Self> {
        Self::with(available, None).await
    }

    /// A world whose plan is a team plan of at least `min_members`, or a
    /// personal one.
    async fn with(available: bool, min_members: Option<i16>) -> Option<Self> {
        Self::of_kind(available, min_members, Some("month")).await
    }

    /// A world whose plan is paid once (the lifetime plan).
    async fn lifetime() -> Option<Self> {
        Self::of_kind(false, None, None).await
    }

    async fn of_kind(
        available: bool,
        min_members: Option<i16>,
        interval: Option<&str>,
    ) -> Option<Self> {
        let url = support::database_url()?;
        let mut owner = PgConnection::connect(&url).await.unwrap();
        let tag = &Uuid::new_v4().simple().to_string()[..12];
        let plan = format!("buy-{tag}");
        let price = format!("price_{tag}");
        let kind = if interval.is_some() {
            "subscription"
        } else {
            "one_time"
        };
        sqlx::query(
            r#"insert into app.plans (id, kind, "interval", seats, sort, available, min_members)
               values ($1, $4, $5, 2, 99, $2, $3)"#,
        )
        .bind(&plan)
        .bind(available)
        .bind(min_members)
        .bind(kind)
        .bind(interval)
        .execute(&mut owner)
        .await
        .unwrap();
        sqlx::query(
            "insert into app.plan_prices (plan_id, provider, provider_price_id, currency, amount_minor)
             values ($1, 'stripe', $2, 'EUR', 900)",
        )
        .bind(&plan)
        .bind(&price)
        .execute(&mut owner)
        .await
        .unwrap();
        Some(Self {
            url,
            owner,
            plan,
            price,
            people: Vec::new(),
        })
    }

    async fn person(&mut self) -> Uuid {
        let email = format!("buyer-{}@example.invalid", Uuid::new_v4().simple());
        let id = support::insert_auth_user(&mut self.owner, &email).await;
        self.people.push(id);
        id
    }

    async fn checkout(&mut self, user: Uuid, now: OffsetDateTime) -> Uuid {
        let price_id: Uuid = sqlx::query_scalar(
            "select id from app.plan_prices where provider = 'stripe' and provider_price_id = $1",
        )
        .bind(&self.price)
        .fetch_one(&mut self.owner)
        .await
        .unwrap();
        checkouts::insert(
            &mut self.owner,
            &checkouts::NewCheckout {
                user_id: Some(user),
                plan_id: &self.plan,
                price_id,
                provider: stripe::ID,
                locale: "en",
                created_at: now,
                expires_at: now + Duration::hours(24),
                claim_hash: None,
                for_licence_id: None,
                amount_minor: None,
            },
        )
        .await
        .unwrap()
    }

    /// A guest checkout in `locale`, started at the provider as `cs_…`: its
    /// id and the provider's id of it.
    async fn guest_checkout(&mut self, locale: &str, now: OffsetDateTime) -> (Uuid, String) {
        let price_id: Uuid = sqlx::query_scalar(
            "select id from app.plan_prices where provider = 'stripe' and provider_price_id = $1",
        )
        .bind(&self.price)
        .fetch_one(&mut self.owner)
        .await
        .unwrap();
        let claim = devtab_api::licence::secret::generate().unwrap();
        let id = checkouts::insert(
            &mut self.owner,
            &checkouts::NewCheckout {
                user_id: None,
                plan_id: &self.plan,
                price_id,
                provider: stripe::ID,
                locale,
                created_at: now,
                expires_at: now + Duration::hours(24),
                claim_hash: Some(&claim.hash),
                for_licence_id: None,
                amount_minor: None,
            },
        )
        .await
        .unwrap();
        let session = format!("cs_{}", Uuid::new_v4().simple());
        checkouts::set_provider_checkout(&mut self.owner, id, &session)
            .await
            .unwrap();
        (id, session)
    }

    /// An address nobody has, in mixed case and with spaces around, as a
    /// buyer may type it.
    fn new_email() -> String {
        format!(" Guest-{}@Example.Invalid ", Uuid::new_v4().simple())
    }

    fn snapshot(&self, id: &str, customer: &str, end: OffsetDateTime) -> SubscriptionSnapshot {
        SubscriptionSnapshot {
            id: id.to_owned(),
            status: SubscriptionStatus::Active,
            price_id: self.price.clone(),
            quantity: 1,
            current_period_end: end,
            cancel_at_period_end: false,
            next_price_id: None,
            customer: customer.to_owned(),
            period_paid: true,
            checkout: None,
            ours: true,
        }
    }

    async fn event(&mut self, kind: &str, object: Value, now: OffsetDateTime) -> i64 {
        let event_id = format!("evt_{}", Uuid::new_v4().simple());
        let payload = json!({ "id": event_id, "type": kind, "data": { "object": object } });
        events::insert(
            &mut self.owner,
            &events::NewEvent {
                provider: stripe::ID,
                event_id: &event_id,
                event_type: kind,
                occurred_at: now,
                received_at: now,
                payload: &payload,
            },
        )
        .await
        .unwrap()
        .unwrap()
    }

    /// Processes an event in its own transaction as the API role.
    async fn process(
        &self,
        source: &dyn EventSource,
        event: i64,
        now: OffsetDateTime,
    ) -> Result<Processed, ProcessError> {
        self.process_with(source, None, event, now).await
    }

    /// The same, inviting guest buyers with `accounts`.
    async fn process_with(
        &self,
        source: &dyn EventSource,
        accounts: Option<&Accounts>,
        event: i64,
        now: OffsetDateTime,
    ) -> Result<Processed, ProcessError> {
        let pool = support::api_pool(&self.url).await;
        let mut tx = pool.begin().await.unwrap();
        let schedule = devtab_api::mail::MailSchedule::default();
        let hooks = process::Hooks {
            accounts,
            schedule: &schedule,
        };
        let result = process::process_event(&mut tx, source, &hooks, event, now).await;
        if result.is_ok() {
            tx.commit().await.unwrap();
        }
        result
    }

    async fn licences_of(&mut self, subscription: &str) -> Vec<sqlx::postgres::PgRow> {
        sqlx::query(
            "select id, user_id, status, revoke_reason, paid_until, past_due_since, cancel_at_period_end
             from app.licences where provider = 'stripe' and provider_subscription_id = $1",
        )
        .bind(subscription)
        .fetch_all(&mut self.owner)
        .await
        .unwrap()
    }

    /// The business events of a licence, in their order.
    async fn biz_events_of(&mut self, licence: Uuid) -> Vec<String> {
        sqlx::query_scalar(
            "select payload->>'event' from app.jobs
             where kind = 'biz_event' and payload->>'licence' = $1::text order by run_at, id",
        )
        .bind(licence)
        .fetch_all(&mut self.owner)
        .await
        .unwrap()
    }

    async fn clean(mut self) {
        sqlx::query(
            "delete from app.jobs where kind = 'biz_event' and (payload->>'licence')::uuid in
               (select id from app.licences where plan_id = $1)",
        )
        .bind(&self.plan)
        .execute(&mut self.owner)
        .await
        .unwrap();
        sqlx::query(
            "delete from app.jobs where kind = 'payment_check' and (
               payload->>'subscription' in
                 (select provider_subscription_id from app.licences where plan_id = $1)
               or (payload->>'checkout')::uuid in (select id from app.checkouts where plan_id = $1))",
        )
        .bind(&self.plan)
        .execute(&mut self.owner)
        .await
        .unwrap();
        sqlx::query(
            "delete from app.jobs where kind = 'mail' and (payload->'data'->>'licence')::uuid in
               (select id from app.licences where plan_id = $1)",
        )
        .bind(&self.plan)
        .execute(&mut self.owner)
        .await
        .unwrap();
        sqlx::query(
            "delete from app.licence_members where licence_id in
               (select id from app.licences where plan_id = $1)",
        )
        .bind(&self.plan)
        .execute(&mut self.owner)
        .await
        .unwrap();
        sqlx::query("delete from app.licences where plan_id = $1")
            .bind(&self.plan)
            .execute(&mut self.owner)
            .await
            .unwrap();
        for id in &self.people {
            sqlx::query("delete from app.customers where user_id = $1")
                .bind(id)
                .execute(&mut self.owner)
                .await
                .unwrap();
            sqlx::query("delete from auth.users where id = $1")
                .bind(id)
                .execute(&mut self.owner)
                .await
                .unwrap();
        }
        sqlx::query("delete from app.checkouts where plan_id = $1")
            .bind(&self.plan)
            .execute(&mut self.owner)
            .await
            .unwrap();
        sqlx::query("delete from app.plan_prices where plan_id = $1")
            .bind(&self.plan)
            .execute(&mut self.owner)
            .await
            .unwrap();
        sqlx::query("delete from app.plans where id = $1")
            .bind(&self.plan)
            .execute(&mut self.owner)
            .await
            .unwrap();
    }
}

fn session(checkout: Uuid, customer: &str, subscription: &str) -> Value {
    json!({
        "id": format!("cs_{}", Uuid::new_v4().simple()), "object": "checkout.session",
        "mode": "subscription", "metadata": { "store_id": "devtab" }, "client_reference_id": checkout.to_string(),
        "customer": customer, "subscription": subscription,
    })
}

fn paid_invoice(subscription: &str) -> Value {
    json!({
        "id": format!("in_{}", Uuid::new_v4().simple()),
        "parent": { "type": "subscription_details",
                    "subscription_details": { "subscription": subscription } },
    })
}

fn ids() -> (String, String) {
    let tag = Uuid::new_v4().simple().to_string();
    (format!("sub_{tag}"), format!("cus_{tag}"))
}

// ---- process_event ----

#[tokio::test]
async fn a_checkout_and_its_invoice_at_once_issue_one_licence_to_the_buyer() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let buyer = world.person().await;
    let checkout = world.checkout(buyer, now).await;
    let (sub, cus) = ids();
    let double = Double::default();
    let mut snapshot = world.snapshot(&sub, &cus, now + Duration::days(30));
    snapshot.checkout = Some(checkout);
    double.set(snapshot);

    let completed = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            now,
        )
        .await;
    let paid = world.event("invoice.paid", paid_invoice(&sub), now).await;
    let (a, b) = tokio::join!(
        world.process(&double, completed, now),
        world.process(&double, paid, now)
    );
    assert_eq!(
        (a.unwrap(), b.unwrap()),
        (Processed::Processed, Processed::Processed)
    );

    let licences = world.licences_of(&sub).await;
    assert_eq!(
        licences.len(),
        1,
        "one licence for two events of one purchase"
    );
    let licence: Uuid = licences[0].get("id");
    assert_eq!(licences[0].get::<Option<Uuid>, _>("user_id"), Some(buyer));
    assert_eq!(licences[0].get::<String, _>("status"), "active");
    let row = sqlx::query("select status, licence_id from app.checkouts where id = $1")
        .bind(checkout)
        .fetch_one(&mut world.owner)
        .await
        .unwrap();
    assert_eq!(row.get::<String, _>("status"), "completed");
    assert_eq!(row.get::<Option<Uuid>, _>("licence_id"), Some(licence));
    let reveals: i64 =
        sqlx::query_scalar("select count(*) from app.key_reveals where licence_id = $1")
            .bind(licence)
            .fetch_one(&mut world.owner)
            .await
            .unwrap();
    assert_eq!(reveals, 1);

    // The same event again does nothing.
    assert_eq!(
        world.process(&double, paid, now).await.unwrap(),
        Processed::AlreadyDone
    );
    world.clean().await;
}

#[tokio::test]
async fn renewals_overdue_payments_and_refunds_follow_the_subscription() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let buyer = world.person().await;
    let checkout = world.checkout(buyer, now).await;
    let (sub, cus) = ids();
    let double = Double::default();
    let first_end = now + Duration::days(30);
    double.set(world.snapshot(&sub, &cus, first_end));
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            now,
        )
        .await;
    world.process(&double, event, now).await.unwrap();

    // A new period whose invoice is not paid yet: paid_until stays.
    let later = now + Duration::days(30);
    let mut renewing = world.snapshot(&sub, &cus, first_end + Duration::days(30));
    renewing.period_paid = false;
    double.set(renewing.clone());
    let event = world
        .event("customer.subscription.updated", json!({"id": sub}), later)
        .await;
    world.process(&double, event, later).await.unwrap();
    let row = &world.licences_of(&sub).await[0];
    assert_eq!(
        row.get::<Option<OffsetDateTime>, _>("paid_until")
            .map(OffsetDateTime::unix_timestamp),
        Some(first_end.unix_timestamp())
    );

    // The charge fails: overdue from now, still active, still the old period.
    renewing.status = SubscriptionStatus::PastDue;
    double.set(renewing.clone());
    let event = world
        .event("invoice.payment_failed", paid_invoice(&sub), later)
        .await;
    world.process(&double, event, later).await.unwrap();
    let row = &world.licences_of(&sub).await[0];
    assert_eq!(row.get::<String, _>("status"), "active");
    assert!(
        row.get::<Option<OffsetDateTime>, _>("past_due_since")
            .is_some()
    );

    // Paid at last.
    renewing.status = SubscriptionStatus::Active;
    renewing.period_paid = true;
    double.set(renewing.clone());
    let event = world.event("invoice.paid", paid_invoice(&sub), later).await;
    world.process(&double, event, later).await.unwrap();
    let row = &world.licences_of(&sub).await[0];
    assert_eq!(
        row.get::<Option<OffsetDateTime>, _>("paid_until")
            .map(OffsetDateTime::unix_timestamp),
        Some(renewing.current_period_end.unix_timestamp())
    );
    assert!(
        row.get::<Option<OffsetDateTime>, _>("past_due_since")
            .is_none()
    );

    // A partial refund changes nothing; a full one revokes.
    *double.payment.lock().unwrap() = Some(PaymentSnapshot {
        subscription: Some(sub.clone()),
        order: None,
        refunded_fully: false,
        dispute_lost: false,
    });
    let event = world
        .event("charge.refunded", json!({"id": "ch_1"}), later)
        .await;
    world.process(&double, event, later).await.unwrap();
    assert_eq!(
        world.licences_of(&sub).await[0].get::<String, _>("status"),
        "active"
    );
    *double.payment.lock().unwrap() = Some(PaymentSnapshot {
        subscription: Some(sub.clone()),
        order: None,
        refunded_fully: true,
        dispute_lost: false,
    });
    let event = world
        .event("charge.refunded", json!({"id": "ch_1"}), later)
        .await;
    world.process(&double, event, later).await.unwrap();
    let row = &world.licences_of(&sub).await[0];
    assert_eq!(row.get::<String, _>("status"), "revoked");
    assert_eq!(
        row.get::<Option<String>, _>("revoke_reason").as_deref(),
        Some("refund")
    );
    let licence: Uuid = row.get("id");
    assert_eq!(
        world.biz_events_of(licence).await,
        ["purchased", "payment-failed", "payment-recovered", "refund"]
    );

    // Ignored events are marked so.
    let event = world
        .event("customer.updated", json!({"id": cus}), later)
        .await;
    assert_eq!(
        world.process(&double, event, later).await.unwrap(),
        Processed::Ignored
    );
    world.clean().await;
}

#[tokio::test]
async fn a_customer_of_another_account_or_a_paid_subscription_without_our_checkout_stops() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let (first, second) = (world.person().await, world.person().await);
    let double = Double::default();
    let (sub, cus) = ids();
    let checkout = world.checkout(first, now).await;
    double.set(world.snapshot(&sub, &cus, now + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            now,
        )
        .await;
    world.process(&double, event, now).await.unwrap();

    // The second person's checkout comes back with the first one's customer.
    let (other_sub, _) = ids();
    let checkout = world.checkout(second, now).await;
    double.set(world.snapshot(&other_sub, &cus, now + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &other_sub),
            now,
        )
        .await;
    let err = world.process(&double, event, now).await.unwrap_err();
    assert!(
        matches!(&err, ProcessError::Permanent(m) if m.contains("another account")),
        "{err}"
    );
    assert!(world.licences_of(&other_sub).await.is_empty());

    // A paid subscription nobody started here.
    let (stray, stray_cus) = ids();
    double.set(world.snapshot(&stray, &stray_cus, now + Duration::days(30)));
    let event = world
        .event("customer.subscription.created", json!({"id": stray}), now)
        .await;
    let err = world.process(&double, event, now).await.unwrap_err();
    assert!(
        matches!(&err, ProcessError::Permanent(m) if m.contains("no checkout")),
        "{err}"
    );

    // Another store's paid subscription on the shared account, at a price no
    // plan of ours has: skipped, no alarm, no licence.
    let (theirs, their_cus) = ids();
    let mut snapshot = world.snapshot(&theirs, &their_cus, now + Duration::days(30));
    snapshot.price_id = "price_of_another_store".to_owned();
    snapshot.ours = false;
    double.set(snapshot);
    for kind in ["customer.subscription.created", "invoice.paid"] {
        let object = if kind == "invoice.paid" {
            paid_invoice(&theirs)
        } else {
            json!({ "id": theirs })
        };
        let event = world.event(kind, object, now).await;
        assert_eq!(
            world.process(&double, event, now).await.unwrap(),
            Processed::Ignored,
            "{kind}"
        );
    }
    // Its session never reaches the subscription.
    let mut their_session = session(checkout, &their_cus, &theirs);
    their_session["metadata"] = json!({ "store_id": "giglabo-mp" });
    let event = world
        .event("checkout.session.completed", their_session, now)
        .await;
    assert_eq!(
        world.process(&double, event, now).await.unwrap(),
        Processed::Ignored
    );
    assert!(world.licences_of(&theirs).await.is_empty());
    world.clean().await;
}

#[tokio::test]
async fn a_lifetime_purchase_issues_one_licence_without_an_end_and_a_refund_revokes_it() {
    let Some(mut world) = World::lifetime().await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let buyer = world.person().await;
    let checkout = world.checkout(buyer, now).await;
    let session_id = format!("cs_{}", Uuid::new_v4().simple());
    checkouts::set_provider_checkout(&mut world.owner, checkout, &session_id)
        .await
        .unwrap();
    let (_, cus) = ids();
    let order = format!("pi_{}", Uuid::new_v4().simple());
    let double = Double::default();
    let session = json!({
        "id": session_id, "object": "checkout.session", "mode": "payment",
        "metadata": { "store_id": "devtab" }, "client_reference_id": checkout.to_string(),
        "payment_intent": order,
    });
    // A delayed payment method: completed, not paid yet.
    double.orders.lock().unwrap().insert(
        session_id.clone(),
        OrderSnapshot {
            paid: false,
            order: None,
            customer: Some(cus.clone()),
        },
    );
    let completed = world
        .event("checkout.session.completed", session.clone(), now)
        .await;
    assert_eq!(
        world.process(&double, completed, now).await.unwrap(),
        Processed::Processed
    );
    let count = |rows: Vec<sqlx::postgres::PgRow>| rows.len();
    let of_order =
        "select id, kind, status, revoke_reason, paid_until, cancel_at_period_end, user_id
                    from app.licences where provider = 'stripe' and provider_order_id = $1";
    let rows = sqlx::query(of_order)
        .bind(&order)
        .fetch_all(&mut world.owner)
        .await
        .unwrap();
    assert_eq!(count(rows), 0, "no licence before the money");

    double.orders.lock().unwrap().insert(
        session_id.clone(),
        OrderSnapshot {
            paid: true,
            order: Some(order.clone()),
            customer: Some(cus.clone()),
        },
    );
    let succeeded = world
        .event(
            "checkout.session.async_payment_succeeded",
            session.clone(),
            now,
        )
        .await;
    let again = world
        .event("checkout.session.completed", session, now)
        .await;
    let (a, b) = tokio::join!(
        world.process(&double, succeeded, now),
        world.process(&double, again, now)
    );
    a.unwrap();
    b.unwrap();
    let rows = sqlx::query(of_order)
        .bind(&order)
        .fetch_all(&mut world.owner)
        .await
        .unwrap();
    assert_eq!(rows.len(), 1, "one licence");
    let licence = &rows[0];
    assert_eq!(licence.get::<String, _>("kind"), "one_time");
    assert_eq!(licence.get::<String, _>("status"), "active");
    assert_eq!(licence.get::<Option<OffsetDateTime>, _>("paid_until"), None);
    assert_eq!(licence.get::<Option<Uuid>, _>("user_id"), Some(buyer));
    let events = world.biz_events_of(licence.get("id")).await;
    assert_eq!(events, ["purchased"], "said once for two events");
    let status: String = sqlx::query_scalar("select status from app.checkouts where id = $1")
        .bind(checkout)
        .fetch_one(&mut world.owner)
        .await
        .unwrap();
    assert_eq!(status, "completed");

    // A full refund of the payment revokes it.
    *double.payment.lock().unwrap() = Some(PaymentSnapshot {
        subscription: None,
        order: Some(order.clone()),
        refunded_fully: true,
        dispute_lost: false,
    });
    let refunded = world
        .event("charge.refunded", json!({ "id": "ch_lifetime" }), now)
        .await;
    world.process(&double, refunded, now).await.unwrap();
    let rows = sqlx::query(of_order)
        .bind(&order)
        .fetch_all(&mut world.owner)
        .await
        .unwrap();
    assert_eq!(rows[0].get::<String, _>("status"), "revoked");
    assert_eq!(
        rows[0].get::<Option<String>, _>("revoke_reason").as_deref(),
        Some("refund")
    );

    // The operator hears of the sale and of the refund once each, however
    // often the refund comes; the mail names the plan and the price.
    let again = world
        .event("charge.refunded", json!({ "id": "ch_lifetime" }), now)
        .await;
    world.process(&double, again, now).await.unwrap();
    let licence: Uuid = rows[0].get("id");
    let owner_mails: Vec<Value> = sqlx::query_scalar(
        "select payload from app.jobs where kind = 'mail' and payload->>'mail' = 'owner-payment'
           and payload->'data'->>'licence' = $1::text order by id",
    )
    .bind(licence)
    .fetch_all(&mut world.owner)
    .await
    .unwrap();
    let events: Vec<&str> = owner_mails
        .iter()
        .map(|p| p["data"]["event"].as_str().unwrap())
        .collect();
    assert_eq!(events, ["sale", "refund"]);
    assert_eq!(owner_mails[0]["owner"], true);
    assert!(owner_mails[0].get("user").is_none());
    let mail = composed(&world, &owner_mails[0], now).await.unwrap();
    assert_eq!(mail.to, "owner@example.invalid");
    assert_eq!(mail.locale, "en");
    assert_eq!(mail.data["amount"], "EUR 9.00");
    assert_eq!(mail.data["kind"], "one_time");
    assert_eq!(mail.data["event"], "sale");
    world.clean().await;
}

#[tokio::test]
async fn the_payment_checks_repair_a_missed_event_and_raise_money_without_a_licence() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let pool = support::api_pool(&world.url).await;
    let schedule = devtab_api::mail::MailSchedule::default();
    let hooks = process::Hooks {
        accounts: None,
        schedule: &schedule,
    };
    let double = Double::default();

    // Paid at the provider, every event of it missed: the check issues it.
    let buyer = world.person().await;
    let checkout = world.checkout(buyer, now).await;
    let (sub, cus) = ids();
    let mut snapshot = world.snapshot(&sub, &cus, now + Duration::days(30));
    snapshot.checkout = Some(checkout);
    double.set(snapshot.clone());
    let paid = Paid::Subscription(sub.clone());
    let mut tx = pool.begin().await.unwrap();
    let verdict = check::check(&mut tx, &double, &hooks, &paid, now)
        .await
        .unwrap();
    tx.commit().await.unwrap();
    assert_eq!(verdict, Verdict::Repaired);
    assert_eq!(world.licences_of(&sub).await.len(), 1);
    let mut tx = pool.begin().await.unwrap();
    let verdict = check::check(&mut tx, &double, &hooks, &paid, now)
        .await
        .unwrap();
    tx.commit().await.unwrap();
    assert_eq!(verdict, Verdict::Covered);

    // Paid, ours, but no checkout to give the key from: an alarm, once a day too.
    let (stray, stray_cus) = ids();
    let mut lost = world.snapshot(&stray, &stray_cus, now + Duration::days(30));
    lost.ours = true;
    double.set(lost);
    *double.paid.lock().unwrap() = vec![Paid::Subscription(stray.clone()), paid.clone()];
    let tally = check::reconcile_payments(&pool, &double, &hooks, now)
        .await
        .unwrap();
    assert_eq!(
        (tally.checked, tally.repaired, tally.unpaid, tally.failed),
        (2, 0, 1, 0)
    );
    assert!(world.licences_of(&stray).await.is_empty());

    // Another store's paid subscription is nothing to check.
    let (theirs, their_cus) = ids();
    let mut foreign = world.snapshot(&theirs, &their_cus, now + Duration::days(30));
    foreign.ours = false;
    double.set(foreign);
    let mut tx = pool.begin().await.unwrap();
    let verdict = check::check(&mut tx, &double, &hooks, &Paid::Subscription(theirs), now)
        .await
        .unwrap();
    tx.commit().await.unwrap();
    assert_eq!(verdict, Verdict::NothingDue);

    // The daily reconcile reads a licence whose period ended days ago: the
    // renewal it missed moves it on.
    sqlx::query(
        "update app.licences set paid_until = $2 where provider = 'stripe' and provider_subscription_id = $1",
    )
    .bind(&sub)
    .bind(now - Duration::days(5))
    .execute(&mut world.owner)
    .await
    .unwrap();
    let renewed = now + Duration::days(25);
    snapshot.current_period_end = renewed;
    double.set(snapshot);
    check::reconcile_daily(&pool, &double, &hooks, now)
        .await
        .unwrap();
    let rows = world.licences_of(&sub).await;
    let paid_until: Option<OffsetDateTime> = rows[0].get("paid_until");
    assert_eq!(
        paid_until.map(OffsetDateTime::unix_timestamp),
        Some(renewed.unix_timestamp())
    );
    world.clean().await;
}

// ---- Stripe's API, stood in on a loopback port ----

#[derive(Debug, Default)]
struct StandIn {
    subscription: Mutex<Option<Value>>,
    checkouts: Mutex<Vec<Vec<(String, String)>>>,
    portals: Mutex<Vec<Vec<(String, String)>>>,
    /// The address every checkout session says its buyer typed.
    email: Mutex<Option<String>>,
    /// The checkout sessions closed and the subscriptions cancelled.
    expired: Mutex<Vec<String>>,
    cancelled: Mutex<Vec<String>>,
}

async fn stand_in() -> (String, Arc<StandIn>) {
    let state = Arc::new(StandIn::default());
    let app = Router::new()
        .route(
            "/v1/subscriptions/{id}",
            get(|State(s): State<Arc<StandIn>>, Path(_id): Path<String>| async move {
                Json(s.subscription.lock().unwrap().clone().unwrap_or(Value::Null))
            })
            .delete(|State(s): State<Arc<StandIn>>, Path(id): Path<String>| async move {
                s.cancelled.lock().unwrap().push(id.clone());
                Json(json!({"id": id, "status": "canceled"}))
            }),
        )
        .route(
            "/v1/invoice_payments",
            get(|| async {
                Json(json!({"data": [{"payment": {"payment_intent": "pi_standin"}}]}))
            }),
        )
        .route(
            "/v1/charges",
            get(|| async {
                Json(json!({"data": [{"status": "succeeded", "amount": 714,
                                      "amount_refunded": 0, "disputed": false}]}))
            }),
        )
        .route(
            "/v1/prices/{id}",
            get(|Path(id): Path<String>| async move {
                Json(json!({"id": id, "product": "prod_standin"}))
            }),
        )
        .route(
            "/v1/checkout/sessions/{id}/expire",
            post(|State(s): State<Arc<StandIn>>, Path(id): Path<String>| async move {
                s.expired.lock().unwrap().push(id.clone());
                Json(json!({"id": id, "status": "expired"}))
            }),
        )
        .route(
            "/v1/checkout/sessions",
            post(
                |State(s): State<Arc<StandIn>>,
                 axum::Form(form): axum::Form<Vec<(String, String)>>| async move {
                    s.checkouts.lock().unwrap().push(form);
                    let id = format!("cs_test_{}", Uuid::new_v4().simple());
                    Json(json!({"id": id, "url": "https://checkout.stripe.com/c/pay/cs_test_standin"}))
                },
            ),
        )
        .route(
            "/v1/promotion_codes",
            get(|Query(query): Query<HashMap<String, String>>| async move {
                let data = if query.get("code").map(String::as_str) == Some("LAUNCH") {
                    json!([{ "id": "promo_launch", "code": "LAUNCH", "active": true }])
                } else {
                    json!([])
                };
                Json(json!({ "object": "list", "data": data, "has_more": false }))
            }),
        )
        .route(
            "/v1/billing_portal/sessions",
            post(
                |State(s): State<Arc<StandIn>>,
                 axum::Form(form): axum::Form<Vec<(String, String)>>| async move {
                    s.portals.lock().unwrap().push(form);
                    Json(json!({"id": "bps_test_standin", "url": "https://billing.stripe.com/p/session/test_standin"}))
                },
            ),
        )
        .route(
            "/v1/checkout/sessions/{id}",
            get(|State(s): State<Arc<StandIn>>, Path(id): Path<String>| async move {
                let email = s.email.lock().unwrap().clone();
                Json(json!({"id": id, "object": "checkout.session", "customer_details": {"email": email}}))
            }),
        )
        .with_state(state.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (format!("http://{addr}"), state)
}

fn payments(api_url: &str) -> Payments {
    let settings = StripeSettings {
        mode: StripeMode::Sandbox,
        api_key_file: "unused".into(),
        webhook_secret_file: None,
        managed_payments: true,
        automatic_tax: false,
        checkout_ui: CheckoutUi::Hosted,
        publishable_key: None,
        api_url: api_url.to_owned(),
        api_version: stripe::DEFAULT_API_VERSION.to_owned(),
        timeout_s: 5,
        webhook_tolerance_s: 300,
        promotion_codes: true,
        store: "devtab".to_owned(),
        portal_configuration: Some("bpc_test_standin".to_owned()),
    };
    let key = ApiKey::parse("rk_test_purchase", StripeMode::Sandbox).unwrap();
    Payments {
        stripe: StripeProvider::with_key(settings, key)
            .unwrap()
            .with_retry_delays(Vec::new()),
        webhook_secret: WebhookSecret::parse(WEBHOOK_SECRET).unwrap(),
    }
}

fn signed(body: &str, at: OffsetDateTime) -> String {
    let t = at.unix_timestamp();
    let mut mac = Hmac::<Sha256>::new_from_slice(WEBHOOK_SECRET.as_bytes()).unwrap();
    mac.update(format!("{t}.{body}").as_bytes());
    let signature = mac
        .finalize()
        .into_bytes()
        .iter()
        .fold(String::new(), |mut hex, b| {
            use std::fmt::Write as _;
            let _ = write!(hex, "{b:02x}");
            hex
        });
    format!("t={t},v1={signature}")
}

async fn deliver(
    state: AppState,
    provider: &str,
    body: &str,
    signature: &str,
) -> (StatusCode, Value) {
    let response = public_app(&Config::default(), state)
        .oneshot(
            Request::post(format!("/api/webhooks/{provider}"))
                .header("stripe-signature", signature)
                .header("content-type", "application/json")
                .body(Body::from(body.to_owned()))
                .unwrap(),
        )
        .await
        .unwrap();
    let status = response.status();
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    (
        status,
        serde_json::from_slice(&bytes).unwrap_or(Value::Null),
    )
}

#[tokio::test]
async fn webhooks_are_refused_without_a_provider_a_known_name_or_a_matching_signature() {
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let body = r#"{"id":"evt_x","type":"customer.updated","created":1,"livemode":false,"data":{"object":{}}}"#;
    let mut offline = support::offline_state(&Config::default());
    offline.clock = shared(&clock);
    let (status, _) = deliver(offline.clone(), "stripe", body, &signed(body, clock.now())).await;
    assert_eq!(status, StatusCode::NOT_FOUND, "no provider configured");

    let state = offline.with_payments(payments("http://127.0.0.1:9"));
    let (status, _) = deliver(state.clone(), "paypal", body, &signed(body, clock.now())).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    let (status, answer) = deliver(state.clone(), "stripe", body, "t=1,v1=00").await;
    assert_eq!(
        (status, answer["error"].as_str()),
        (StatusCode::BAD_REQUEST, Some("signature"))
    );
    let old_signature = signed(body, clock.now() - Duration::minutes(10));
    let (status, _) = deliver(state, "stripe", body, &old_signature).await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
}

#[tokio::test]
async fn a_webhook_is_stored_once_and_the_worker_issues_the_licence() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let now = clock.now();
    let buyer = world.person().await;
    let checkout = world.checkout(buyer, now).await;
    let (sub, cus) = ids();
    let (api, stand) = stand_in().await;
    *stand.subscription.lock().unwrap() = Some(json!({
        "id": sub, "status": "active", "customer": cus, "cancel_at_period_end": false,
        "metadata": {"devtab_checkout": checkout.to_string()},
        "items": {"data": [{"price": {"id": world.price}, "current_period_end": (now + Duration::days(30)).unix_timestamp()}]},
        "latest_invoice": {"id": "in_1", "status": "paid"},
    }));
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_payments(payments(&api));
    let event_id = format!("evt_{}", Uuid::new_v4().simple());
    let body = json!({
        "id": event_id, "object": "event", "type": "checkout.session.completed",
        "created": now.unix_timestamp(), "api_version": stripe::DEFAULT_API_VERSION,
        "livemode": false, "data": {"object": session(checkout, &cus, &sub)},
    })
    .to_string();
    for _ in 0..2 {
        let (status, answer) = deliver(state.clone(), "stripe", &body, &signed(&body, now)).await;
        assert_eq!(
            (status, answer),
            (StatusCode::OK, json!({"received": true}))
        );
    }
    let stored: i64 =
        sqlx::query_scalar("select count(*) from app.provider_events where event_id = $1")
            .bind(&event_id)
            .fetch_one(&mut world.owner)
            .await
            .unwrap();
    assert_eq!(stored, 1, "a repeated delivery is stored once");

    assert!(worker::run_due(&state).await.unwrap() >= 1);
    let status: String =
        sqlx::query_scalar("select status from app.provider_events where event_id = $1")
            .bind(&event_id)
            .fetch_one(&mut world.owner)
            .await
            .unwrap();
    assert_eq!(status, "processed");
    assert_eq!(world.licences_of(&sub).await.len(), 1);
    world.clean().await;
}

// ---- the checkout routes ----

struct Keys {
    kid: String,
    encoding: EncodingKey,
    jwk: Value,
}

fn keys() -> Keys {
    let (pem, entry) = signer::generate(None, true).unwrap();
    let body: String = pem
        .lines()
        .filter(|line| !line.starts_with("-----"))
        .collect();
    Keys {
        jwk: json!({
            "kty": "EC", "crv": "P-256", "alg": "ES256", "use": "sig",
            "kid": entry.kid, "x": entry.jwk.x, "y": entry.jwk.y,
        }),
        kid: entry.kid,
        encoding: EncodingKey::from_ec_der(&STANDARD.decode(body).unwrap()),
    }
}

fn token(keys: &Keys, user: Uuid, clock: &ManualClock) -> String {
    let claims = json!({
        "sub": user.to_string(), "aud": "authenticated", "iss": ISSUER,
        "exp": (clock.now() + Duration::hours(1)).unix_timestamp(), "role": "authenticated",
    });
    let mut header = Header::new(Algorithm::ES256);
    header.kid = Some(keys.kid.clone());
    jsonwebtoken::encode(&header, &claims, &keys.encoding).unwrap()
}

async fn call(
    state: AppState,
    method: &str,
    path: &str,
    token: &str,
    body: Option<Value>,
) -> (StatusCode, Value) {
    let mut request = Request::builder()
        .method(method)
        .uri(path)
        .header("content-type", "application/json");
    if !token.is_empty() {
        request = request.header("authorization", format!("Bearer {token}"));
    }
    let request = request
        .body(body.map_or_else(Body::empty, |b| Body::from(b.to_string())))
        .unwrap();
    let response = internal_app(&Config::default(), state)
        .oneshot(request)
        .await
        .unwrap();
    let status = response.status();
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    (
        status,
        serde_json::from_slice(&bytes).unwrap_or(Value::Null),
    )
}

#[tokio::test]
async fn a_signed_in_person_starts_a_checkout_and_alone_sees_its_key_once() {
    let Some(mut world) = World::new(true).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let keys = keys();
    let (api, stand) = stand_in().await;
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        ))
        .with_payments(payments(&api));
    let (buyer, someone) = (world.person().await, world.person().await);
    let (buyer_token, someone_token) = (token(&keys, buyer, &clock), token(&keys, someone, &clock));

    let (status, body) = call(
        state.clone(),
        "POST",
        "/internal/checkouts",
        &buyer_token,
        Some(json!({"plan": "no-such-plan"})),
    )
    .await;
    assert_eq!(
        (status, body["error"].as_str()),
        (StatusCode::NOT_FOUND, Some("plan-unknown"))
    );
    let (status, body) = call(
        state.clone(),
        "POST",
        "/internal/checkouts",
        &buyer_token,
        Some(json!({"plan": world.plan, "locale": "ru"})),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body}");
    assert_eq!(
        body["redirect_url"],
        "https://checkout.stripe.com/c/pay/cs_test_standin"
    );
    assert!(
        body.get("claim").is_none(),
        "a signed-in purchase answers as before"
    );
    let checkout = Uuid::parse_str(body["checkout"].as_str().unwrap()).unwrap();
    {
        let sent = stand.checkouts.lock().unwrap();
        let form = &sent[0];
        let value = |k: &str| {
            form.iter()
                .find(|(key, _)| key == k)
                .map(|(_, v)| v.as_str())
        };
        assert_eq!(value("line_items[0][price]"), Some(world.price.as_str()));
        assert_eq!(
            value("client_reference_id"),
            Some(checkout.to_string().as_str())
        );
        assert_eq!(
            value("success_url"),
            Some(format!("https://web.example.invalid/ru/pro/thanks/?ref={checkout}").as_str())
        );
        assert_eq!(value("locale"), Some("ru"));
        assert_eq!(value("allow_promotion_codes"), Some("true"));
    }

    // A code the buyer came with: applied when active, else the field.
    for (promo, applied) in [("LAUNCH", Some("promo_launch")), ("NOPE", None)] {
        let (status, body) = call(
            state.clone(),
            "POST",
            "/internal/checkouts",
            &buyer_token,
            Some(json!({"plan": world.plan, "promo": promo})),
        )
        .await;
        assert_eq!(status, StatusCode::CREATED, "{body}");
        let sent = stand.checkouts.lock().unwrap();
        let form = sent.last().unwrap();
        let value = |k: &str| {
            form.iter()
                .find(|(key, _)| key == k)
                .map(|(_, v)| v.as_str())
        };
        assert_eq!(value("discounts[0][promotion_code]"), applied, "{promo}");
        assert_eq!(
            value("allow_promotion_codes"),
            applied.is_none().then_some("true"),
            "{promo}"
        );
    }
    let (status, _) = call(
        state.clone(),
        "POST",
        "/internal/checkouts",
        &buyer_token,
        Some(json!({"plan": world.plan, "promo": "no spaces"})),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST);

    let path = format!("/internal/checkouts/{checkout}");
    let (status, body) = call(state.clone(), "GET", &path, &someone_token, None).await;
    assert_eq!(
        status,
        StatusCode::NOT_FOUND,
        "someone else's checkout: {body}"
    );
    let (status, body) = call(state.clone(), "GET", &path, &buyer_token, None).await;
    assert_eq!(
        (status, body),
        (
            StatusCode::OK,
            json!({"status": "open", "key": null, "key_hint": null})
        )
    );

    // The payment arrives.
    let (sub, cus) = ids();
    let double = Double::default();
    double.set(world.snapshot(&sub, &cus, clock.now() + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            clock.now(),
        )
        .await;
    world.process(&double, event, clock.now()).await.unwrap();

    let (status, body) = call(state.clone(), "GET", &path, &buyer_token, None).await;
    assert_eq!(
        (status, &body["status"]),
        (StatusCode::OK, &json!("completed"))
    );
    let key = body["key"].as_str().expect("the key, the first time");
    assert!(key.starts_with("DTD-"));
    assert_eq!(body["key_hint"].as_str(), key.get(key.len() - 4..));
    let (_, again) = call(state, "GET", &path, &buyer_token, None).await;
    assert_eq!(again["key"], Value::Null, "only once");
    assert_eq!(again["key_hint"], body["key_hint"]);
    world.clean().await;
}

#[tokio::test]
async fn a_plan_not_on_sale_and_no_provider_are_refused() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let keys = keys();
    let verifier = || {
        Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        )
    };
    let buyer = world.person().await;
    let bearer = token(&keys, buyer, &clock);
    let base = support::api_state(&world.url, shared(&clock), &Config::default()).await;

    let (status, body) = call(
        base.clone().with_auth(verifier()),
        "POST",
        "/internal/checkouts",
        &bearer,
        Some(json!({"plan": world.plan})),
    )
    .await;
    assert_eq!(
        (status, body["error"].as_str()),
        (
            StatusCode::SERVICE_UNAVAILABLE,
            Some("payments-unavailable")
        )
    );
    let state = base
        .with_auth(verifier())
        .with_payments(payments("http://127.0.0.1:9"));
    let (status, body) = call(
        state,
        "POST",
        "/internal/checkouts",
        &bearer,
        Some(json!({"plan": world.plan})),
    )
    .await;
    assert_eq!(
        (status, body["error"].as_str()),
        (StatusCode::CONFLICT, Some("plan-unavailable"))
    );
    world.clean().await;
}

// ---- connecting the extension from the site ----

async fn active_seats(owner: &mut PgConnection, lid: &str) -> i64 {
    sqlx::query_scalar(
        "select count(*) from app.installations i join app.licences l on l.id = i.licence_id
         where l.lid = $1 and i.status = 'active'",
    )
    .bind(lid)
    .fetch_one(owner)
    .await
    .unwrap()
}

#[tokio::test]
async fn the_site_connects_the_signed_in_person_s_extension_without_a_key() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let keys = keys();
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        ));
    let (buyer, nobody) = (world.person().await, world.person().await);
    let (buyer_token, nobody_token) = (token(&keys, buyer, &clock), token(&keys, nobody, &clock));
    let inst = "AAAAAAAAAAAAAAAAAAAAAA";
    let connect = |token: String, body: Value| {
        let state = state.clone();
        async move {
            call(
                state,
                "POST",
                "/internal/licences/connect",
                &token,
                Some(body),
            )
            .await
        }
    };

    let (status, body) = connect(nobody_token.clone(), json!({"inst": inst})).await;
    assert_eq!(
        (status, body["error"].as_str()),
        (StatusCode::NOT_FOUND, Some("no-licence"))
    );
    let (status, _) = connect(buyer_token.clone(), json!({"inst": "short"})).await;
    assert_eq!(status, StatusCode::BAD_REQUEST);

    // The buyer pays for a subscription.
    let double = Double::default();
    let mut lids = Vec::new();
    for _ in 0..2 {
        let checkout = world.checkout(buyer, clock.now()).await;
        let (sub, _) = ids();
        let cus = format!("cus_{buyer}").replace('-', "");
        double.set(world.snapshot(&sub, &cus, clock.now() + Duration::days(30)));
        let event = world
            .event(
                "checkout.session.completed",
                session(checkout, &cus, &sub),
                clock.now(),
            )
            .await;
        world.process(&double, event, clock.now()).await.unwrap();
        let lid: String =
            sqlx::query_scalar("select lid from app.licences where provider_subscription_id = $1")
                .bind(&sub)
                .fetch_one(&mut world.owner)
                .await
                .unwrap();
        lids.push(lid);
        if lids.len() == 1 {
            // One licence: connected without naming it.
            let (status, body) = connect(buyer_token.clone(), json!({"inst": inst})).await;
            assert_eq!(status, StatusCode::OK, "{body}");
            assert_eq!(body["lid"], lids[0]);
            let (_, claims) = devtab_api::licence::token::verify(
                body["token"].as_str().unwrap(),
                &support::test_verifiers(),
            )
            .unwrap();
            assert_eq!(
                (claims["inst"].as_str(), claims["status"].as_str()),
                (Some(inst), Some("active"))
            );
            assert!(body["secret"].as_str().unwrap().len() >= 32);
        }
    }
    // Two licences: the browser already on one stays on it; a new browser goes
    // to the longest-running; a licence can still be named; someone else's is not found.
    let (status, body) = connect(buyer_token.clone(), json!({"inst": inst})).await;
    assert_eq!(
        (status, &body["lid"]),
        (StatusCode::OK, &json!(lids[0])),
        "{body}"
    );
    let (status, body) = connect(
        buyer_token.clone(),
        json!({"inst": "BBBBBBBBBBBBBBBBBBBBBB"}),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body}");
    assert!(lids.contains(&body["lid"].as_str().unwrap().to_owned()));
    let (status, body) = connect(buyer_token.clone(), json!({"inst": inst, "lid": lids[1]})).await;
    assert_eq!((status, &body["lid"]), (StatusCode::OK, &json!(lids[1])));
    let (status, _) = connect(nobody_token, json!({"inst": inst, "lid": lids[1]})).await;
    assert_eq!(status, StatusCode::NOT_FOUND);

    // Connecting the same browser again takes no second seat.
    for _ in 0..2 {
        connect(buyer_token.clone(), json!({"inst": inst, "lid": lids[0]})).await;
    }
    assert_eq!(active_seats(&mut world.owner, &lids[0]).await, 1);
    world.clean().await;
}

// ---- team licences ----

/// The licence `owner` bought for `quantity`: its lid, subscription and the
/// subscription's state, as the double holds it.
async fn bought(
    world: &mut World,
    double: &Double,
    owner: Uuid,
    quantity: u32,
    now: OffsetDateTime,
) -> (String, String, SubscriptionSnapshot) {
    let checkout = world.checkout(owner, now).await;
    let (sub, cus) = ids();
    let mut snapshot = world.snapshot(&sub, &cus, now + Duration::days(30));
    snapshot.quantity = quantity;
    double.set(snapshot.clone());
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            now,
        )
        .await;
    world.process(double, event, now).await.unwrap();
    let lid: String =
        sqlx::query_scalar("select lid from app.licences where provider_subscription_id = $1")
            .bind(&sub)
            .fetch_one(&mut world.owner)
            .await
            .unwrap();
    (lid, sub, snapshot)
}

async fn size_of(world: &mut World, lid: &str) -> (i32, i32) {
    sqlx::query_as("select members, seats from app.licences where lid = $1")
        .bind(lid)
        .fetch_one(&mut world.owner)
        .await
        .unwrap()
}

#[tokio::test]
async fn a_team_is_bought_per_member_and_its_owner_invites_who_connects() {
    let Some(mut world) = World::with(false, Some(2)).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let keys = keys();
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        ));
    let owner = world.person().await;
    let member_email = format!("member-{}@example.invalid", Uuid::new_v4().simple());
    let member = support::insert_auth_user(&mut world.owner, &member_email).await;
    world.people.push(member);
    let stranger = world.person().await;
    let (owner_token, member_token, stranger_token) = (
        token(&keys, owner, &clock),
        token(&keys, member, &clock),
        token(&keys, stranger, &clock),
    );

    // Bought for three members: the plan's two browsers each.
    let double = Double::default();
    let (lid, _, _) = bought(&mut world, &double, owner, 3, clock.now()).await;
    assert_eq!(size_of(&mut world, &lid).await, (3, 6));
    let path = format!("/internal/licences/{lid}/members");
    let invite = |token: String, email: String| {
        let (state, path) = (state.clone(), path.clone());
        async move { call(state, "POST", &path, &token, Some(json!({"email": email}))).await }
    };
    // The owner and two invited: the third address does not fit.
    assert_eq!(
        invite(owner_token.clone(), member_email.to_uppercase())
            .await
            .0,
        StatusCode::CREATED
    );
    assert_eq!(
        invite(owner_token.clone(), "second@example.invalid".to_owned())
            .await
            .0,
        StatusCode::CREATED
    );
    let (status, body) = invite(owner_token.clone(), "third@example.invalid".to_owned()).await;
    assert_eq!(
        (status, body["error"].as_str()),
        (StatusCode::CONFLICT, Some("team-full"))
    );
    assert_eq!(
        invite(stranger_token.clone(), "x@example.invalid".to_owned())
            .await
            .0,
        StatusCode::NOT_FOUND
    );

    // The invited person connects from their account.
    let inst = "MMMMMMMMMMMMMMMMMMMMMM";
    let (status, body) = call(
        state.clone(),
        "POST",
        "/internal/licences/connect",
        &member_token,
        Some(json!({"inst": inst})),
    )
    .await;
    assert_eq!(
        (status, &body["lid"]),
        (StatusCode::OK, &json!(lid)),
        "{body}"
    );
    let (status, team) = call(state.clone(), "GET", &path, &owner_token, None).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(team["members"], 3);
    assert_eq!(
        team["invited"][0],
        json!({"email": member_email, "joined": true})
    );
    assert_eq!(
        team["invited"][1],
        json!({"email": "second@example.invalid", "joined": false})
    );
    let (status, _) = call(
        state.clone(),
        "POST",
        "/internal/licences/connect",
        &stranger_token,
        Some(json!({"inst": "SSSSSSSSSSSSSSSSSSSSSS"})),
    )
    .await;
    assert_eq!(status, StatusCode::NOT_FOUND, "not invited: no licence");

    // Removed: their browser is disconnected.
    assert_eq!(active_seats(&mut world.owner, &lid).await, 1);
    let (status, _) = call(
        state.clone(),
        "DELETE",
        &format!("{path}/{member_email}"),
        &owner_token,
        None,
    )
    .await;
    assert_eq!(status, StatusCode::NO_CONTENT);
    assert_eq!(active_seats(&mut world.owner, &lid).await, 0);

    world.clean().await;
}

#[tokio::test]
async fn a_personal_licence_has_no_members() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let keys = keys();
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        ));
    let owner = world.person().await;
    let double = Double::default();
    let (lid, _, _) = bought(&mut world, &double, owner, 5, clock.now()).await;
    assert_eq!(
        size_of(&mut world, &lid).await,
        (1, 2),
        "a person, whatever the quantity"
    );
    let (status, body) = call(
        state,
        "GET",
        &format!("/internal/licences/{lid}/members"),
        &token(&keys, owner, &clock),
        None,
    )
    .await;
    assert_eq!(
        (status, body["error"].as_str()),
        (StatusCode::CONFLICT, Some("not-a-team"))
    );
    world.clean().await;
}

#[tokio::test]
async fn a_team_follows_its_size_at_stripe() {
    let Some(mut world) = World::with(false, Some(2)).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let owner = world.person().await;
    let double = Double::default();
    let (lid, sub, mut snapshot) = bought(&mut world, &double, owner, 3, now).await;
    assert_eq!(size_of(&mut world, &lid).await, (3, 6));
    snapshot.quantity = 2;
    double.set(snapshot);
    let event = world
        .event("customer.subscription.updated", json!({"id": sub}), now)
        .await;
    world.process(&double, event, now).await.unwrap();
    assert_eq!(size_of(&mut world, &lid).await, (2, 4));
    world.clean().await;
}

// ---- purchases without an account ----

/// What the stand-in of Supabase Auth does with the next invitation.
#[derive(Debug, Clone, Copy)]
enum Invite {
    /// Makes the user and answers it, as Auth does.
    Make,
    /// Answers 503 and makes nothing.
    Down,
    /// Makes the user, then fails: the answer is lost.
    MakeThenFail,
}

/// Supabase Auth's `POST /auth/v1/invite`, stood in on a loopback port: it
/// makes the user in the test database (the trigger makes `app.users`) and
/// records what it was asked.
#[derive(Debug, Default)]
struct GoTrue {
    db: String,
    next: Mutex<VecDeque<Invite>>,
    asked: Mutex<Vec<Value>>,
    made: Mutex<Vec<Uuid>>,
}

async fn gotrue(db: &str) -> (Accounts, Arc<GoTrue>) {
    let state = Arc::new(GoTrue {
        db: db.to_owned(),
        ..GoTrue::default()
    });
    let app = Router::new()
        .route(
            "/auth/v1/invite",
            post(
                |State(s): State<Arc<GoTrue>>,
                 Query(query): Query<HashMap<String, String>>,
                 headers: HeaderMap,
                 Json(body): Json<Value>| async move {
                    let header = |name: &str| {
                        headers
                            .get(name)
                            .and_then(|v| v.to_str().ok())
                            .unwrap_or("")
                            .to_owned()
                    };
                    s.asked.lock().unwrap().push(json!({
                        "body": body, "redirect_to": query.get("redirect_to"),
                        "apikey": header("apikey"), "authorization": header("authorization"),
                    }));
                    let next = s.next.lock().unwrap().pop_front().unwrap_or(Invite::Make);
                    if matches!(next, Invite::Down) {
                        return (
                            StatusCode::SERVICE_UNAVAILABLE,
                            Json(json!({"code": 503, "error_code": "unexpected_failure"})),
                        );
                    }
                    let mut conn = PgConnection::connect(&s.db).await.unwrap();
                    let email = body["email"].as_str().unwrap().to_owned();
                    let id = support::insert_auth_user(&mut conn, &email).await;
                    s.made.lock().unwrap().push(id);
                    if matches!(next, Invite::MakeThenFail) {
                        return (
                            StatusCode::INTERNAL_SERVER_ERROR,
                            Json(json!({"code": 500, "error_code": "unexpected_failure"})),
                        );
                    }
                    (StatusCode::OK, Json(json!({"id": id, "email": email})))
                },
            ),
        )
        .with_state(state.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    let accounts = Accounts::with_key(
        &format!("http://{addr}/auth/v1"),
        SecretKey::parse("sb_secret_purchasetests").unwrap(),
        "https://web.example.invalid",
    )
    .unwrap();
    (accounts, state)
}

impl World {
    async fn checkout_row(&mut self, id: Uuid) -> sqlx::postgres::PgRow {
        sqlx::query("select user_id, buyer, status, licence_id, for_licence_id, amount_minor, provider_checkout_id
             from app.checkouts where id = $1")
            .bind(id)
            .fetch_one(&mut self.owner)
            .await
            .unwrap()
    }

    async fn mail_jobs(&mut self, licence: Uuid) -> Vec<Value> {
        sqlx::query_scalar(
            "select payload from app.jobs where kind = 'mail'
             and payload->'data'->>'licence' = $1::text and payload->>'mail' <> 'owner-payment' order by id",
        )
        .bind(licence)
        .fetch_all(&mut self.owner)
        .await
        .unwrap()
    }

    /// Takes the users the stand-in made, so that `clean` deletes them.
    fn adopt(&mut self, auth: &GoTrue) {
        for id in auth.made.lock().unwrap().iter() {
            if !self.people.contains(id) {
                self.people.push(*id);
            }
        }
    }
}

#[tokio::test]
async fn a_guest_purchase_invites_its_new_buyer_once_and_the_licence_is_theirs() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let (accounts, auth) = gotrue(&world.url).await;
    let (checkout, session) = world.guest_checkout("ru", now).await;
    let typed = World::new_email();
    let (sub, cus) = ids();
    let double = Double::default();
    double
        .emails
        .lock()
        .unwrap()
        .insert(session.clone(), typed.clone());
    let mut snapshot = world.snapshot(&sub, &cus, now + Duration::days(30));
    snapshot.checkout = Some(checkout);
    double.set(snapshot);

    // The completed checkout and its paid invoice, at once.
    let completed = world
        .event(
            "checkout.session.completed",
            session_of(checkout, &session, &cus, &sub),
            now,
        )
        .await;
    let paid = world.event("invoice.paid", paid_invoice(&sub), now).await;
    let (a, b) = tokio::join!(
        world.process_with(&double, Some(&accounts), completed, now),
        world.process_with(&double, Some(&accounts), paid, now)
    );
    a.unwrap();
    b.unwrap();
    world.adopt(&auth);

    let asked = auth.asked.lock().unwrap().clone();
    assert_eq!(asked.len(), 1, "invited once: {asked:?}");
    let email = typed.trim().to_lowercase();
    assert_eq!(
        asked[0]["body"]["email"],
        email.as_str(),
        "trimmed, lower case, nothing else"
    );
    assert_eq!(
        asked[0]["body"]["data"],
        json!({"locale": "ru", "app": "devtab", "source": "purchase",
               "checkout": checkout.to_string(), "team": false})
    );
    assert_eq!(
        asked[0]["redirect_to"],
        "https://web.example.invalid/auth/callback/"
    );
    assert_eq!(asked[0]["apikey"], "sb_secret_purchasetests");
    assert_eq!(asked[0]["authorization"], "Bearer sb_secret_purchasetests");
    let buyer = auth.made.lock().unwrap()[0];

    let licences = world.licences_of(&sub).await;
    assert_eq!(licences.len(), 1);
    let licence: Uuid = licences[0].get("id");
    assert_eq!(licences[0].get::<Option<Uuid>, _>("user_id"), Some(buyer));
    let row = world.checkout_row(checkout).await;
    assert_eq!(row.get::<Option<Uuid>, _>("user_id"), Some(buyer));
    assert_eq!(
        row.get::<Option<String>, _>("buyer").as_deref(),
        Some("invited")
    );
    assert_eq!(row.get::<String, _>("status"), "completed");
    let customer: Option<Uuid> = sqlx::query_scalar(
        "select user_id from app.customers where provider = 'stripe' and provider_customer_id = $1",
    )
    .bind(&cus)
    .fetch_one(&mut world.owner)
    .await
    .unwrap();
    assert_eq!(customer, Some(buyer));
    assert_eq!(
        world
            .mail_jobs(licence)
            .await
            .iter()
            .map(|job| job["mail"].clone())
            .collect::<Vec<_>>(),
        vec![json!("welcome")],
        "the invite is Supabase Auth's; the welcome is ours"
    );

    // Later events of the subscription invite nobody.
    let event = world
        .event("customer.subscription.updated", json!({"id": sub}), now)
        .await;
    world
        .process_with(&double, Some(&accounts), event, now)
        .await
        .unwrap();
    assert_eq!(auth.asked.lock().unwrap().len(), 1);
    world.clean().await;
}

#[tokio::test]
async fn a_guest_buyer_who_has_an_account_is_not_invited_and_a_licence_mail_waits() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let (accounts, auth) = gotrue(&world.url).await;
    let email = format!("member-{}@example.invalid", Uuid::new_v4().simple());
    let person = support::insert_auth_user(&mut world.owner, &email).await;
    world.people.push(person);
    let double = Double::default();

    // A purchase signed in first: the person is a customer already.
    let signed_in = world.checkout(person, now).await;
    let (first_sub, first_cus) = ids();
    double.set(world.snapshot(&first_sub, &first_cus, now + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session(signed_in, &first_cus, &first_sub),
            now,
        )
        .await;
    world.process(&double, event, now).await.unwrap();

    // Then without signing in, with the address in capitals: a new customer.
    let (checkout, session) = world.guest_checkout("en", now).await;
    double
        .emails
        .lock()
        .unwrap()
        .insert(session.clone(), format!("  {}  ", email.to_uppercase()));
    let (sub, cus) = ids();
    double.set(world.snapshot(&sub, &cus, now + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session_of(checkout, &session, &cus, &sub),
            now,
        )
        .await;
    world
        .process_with(&double, Some(&accounts), event, now)
        .await
        .unwrap();

    assert!(auth.asked.lock().unwrap().is_empty(), "nobody invited");
    let licence: Uuid = world.licences_of(&sub).await[0].get("id");
    assert_eq!(
        world.licences_of(&sub).await[0].get::<Option<Uuid>, _>("user_id"),
        Some(person)
    );
    let row = world.checkout_row(checkout).await;
    assert_eq!(
        row.get::<Option<String>, _>("buyer").as_deref(),
        Some("existing")
    );
    let customers: i64 =
        sqlx::query_scalar("select count(*) from app.customers where user_id = $1")
            .bind(person)
            .fetch_one(&mut world.owner)
            .await
            .unwrap();
    assert_eq!(customers, 2, "a guest purchase brings its own customer");
    assert_eq!(
        world.mail_jobs(licence).await,
        vec![json!({
            "mail": "licence-added", "user": person, "locale": "en",
            "data": {"licence": licence, "checkout": checkout},
        })],
        "a mail of a kind, to a user, in a language, with record ids: no address"
    );
    // Without a mailer the worker leaves it in the queue.
    assert!(!worker::runs(&support::offline_state(&Config::default())).contains(&worker::MAIL));
    world.clean().await;
}

#[tokio::test]
async fn a_failed_invite_is_tried_again_without_inviting_twice() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let (accounts, auth) = gotrue(&world.url).await;
    let (checkout, session) = world.guest_checkout("en", now).await;
    let double = Double::default();
    double
        .emails
        .lock()
        .unwrap()
        .insert(session.clone(), World::new_email());
    let (sub, cus) = ids();
    double.set(world.snapshot(&sub, &cus, now + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session_of(checkout, &session, &cus, &sub),
            now,
        )
        .await;

    // No secret key: the checkout waits, nothing is asked.
    let err = world.process(&double, event, now).await.unwrap_err();
    assert!(
        matches!(&err, ProcessError::Retry(m) if m.contains("DEVTAB_SUPABASE_SECRET_KEY_FILE")),
        "{err}"
    );
    // Auth is down: tried again later.
    auth.next
        .lock()
        .unwrap()
        .extend([Invite::Down, Invite::MakeThenFail]);
    let err = world
        .process_with(&double, Some(&accounts), event, now)
        .await
        .unwrap_err();
    assert!(matches!(err, ProcessError::Retry(_)), "{err}");
    // Auth makes the user but the answer is lost: the transaction is undone.
    let err = world
        .process_with(&double, Some(&accounts), event, now)
        .await
        .unwrap_err();
    assert!(matches!(err, ProcessError::Retry(_)), "{err}");
    world.adopt(&auth);
    assert!(world.licences_of(&sub).await.is_empty());
    // The next attempt finds that user instead of inviting again.
    world
        .process_with(&double, Some(&accounts), event, now)
        .await
        .unwrap();
    assert_eq!(auth.asked.lock().unwrap().len(), 2, "no third invitation");
    let made = auth.made.lock().unwrap().clone();
    assert_eq!(made.len(), 1, "one user");
    assert_eq!(
        world.licences_of(&sub).await[0].get::<Option<Uuid>, _>("user_id"),
        Some(made[0])
    );
    world.clean().await;
}

#[tokio::test]
async fn a_team_bought_without_an_account_belongs_to_its_buyer() {
    let Some(mut world) = World::with(false, Some(2)).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let now = clock.now();
    let keys = keys();
    let (accounts, auth) = gotrue(&world.url).await;
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        ));
    let (checkout, session) = world.guest_checkout("en", now).await;
    let double = Double::default();
    double
        .emails
        .lock()
        .unwrap()
        .insert(session.clone(), World::new_email());
    let (sub, cus) = ids();
    let mut snapshot = world.snapshot(&sub, &cus, now + Duration::days(30));
    snapshot.quantity = 3;
    double.set(snapshot);
    let event = world
        .event(
            "checkout.session.completed",
            session_of(checkout, &session, &cus, &sub),
            now,
        )
        .await;
    world
        .process_with(&double, Some(&accounts), event, now)
        .await
        .unwrap();
    world.adopt(&auth);
    assert_eq!(auth.asked.lock().unwrap()[0]["body"]["data"]["team"], true);
    let owner = auth.made.lock().unwrap()[0];
    let lid: String =
        sqlx::query_scalar("select lid from app.licences where provider_subscription_id = $1")
            .bind(&sub)
            .fetch_one(&mut world.owner)
            .await
            .unwrap();
    assert_eq!(size_of(&mut world, &lid).await, (3, 6));
    // The buyer owns the team once they open their account.
    let (status, team) = call(
        state,
        "GET",
        &format!("/internal/licences/{lid}/members"),
        &token(&keys, owner, &clock),
        None,
    )
    .await;
    assert_eq!(
        (status, &team["members"]),
        (StatusCode::OK, &json!(3)),
        "{team}"
    );
    world.clean().await;
}

#[tokio::test]
async fn a_guest_checkout_starts_without_an_account_and_its_browser_alone_sees_the_key() {
    let Some(mut world) = World::new(true).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let (api, stand) = stand_in().await;
    let (accounts, auth) = gotrue(&world.url).await;
    let guest = Config {
        guest_checkout: true,
        ..Config::default()
    };
    let base = support::api_state(&world.url, shared(&clock), &guest).await;

    // Off, or on without the key to invite with: refused, clearly.
    let off = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_payments(payments(&api))
        .with_accounts(accounts.clone());
    let body = json!({"plan": world.plan, "locale": "ru"});
    let (status, answer) = call(
        off,
        "POST",
        "/internal/checkouts/guest",
        "",
        Some(body.clone()),
    )
    .await;
    assert_eq!(
        (status, answer["error"].as_str()),
        (StatusCode::FORBIDDEN, Some("guest-checkout-off"))
    );
    let keyless = base.clone().with_payments(payments(&api));
    let (status, answer) = call(
        keyless,
        "POST",
        "/internal/checkouts/guest",
        "",
        Some(body.clone()),
    )
    .await;
    assert_eq!(
        (status, answer["error"].as_str()),
        (
            StatusCode::SERVICE_UNAVAILABLE,
            Some("guest-checkout-unavailable")
        )
    );

    let state = base.with_payments(payments(&api)).with_accounts(accounts);
    let (status, started) = call(
        state.clone(),
        "POST",
        "/internal/checkouts/guest",
        "",
        Some(body),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{started}");
    let checkout = Uuid::parse_str(started["checkout"].as_str().unwrap()).unwrap();
    let claim = started["claim"].as_str().unwrap().to_owned();
    assert!(claim.len() >= 43);
    {
        let sent = stand.checkouts.lock().unwrap();
        let form = sent.last().unwrap();
        assert!(
            !form
                .iter()
                .any(|(key, _)| key == "customer" || key == "customer_email"),
            "the provider asks the buyer for the address: {form:?}"
        );
        assert!(form.contains(&(
            "success_url".to_owned(),
            format!("https://web.example.invalid/ru/pro/thanks/?ref={checkout}")
        )));
    }
    let row = world.checkout_row(checkout).await;
    assert_eq!(row.get::<Option<Uuid>, _>("user_id"), None);
    let stored: Vec<u8> = sqlx::query_scalar("select claim_hash from app.checkouts where id = $1")
        .bind(checkout)
        .fetch_one(&mut world.owner)
        .await
        .unwrap();
    assert_eq!(
        stored,
        devtab_api::licence::secret::hash(&claim),
        "only its hash"
    );

    let path = format!("/internal/checkouts/{checkout}/claim");
    let read = |claim: String| {
        let (state, path) = (state.clone(), path.clone());
        async move { call(state, "POST", &path, "", Some(json!({ "claim": claim }))).await }
    };
    let other = devtab_api::licence::secret::generate().unwrap().secret;
    assert_eq!(read(other).await.0, StatusCode::NOT_FOUND, "another secret");
    assert_eq!(read("short".to_owned()).await.0, StatusCode::NOT_FOUND);
    assert_eq!(
        read(claim.clone()).await,
        (
            StatusCode::OK,
            json!({"status": "open", "key": null, "key_hint": null, "account": null})
        )
    );

    // The payment arrives through the webhook and the worker.
    let (sub, cus) = ids();
    let now = clock.now();
    *stand.email.lock().unwrap() = Some(World::new_email());
    *stand.subscription.lock().unwrap() = Some(json!({
        "id": sub, "status": "active", "customer": cus, "cancel_at_period_end": false,
        "metadata": {"devtab_checkout": checkout.to_string()},
        "items": {"data": [{"price": {"id": world.price}, "current_period_end": (now + Duration::days(30)).unix_timestamp()}]},
        "latest_invoice": {"id": "in_1", "status": "paid"},
    }));
    let session_id: String =
        sqlx::query_scalar("select provider_checkout_id from app.checkouts where id = $1")
            .bind(checkout)
            .fetch_one(&mut world.owner)
            .await
            .unwrap();
    let event = json!({
        "id": format!("evt_{}", Uuid::new_v4().simple()), "object": "event",
        "type": "checkout.session.completed", "created": now.unix_timestamp(),
        "api_version": stripe::DEFAULT_API_VERSION, "livemode": false,
        "data": {"object": session_of(checkout, &session_id, &cus, &sub)},
    })
    .to_string();
    let (status, _) = deliver(state.clone(), "stripe", &event, &signed(&event, now)).await;
    assert_eq!(status, StatusCode::OK);
    assert!(worker::run_due(&state).await.unwrap() >= 1);
    world.adopt(&auth);
    assert_eq!(auth.asked.lock().unwrap().len(), 1);

    let (status, seen) = read(claim.clone()).await;
    assert_eq!(
        (status, &seen["status"]),
        (StatusCode::OK, &json!("completed")),
        "{seen}"
    );
    assert_eq!(seen["account"], "invited");
    let key = seen["key"].as_str().expect("the key, the first time");
    assert!(key.starts_with("DTD-"));
    let (_, again) = read(claim).await;
    assert_eq!(again["key"], Value::Null, "only once");
    assert_eq!(again["key_hint"], seen["key_hint"]);
    world.clean().await;
}

/// A completed Checkout Session of ours whose id is `id`.
fn session_of(checkout: Uuid, id: &str, customer: &str, subscription: &str) -> Value {
    let mut object = session(checkout, customer, subscription);
    object["id"] = json!(id);
    object
}

#[tokio::test]
async fn a_guest_buyer_is_found_by_the_exact_address_else_by_the_same_inbox() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let (accounts, auth) = gotrue(&world.url).await;
    let tag = Uuid::new_v4().simple().to_string();
    // The same inbox twice: dotted first, then plain.
    let dotted = support::insert_auth_user(&mut world.owner, &format!("p.q{tag}@gmail.com")).await;
    let plain = support::insert_auth_user(&mut world.owner, &format!("pq{tag}@gmail.com")).await;
    world.people.extend([dotted, plain]);
    let double = Double::default();
    let mut buy = async |typed: String| {
        let (checkout, session) = world.guest_checkout("en", now).await;
        double.emails.lock().unwrap().insert(session.clone(), typed);
        let (sub, cus) = ids();
        double.set(world.snapshot(&sub, &cus, now + Duration::days(30)));
        let event = world
            .event(
                "checkout.session.completed",
                session_of(checkout, &session, &cus, &sub),
                now,
            )
            .await;
        world
            .process_with(&double, Some(&accounts), event, now)
            .await
            .unwrap();
        world.licences_of(&sub).await[0].get::<Option<Uuid>, _>("user_id")
    };
    assert_eq!(
        buy(format!("PQ{tag}@gmail.com")).await,
        Some(plain),
        "the exact address first"
    );
    assert_eq!(
        buy(format!("P.Q{tag}+shop@googlemail.com")).await,
        Some(dotted),
        "else the first account of the same inbox"
    );
    assert!(auth.asked.lock().unwrap().is_empty(), "nobody invited");
    world.clean().await;
}

// ---- the trial and the mails ----

/// A mailer that keeps what it was given.
#[derive(Debug, Default)]
struct Recorder {
    sent: Mutex<Vec<devtab_api::mail::Mail>>,
}

impl devtab_api::mail::Mailer for Recorder {
    fn name(&self) -> &'static str {
        "recorder"
    }

    fn send<'a>(&'a self, mail: &'a devtab_api::mail::Mail) -> devtab_api::mail::MailFuture<'a> {
        Box::pin(async move {
            self.sent.lock().unwrap().push(mail.clone());
            Ok(())
        })
    }
}

impl World {
    /// The mail jobs of a licence: kind, when due, done or not.
    async fn mails_of(&mut self, licence: Uuid) -> Vec<(String, OffsetDateTime, bool)> {
        sqlx::query_as::<_, (String, OffsetDateTime, bool)>(
            "select payload->>'mail', run_at, done_at is not null from app.jobs
             where kind = 'mail' and payload->'data'->>'licence' = $1::text
               and payload->>'mail' <> 'owner-payment' order by run_at, id",
        )
        .bind(licence)
        .fetch_all(&mut self.owner)
        .await
        .unwrap()
    }

    async fn payload_of(&mut self, licence: Uuid, kind: &str) -> Value {
        sqlx::query_scalar(
            "select payload from app.jobs where kind = 'mail'
             and payload->'data'->>'licence' = $1::text and payload->>'mail' = $2",
        )
        .bind(licence)
        .bind(kind)
        .fetch_one(&mut self.owner)
        .await
        .unwrap()
    }

    /// A person with this address, removed by `clean`.
    async fn person_at(&mut self, email: &str) -> Uuid {
        let id = support::insert_auth_user(&mut self.owner, email).await;
        self.people.push(id);
        id
    }

    async fn clean_trials(&mut self) {
        sqlx::query(
            "delete from app.trial_inboxes where licence_id in
               (select id from app.licences where plan_id = $1)",
        )
        .bind(&self.plan)
        .execute(&mut self.owner)
        .await
        .unwrap();
    }
}

/// The mail a job's payload makes now, as the worker would see it.
async fn composed(
    world: &World,
    payload: &Value,
    now: OffsetDateTime,
) -> Option<devtab_api::mail::Mail> {
    let pool = support::api_pool(&world.url).await;
    let mut conn = pool.acquire().await.unwrap();
    match devtab_api::mail::compose::compose(
        &mut conn,
        payload,
        "https://web.example.invalid",
        Some("owner@example.invalid"),
        now,
    )
    .await
    .unwrap()
    {
        devtab_api::mail::compose::Composed::Send(mail) => Some(mail),
        devtab_api::mail::compose::Composed::Skip(_) => None,
    }
}

fn trial_config(plan: &str) -> Config {
    Config {
        trial: Some(devtab_api::trial::TrialSettings {
            days: 7,
            plan: plan.to_owned(),
        }),
        ..Config::default()
    }
}

#[tokio::test]
async fn a_trial_is_once_per_inbox_never_after_a_purchase_and_ends_by_itself() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let now = clock.now();
    let keys = keys();
    let verifier = || {
        Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        )
    };
    let state = support::api_state(&world.url, shared(&clock), &trial_config(&world.plan))
        .await
        .with_auth(verifier());
    let tag = Uuid::new_v4().simple().to_string();
    let first = world.person_at(&format!("ab{tag}@gmail.com")).await;
    let same_inbox = world
        .person_at(&format!("A.B{tag}+again@googlemail.com"))
        .await;
    let buyer = world.person().await;
    let start = |user: Uuid| {
        let (state, token) = (state.clone(), token(&keys, user, &clock));
        async move {
            call(
                state,
                "POST",
                "/internal/trials",
                &token,
                Some(json!({"locale": "ru"})),
            )
            .await
        }
    };

    // Off: refused.
    let off = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(verifier());
    let (status, body) = call(
        off,
        "POST",
        "/internal/trials",
        &token(&keys, first, &clock),
        Some(json!({})),
    )
    .await;
    assert_eq!(
        (status, body["error"].as_str()),
        (StatusCode::FORBIDDEN, Some("trial-off"))
    );

    let (status, body) = start(first).await;
    assert_eq!(status, StatusCode::CREATED, "{body}");
    assert!(body["key"].as_str().unwrap().starts_with("DTD-"));
    let lid = body["lid"].as_str().unwrap().to_owned();
    let row = devtab_api::store::licences::find_by_lid(&mut world.owner, &lid)
        .await
        .unwrap()
        .unwrap();
    assert_eq!(
        (row.kind.as_str(), row.seats, row.user_id),
        ("trial", 2, Some(first))
    );
    let end = row.paid_until.unwrap();
    assert_eq!((end - now).whole_days(), 7);
    // The extension reads it like any licence with an end: active now, not after.
    let spans = devtab_api::licence::LicenceSettings::default().spans;
    let entitlement = devtab_api::licence::entitlement(&row);
    assert!(entitlement.is_active_at(now.unix_timestamp(), &spans));
    assert!(!entitlement.is_active_at((end + Duration::minutes(1)).unix_timestamp(), &spans));
    assert_eq!(entitlement.term, None, "no payment grace");

    let mails = world.mails_of(row.id).await;
    let kinds: Vec<(&str, i64)> = mails
        .iter()
        .map(|(kind, at, _)| (kind.as_str(), (end - *at).whole_days()))
        .collect();
    assert_eq!(
        kinds,
        [
            ("trial-started", 7),
            ("trial-ending", 3),
            ("trial-ending", 1),
            ("trial-ended", 0)
        ]
    );
    assert_eq!(
        world.biz_events_of(row.id).await,
        ["trial-started", "trial-expired"]
    );
    let started = world.payload_of(row.id, "trial-started").await;
    let mail = composed(&world, &started, now).await.expect("sent");
    assert_eq!(mail.locale, "ru");
    assert_eq!(mail.data["days_left"], "7");
    assert_eq!(
        mail.data["connect_url"],
        "https://web.example.invalid/ru/pro/connect/"
    );

    // Again, or another spelling of the same inbox: refused.
    for user in [first, same_inbox] {
        let (status, body) = start(user).await;
        assert_eq!(
            (status, body["error"].as_str()),
            (StatusCode::CONFLICT, Some("trial-used"))
        );
    }
    // After a purchase: refused.
    let checkout = world.checkout(buyer, now).await;
    let (sub, cus) = ids();
    let double = Double::default();
    double.set(world.snapshot(&sub, &cus, now + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            now,
        )
        .await;
    world.process(&double, event, now).await.unwrap();
    let (status, body) = start(buyer).await;
    assert_eq!(
        (status, body["error"].as_str()),
        (StatusCode::CONFLICT, Some("trial-not-eligible"))
    );

    // At its end, unbought: the "ended" mail goes, the reminders would not.
    let ending = world.payload_of(row.id, "trial-ended").await;
    assert!(composed(&world, &ending, end).await.is_some());
    world.clean_trials().await;
    world.clean().await;
}

#[tokio::test]
async fn buying_during_a_trial_ends_it_and_skips_its_reminders() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let now = clock.now();
    let person = world.person().await;
    let recorder = Arc::new(Recorder::default());
    let state = support::api_state(&world.url, shared(&clock), &trial_config(&world.plan))
        .await
        .with_mailer(recorder.clone());
    let trial = {
        let pool = support::api_pool(&world.url).await;
        let mut tx = pool.begin().await.unwrap();
        let started = devtab_api::trial::start(
            &mut tx,
            state.trial.as_deref().unwrap(),
            &state.mail_schedule,
            person,
            "en",
            now,
        )
        .await
        .unwrap();
        tx.commit().await.unwrap();
        started.lid
    };
    let trial = devtab_api::store::licences::find_by_lid(&mut world.owner, &trial)
        .await
        .unwrap()
        .unwrap();

    // The purchase.
    let checkout = world.checkout(person, now).await;
    let (sub, cus) = ids();
    let double = Double::default();
    double.set(world.snapshot(&sub, &cus, now + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            now,
        )
        .await;
    world.process(&double, event, now).await.unwrap();
    let ended: String = sqlx::query_scalar("select status from app.licences where id = $1")
        .bind(trial.id)
        .fetch_one(&mut world.owner)
        .await
        .unwrap();
    assert_eq!(ended, "ended", "the purchase replaces the trial");
    for kind in ["trial-ending", "trial-ended"] {
        let payload = world.payload_of(trial.id, kind).await;
        let at = trial.paid_until.unwrap() - Duration::hours(1);
        assert!(
            composed(&world, &payload, at).await.is_none(),
            "{kind} is skipped"
        );
    }

    let replaced = devtab_api::store::licences::find_for_mail(&mut world.owner, trial.id)
        .await
        .unwrap()
        .unwrap();
    assert!(BizEvent::TrialStarted.holds(&replaced));
    assert!(
        !BizEvent::TrialExpired.holds(&replaced),
        "bought, not expired"
    );

    // The worker sends what is due now: the trial's start (skipped: it is
    // over) and the welcome of the paid licence, to the account's address.
    worker::run_due(&state).await.unwrap();
    let paid: Uuid = world.licences_of(&sub).await[0].get("id");
    let email: String = sqlx::query_scalar("select email from auth.users where id = $1")
        .bind(person)
        .fetch_one(&mut world.owner)
        .await
        .unwrap();
    let sent: Vec<(MailKind, String)> = recorder
        .sent
        .lock()
        .unwrap()
        .iter()
        .filter(|m| m.to == email)
        .map(|m| {
            (
                m.kind,
                m.data["plan_name"].as_str().unwrap_or("").to_owned(),
            )
        })
        .collect();
    assert_eq!(
        sent,
        [(MailKind::Welcome, world.plan.clone())],
        "plan name: the plan's id without texts"
    );
    assert!(world.mails_of(paid).await.iter().all(|(_, _, done)| *done));
    world.clean_trials().await;
    world.clean().await;
}

#[tokio::test]
async fn a_subscription_s_mails_come_once_for_each_change_and_only_while_true() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    sqlx::query(r#"update app.plans set "interval" = 'year' where id = $1"#)
        .bind(&world.plan)
        .execute(&mut world.owner)
        .await
        .unwrap();
    let now = devtab_api::clock::now_utc();
    let person = world.person().await;
    let checkout = world.checkout(person, now).await;
    let (sub, cus) = ids();
    let double = Double::default();
    let end = now + Duration::days(365);
    let mut snapshot = world.snapshot(&sub, &cus, end);
    double.set(snapshot.clone());
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            now,
        )
        .await;
    world.process(&double, event, now).await.unwrap();
    let licence: Uuid = world.licences_of(&sub).await[0].get("id");
    let kinds = |mails: &[(String, OffsetDateTime, bool)]| -> Vec<String> {
        mails.iter().map(|(k, _, _)| k.clone()).collect()
    };
    let mails = world.mails_of(licence).await;
    assert_eq!(kinds(&mails), ["welcome", "renewal-reminder"]);
    assert_eq!(
        (end - mails[1].1).whole_days(),
        7,
        "a week before the renewal"
    );

    // Overdue, twice: one mail.
    snapshot.status = SubscriptionStatus::PastDue;
    double.set(snapshot.clone());
    for _ in 0..2 {
        let event = world
            .event("invoice.payment_failed", paid_invoice(&sub), now)
            .await;
        world.process(&double, event, now).await.unwrap();
    }
    // Paid again, then cancelled, then ended.
    snapshot.status = SubscriptionStatus::Active;
    double.set(snapshot.clone());
    let event = world.event("invoice.paid", paid_invoice(&sub), now).await;
    world.process(&double, event, now).await.unwrap();
    let failed = world.payload_of(licence, "payment-failed").await;
    assert!(
        composed(&world, &failed, now).await.is_none(),
        "paid since: skipped"
    );
    snapshot.cancel_at_period_end = true;
    double.set(snapshot.clone());
    let event = world
        .event("customer.subscription.updated", json!({"id": sub}), now)
        .await;
    world.process(&double, event, now).await.unwrap();
    let reminder = world.payload_of(licence, "renewal-reminder").await;
    assert!(
        composed(&world, &reminder, now).await.is_none(),
        "it will not renew: no reminder"
    );
    let cancelled = world.payload_of(licence, "subscription-cancelled").await;
    let mail = composed(&world, &cancelled, now).await.expect("sent");
    assert_eq!(mail.data["ends_on"].as_str().map(str::len), Some(10));
    snapshot.status = SubscriptionStatus::Ended;
    double.set(snapshot.clone());
    let event = world
        .event("customer.subscription.deleted", json!({"id": sub}), now)
        .await;
    world.process(&double, event, now).await.unwrap();
    assert_eq!(
        kinds(&world.mails_of(licence).await),
        [
            "welcome",
            "payment-failed",
            "subscription-cancelled",
            "subscription-ended",
            "renewal-reminder"
        ]
    );
    assert_eq!(
        world.biz_events_of(licence).await,
        [
            "purchased",
            "payment-failed",
            "payment-recovered",
            "cancelled",
            "ended"
        ]
    );
    world.clean().await;
}

#[tokio::test]
async fn a_scheduled_shorter_plan_is_kept_and_holds_back_the_renewal_reminder() {
    let (Some(mut world), Some(monthly)) = (World::new(false).await, World::new(false).await)
    else {
        return;
    };
    sqlx::query(r#"update app.plans set "interval" = 'year' where id = $1"#)
        .bind(&world.plan)
        .execute(&mut world.owner)
        .await
        .unwrap();
    let now = devtab_api::clock::now_utc();
    let person = world.person().await;
    let checkout = world.checkout(person, now).await;
    let (sub, cus) = ids();
    let double = Double::default();
    let mut snapshot = world.snapshot(&sub, &cus, now + Duration::days(365));
    double.set(snapshot.clone());
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            now,
        )
        .await;
    world.process(&double, event, now).await.unwrap();
    let licence: Uuid = world.licences_of(&sub).await[0].get("id");
    let reminder = world.payload_of(licence, "renewal-reminder").await;
    assert!(composed(&world, &reminder, now).await.is_some(), "due");

    // What the site is told, and whether the reminder is still due, after
    // the subscription's schedule names `price` next.
    for (price, next, due) in [
        (
            Some(monthly.price.clone()),
            Some(monthly.plan.clone()),
            false,
        ),
        // The same again changes nothing; a price no plan has is none.
        (
            Some(monthly.price.clone()),
            Some(monthly.plan.clone()),
            false,
        ),
        (Some("price_nobody_has".to_owned()), None, true),
        (
            Some(monthly.price.clone()),
            Some(monthly.plan.clone()),
            false,
        ),
        // The change is called off.
        (None, None, true),
    ] {
        snapshot.next_price_id = price;
        double.set(snapshot.clone());
        let event = world
            .event("customer.subscription.updated", json!({"id": sub}), now)
            .await;
        world.process(&double, event, now).await.unwrap();
        let rows = devtab_api::store::licences::of_user(&mut world.owner, person)
            .await
            .unwrap();
        assert_eq!(rows[0].next_plan_id, next);
        assert_eq!(rows[0].plan_id, world.plan, "not yet");
        assert_eq!(composed(&world, &reminder, now).await.is_some(), due);
    }

    // The year is over: the plan is the shorter one, and nothing is next.
    snapshot.next_price_id = Some(monthly.price.clone());
    double.set(snapshot.clone());
    let event = world
        .event("customer.subscription.updated", json!({"id": sub}), now)
        .await;
    world.process(&double, event, now).await.unwrap();
    snapshot.next_price_id = None;
    snapshot.price_id.clone_from(&monthly.price);
    double.set(snapshot.clone());
    let event = world.event("invoice.paid", paid_invoice(&sub), now).await;
    world.process(&double, event, now).await.unwrap();
    let rows = devtab_api::store::licences::of_user(&mut world.owner, person)
        .await
        .unwrap();
    assert_eq!(rows[0].plan_id, monthly.plan);
    assert_eq!(rows[0].next_plan_id, None);
    clean_both(world, monthly).await;
}

#[tokio::test]
async fn an_invited_team_member_gets_one_mail_while_still_invited() {
    let Some(mut world) = World::with(false, Some(2)).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let keys = keys();
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        ));
    let owner = world.person().await;
    let double = Double::default();
    let (lid, _, _) = bought(&mut world, &double, owner, 3, clock.now()).await;
    let licence: Uuid = sqlx::query_scalar("select id from app.licences where lid = $1")
        .bind(&lid)
        .fetch_one(&mut world.owner)
        .await
        .unwrap();
    let path = format!("/internal/licences/{lid}/members");
    let bearer = token(&keys, owner, &clock);
    for _ in 0..2 {
        let (status, _) = call(
            state.clone(),
            "POST",
            &path,
            &bearer,
            Some(json!({"email": "Mate@Example.invalid", "locale": "ru"})),
        )
        .await;
        assert_eq!(status, StatusCode::CREATED);
    }
    let invites: Vec<Value> = sqlx::query_scalar(
        "select payload from app.jobs where kind = 'mail' and payload->>'mail' = 'team-invite'
         and payload->'data'->>'licence' = $1::text",
    )
    .bind(licence)
    .fetch_all(&mut world.owner)
    .await
    .unwrap();
    assert_eq!(invites.len(), 1, "invited twice, one mail");
    assert!(invites[0].get("member").is_some() && invites[0].get("user").is_none());
    assert!(
        !invites[0].to_string().contains("mate@"),
        "no address in the queue"
    );
    let mail = composed(&world, &invites[0], clock.now())
        .await
        .expect("sent");
    assert_eq!(
        (mail.to.as_str(), mail.locale.as_str()),
        ("mate@example.invalid", "ru")
    );
    let (status, _) = call(
        state,
        "DELETE",
        &format!("{path}/mate@example.invalid"),
        &bearer,
        None,
    )
    .await;
    assert_eq!(status, StatusCode::NO_CONTENT);
    assert!(
        composed(&world, &invites[0], clock.now()).await.is_none(),
        "removed: skipped"
    );
    sqlx::query(
        "delete from app.jobs where kind = 'mail' and payload->'data'->>'licence' = $1::text",
    )
    .bind(licence)
    .execute(&mut world.owner)
    .await
    .unwrap();
    world.clean().await;
}

// ---- /pro/manage/: the licences and the provider's portal ----

/// A licence of `user` on the world's plan, straight into the table.
async fn insert_licence(
    world: &mut World,
    user: Uuid,
    kind: &str,
    customer: Option<Uuid>,
    paid_until: Option<OffsetDateTime>,
) -> String {
    let lid = devtab_api::licence::key::new_lid().unwrap();
    let key = devtab_api::licence::key::generate().unwrap();
    sqlx::query(
        "insert into app.licences (lid, user_id, customer_id, plan_id, kind, seats, paid_until,
           key_hash, key_hint)
         values ($1, $2, $3, $4, $5, 2, $6, $7, $8)",
    )
    .bind(&lid)
    .bind(user)
    .bind(customer)
    .bind(&world.plan)
    .bind(kind)
    .bind(paid_until)
    .bind(key.hash.as_slice())
    .bind(&key.hint)
    .execute(&mut world.owner)
    .await
    .unwrap();
    lid
}

#[tokio::test]
async fn the_owner_lists_their_licences_and_opens_the_portal_of_a_subscription_only() {
    let Some(mut world) = World::new(false).await else {
        return;
    };
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let keys = keys();
    let (api, stand) = stand_in().await;
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        ))
        .with_payments(payments(&api));
    let (buyer, someone) = (world.person().await, world.person().await);
    let cus = format!("cus_{}", Uuid::new_v4().simple());
    let customer: Uuid = sqlx::query_scalar(
        "insert into app.customers (user_id, provider, provider_customer_id)
         values ($1, 'stripe', $2) returning id",
    )
    .bind(buyer)
    .bind(&cus)
    .fetch_one(&mut world.owner)
    .await
    .unwrap();
    let renews = clock.now() + Duration::days(30);
    let subscription = insert_licence(
        &mut world,
        buyer,
        "subscription",
        Some(customer),
        Some(renews),
    )
    .await;
    let lifetime = insert_licence(&mut world, buyer, "one_time", Some(customer), None).await;
    let trial = insert_licence(&mut world, buyer, "trial", None, Some(renews)).await;
    let (buyer_token, someone_token) = (token(&keys, buyer, &clock), token(&keys, someone, &clock));

    let (status, me) = call(state.clone(), "GET", "/internal/me", &buyer_token, None).await;
    assert_eq!(status, StatusCode::OK, "{me}");
    let listed = me["licences"].as_array().unwrap();
    assert_eq!(listed.len(), 3);
    let find = |lid: &str| listed.iter().find(|l| l["lid"] == lid).unwrap().clone();
    let sub = find(&subscription);
    assert_eq!(sub["portal"], true);
    assert_eq!(sub["kind"], "subscription");
    assert_eq!(sub["term"], "month");
    assert_eq!(sub["status"], "active");
    assert_eq!(sub["cancel_at_period_end"], false);
    assert_eq!(sub["key_hint"].as_str().unwrap().len(), 4);
    assert!(sub["paid_until"].as_str().unwrap().ends_with('Z'));
    assert_eq!(find(&lifetime)["portal"], false);
    assert_eq!(find(&lifetime)["paid_until"], Value::Null);
    assert_eq!(find(&trial)["portal"], false);
    let (_, other) = call(state.clone(), "GET", "/internal/me", &someone_token, None).await;
    assert_eq!(other["licences"], json!([]));

    let (status, body) = call(
        state.clone(),
        "POST",
        "/internal/manage/portal",
        &buyer_token,
        Some(json!({"lid": subscription, "locale": "pt-BR"})),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body}");
    assert_eq!(
        body["url"],
        "https://billing.stripe.com/p/session/test_standin"
    );
    let sent = stand.portals.lock().unwrap().pop().unwrap();
    assert!(sent.contains(&("customer".to_owned(), cus.clone())));
    assert!(sent.contains(&(
        "return_url".to_owned(),
        format!("{}/pt-br/pro/manage/", state.catalogue.site_url)
    )));

    for lid in [&lifetime, &trial] {
        let (status, body) = call(
            state.clone(),
            "POST",
            "/internal/manage/portal",
            &buyer_token,
            Some(json!({"lid": lid})),
        )
        .await;
        assert_eq!(
            (status, body["error"].as_str()),
            (StatusCode::CONFLICT, Some("no-provider"))
        );
    }
    for (who, lid) in [
        (&someone_token, subscription.as_str()),
        (&buyer_token, "lic_00000000000000000000000000"),
        (&buyer_token, "not a lid"),
    ] {
        let (status, _) = call(
            state.clone(),
            "POST",
            "/internal/manage/portal",
            who,
            Some(json!({"lid": lid})),
        )
        .await;
        assert_eq!(status, StatusCode::NOT_FOUND, "{lid}");
    }
    let (status, _) = call(
        state.clone(),
        "POST",
        "/internal/manage/portal",
        "",
        Some(json!({"lid": subscription})),
    )
    .await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    assert!(
        stand.portals.lock().unwrap().is_empty(),
        "only the owner's subscription reached the provider"
    );
    world.clean().await;
}

// ---- changing a plan ----

/// The form's field `key`.
fn field<'a>(form: &'a [(String, String)], key: &str) -> Option<&'a str> {
    form.iter().find(|(k, _)| k == key).map(|(_, v)| v.as_str())
}

/// Two worlds' clean-up, the second's licences first: a changed licence has
/// its plan and the first's customer.
async fn clean_both(mut world: World, other: World) {
    for plan in [&world.plan, &other.plan] {
        sqlx::query(
            "delete from app.jobs where kind = 'cancel_subscription'
               and (payload->>'licence')::uuid in (select id from app.licences where plan_id = $1)",
        )
        .bind(plan)
        .execute(&mut world.owner)
        .await
        .unwrap();
    }
    other.clean().await;
    world.clean().await;
}

async fn licences_of_person(owner: &mut PgConnection, person: Uuid) -> Vec<sqlx::postgres::PgRow> {
    sqlx::query(
        "select id, kind, status, plan_id, key_hint, paid_until
         from app.licences where user_id = $1",
    )
    .bind(person)
    .fetch_all(owner)
    .await
    .unwrap()
}

/// Issues `buyer` a licence of the subscription `sub` of the world's plan,
/// paid now for 30 days.
async fn subscribed(
    world: &mut World,
    double: &Double,
    buyer: Uuid,
    now: OffsetDateTime,
) -> (String, String) {
    let checkout = world.checkout(buyer, now).await;
    let (sub, cus) = ids();
    double.set(world.snapshot(&sub, &cus, now + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session(checkout, &cus, &sub),
            now,
        )
        .await;
    world.process(double, event, now).await.unwrap();
    assert_eq!(world.licences_of(&sub).await.len(), 1);
    (sub, cus)
}

#[tokio::test]
async fn a_subscriber_changes_plan_and_buys_no_second_one_on_top() {
    let Some(mut world) = World::new(true).await else {
        return;
    };
    let annual = World::of_kind(true, None, Some("year")).await.unwrap();
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let now = clock.now();
    let keys = keys();
    let (api, stand) = stand_in().await;
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        ))
        .with_payments(payments(&api));
    let (buyer, someone) = (world.person().await, world.person().await);
    let (mine, theirs) = (token(&keys, buyer, &clock), token(&keys, someone, &clock));
    let double = Double::default();
    let (sub, cus) = subscribed(&mut world, &double, buyer, now).await;
    *stand.subscription.lock().unwrap() =
        Some(json!({"id": sub, "items": {"data": [{"id": "si_1"}]}}));
    let licence: Uuid = world.licences_of(&sub).await[0].get("id");
    let lid: String = sqlx::query_scalar("select lid from app.licences where id = $1")
        .bind(licence)
        .fetch_one(&mut world.owner)
        .await
        .unwrap();

    // Neither the plan they have nor another subscription on top.
    for plan in [&world.plan, &annual.plan] {
        let (status, body) = call(
            state.clone(),
            "POST",
            "/internal/checkouts",
            &mine,
            Some(json!({"plan": plan})),
        )
        .await;
        assert_eq!(
            (status, body["error"].as_str()),
            (StatusCode::CONFLICT, Some("plan-owned"))
        );
    }
    assert!(stand.checkouts.lock().unwrap().is_empty());
    let (status, _) = call(
        state.clone(),
        "POST",
        "/internal/checkouts",
        &theirs,
        Some(json!({"plan": annual.plan})),
    )
    .await;
    assert_eq!(
        status,
        StatusCode::CREATED,
        "someone without a plan buys it"
    );

    // They move the subscription instead, in this store's own portal.
    let switch = |token: &str, plan: &str| {
        let (state, token, body) = (
            state.clone(),
            token.to_owned(),
            json!({"lid": lid, "plan": plan, "locale": "de"}),
        );
        async move { call(state, "POST", "/internal/manage/switch", &token, Some(body)).await }
    };
    let (status, body) = switch(&mine, &annual.plan).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    assert_eq!(
        body["url"],
        "https://billing.stripe.com/p/session/test_standin"
    );
    {
        let sent = stand.portals.lock().unwrap();
        let form = sent.last().unwrap();
        let confirm = |key: &str| {
            field(
                form,
                &format!("flow_data[subscription_update_confirm]{key}"),
            )
        };
        assert_eq!(field(form, "configuration"), Some("bpc_test_standin"));
        assert_eq!(field(form, "customer"), Some(cus.as_str()));
        assert_eq!(
            field(form, "flow_data[type]"),
            Some("subscription_update_confirm")
        );
        assert_eq!(confirm("[subscription]"), Some(sub.as_str()));
        assert_eq!(confirm("[items][0][id]"), Some("si_1"));
        assert_eq!(confirm("[items][0][price]"), Some(annual.price.as_str()));
        let back = "https://web.example.invalid/de/pro/manage/";
        assert_eq!(field(form, "return_url"), Some(back));
        assert_eq!(
            field(form, "flow_data[after_completion][redirect][return_url]"),
            Some(back)
        );
    }
    let refused = [
        (&theirs, annual.plan.as_str(), 404, "not-found"),
        (&mine, world.plan.as_str(), 409, "same-plan"),
        (&mine, "no-such-plan", 404, "plan-unknown"),
    ];
    for (token, plan, status, code) in refused {
        let (got, body) = switch(token, plan).await;
        assert_eq!((got.as_u16(), body["error"].as_str()), (status, Some(code)));
    }

    // Stripe's word moves the licence: the same one, on the other plan.
    let mut moved = world.snapshot(&sub, &cus, now + Duration::days(365));
    moved.price_id.clone_from(&annual.price);
    double.set(moved);
    let event = world
        .event("customer.subscription.updated", json!({"id": sub}), now)
        .await;
    world.process(&double, event, now).await.unwrap();
    let (id, plan): (Uuid, String) =
        sqlx::query_as("select id, plan_id from app.licences where provider_subscription_id = $1")
            .bind(&sub)
            .fetch_one(&mut world.owner)
            .await
            .unwrap();
    assert_eq!((id, plan), (licence, annual.plan.clone()));

    // An ended subscription is no plan: anything may be bought, nothing moved.
    sqlx::query("update app.licences set status = 'ended' where id = $1")
        .bind(licence)
        .execute(&mut world.owner)
        .await
        .unwrap();
    let (got, body) = switch(&mine, &world.plan.clone()).await;
    assert_eq!(
        (got.as_u16(), body["error"].as_str()),
        (409, Some("not-subscription"))
    );
    let (status, _) = call(
        state.clone(),
        "POST",
        "/internal/checkouts",
        &mine,
        Some(json!({"plan": world.plan})),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    clean_both(world, annual).await;
}

#[tokio::test]
async fn a_subscription_becomes_the_lifetime_plan_for_less_and_ends_by_itself() {
    let Some(mut world) = World::new(true).await else {
        return;
    };
    let lifetime = World::of_kind(true, None, None).await.unwrap();
    let clock = ManualClock::new(devtab_api::clock::now_utc());
    let now = clock.now();
    let keys = keys();
    let (api, stand) = stand_in().await;
    let state = support::api_state(&world.url, shared(&clock), &Config::default())
        .await
        .with_auth(Verifier::fixed(
            &json!({"keys": [keys.jwk]}),
            ISSUER.to_owned(),
            shared(&clock),
        ))
        .with_payments(payments(&api));
    let buyer = world.person().await;
    let mine = token(&keys, buyer, &clock);
    let double = Double::default();
    let (sub, cus) = subscribed(&mut world, &double, buyer, now).await;
    let licence: Uuid = world.licences_of(&sub).await[0].get("id");
    let key_before: String = sqlx::query_scalar("select key_hint from app.licences where id = $1")
        .bind(licence)
        .fetch_one(&mut world.owner)
        .await
        .unwrap();

    // Half of a 6.00 month is left: 9.00 - 3.00.
    let (start, end) = (now - Duration::days(15), now + Duration::days(15));
    *stand.subscription.lock().unwrap() = Some(json!({
        "id": sub, "status": "active",
        "items": {"data": [{"id": "si_1", "price": {"id": world.price},
            "current_period_start": start.unix_timestamp(), "current_period_end": end.unix_timestamp()}]},
        "latest_invoice": {"id": "in_1", "status": "paid", "currency": "eur", "lines": {"data": [{
            "amount": 600, "discount_amounts": [], "taxes": [],
            "period": {"start": start.unix_timestamp(), "end": end.unix_timestamp()},
            "pricing": {"price_details": {"price": world.price}}}]}},
    }));
    let buy = || {
        call(
            state.clone(),
            "POST",
            "/internal/checkouts",
            &mine,
            Some(json!({"plan": lifetime.plan})),
        )
    };
    let (status, first) = buy().await;
    assert_eq!(status, StatusCode::CREATED, "{first}");
    let (status, body) = buy().await;
    assert_eq!(status, StatusCode::CREATED, "{body}");
    assert_eq!(
        stand.expired.lock().unwrap().len(),
        1,
        "the first one is closed when the second starts"
    );
    {
        let sent = stand.checkouts.lock().unwrap();
        let form = sent.last().unwrap();
        let data = |name: &str| field(form, &format!("line_items[0][price_data][{name}]"));
        assert_eq!(data("unit_amount"), Some("600"));
        assert_eq!(data("product"), Some("prod_standin"));
        assert_eq!(field(form, "customer"), Some(cus.as_str()));
        let closes: i64 = field(form, "expires_at").unwrap().parse().unwrap();
        assert_eq!(closes, (now + Duration::minutes(31)).unix_timestamp());
    }
    let checkout = Uuid::parse_str(body["checkout"].as_str().unwrap()).unwrap();
    let row = world.checkout_row(checkout).await;
    assert_eq!(row.get::<Option<Uuid>, _>("for_licence_id"), Some(licence));
    assert_eq!(row.get::<Option<i64>, _>("amount_minor"), Some(600));
    let session_id: String = row.get("provider_checkout_id");

    // Paid, and said so twice: the same licence and key, without an end.
    let order = format!("pi_{}", Uuid::new_v4().simple());
    double.orders.lock().unwrap().insert(
        session_id.clone(),
        OrderSnapshot {
            paid: true,
            order: Some(order.clone()),
            customer: Some(cus.clone()),
        },
    );
    let completed = json!({
        "id": session_id, "object": "checkout.session", "mode": "payment",
        "metadata": { "store_id": "devtab" }, "client_reference_id": checkout.to_string(),
    });
    for _ in 0..2 {
        let event = world
            .event("checkout.session.completed", completed.clone(), now)
            .await;
        world.process(&double, event, now).await.unwrap();
    }
    let mine_now = |rows: Vec<sqlx::postgres::PgRow>| {
        assert_eq!(rows.len(), 1, "one licence");
        assert_eq!(rows[0].get::<Uuid, _>("id"), licence);
        assert_eq!(rows[0].get::<String, _>("kind"), "one_time");
        assert_eq!(rows[0].get::<String, _>("status"), "active");
        assert_eq!(rows[0].get::<String, _>("plan_id"), lifetime.plan);
        assert_eq!(rows[0].get::<String, _>("key_hint"), key_before);
        assert_eq!(rows[0].get::<Option<OffsetDateTime>, _>("paid_until"), None);
    };
    mine_now(licences_of_person(&mut world.owner, buyer).await);

    // The subscription's last events change nothing, nor does a refund of
    // what it once cost, and they raise no alarm and send no mail.
    let pool = support::api_pool(&world.url).await;
    let schedule = devtab_api::mail::MailSchedule::default();
    let hooks = process::Hooks {
        accounts: None,
        schedule: &schedule,
    };
    let renewed = world.snapshot(&sub, &cus, now + Duration::days(60));
    let mut over = renewed.clone();
    over.status = SubscriptionStatus::Ended;
    *double.payment.lock().unwrap() = Some(PaymentSnapshot {
        subscription: Some(sub.clone()),
        order: Some("pi_of_the_subscription".to_owned()),
        refunded_fully: true,
        dispute_lost: false,
    });
    for (kind, object, snapshot) in [
        ("invoice.paid", paid_invoice(&sub), renewed),
        ("customer.subscription.deleted", json!({"id": sub}), over),
        ("charge.refunded", json!({"id": "ch_old"}), {
            let mut s = world.snapshot(&sub, &cus, now);
            s.status = SubscriptionStatus::Ended;
            s
        }),
    ] {
        double.set(snapshot);
        let event = world.event(kind, object, now).await;
        world.process(&double, event, now).await.unwrap();
        let mut tx = pool.begin().await.unwrap();
        let verdict = check::check(
            &mut tx,
            &double,
            &hooks,
            &Paid::Subscription(sub.clone()),
            now,
        )
        .await
        .unwrap();
        assert!(
            matches!(verdict, Verdict::Covered | Verdict::NothingDue),
            "{kind}: {verdict:?}"
        );
        mine_now(licences_of_person(&mut world.owner, buyer).await);
    }
    let kinds: Vec<String> = world
        .mails_of(licence)
        .await
        .into_iter()
        .map(|(kind, ..)| kind)
        .collect();
    let count = |kind: &str| kinds.iter().filter(|k| *k == kind).count();
    assert_eq!(count("welcome"), 2, "the subscription's and the lifetime's");
    assert_eq!(count("subscription-ended"), 0);
    assert_eq!(count("subscription-cancelled"), 0);
    let sale: Value =
        sqlx::query_scalar("select payload from app.jobs where kind = 'mail' and dedupe_key = $1")
            .bind(format!("mail:owner-payment:sale:{licence}:lifetime"))
            .fetch_one(&mut world.owner)
            .await
            .unwrap();
    let mail = composed(&world, &sale, now).await.unwrap();
    assert_eq!(mail.data["amount"], "EUR 6.00", "what was paid");
    assert_eq!(mail.data["plan"], lifetime.plan);
    assert_eq!(mail.data["note"], "");

    // The worker cancels the subscription at Stripe: queued at the purchase,
    // and for the period that still renewed. The queue is shared with the
    // tests that run now, whose workers may claim a job and fail it.
    let mut done: Vec<bool> = Vec::new();
    for _ in 0..50 {
        sqlx::query(
            "update app.jobs set run_at = $2 where kind = 'cancel_subscription'
               and payload->>'licence' = $1::text and done_at is null",
        )
        .bind(licence)
        .bind(now)
        .execute(&mut world.owner)
        .await
        .unwrap();
        worker::run_due(&state).await.unwrap();
        done = sqlx::query_scalar(
            "select done_at is not null from app.jobs
             where kind = 'cancel_subscription' and payload->>'licence' = $1::text",
        )
        .bind(licence)
        .fetch_all(&mut world.owner)
        .await
        .unwrap();
        if done.iter().all(|done| *done) {
            break;
        }
    }
    assert_eq!(done, [true, true]);
    let cancelled = stand.cancelled.lock().unwrap().clone();
    assert!(cancelled.iter().all(|id| *id == sub), "{cancelled:?}");

    // Whoever has the lifetime plan has nothing to buy or move.
    for plan in [&world.plan, &lifetime.plan] {
        let (status, body) = call(
            state.clone(),
            "POST",
            "/internal/checkouts",
            &mine,
            Some(json!({"plan": plan})),
        )
        .await;
        assert_eq!(
            (status, body["error"].as_str()),
            (StatusCode::CONFLICT, Some("plan-owned"))
        );
    }

    // A refund of the lifetime plan itself revokes it.
    *double.payment.lock().unwrap() = Some(PaymentSnapshot {
        subscription: None,
        order: Some(order),
        refunded_fully: true,
        dispute_lost: false,
    });
    let event = world
        .event("charge.refunded", json!({"id": "ch_new"}), now)
        .await;
    world.process(&double, event, now).await.unwrap();
    let after = licences_of_person(&mut world.owner, buyer).await;
    assert_eq!(after[0].get::<String, _>("status"), "revoked");
    assert_eq!(
        world.biz_events_of(after[0].get("id")).await,
        ["purchased", "purchased", "refund"],
        "the subscription, then the lifetime plan; the subscription's own end is no event"
    );
    clean_both(world, lifetime).await;
}

#[tokio::test]
async fn a_second_plan_bought_without_signing_in_is_the_operator_s_to_settle() {
    let Some(mut world) = World::new(true).await else {
        return;
    };
    let now = devtab_api::clock::now_utc();
    let buyer = world.person().await;
    let double = Double::default();
    subscribed(&mut world, &double, buyer, now).await;
    let email: String = sqlx::query_scalar("select email from auth.users where id = $1")
        .bind(buyer)
        .fetch_one(&mut world.owner)
        .await
        .unwrap();
    let (accounts, _auth) = gotrue(&world.url).await;
    let (checkout, session_id) = world.guest_checkout("en", now).await;
    double
        .emails
        .lock()
        .unwrap()
        .insert(session_id.clone(), email);
    let (sub, cus) = ids();
    double.set(world.snapshot(&sub, &cus, now + Duration::days(30)));
    let event = world
        .event(
            "checkout.session.completed",
            session_of(checkout, &session_id, &cus, &sub),
            now,
        )
        .await;
    world
        .process_with(&double, Some(&accounts), event, now)
        .await
        .unwrap();
    let rows = world.licences_of(&sub).await;
    assert_eq!(rows.len(), 1, "the payment has its licence");
    let payload = world.payload_of(rows[0].get("id"), "owner-payment").await;
    let mail = composed(&world, &payload, now).await.unwrap();
    assert!(
        mail.data["note"]
            .as_str()
            .unwrap()
            .contains(world.plan.as_str()),
        "{:?}",
        mail.data
    );
    // A guest's customer is another one than the account's.
    sqlx::query("delete from app.licences where plan_id = $1")
        .bind(&world.plan)
        .execute(&mut world.owner)
        .await
        .unwrap();
    world.clean().await;
}
