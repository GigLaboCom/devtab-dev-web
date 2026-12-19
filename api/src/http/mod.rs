//! HTTP routers and the middleware stack.

pub mod checkouts;
pub mod client_ip;
pub mod connect;
pub mod cors;
pub mod error;
pub mod forms;
pub mod health;
pub mod internal;
pub mod json;
pub mod keys;
pub mod manage;
pub mod members;
pub mod plans;
pub mod rate_limit;
pub mod trials;
pub mod v1;
pub mod webhooks;

use std::any::Any;
use std::time::Duration;

use axum::Router;
use axum::body::Body;
use axum::http::header::{CONTENT_LENGTH, CONTENT_TYPE};
use axum::http::{HeaderName, HeaderValue, Request, Response, StatusCode};
use axum::middleware::{self, Next};
use axum::routing::get;
use error::{AppError, error_body, error_json};
use tower::ServiceBuilder;
use tower_http::catch_panic::CatchPanicLayer;
use tower_http::limit::RequestBodyLimitLayer;
use tower_http::request_id::{
    MakeRequestUuid, PropagateRequestIdLayer, RequestId, SetRequestIdLayer,
};
use tower_http::timeout::TimeoutLayer;
use tower_http::trace::{DefaultOnResponse, TraceLayer};
use tracing::Level;

use crate::config::Config;
use crate::state::AppState;

pub const REQUEST_ID_HEADER: HeaderName = HeaderName::from_static("x-request-id");
pub const BODY_LIMIT: usize = 16 * 1024;
pub const REQUEST_TIMEOUT: Duration = Duration::from_secs(8);

/// Routes of the public listener, without the standard middleware: the
/// health checks and the extension's endpoints (licence, plans, keys).
///
/// Everything public lives under `/api` (D86): production routes
/// `devtab.dev/api/*` here through the ingress without stripping the prefix,
/// and in development the site's server proxies `127.0.0.1:4321/api/*` here.
/// The bare `/v1/*` is a temporary alias for builds that still call it:
/// remove it once no released extension does.
pub fn public_routes(config: &Config, state: AppState) -> Router {
    let v1 = Router::new()
        .merge(v1::routes(config, state.clone()))
        .merge(plans::v1_routes(config, state.clone()))
        .merge(keys::v1_routes(config, state.clone()));
    Router::new()
        .route("/api/healthz", get(health::healthz))
        .route("/api/readyz", get(health::readyz))
        .with_state(state)
        .nest("/api", v1.clone())
        // Temporary alias (D86): remove with the last build that calls /v1 without /api.
        .merge(v1)
        .fallback(|| async { AppError::NotFound })
}

/// Routes of the internal listener, without middleware.
pub fn internal_routes(config: &Config, state: AppState) -> Router {
    internal::routes(config, state)
}

/// Wraps a router in the standard middleware stack, outermost first:
/// request id → trace → propagate request id → error shape → body limit →
/// timeout → catch panic.
pub fn with_layers(router: Router) -> Router {
    with_layers_limited(router, BODY_LIMIT)
}

/// [`with_layers`] with another body limit (the webhooks take larger bodies).
pub fn with_layers_limited(router: Router, body_limit: usize) -> Router {
    with_layers_timed(router, body_limit, REQUEST_TIMEOUT)
}

/// [`with_layers`] with another body limit and timeout (a form waits for
/// Cloudflare and the mail provider).
pub fn with_layers_timed(router: Router, body_limit: usize, timeout: Duration) -> Router {
    let trace = TraceLayer::new_for_http()
        .make_span_with(|req: &Request<Body>| {
            let request_id = req
                .extensions()
                .get::<RequestId>()
                .and_then(|id| id.header_value().to_str().ok())
                .unwrap_or("-");
            tracing::info_span!(
                "http",
                method = %req.method(),
                path = %req.uri().path(),
                request_id = %request_id,
            )
        })
        .on_response(DefaultOnResponse::new().level(Level::INFO));

    router.layer(
        ServiceBuilder::new()
            .layer(SetRequestIdLayer::new(REQUEST_ID_HEADER, MakeRequestUuid))
            .layer(trace)
            .layer(PropagateRequestIdLayer::new(REQUEST_ID_HEADER))
            .layer(middleware::from_fn(error_shape))
            .layer(RequestBodyLimitLayer::new(body_limit))
            .layer(TimeoutLayer::with_status_code(
                StatusCode::SERVICE_UNAVAILABLE,
                timeout,
            ))
            .layer(CatchPanicLayer::custom(panic_response)),
    )
}

/// Gives the bodiless or plain-text answers of the router and the layers
/// (an oversized body, the timeout, a wrong method) the API's error shape.
async fn error_shape(request: Request<Body>, next: Next) -> Response<Body> {
    let response = next.run(request).await;
    let (code, message) = match response.status() {
        StatusCode::PAYLOAD_TOO_LARGE => ("payload-too-large", "request body is too large"),
        StatusCode::SERVICE_UNAVAILABLE => ("unavailable", "service unavailable"),
        StatusCode::METHOD_NOT_ALLOWED => ("method-not-allowed", "method not allowed"),
        _ => return response,
    };
    let is_json = response
        .headers()
        .get(CONTENT_TYPE)
        .is_some_and(|value| value.as_bytes().starts_with(b"application/json"));
    if is_json {
        return response;
    }
    let (mut parts, _) = response.into_parts();
    parts.headers.remove(CONTENT_LENGTH);
    parts
        .headers
        .insert(CONTENT_TYPE, HeaderValue::from_static("application/json"));
    Response::from_parts(parts, Body::from(error_json(code, message).to_string()))
}

#[allow(clippy::needless_pass_by_value)] // the signature `ResponseForPanic` requires
fn panic_response(err: Box<dyn Any + Send + 'static>) -> Response<Body> {
    let detail = err
        .downcast_ref::<String>()
        .map(String::as_str)
        .or_else(|| err.downcast_ref::<&str>().copied())
        .unwrap_or("unknown panic");
    tracing::error!(panic = detail, "handler panicked");
    error_body(
        StatusCode::INTERNAL_SERVER_ERROR,
        "internal",
        "internal error",
    )
}
