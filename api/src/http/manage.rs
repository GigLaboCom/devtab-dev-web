//! `/pro/manage/`, for the signed-in person: their licences (with
//! `GET /internal/me`) and the ways into the provider's customer portal: its
//! front page (`POST /internal/manage/portal`), where a subscription is
//! cancelled, resumed, switched and paid, and its page that moves the
//! subscription to another plan (`POST /internal/manage/switch`). A licence of anyone else, or none, is 404.
//! The portal returns to the site's `/pro/manage/` in the page's language;
//! the API builds that address itself, so nobody can make it return
//! elsewhere.

use axum::Json;
use axum::extract::State;
use axum::http::HeaderValue;
use axum::http::header::CACHE_CONTROL;
use axum::response::{IntoResponse as _, Response};
use serde::{Deserialize, Serialize};
use utoipa::ToSchema;
use uuid::Uuid;

use super::error::{AppError, ErrorBody};
use super::json::JsonBody;
use super::plans::Locale;
use crate::auth::CurrentUser;
use crate::clock::rfc3339;
use crate::licence::wire;
use crate::payments::stripe;
use crate::state::AppState;
use crate::store::licences::LicenceRow;
use crate::store::{customers, licences, plans};

/// One of the signed-in person's licences, as `/pro/manage/` lists it.
#[derive(Debug, Serialize, ToSchema)]
pub struct OwnedLicence {
    pub lid: String,
    /// The plan's id, such as `pro-monthly`.
    pub plan: String,
    /// `subscription`, `one_time` (lifetime), `trial` or `complimentary`.
    pub kind: String,
    /// `active`, `ended` or `revoked`.
    pub status: String,
    /// A subscription's billing period (`month`, `year`).
    #[schema(required = true)]
    pub term: Option<String>,
    /// Paid until, RFC 3339: the next renewal, or the end when it does not
    /// renew; null for a licence without an end.
    #[schema(required = true)]
    pub paid_until: Option<String>,
    /// The subscription ends at `paid_until` instead of renewing.
    pub cancel_at_period_end: bool,
    /// The plan's id the subscription changes to at `paid_until`, when a
    /// change to a shorter plan is scheduled; null otherwise.
    #[schema(required = true)]
    pub next_plan: Option<String>,
    /// The key's last four characters.
    pub key_hint: String,
    /// The provider's portal manages it (`POST /internal/manage/portal`).
    pub portal: bool,
}

/// Whether the provider's portal manages `licence`: a subscription bought
/// through the provider. A lifetime purchase, a trial or a complimentary
/// licence has nothing to manage there.
fn has_portal(licence: &LicenceRow) -> bool {
    licence.kind == "subscription" && licence.customer_id.is_some()
}

/// The signed-in person's licences, newest first.
pub async fn owned(state: &AppState, user: Uuid) -> Result<Vec<OwnedLicence>, AppError> {
    let rows = licences::of_user(state.store.pool(), user).await?;
    Ok(rows
        .into_iter()
        .map(|l| OwnedLicence {
            portal: has_portal(&l),
            lid: l.lid,
            plan: l.plan_id,
            kind: l.kind,
            status: l.status,
            term: l.term,
            paid_until: l.paid_until.map(rfc3339),
            cancel_at_period_end: l.cancel_at_period_end,
            next_plan: l.next_plan_id,
            key_hint: l.key_hint,
        })
        .collect())
}

/// The licence whose portal to open.
#[derive(Debug, Deserialize, ToSchema)]
#[serde(deny_unknown_fields)]
pub struct PortalRequest {
    pub lid: String,
    /// The language of the portal and of the page it returns to.
    #[serde(default)]
    pub locale: Locale,
}

/// Where to send the person: the provider's portal, valid for a short while.
#[derive(Debug, Serialize, ToSchema)]
pub struct Portal {
    /// Answer it with 303.
    pub url: String,
}

/// `POST /internal/manage/portal`: a provider's portal session for the
/// signed-in person's subscription, returning to `/pro/manage/`.
#[utoipa::path(
    post,
    path = "/internal/manage/portal",
    tag = "licences",
    security(("bearer" = [])),
    request_body = PortalRequest,
    responses(
        (status = 200, description = "The portal's address", body = Portal),
        (status = 401, description = "No access token, or one that does not pass", body = ErrorBody),
        (status = 404, description = "No such licence of this person", body = ErrorBody),
        (status = 409, description = "`no-provider`: a lifetime, trial or complimentary licence", body = ErrorBody),
        (status = 503, description = "`payments-unavailable`: no provider, or it did not answer", body = ErrorBody),
    ),
)]
pub async fn portal(
    State(state): State<AppState>,
    user: CurrentUser,
    JsonBody(body): JsonBody<PortalRequest>,
) -> Result<Response, AppError> {
    let pool = state.store.pool();
    let licence = own_licence(&state, user.id, &body.lid).await?;
    if !has_portal(&licence) {
        return Err(AppError::NoProvider);
    }
    let customer = stripe_customer(&state, &licence).await?;
    let personal = plans::find(pool, &licence.plan_id)
        .await?
        .is_some_and(|plan| plan.min_members.is_none());
    let payments = state
        .payments
        .as_ref()
        .ok_or(AppError::PaymentsUnavailable)?;
    let locale = body.locale.code();
    let url = payments
        .stripe
        .portal_url(
            &customer,
            &return_url(&state, locale),
            locale,
            personal,
            Uuid::new_v4(),
        )
        .await
        .map_err(|err| {
            tracing::warn!(error = %err, "the provider did not open a portal session");
            AppError::PaymentsUnavailable
        })?;
    Ok(no_store(Portal { url }))
}

