//! The purchase, for the site's pages: a signed-in person starts a checkout
//! of a plan (`POST /internal/checkouts`) and the return page asks how it
//! went (`GET /internal/checkouts/{id}`). Where the deployment allows it
//! (`DEVTAB_GUEST_CHECKOUT`), anyone starts one without an account
//! (`POST /internal/checkouts/guest`): the answer carries a secret that the
//! site keeps in a cookie of that browser, and only that secret reads the
//! checkout (`POST /internal/checkouts/{id}/claim`). The buyer's account comes
//! from the payment (`payments::process`).
//!
//! A signed-in person who has a paid personal plan buys no second one on top
//! (409 `plan-owned`): one subscription becomes another at
//! `POST /internal/manage/switch`. The lifetime plan is the one a subscriber
//! does buy here: at its price less the unused part of the paid period, and
//! the subscription ends by itself once it is paid.
//!
//! Only verified provider events change anything; these routes record the
//! checkout, ask the provider to start its side, and read. The key a
//! completed checkout led to is answered once, and only to the person who
//! started it or the browser holding the guest checkout's secret.

use axum::Json;
use axum::extract::{Path, State};
use axum::http::header::CACHE_CONTROL;
use axum::http::{HeaderValue, StatusCode};
use axum::response::{IntoResponse as _, Response};
use serde::{Deserialize, Serialize};
use time::{Duration, OffsetDateTime};
use utoipa::ToSchema;
use uuid::Uuid;

use super::error::{AppError, ErrorBody};
use super::json::JsonBody;
use super::plans::Locale;
use crate::auth::CurrentUser;
use crate::licence::{secret, wire};
use crate::payments::stripe::{
    self, CheckoutRequest, CheckoutStep, CheckoutUi, ReducedPrice, StripeProvider, switch,
};
use crate::state::AppState;
use crate::store::{checkouts, customers, licences, plans, reveals, users};

/// How long a checkout stays open: the provider's own default.
pub const CHECKOUT_OPEN_FOR: Duration = Duration::hours(24);

/// How long a change to the lifetime plan stays open: the price it asks
/// for is right now. The provider closes it after this (30 minutes is its
/// least), and it is read here a little longer.
pub const CHANGE_OPEN_FOR: Duration = Duration::minutes(31);

/// A checkout to start.
#[derive(Debug, Deserialize, ToSchema)]
#[serde(deny_unknown_fields)]
pub struct NewCheckout {
    /// The plan's id, such as `pro-monthly`.
    pub plan: String,
    /// The language of the provider's page, the return page and the mail.
    #[serde(default)]
    pub locale: Locale,
    /// A team plan: how many members to start with (its smallest team when
    /// absent; the buyer may change it on the provider's page). Not for a
    /// personal plan.
    pub members: Option<u32>,
    /// A promotion code the buyer came with (`/pro/?promo=CODE`, kept by the
    /// site for the session), `[A-Za-z0-9_-]{1,64}`: applied on the
    /// provider's page when it is an active code there; otherwise the buyer
    /// may type one on that page.
    pub promo: Option<String>,
    /// `hosted` (the provider's page, answered with a redirect) or
    /// `embedded` (its form, for the site to mount); the deployment's
    /// `DEVTAB_STRIPE_CHECKOUT_UI` when absent. The form needs
    /// `DEVTAB_STRIPE_PUBLISHABLE_KEY`; without it the checkout does not start.
    pub ui: Option<CheckoutUi>,
}

/// Whether `code` may be a promotion code: `[A-Za-z0-9_-]{1,64}`.
pub fn is_promo_code(code: &str) -> bool {
    (1..=64).contains(&code.len())
        && code
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
}

/// Stripe's form for the site's own page.
#[derive(Debug, Serialize, ToSchema)]
pub struct EmbeddedCheckout {
    pub client_secret: String,
    /// Public by design.
    pub publishable_key: String,
    /// Stripe.js of this API version mounts the form.
    pub api_version: String,
}

