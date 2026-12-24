//! The form after the extension is removed, `POST
//! /api/v1/forms/uninstall-feedback`, through the public app (`oneshot`):
//! Cloudflare's `siteverify` is a stand-in on a loopback port and the mail
//! provider records what it is given; no network beyond this machine, no
//! database, no mail sent.
#![allow(clippy::unwrap_used)]

mod support;

use std::num::NonZeroU32;
use std::sync::{Arc, Mutex};

use axum::body::Body;
use axum::extract::State;
use axum::http::header::CACHE_CONTROL;
use axum::http::{Request, StatusCode};
use axum::routing::post;
use axum::{Json, Router};
use devtab_api::config::RateLimits;
use devtab_api::mail::{Mail, MailError, MailFuture, MailKind, MailSchedule, Mailer};
use devtab_api::turnstile::{Turnstile, TurnstileSecret};
use devtab_api::{AppState, Config, public_app};
use http_body_util::BodyExt as _;
use serde_json::{Value, json};
use tower::ServiceExt as _;

const PATH: &str = "/api/v1/forms/uninstall-feedback";

/// Cloudflare's `siteverify`, by the token: `good` passes, `down` answers
/// 500, `wrong-secret` says the secret is unknown, anything else is refused.
#[derive(Debug, Default)]
struct Cloudflare {
    asked: Mutex<Vec<Value>>,
}

async fn cloudflare() -> (String, Arc<Cloudflare>) {
    let state = Arc::new(Cloudflare::default());
    let app = Router::new()
        .route(
            "/turnstile/v0/siteverify",
            post(
                |State(s): State<Arc<Cloudflare>>, Json(body): Json<Value>| async move {
                    let token = body["response"].as_str().unwrap_or("").to_owned();
                    s.asked.lock().unwrap().push(body);
                    match token.as_str() {
                        "good" | "good-2" | "good-3" => {
                            (StatusCode::OK, Json(json!({ "success": true })))
                        }
                        "down" => (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({}))),
                        "wrong-secret" => (
                            StatusCode::OK,
                            Json(json!({ "success": false, "error-codes": ["invalid-input-secret"] })),
                        ),
                        _ => (
                            StatusCode::OK,
                            Json(json!({ "success": false, "error-codes": ["invalid-input-response"] })),
                        ),
                    }
                },
            ),
        )
        .with_state(state.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (format!("http://{addr}"), state)
}

/// Records the mails; refuses those to the addresses of `refuse`.
#[derive(Debug, Default)]
struct Recorder {
    refuse: Vec<String>,
    sent: Mutex<Vec<Mail>>,
}

impl Mailer for Recorder {
    fn name(&self) -> &'static str {
        "recorder"
    }

    fn send<'a>(&'a self, mail: &'a Mail) -> MailFuture<'a> {
        Box::pin(async move {
            if self.refuse.contains(&mail.to) {
                return Err(MailError::Permanent(
                    "listmonk POST /api/tx answered 400".to_owned(),
                ));
            }
            self.sent.lock().unwrap().push(mail.clone());
            Ok(())
        })
    }
}

struct Setup {
    app: Router,
    cloudflare: Arc<Cloudflare>,
    mails: Arc<Recorder>,
}

/// The public app with Turnstile (when `turnstile`), the recorder as the
/// mail provider (when `mail`) and `admins`; a limit high enough for a test's
/// requests.
async fn setup(turnstile: bool, mail: bool, admins: &[&str], refuse: &[&str]) -> Setup {
    setup_limited(
        turnstile,
        mail,
        admins,
        refuse,
        NonZeroU32::new(1_000).unwrap(),
    )
    .await
}

/// [`setup`] with `per_minute` forms a minute from one client address.
async fn setup_limited(
    turnstile: bool,
    mail: bool,
    admins: &[&str],
    refuse: &[&str],
    per_minute: NonZeroU32,
) -> Setup {
    let (url, cloudflare) = cloudflare().await;
    let config = Config {
        mail_schedule: MailSchedule {
            admin_addresses: admins.iter().map(|a| (*a).to_owned()).collect(),
            ..MailSchedule::default()
        },
        rate_limits: RateLimits {
            feedback_per_ip: per_minute,
            ..RateLimits::default()
        },
        ..Config::default()
    };
    let mails = Arc::new(Recorder {
        refuse: refuse.iter().map(|a| (*a).to_owned()).collect(),
        ..Recorder::default()
    });
    let mut state: AppState = support::offline_state(&config);
    if turnstile {
        state = state.with_turnstile(
            Turnstile::new(&url, TurnstileSecret::parse("test-secret").unwrap()).unwrap(),
        );
    }
    if mail {
        state = state.with_mailer(mails.clone());
    }
    Setup {
        app: public_app(&config, state),
        cloudflare,
        mails,
    }
}