/// The signed-in person's licence `lid`; anyone else's, or none, is 404.
async fn own_licence(state: &AppState, user: Uuid, lid: &str) -> Result<LicenceRow, AppError> {
    if !wire::is_lid(lid) {
        return Err(AppError::NotFound);
    }
    licences::find_by_lid(state.store.pool(), lid)
        .await?
        .filter(|l| l.user_id == Some(user))
        .ok_or(AppError::NotFound)
}

/// The Stripe customer a licence was bought as.
async fn stripe_customer(state: &AppState, licence: &LicenceRow) -> Result<String, AppError> {
    let customer = match licence.customer_id {
        Some(id) => customers::find(state.store.pool(), id).await?,
        None => None,
    };
    customer
        .filter(|c| c.provider == stripe::ID)
        .map(|c| c.provider_customer_id)
        .ok_or(AppError::NoProvider)
}

/// Where the portal returns: `/pro/manage/` in the page's language.
fn return_url(state: &AppState, locale: &str) -> String {
    format!(
        "{}{}/pro/manage/",
        state.catalogue.site_url,
        crate::plans::site_prefix(locale)
    )
}

fn no_store(body: impl Serialize) -> Response {
    let mut response = Json(body).into_response();
    response
        .headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    response
}

/// The subscription to move, and the plan to move it to.
#[derive(Debug, Deserialize, ToSchema)]
#[serde(deny_unknown_fields)]
pub struct SwitchRequest {
    pub lid: String,
    /// A personal subscription plan's id, such as `pro-annual`. The lifetime
    /// plan is bought instead (`POST /internal/checkouts`).
    pub plan: String,
    /// The language of the portal and of the page it returns to.
    #[serde(default)]
    pub locale: Locale,
}

/// `POST /internal/manage/switch`: the provider's page that moves the
/// signed-in person's subscription to another personal plan, showing what
/// it costs and asking them to confirm: a longer period at once, less the
/// unused part of the paid one; a shorter one once the paid one is over.
/// Nothing changes until they confirm there; it returns to `/pro/manage/`.
#[utoipa::path(
    post,
    path = "/internal/manage/switch",
    tag = "licences",
    security(("bearer" = [])),
    request_body = SwitchRequest,
    responses(
        (status = 200, description = "The page's address", body = Portal),
        (status = 401, description = "No access token, or one that does not pass", body = ErrorBody),
        (status = 404, description = "No such licence of this person, or `plan-unknown`", body = ErrorBody),
        (status = 409, description = "`same-plan`: the licence has it; `not-subscription`: no active \
          personal subscription; `plan-unavailable`: not a personal subscription plan on sale", body = ErrorBody),
        (status = 503, description = "`payments-unavailable`: no provider, it did not answer, or this \
          deployment has no portal configuration", body = ErrorBody),
    ),
)]
pub async fn switch(
    State(state): State<AppState>,
    user: CurrentUser,
    JsonBody(body): JsonBody<SwitchRequest>,
) -> Result<Response, AppError> {
    let pool = state.store.pool();
    let licence = own_licence(&state, user.id, &body.lid).await?;
    let current = plans::find(pool, &licence.plan_id).await?;
    if !has_portal(&licence)
        || licence.status != "active"
        || current.is_none_or(|plan| plan.min_members.is_some())
    {
        return Err(AppError::NotSubscription);
    }
    if licence.plan_id == body.plan {
        return Err(AppError::SamePlan);
    }
    let now = state.clock.now();
    let plan = plans::find(pool, &body.plan)
        .await?
        .ok_or(AppError::PlanUnknown)?;
    let on_sale = plan.kind == "subscription"
        && plan.min_members.is_none()
        && plan.available
        && plan.until.is_none_or(|until| until > now);
    if !on_sale {
        return Err(AppError::PlanUnavailable);
    }
    let price = plans::active_price_of_plan(pool, &plan.id, stripe::ID)
        .await?
        .ok_or(AppError::PlanUnavailable)?;
    let customer = stripe_customer(&state, &licence).await?;
    let subscription = licences::subscription_of(pool, licence.id)
        .await?
        .ok_or(AppError::NotSubscription)?;
    let payments = state
        .payments
        .as_ref()
        .ok_or(AppError::PaymentsUnavailable)?;
    let locale = body.locale.code();
    let url = payments
        .stripe
        .switch_url(
            &customer,
            &subscription,
            &price.provider_price_id,
            &return_url(&state, locale),
            locale,
        )
        .await
        .map_err(|err| {
            tracing::warn!(error = %err, "the provider did not open a change of plan");
            AppError::PaymentsUnavailable
        })?;
    Ok(no_store(Portal { url }))
}