/// A started checkout: where to send the buyer, or the form to mount.
#[derive(Debug, Serialize, ToSchema)]
pub struct StartedCheckout {
    #[schema(value_type = String, format = "uuid")]
    pub checkout: Uuid,
    /// The provider's page (a hosted checkout); answer it with 303.
    pub redirect_url: Option<String>,
    /// The form (an embedded checkout).
    pub embedded: Option<EmbeddedCheckout>,
}

/// `POST /internal/checkouts`: starts a checkout of a plan for the
/// signed-in person.
#[utoipa::path(
    post,
    path = "/internal/checkouts",
    tag = "purchase",
    security(("bearer" = [])),
    request_body = NewCheckout,
    responses(
        (status = 201, description = "Started", body = StartedCheckout),
        (status = 401, description = "No access token, or one that does not pass", body = ErrorBody),
        (status = 404, description = "`plan-unknown`", body = ErrorBody),
        (status = 409, description = "`plan-unavailable`: not sold now; `plan-owned`: the person has a \
          paid personal plan, which is changed (`POST /internal/manage/switch`; a subscriber buys \
          the lifetime plan here) and not bought on top", body = ErrorBody),
        (status = 503, description = "`payments-unavailable`: no provider, or it did not start", body = ErrorBody),
    ),
)]
pub async fn start(
    State(state): State<AppState>,
    user: CurrentUser,
    JsonBody(body): JsonBody<NewCheckout>,
) -> Result<Response, AppError> {
    let (checkout, step) = begin(&state, Starter::Person(user.id), &body).await?;
    let (redirect_url, embedded) = continuation(step);
    Ok(created(StartedCheckout {
        checkout,
        redirect_url,
        embedded,
    }))
}

/// A started guest checkout: as [`StartedCheckout`], with the secret that
/// reads it.
#[derive(Debug, Serialize, ToSchema)]
pub struct StartedGuestCheckout {
    #[schema(value_type = String, format = "uuid")]
    pub checkout: Uuid,
    /// The provider's page (a hosted checkout); answer it with 303.
    pub redirect_url: Option<String>,
    /// The form (an embedded checkout).
    pub embedded: Option<EmbeddedCheckout>,
    /// The secret that reads this checkout (`POST /internal/checkouts/{id}/claim`):
    /// keep it in an `HttpOnly` cookie of the browser that started it, never
    /// in an address or a page. Shown once; only its hash is stored.
    pub claim: String,
}

/// `POST /internal/checkouts/guest`: starts a checkout of a plan without an
/// account, where the deployment allows it (`DEVTAB_GUEST_CHECKOUT`). The
/// provider asks the buyer for an address; when the payment is through, the
/// licence goes to that address's account, made and invited by mail if
/// there is none. The site limits how often one client may start one.
#[utoipa::path(
    post,
    path = "/internal/checkouts/guest",
    tag = "purchase",
    request_body = NewCheckout,
    responses(
        (status = 201, description = "Started", body = StartedGuestCheckout),
        (status = 403, description = "`guest-checkout-off`: not offered here", body = ErrorBody),
        (status = 404, description = "`plan-unknown`", body = ErrorBody),
        (status = 409, description = "`plan-unavailable`: not sold now", body = ErrorBody),
        (status = 503, description = "`guest-checkout-unavailable`: no Supabase secret key to invite \
          the buyer with; `payments-unavailable`: no provider, or it did not start", body = ErrorBody),
    ),
)]
pub async fn start_guest(
    State(state): State<AppState>,
    JsonBody(body): JsonBody<NewCheckout>,
) -> Result<Response, AppError> {
    if !state.guest_checkout {
        return Err(AppError::GuestCheckoutOff);
    }
    if state.accounts.is_none() {
        return Err(AppError::GuestCheckoutUnavailable);
    }
    let claim = secret::generate()?;
    let (checkout, step) = begin(&state, Starter::Guest(&claim.hash), &body).await?;
    let (redirect_url, embedded) = continuation(step);
    Ok(created(StartedGuestCheckout {
        checkout,
        redirect_url,
        embedded,
        claim: claim.secret,
    }))
}

