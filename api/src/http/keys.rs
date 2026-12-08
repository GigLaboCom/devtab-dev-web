//! `GET /v1/keys` on the public listener: the signed list of the keys that
//! sign licence tokens (`licence/keylist.rs`), for the extension.
//!
//! The answer is `{"list":"<compact JWS>"}`, the configured file's text as
//! it is. It is public and the same for everyone: any origin may read it
//! (`Access-Control-Allow-Origin: *`, never credentials), any cache may keep
//! it for an hour (`Cache-Control: public, max-age=3600`), and an
//! `If-None-Match` with its `ETag` gets 304. The extension trusts the list
//! only for its root's signature, so a cache cannot change what it accepts.
//! Like `/v1/plans` it answers only on the licence host, is closed during
//! maintenance and shares the plans' rate limit per client address.

use std::sync::Arc;

use axum::Router;
use axum::extract::State;
use axum::http::header::{CACHE_CONTROL, CONTENT_TYPE, ETAG, IF_NONE_MATCH};
use axum::http::{HeaderMap, HeaderValue, StatusCode};
use axum::middleware::{from_fn, from_fn_with_state};
use axum::response::{IntoResponse as _, Response};
use axum::routing::get;
use serde::Serialize;
use tower::ServiceBuilder;
use tower_http::limit::RequestBodyLimitLayer;

use super::error::AppError;
use super::{plans, rate_limit, v1};
use crate::config::Config;
use crate::plans::catalogue;
use crate::state::AppState;

pub const CACHE: &str = "public, max-age=3600";

/// The answer, made once when the state is built.
#[derive(Debug, Clone)]
pub struct KeysAnswer {
    body: Arc<[u8]>,
    etag: String,
}

#[derive(Serialize)]
struct Body<'a> {
    list: &'a str,
}

impl KeysAnswer {
    /// The answer for `list`, the compact JWS without surrounding whitespace.
    pub fn new(list: &str) -> Self {
        // A struct of one string always serialises.
        let body = serde_json::to_vec(&Body { list: list.trim() }).unwrap_or_default();
        Self {
            etag: catalogue::etag(&body),
            body: body.into(),
        }
    }
}

async fn v1_keys(State(state): State<AppState>, headers: HeaderMap) -> Result<Response, AppError> {
    // `serve` does not start without the list; only a test state lacks it.
    let answer = state.keys.as_ref().ok_or(AppError::Unavailable)?;
    let matches = headers
        .get(IF_NONE_MATCH)
        .and_then(|value| value.to_str().ok())
        .is_some_and(|value| catalogue::none_match(value, &answer.etag));
    let mut response = if matches {
        StatusCode::NOT_MODIFIED.into_response()
    } else {
        let mut response = answer.body.to_vec().into_response();
        response
            .headers_mut()
            .insert(CONTENT_TYPE, HeaderValue::from_static("application/json"));
        response
    };
    let headers = response.headers_mut();
    headers.insert(CACHE_CONTROL, HeaderValue::from_static(CACHE));
    if let Ok(value) = HeaderValue::from_str(&answer.etag) {
        headers.insert(ETAG, value);
    }
    Ok(response)
}

/// `/v1/keys` with the guards of `/v1/plans`.
pub fn v1_routes(config: &Config, state: AppState) -> Router {
    let guard = v1::Guard::new(config, &state);
    let per_ip = state.limits.plans_per_ip.clone();
    Router::new()
        .route(
            "/v1/keys",
            get(v1_keys).layer(from_fn_with_state(per_ip, rate_limit::per_ip)),
        )
        .layer(
            ServiceBuilder::new()
                .layer(from_fn_with_state(guard.clone(), v1::licence_host))
                .layer(from_fn(plans::public_cors))
                .layer(from_fn_with_state(guard, v1::maintenance))
                .layer(RequestBodyLimitLayer::new(v1::BODY_LIMIT)),
        )
        .with_state(state)
}
