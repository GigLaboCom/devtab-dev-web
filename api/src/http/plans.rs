//! The plans' endpoints: `GET /v1/plans` on the public listener for the
//! extension, `GET /internal/plans` on the internal one for the site's pages.
//!
//! `/v1/plans` takes nothing about the person asking: no body, no cookie, and
//! one parameter, `locale`, the language of the plans' texts (English without
//! it, and for a language the site does not have). Its answer is public and
//! the same for everyone who asks for that language, so any origin may read it (`Access-Control-Allow-Origin: *`, never credentials, on errors
//! too). It carries `Cache-Control: no-cache` and an `ETag`, and answers 304 to
//! an `If-None-Match` with that tag: a cache on the way may keep it but
//! revalidates every time, so none adds its age to the catalogue's `maxAge`.
//! Like the other `/v1/*` endpoints it answers only on the licence host and
//! is closed during maintenance; its rate limit is per client address, a
//! minute.

use axum::Router;
use axum::extract::rejection::QueryRejection;
use axum::extract::{Query, RawQuery, Request, State};
use axum::http::header::{
    ACCESS_CONTROL_ALLOW_METHODS, ACCESS_CONTROL_ALLOW_ORIGIN, ACCESS_CONTROL_MAX_AGE,
    CACHE_CONTROL, CONTENT_TYPE, ETAG, IF_NONE_MATCH,
};
use axum::http::{HeaderMap, HeaderValue, Method, StatusCode};
use axum::middleware::{Next, from_fn, from_fn_with_state};
use axum::response::{IntoResponse as _, Response};
use axum::routing::get;
use serde::{Deserialize, Serialize};
use tower::ServiceBuilder;
use tower_http::limit::RequestBodyLimitLayer;
use utoipa::{IntoParams, ToSchema};

use super::error::AppError;
use super::{rate_limit, v1};
use crate::config::Config;
use crate::plans::MAX_ANSWER_BYTES;
use crate::plans::catalogue::{self, CatalogueRows};
use crate::state::AppState;
use crate::store::plans as store;

/// The stored catalogue, read in one snapshot: the plans, their texts, the
/// active prices of the current provider and the version.
async fn load(state: &AppState) -> Result<CatalogueRows, AppError> {
    let mut tx = state.store.pool().begin().await?;
    sqlx::query("set transaction isolation level repeatable read, read only")
        .execute(&mut *tx)
        .await?;
    let prices = match state.catalogue.provider.as_deref() {
        Some(provider) => store::active_prices(&mut *tx, provider).await?,
        None => Vec::new(),
    };
    let rows = CatalogueRows {
        version: store::catalog_version(&mut *tx).await?,
        plans: store::all(&mut *tx).await?,
        texts: store::texts(&mut *tx).await?,
        prices,
    };
    tx.commit().await?;
    Ok(rows)
}

/// A JSON answer with `Cache-Control: no-cache` and its `ETag`, or 304 when
/// the request's `If-None-Match` names that tag.
fn answer(
    value: &impl Serialize,
    headers: &HeaderMap,
    limit: Option<usize>,
) -> Result<Response, AppError> {
    let body = serde_json::to_vec(value).map_err(anyhow::Error::from)?;
    if let Some(limit) = limit
        && body.len() > limit
    {
        // plans sync refuses such a catalogue; never send what the extension
        // would not read.
        tracing::error!(
            bytes = body.len(),
            limit,
            "the plans' answer is over its size limit"
        );
        return Err(AppError::Unavailable);
    }
    let tag = catalogue::etag(&body);
    let matches = headers
        .get(IF_NONE_MATCH)
        .and_then(|value| value.to_str().ok())
        .is_some_and(|value| catalogue::none_match(value, &tag));
    let mut response = if matches {
        StatusCode::NOT_MODIFIED.into_response()
    } else {
        let mut response = body.into_response();
        response
            .headers_mut()
            .insert(CONTENT_TYPE, HeaderValue::from_static("application/json"));
        response
    };
    let headers = response.headers_mut();
    headers.insert(CACHE_CONTROL, HeaderValue::from_static("no-cache"));
    if let Ok(value) = HeaderValue::from_str(&tag) {
        headers.insert(ETAG, value);
    }
    Ok(response)
}

/// `GET /v1/plans?locale=`: the catalogue for the extension. The tag is of the
/// body, so each language has its own.
async fn v1_plans(
    State(state): State<AppState>,
    RawQuery(query): RawQuery,
    headers: HeaderMap,
) -> Result<Response, AppError> {
    let locale = asked_locale(query.as_deref().unwrap_or_default()).code();
    let rows = load(&state).await?;
    let mut body = catalogue::public(&rows, &state.catalogue, locale, state.clock.now());
    body.trial_days = state.trial.as_ref().map(|trial| trial.days);
    answer(&body, &headers, Some(MAX_ANSWER_BYTES))
}

