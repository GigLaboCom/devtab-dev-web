//! `GET /v1/keys`: the signed key list as configured, public and cacheable,
//! with the guards of `/v1/plans`. No database is needed.
#![allow(clippy::unwrap_used)]

mod support;

use axum::body::Body;
use axum::http::header::{
    ACCESS_CONTROL_ALLOW_CREDENTIALS, ACCESS_CONTROL_ALLOW_ORIGIN, CACHE_CONTROL, CONTENT_TYPE,
    ETAG, HOST, IF_NONE_MATCH, ORIGIN,
};
use axum::http::{Request, StatusCode};
use devtab_api::licence::keylist::{self, Roots};
use devtab_api::{Config, public_app};
use http_body_util::BodyExt as _;
use serde_json::Value;
use support::schema::assert_valid;
use tower::ServiceExt as _;

async fn send(
    app: &axum::Router,
    request: Request<Body>,
) -> (StatusCode, axum::http::HeaderMap, Vec<u8>) {
    let response = app.clone().oneshot(request).await.unwrap();
    let status = response.status();
    let headers = response.headers().clone();
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    (status, headers, bytes.to_vec())
}

fn get() -> axum::http::request::Builder {
    Request::get("/v1/keys").header(ORIGIN, "https://page.example.invalid")
}

#[tokio::test]
async fn the_list_is_served_as_configured_public_and_cacheable() {
    let config = Config::default();
    let list = support::test_key_list();
    // The file's surrounding whitespace is not served.
    let state = support::offline_state(&config).with_key_list(&format!("\n{list}\n"));
    let app = public_app(&config, state);

    let (status, headers, bytes) = send(&app, get().body(Body::empty()).unwrap()).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(headers[CONTENT_TYPE], "application/json");
    assert_eq!(headers[CACHE_CONTROL], "public, max-age=3600");
    assert_eq!(headers[ACCESS_CONTROL_ALLOW_ORIGIN], "*");
    assert!(headers.get(ACCESS_CONTROL_ALLOW_CREDENTIALS).is_none());
    let body: Value = serde_json::from_slice(&bytes).unwrap();
    assert_eq!(bytes, format!("{{\"list\":\"{list}\"}}").into_bytes());
    assert_valid("keys.response.schema.json", &body);
    let roots = Roots::of(&[support::test_root().entry()]).unwrap();
    assert!(keylist::verify(body["list"].as_str().unwrap(), &roots).is_ok());

    let etag = headers[ETAG].to_str().unwrap().to_owned();
    let (status, headers, bytes) = send(
        &app,
        get()
            .header(IF_NONE_MATCH, &etag)
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::NOT_MODIFIED);
    assert!(bytes.is_empty());
    assert_eq!(headers[ETAG], etag.as_str());
    assert_eq!(headers[CACHE_CONTROL], "public, max-age=3600");
}

#[tokio::test]
async fn the_host_and_maintenance_guards_hold() {
    let config = Config {
        licence_host: Some("licence.example.invalid".to_owned()),
        maintenance_until: Some(time::OffsetDateTime::now_utc() + time::Duration::minutes(10)),
        ..Config::default()
    };
    let app = public_app(&config, support::offline_state(&config));
    let (status, _, _) = send(
        &app,
        get()
            .header(HOST, "web.example.invalid")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    let (status, headers, _) = send(
        &app,
        get()
            .header(HOST, "licence.example.invalid")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(headers[ACCESS_CONTROL_ALLOW_ORIGIN], "*");
}