/// Who starts a checkout.
#[derive(Debug, Clone, Copy)]
enum Starter<'a> {
    /// A signed-in person.
    Person(Uuid),
    /// Nobody signed in: the SHA-256 of the starting browser's secret.
    Guest(&'a [u8; 32]),
}

/// A subscription about to become the lifetime plan: its licence and the
/// unused part of what it paid.
#[derive(Debug)]
struct Change {
    licence: Uuid,
    unused: Option<switch::Unused>,
}

/// What buying `plan` is for a person who may have a paid plan: new (none),
/// a change of their subscription to the lifetime plan, or refused
/// (`plan-owned`). A team plan is bought besides anything.
async fn change_of(
    state: &AppState,
    stripe: &StripeProvider,
    user: Uuid,
    plan: &plans::PlanRow,
    now: OffsetDateTime,
) -> Result<Option<Change>, AppError> {
    if plan.min_members.is_some() {
        return Ok(None);
    }
    let Some(held) = licences::live_plan_of(state.store.pool(), user).await? else {
        return Ok(None);
    };
    if held.kind != "subscription" || plan.kind != "one_time" {
        return Err(AppError::PlanOwned);
    }
    let Some(subscription) = held
        .provider_subscription_id
        .filter(|_| held.provider.as_deref() == Some(stripe::ID))
    else {
        return Err(AppError::PlanOwned);
    };
    let unused = stripe
        .unused_part(&subscription, now)
        .await
        .map_err(|err| {
            tracing::warn!(error = %err, "the provider did not say what a subscription paid");
            AppError::PaymentsUnavailable
        })?;
    Ok(Some(Change {
        licence: held.id,
        unused,
    }))
}

/// What a change to the lifetime plan costs: `price` less the unused part;
/// none when nothing is unused. Another currency than the price's cannot be
/// taken off it.
async fn reduced(
    stripe: &StripeProvider,
    price: &plans::PriceRow,
    change: &Change,
) -> Result<Option<ReducedPrice>, AppError> {
    let Some(unused) = &change.unused else {
        return Ok(None);
    };
    if unused.currency != price.currency {
        tracing::error!(
            licence = %change.licence,
            "a subscription was paid in {}, the lifetime plan is sold in {}: its unused part \
             cannot be taken off",
            unused.currency,
            price.currency
        );
        return Err(AppError::PaymentsUnavailable);
    }
    let product = stripe
        .product_of(&price.provider_price_id)
        .await
        .map_err(|err| {
            tracing::warn!(error = %err, "the provider did not name a price's product");
            AppError::PaymentsUnavailable
        })?;
    Ok(Some(ReducedPrice {
        product,
        amount_minor: switch::reduced_price(price.amount_minor, unused.amount_minor),
        currency: price.currency.clone(),
    }))
}

/// Closes the changes of plan of the same licence that are still open, so
/// that only the new one can be paid.
async fn close_earlier_changes(
    state: &AppState,
    stripe: &StripeProvider,
    change: &Change,
    now: OffsetDateTime,
) -> Result<(), AppError> {
    for session in checkouts::open_changes_of(state.store.pool(), change.licence, now).await? {
        if let Err(err) = stripe.expire_checkout(&session).await {
            tracing::info!(error = %err, "an earlier change of plan is not open any more");
        }
    }
    Ok(())
}