/// The language `/v1/plans` was asked for: the query's first `locale`, else
/// English. Never an error: an extension with a language the server does not
/// know still gets the plans.
fn asked_locale(query: &str) -> Locale {
    query
        .split('&')
        .find_map(|pair| pair.strip_prefix("locale="))
        .and_then(Locale::of_tag)
        .unwrap_or_default()
}

/// Any origin may read the plans and the key list, never with credentials; a preflight gets
/// 204 with `GET` and a day's max age.
pub(super) async fn public_cors(request: Request, next: Next) -> Response {
    let mut response = if request.method() == Method::OPTIONS {
        let mut response = StatusCode::NO_CONTENT.into_response();
        let headers = response.headers_mut();
        headers.insert(
            ACCESS_CONTROL_ALLOW_METHODS,
            HeaderValue::from_static("GET"),
        );
        headers.insert(ACCESS_CONTROL_MAX_AGE, HeaderValue::from_static("86400"));
        response
    } else {
        next.run(request).await
    };
    response
        .headers_mut()
        .insert(ACCESS_CONTROL_ALLOW_ORIGIN, HeaderValue::from_static("*"));
    response
}

/// `/v1/plans` with its guards: the licence host, CORS, maintenance, the body
/// limit of `/v1/*` and the client address's rate limit.
pub fn v1_routes(config: &Config, state: AppState) -> Router {
    let guard = v1::Guard::new(config, &state);
    let per_ip = state.limits.plans_per_ip.clone();
    Router::new()
        .route(
            "/v1/plans",
            get(v1_plans).layer(from_fn_with_state(per_ip, rate_limit::per_ip)),
        )
        .layer(
            ServiceBuilder::new()
                .layer(from_fn_with_state(guard.clone(), v1::licence_host))
                .layer(from_fn(public_cors))
                .layer(from_fn_with_state(guard, v1::maintenance))
                .layer(RequestBodyLimitLayer::new(v1::BODY_LIMIT)),
        )
        .with_state(state)
}

// The same list as `plans::LOCALES` and `mail::LOCALES` (a test holds them
// together) and the migrations' checks of the `locale` columns.
/// The languages of the site's pages, by their BCP 47 tags, as the site's
/// `src/i18n/config.ts` lists them.
#[derive(Debug, Clone, Copy, Default, Deserialize, ToSchema)]
pub enum Locale {
    #[default]
    #[serde(rename = "en")]
    En,
    #[serde(rename = "ru")]
    Ru,
    #[serde(rename = "de")]
    De,
    #[serde(rename = "es")]
    Es,
    #[serde(rename = "fr")]
    Fr,
    #[serde(rename = "pt-BR")]
    PtBr,
}

impl Locale {
    const ALL: [Self; 6] = [Self::En, Self::Ru, Self::De, Self::Es, Self::Fr, Self::PtBr];

    /// The language of a tag, in any letter case.
    pub fn of_tag(tag: &str) -> Option<Self> {
        Self::ALL
            .into_iter()
            .find(|locale| locale.code().eq_ignore_ascii_case(tag))
    }

    pub fn code(self) -> &'static str {
        match self {
            Self::En => "en",
            Self::Ru => "ru",
            Self::De => "de",
            Self::Es => "es",
            Self::Fr => "fr",
            Self::PtBr => "pt-BR",
        }
    }
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct PlansQuery {
    /// The language of the plans' texts; `en` when absent.
    locale: Option<Locale>,
}

/// `GET /internal/plans`: the catalogue for the site's pages.
#[utoipa::path(
    get,
    path = "/internal/plans",
    tag = "plans",
    params(PlansQuery),
    responses(
        (status = 200, description = "Every plan whose offer has not ended, in the order of the cards, \
          with the texts of the language asked for; `available` says which can be bought now", body = catalogue::SiteCatalogue),
        (status = 304, description = "Not modified: the `If-None-Match` names the current `ETag`"),
        (status = 400, description = "An unknown language", body = super::error::ErrorBody),
        (status = 503, description = "The database cannot be reached", body = super::error::ErrorBody),
    ),
)]
pub async fn internal_plans(
    State(state): State<AppState>,
    query: Result<Query<PlansQuery>, QueryRejection>,
    headers: HeaderMap,
) -> Result<Response, AppError> {
    let Query(query) = query.map_err(|_| {
        AppError::BadRequest(format!(
            "locale is one of {}",
            crate::plans::LOCALES.join(", ")
        ))
    })?;
    let locale = query.locale.unwrap_or_default().code();
    let rows = load(&state).await?;
    let mut body = catalogue::site(&rows, &state.catalogue, locale, state.clock.now());
    body.trial_days = state.trial.as_ref().map(|trial| trial.days);
    answer(&body, &headers, None)
}