async fn post_form(app: &Router, body: &Value) -> (StatusCode, Value, axum::http::HeaderMap) {
    let request = Request::post(PATH)
        .header("content-type", "application/json")
        .header("x-forwarded-for", "198.51.100.7, 203.0.113.2")
        .header("user-agent", "Mozilla/5.0 (test)")
        .header("x-request-id", "req-test-1")
        .body(Body::from(body.to_string()))
        .unwrap();
    let response = app.clone().oneshot(request).await.unwrap();
    let status = response.status();
    let headers = response.headers().clone();
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    let json = if bytes.is_empty() {
        Value::Null
    } else {
        serde_json::from_slice(&bytes).unwrap()
    };
    (status, json, headers)
}

fn answered(token: &str) -> Value {
    json!({
        "reasons": ["companion", "not_working"],
        "usage": "days",
        "comment": "The companion did not start.",
        "email": "ann@example.com",
        "version": "0.2.0",
        "os": "win",
        "locale": "ru",
        "turnstile_token": token
    })
}

#[tokio::test]
async fn sent_to_each_admin_with_the_answers_the_reply_to_and_where_it_came_from() {
    let s = setup(
        true,
        true,
        &["admin@example.invalid", "second@example.invalid"],
        &[],
    )
    .await;
    let (status, body, headers) = post_form(&s.app, &answered("good")).await;
    assert_eq!(status, StatusCode::NO_CONTENT, "{body}");
    assert_eq!(headers[CACHE_CONTROL], "no-store");

    let asked = s.cloudflare.asked.lock().unwrap().clone();
    assert_eq!(asked.len(), 1);
    assert_eq!(asked[0]["secret"], "test-secret");
    assert_eq!(asked[0]["response"], "good");
    assert_eq!(asked[0]["remoteip"], "203.0.113.2");
    assert!(
        asked[0]["idempotency_key"]
            .as_str()
            .is_some_and(|k| k.len() == 36)
    );

    let mut sent = s.mails.sent.lock().unwrap().clone();
    sent.sort_by(|a, b| a.to.cmp(&b.to));
    let to: Vec<&str> = sent.iter().map(|m| m.to.as_str()).collect();
    assert_eq!(to, ["admin@example.invalid", "second@example.invalid"]);
    for mail in &sent {
        assert_eq!(mail.kind, MailKind::AdminUninstallFeedback);
        assert_eq!(mail.locale, "en");
        assert_eq!(mail.reply_to.as_deref(), Some("ann@example.com"));
        let data = &mail.data;
        assert_eq!(
            data["reasons"],
            "It did not work; Setting up the companion app was too hard"
        );
        assert_eq!(data["first_reason"], "It did not work");
        assert_eq!(data["more_reasons"], "1");
        assert_eq!(data["stage"], "not given");
        assert_eq!(data["usage"], "A few days");
        assert_eq!(data["comeback"], "not given");
        assert_eq!(data["comment"], "The companion did not start.");
        assert_eq!(data["email"], "ann@example.com");
        assert_eq!(data["version"], "0.2.0");
        assert_eq!(data["system"], "Windows");
        assert_eq!(data["locale"], "ru");
        assert_eq!(data["ip"], "203.0.113.2");
        assert_eq!(data["user_agent"], "Mozilla/5.0 (test)");
        assert_eq!(data["request_id"], "req-test-1");
    }
}

#[tokio::test]
async fn nothing_answered_or_a_body_off_the_questions_is_400_before_cloudflare_is_asked() {
    let s = setup(true, true, &["admin@example.invalid"], &[]).await;
    for (body, code) in [
        (
            json!({ "email": "ann@example.com", "version": "0.2.0", "turnstile_token": "good" }),
            "no-answer",
        ),
        (
            json!({ "reasons": ["spam"], "turnstile_token": "good" }),
            "bad-request",
        ),
        (
            json!({ "usage": "days", "extra": 1, "turnstile_token": "good" }),
            "bad-request",
        ),
        (json!({ "usage": "days" }), "bad-request"),
        (
            json!({ "stage": ["install", "tools"], "turnstile_token": "good" }),
            "bad-request",
        ),
    ] {
        let (status, answer, _) = post_form(&s.app, &body).await;
        assert_eq!(status, StatusCode::BAD_REQUEST, "{body}");
        assert_eq!(answer["error"], code, "{body}");
    }
    assert!(s.cloudflare.asked.lock().unwrap().is_empty());
    assert!(s.mails.sent.lock().unwrap().is_empty());
}