/// The plan `id`, when it is sold now.
async fn plan_on_sale(
    pool: &sqlx::PgPool,
    id: &str,
    now: OffsetDateTime,
) -> Result<plans::PlanRow, AppError> {
    let plan = plans::find(pool, id).await?.ok_or(AppError::PlanUnknown)?;
    let on_sale = matches!(plan.kind.as_str(), "subscription" | "one_time")
        && plan.available
        && plan.until.is_none_or(|until| until > now);
    if on_sale {
        Ok(plan)
    } else {
        Err(AppError::PlanUnavailable)
    }
}

/// The promotion code the buyer came with, if it may be one.
fn promo_of(body: &NewCheckout) -> Result<Option<&str>, AppError> {
    let promo = body
        .promo
        .as_deref()
        .map(str::trim)
        .filter(|p| !p.is_empty());
    if promo.is_some_and(|p| !is_promo_code(p)) {
        return Err(AppError::BadRequest(
            "promo is [A-Za-z0-9_-]{1,64}".to_owned(),
        ));
    }
    Ok(promo)
}

/// The provider's id of an active promotion code. An unknown or inactive
/// code is not an error: the buyer may type another on the provider's page.
async fn promotion_code(stripe: &StripeProvider, promo: Option<&str>) -> Option<String> {
    stripe.promotion_code(promo?).await.unwrap_or_else(|err| {
        tracing::warn!(error = %err, "the provider did not look up a promotion code");
        None
    })
}

/// Records a checkout of `body`'s plan and starts the provider's side.
async fn begin(
    state: &AppState,
    who: Starter<'_>,
    body: &NewCheckout,
) -> Result<(Uuid, CheckoutStep), AppError> {
    let payments = state
        .payments
        .as_ref()
        .ok_or(AppError::PaymentsUnavailable)?;
    let now = state.clock.now();
    let pool = state.store.pool();
    let plan = plan_on_sale(pool, &body.plan, now).await?;
    let one_time = plan.kind == "one_time";
    let (quantity, adjustable_from) = team_quantity(plan.min_members, body.members)?;
    let promo = promo_of(body)?;
    let price = plans::active_price_of_plan(pool, &plan.id, stripe::ID)
        .await?
        .ok_or(AppError::PlanUnavailable)?;
    let change = match who {
        Starter::Person(user) => change_of(state, &payments.stripe, user, &plan, now).await?,
        Starter::Guest(_) => None,
    };
    let reduced = match &change {
        Some(change) => {
            close_earlier_changes(state, &payments.stripe, change, now).await?;
            reduced(&payments.stripe, &price, change).await?
        }
        None => None,
    };
    // A signed-in person's customer, so that the provider keeps one per
    // account. A guest checkout names none: the provider asks for the
    // address and makes a customer (a subscription checkout always does).
    let (user_id, claim_hash, customer) = match who {
        Starter::Person(user) => (
            Some(user),
            None,
            customers::find_of_user(pool, user, stripe::ID).await?,
        ),
        Starter::Guest(hash) => (None, Some(hash.as_slice()), None),
    };
    // A first purchase of an account: its address, so that the receipt goes
    // where the licence does. A customer has an address already.
    let email = match (user_id, &customer) {
        (Some(user), None) => users::email_of(pool, user).await?,
        _ => None,
    };
    let locale = body.locale.code();
    let id = checkouts::insert(
        pool,
        &checkouts::NewCheckout {
            user_id,
            plan_id: &plan.id,
            price_id: price.id,
            provider: stripe::ID,
            locale,
            created_at: now,
            // A change's payment made in its last minute is still read.
            expires_at: now
                + if change.is_some() {
                    CHANGE_OPEN_FOR + Duration::hours(1)
                } else {
                    CHECKOUT_OPEN_FOR
                },
            claim_hash,
            for_licence_id: change.as_ref().map(|c| c.licence),
            amount_minor: reduced.as_ref().map(|r| r.amount_minor),
        },
    )
    .await?;
    let promotion_code = promotion_code(&payments.stripe, promo).await;
    let prefix = crate::plans::site_prefix(locale);
    let site = &state.catalogue.site_url;
    let request = CheckoutRequest {
        checkout_id: id,
        price_id: price.provider_price_id,
        quantity,
        adjustable_from,
        customer: customer.map(|c| c.provider_customer_id),
        email,
        one_time,
        promotion_code,
        locale: Some(locale.to_owned()),
        success_url: format!("{site}{prefix}/pro/thanks/?ref={id}"),
        cancel_url: format!("{site}{prefix}/pro/"),
        ui: body.ui,
        reduced,
        expires_at: change.is_some().then(|| now + CHANGE_OPEN_FOR),
    };
    let started = payments
        .stripe
        .create_checkout(&request)
        .await
        .map_err(|err| {
            tracing::warn!(error = %err, "the provider did not start a checkout");
            AppError::PaymentsUnavailable
        })?;
    checkouts::set_provider_checkout(pool, id, &started.provider_checkout_id).await?;
    Ok((id, started.step))
}

