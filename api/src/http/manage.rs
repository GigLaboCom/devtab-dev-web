//! `/pro/manage/`, for the signed-in person: their licences (with
//! `GET /internal/me`) and the way into the provider's customer portal
//! (`POST /internal/manage/portal`), where a subscription is cancelled,
//! resumed, switched and paid. A licence of anyone else, or none, is 404.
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
use crate::store::{customers, licences};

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
    if !wire::is_lid(&body.lid) {
        return Err(AppError::NotFound);
    }
    let pool = state.store.pool();
    let licence = licences::find_by_lid(pool, &body.lid)
        .await?
        .filter(|l| l.user_id == Some(user.id))
        .ok_or(AppError::NotFound)?;
    if !has_portal(&licence) {
        return Err(AppError::NoProvider);
    }
    let customer = match licence.customer_id {
        Some(id) => customers::find(pool, id).await?,
        None => None,
    }
    .filter(|c| c.provider == stripe::ID)
    .ok_or(AppError::NoProvider)?;
    let payments = state
        .payments
        .as_ref()
        .ok_or(AppError::PaymentsUnavailable)?;
    let locale = body.locale.code();
    let return_url = format!(
        "{}{}/pro/manage/",
        state.catalogue.site_url,
        crate::plans::site_prefix(locale)
    );
    let url = payments
        .stripe
        .portal_url(
            &customer.provider_customer_id,
            &return_url,
            locale,
            Uuid::new_v4(),
        )
        .await
        .map_err(|err| {
            tracing::warn!(error = %err, "the provider did not open a portal session");
            AppError::PaymentsUnavailable
        })?;
    let mut response = Json(Portal { url }).into_response();
    response
        .headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(response)
}