#[tokio::test]
async fn a_refused_or_reused_token_is_400_and_without_a_secret_or_cloudflare_503() {
    let s = setup(true, true, &["admin@example.invalid"], &[]).await;
    let (status, answer, _) = post_form(&s.app, &answered("forged")).await;
    assert_eq!(
        (status, answer["error"].as_str()),
        (StatusCode::BAD_REQUEST, Some("verification-failed"))
    );

    let (status, _, _) = post_form(&s.app, &answered("good")).await;
    assert_eq!(status, StatusCode::NO_CONTENT);
    let (status, answer, _) = post_form(&s.app, &answered("good")).await;
    assert_eq!(
        (status, answer["error"].as_str()),
        (StatusCode::BAD_REQUEST, Some("verification-failed"))
    );
    assert_eq!(
        s.cloudflare.asked.lock().unwrap().len(),
        2,
        "a token used already is refused without asking Cloudflare"
    );

    // Cloudflare down: two attempts, then 503, and the token may be tried again.
    let (status, answer, _) = post_form(&s.app, &answered("down")).await;
    assert_eq!(
        (status, answer["error"].as_str()),
        (
            StatusCode::SERVICE_UNAVAILABLE,
            Some("verification-unavailable")
        )
    );
    assert_eq!(s.cloudflare.asked.lock().unwrap().len(), 4);
    let ids: Vec<Value> = s.cloudflare.asked.lock().unwrap()[2..]
        .iter()
        .map(|b| b["idempotency_key"].clone())
        .collect();
    assert_eq!(ids[0], ids[1], "the retry keeps its idempotency key");
    let (status, _, _) = post_form(&s.app, &answered("down")).await;
    assert_eq!(
        status,
        StatusCode::SERVICE_UNAVAILABLE,
        "not refused as used"
    );

    // A secret Cloudflare does not know is the deployment's fault.
    let (status, _, _) = post_form(&s.app, &answered("wrong-secret")).await;
    assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE);

    let without = setup(false, true, &["admin@example.invalid"], &[]).await;
    let (status, answer, _) = post_form(&without.app, &answered("good")).await;
    assert_eq!(
        (status, answer["error"].as_str()),
        (
            StatusCode::SERVICE_UNAVAILABLE,
            Some("verification-unavailable")
        )
    );
    assert_eq!(s.mails.sent.lock().unwrap().len(), 1);
}

#[tokio::test]
async fn no_provider_no_admin_or_no_mail_accepted_is_502() {
    for (mail, admins, refuse) in [
        (false, vec!["admin@example.invalid"], vec![]),
        (true, vec![], vec![]),
        (
            true,
            vec!["admin@example.invalid"],
            vec!["admin@example.invalid"],
        ),
    ] {
        let s = setup(true, mail, &admins, &refuse).await;
        let (status, answer, _) = post_form(&s.app, &answered("good")).await;
        assert_eq!(
            (status, answer["error"].as_str()),
            (StatusCode::BAD_GATEWAY, Some("mail-unavailable")),
            "{mail} {admins:?} {refuse:?}"
        );
    }
    // One admin's mail accepted is enough.
    let s = setup(
        true,
        true,
        &["a@example.invalid", "b@example.invalid"],
        &["a@example.invalid"],
    )
    .await;
    let (status, _, _) = post_form(&s.app, &answered("good")).await;
    assert_eq!(status, StatusCode::NO_CONTENT);
}

#[tokio::test]
async fn the_owner_is_the_admin_when_no_admins_are_set() {
    let (url, _) = cloudflare().await;
    let config = Config {
        mail_schedule: MailSchedule {
            owner_address: Some("owner@example.invalid".to_owned()),
            ..MailSchedule::default()
        },
        ..Config::default()
    };
    let mails = Arc::new(Recorder::default());
    let state = support::offline_state(&config)
        .with_turnstile(Turnstile::new(&url, TurnstileSecret::parse("s").unwrap()).unwrap())
        .with_mailer(mails.clone());
    let app = public_app(&config, state);
    let (status, _, _) = post_form(
        &app,
        &json!({ "stage": "terminal", "turnstile_token": "good" }),
    )
    .await;
    assert_eq!(status, StatusCode::NO_CONTENT);
    let sent = mails.sent.lock().unwrap();
    assert_eq!(sent.len(), 1);
    assert_eq!(sent[0].to, "owner@example.invalid");
    assert_eq!(sent[0].reply_to, None, "no address left: no Reply-To");
    assert_eq!(sent[0].data["reply"], "");
}

#[tokio::test]
async fn five_a_minute_by_client_address_then_429_with_retry_after() {
    let default = RateLimits::default().feedback_per_ip;
    assert_eq!(default.get(), 5);
    let s = setup_limited(true, true, &["admin@example.invalid"], &[], default).await;
    let tokens = ["good", "good-2", "good-3", "x-4", "x-5"];
    for token in tokens {
        let (status, _, _) = post_form(&s.app, &answered(token)).await;
        assert_ne!(status, StatusCode::TOO_MANY_REQUESTS, "{token}");
    }
    let (status, answer, headers) = post_form(&s.app, &answered("good")).await;
    assert_eq!(status, StatusCode::TOO_MANY_REQUESTS);
    assert_eq!(answer["error"], "rate-limited");
    assert!(headers.contains_key("retry-after"));
}

#[tokio::test]
async fn a_get_is_not_allowed_and_the_bare_v1_alias_does_not_exist() {
    let s = setup(true, true, &["admin@example.invalid"], &[]).await;
    let response = s
        .app
        .clone()
        .oneshot(Request::get(PATH).body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED);
    let request = Request::post("/v1/forms/uninstall-feedback")
        .header("content-type", "application/json")
        .body(Body::from(answered("good").to_string()))
        .unwrap();
    let response = s.app.clone().oneshot(request).await.unwrap();
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
}