/// Where the buyer goes on: the provider's page, or its form to mount.
fn continuation(step: CheckoutStep) -> (Option<String>, Option<EmbeddedCheckout>) {
    match step {
        CheckoutStep::Redirect { url } => (Some(url), None),
        CheckoutStep::Embedded {
            client_secret,
            publishable_key,
            api_version,
        } => (
            None,
            Some(EmbeddedCheckout {
                client_secret,
                publishable_key,
                api_version,
            }),
        ),
    }
}

fn created(body: impl Serialize) -> Response {
    let mut response = (StatusCode::CREATED, Json(body)).into_response();
    no_store(&mut response);
    response
}

/// How many to buy, and from what number the buyer may change it: a team
/// plan's members (its smallest team when not given), one for a personal plan.
fn team_quantity(
    min_members: Option<i16>,
    members: Option<u32>,
) -> Result<(u32, Option<u32>), AppError> {
    match (min_members, members) {
        (None, None) => Ok((1, None)),
        (None, Some(_)) => Err(AppError::BadRequest(
            "members is for a team plan only".to_owned(),
        )),
        (Some(min), members) => {
            let min = u32::try_from(min).unwrap_or(1);
            let members = members.unwrap_or(min);
            if (min..=1000).contains(&members) {
                Ok((members, Some(min)))
            } else {
                Err(AppError::BadRequest(format!(
                    "members must be {min} to 1000"
                )))
            }
        }
    }
}

/// Where a checkout stands.
#[derive(Debug, Clone, Copy, Serialize, ToSchema)]
#[serde(rename_all = "lowercase")]
pub enum CheckoutStatus {
    /// Waiting for the payment, or for the provider's word on it.
    Open,
    Completed,
    /// Not paid in time.
    Expired,
}

/// A checkout as its buyer sees it.
#[derive(Debug, Serialize, ToSchema)]
pub struct CheckoutState {
    pub status: CheckoutStatus,
    /// The licence key: only the first time a completed checkout is asked
    /// for, within a day of the licence; null ever after.
    #[schema(required = true)]
    pub key: Option<String>,
    /// The key's last four characters, once completed.
    #[schema(required = true)]
    pub key_hint: Option<String>,
}

/// `GET /internal/checkouts/{id}`: how the signed-in person's checkout went.
#[utoipa::path(
    get,
    path = "/internal/checkouts/{id}",
    tag = "purchase",
    security(("bearer" = [])),
    params(("id" = String, Path, format = "uuid", description = "The checkout, the `ref` of the return address")),
    responses(
        (status = 200, description = "The checkout's state", body = CheckoutState),
        (status = 401, description = "No access token, or one that does not pass", body = ErrorBody),
        (status = 404, description = "No such checkout of this person", body = ErrorBody),
    ),
)]
pub async fn read(
    State(state): State<AppState>,
    user: CurrentUser,
    Path(id): Path<Uuid>,
) -> Result<Response, AppError> {
    let now = state.clock.now();
    let pool = state.store.pool();
    let checkout = checkouts::find_of_user(pool, id, user.id)
        .await?
        .ok_or(AppError::NotFound)?;
    let answer = state_of(pool, &checkout, now).await?;
    let mut response = Json(answer).into_response();
    no_store(&mut response);
    Ok(response)
}

/// What a checkout's buyer may see now: the key once, then its hint.
async fn state_of(
    pool: &sqlx::PgPool,
    checkout: &checkouts::CheckoutRow,
    now: time::OffsetDateTime,
) -> Result<CheckoutState, AppError> {
    Ok(match (checkout.status.as_str(), checkout.licence_id) {
        ("completed", Some(licence)) => CheckoutState {
            status: CheckoutStatus::Completed,
            key: reveals::reveal_once(pool, licence, now).await?,
            key_hint: licences::hint_of(pool, licence).await?,
        },
        ("open", _) if checkout.expires_at > now => CheckoutState {
            status: CheckoutStatus::Open,
            key: None,
            key_hint: None,
        },
        _ => CheckoutState {
            status: CheckoutStatus::Expired,
            key: None,
            key_hint: None,
        },
    })
}

/// The secret of a guest checkout, as the site kept it.
#[derive(Debug, Deserialize, ToSchema)]
#[serde(deny_unknown_fields)]
pub struct CheckoutClaim {
    /// `claim` of the started guest checkout.
    pub claim: String,
}

/// How a guest checkout's buyer got the account its licence is in.
#[derive(Debug, Clone, Copy, Serialize, ToSchema)]
#[serde(rename_all = "lowercase")]
pub enum BuyerAccount {
    /// A new account, invited by mail: the buyer opens it from that mail.
    Invited,
    /// The address had an account: the licence is in it, nobody was invited.
    Existing,
}

/// A guest checkout as the browser that started it sees it.
#[derive(Debug, Serialize, ToSchema)]
pub struct GuestCheckoutState {
    pub status: CheckoutStatus,
    /// As [`CheckoutState::key`]: the first time it is asked for, by this
    /// browser or by the buyer's account, whichever comes first.
    #[schema(required = true)]
    pub key: Option<String>,
    #[schema(required = true)]
    pub key_hint: Option<String>,
    /// Once paid: whether the buyer was invited or had an account.
    #[schema(required = true)]
    pub account: Option<BuyerAccount>,
}

/// `POST /internal/checkouts/{id}/claim`: how a guest checkout went, for the
/// browser that started it (the secret its start answered).
#[utoipa::path(
    post,
    path = "/internal/checkouts/{id}/claim",
    tag = "purchase",
    params(("id" = String, Path, format = "uuid", description = "The checkout, the `ref` of the return address")),
    request_body = CheckoutClaim,
    responses(
        (status = 200, description = "The checkout's state", body = GuestCheckoutState),
        (status = 404, description = "No such guest checkout with this secret", body = ErrorBody),
    ),
)]
pub async fn claim(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    JsonBody(body): JsonBody<CheckoutClaim>,
) -> Result<Response, AppError> {
    if !wire::is_secret(&body.claim) {
        return Err(AppError::NotFound);
    }
    let now = state.clock.now();
    let pool = state.store.pool();
    let checkout = checkouts::find_by_claim(pool, id, &secret::hash(&body.claim))
        .await?
        .ok_or(AppError::NotFound)?;
    let seen = state_of(pool, &checkout, now).await?;
    let account = match checkout.buyer.as_deref() {
        Some("invited") => Some(BuyerAccount::Invited),
        Some("existing") => Some(BuyerAccount::Existing),
        _ => None,
    };
    let mut response = Json(GuestCheckoutState {
        status: seen.status,
        key: seen.key,
        key_hint: seen.key_hint,
        account,
    })
    .into_response();
    no_store(&mut response);
    Ok(response)
}

fn no_store(response: &mut Response) {
    response
        .headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
}
