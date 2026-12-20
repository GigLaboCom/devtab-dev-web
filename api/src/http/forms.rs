//! The site's forms on the public listener, under `/api` as the rest
//! (production routes `devtab.dev/api/*` here): `POST
//! /api/v1/forms/uninstall-feedback`, the form on `/uninstalled/`
//! (`crate::feedback`). The page posts it from the browser, from the site's
//! own origin, so there is no CORS: a script of another origin can neither
//! read the answer nor send the JSON without a preflight, which nothing here
//! allows.
//!
//! In order: the client address's rate limit (`DEVTAB_RATE_FEEDBACK_PER_IP` a
//! minute, before the body is read; 429), the body (400 `bad-request`), at
//! least one answer (400 `no-answer`), Cloudflare Turnstile (400
//! `verification-failed`: no token, a refused one or one used already; 503
//! `verification-unavailable`: no secret, or Cloudflare cannot be asked),
//! then the admins' mails (502 `mail-unavailable`: no mail provider, no
//! admin, or none of their mails accepted). 204 once at least one admin's
//! mail was accepted. The answers are checked before the token, so that a
//! form sent without one keeps its token for the second try.
//!
//! `Cache-Control: no-store`; bodies up to 32 KiB (a comment of 5000
//! characters in any script); 25 seconds, for two attempts at Cloudflare and
//! the mails. The log has the request id (the request's span) and how many
//! mails were accepted; never an answer, an address or the client address.

use std::time::Duration;

use axum::Router;
use axum::extract::State;
use axum::http::{HeaderMap, StatusCode};
use axum::middleware::{from_fn, from_fn_with_state};
use axum::routing::post;

use super::client_ip::ClientIp;
use super::error::AppError;
use super::json::JsonBody;
use super::{REQUEST_ID_HEADER, rate_limit, v1};
use crate::feedback::{Feedback, FeedbackBody, Origin, Problem};
use crate::mail::{MailKind, admins};
use crate::state::AppState;
use crate::turnstile::Verdict;

/// The largest body of a form.
pub const BODY_LIMIT: usize = 32 * 1024;
/// How long a form may take.
pub const TIMEOUT: Duration = Duration::from_secs(25);
/// The form after the extension is removed.
pub const UNINSTALL_FEEDBACK: &str = "/api/v1/forms/uninstall-feedback";

/// The forms' routes with their guards.
pub fn routes(state: AppState) -> Router {
    Router::new()
        .route(
            UNINSTALL_FEEDBACK,
            post(uninstall_feedback).layer(from_fn_with_state(
                state.limits.feedback_per_ip.clone(),
                rate_limit::per_ip,
            )),
        )
        .layer(from_fn(v1::no_store))
        .with_state(state)
}

async fn uninstall_feedback(
    State(state): State<AppState>,
    client: ClientIp,
    headers: HeaderMap,
    JsonBody(body): JsonBody<FeedbackBody>,
) -> Result<StatusCode, AppError> {
    let feedback = Feedback::check(&body).map_err(|problem| match problem {
        Problem::Body(message) => AppError::BadRequest(message),
        Problem::NoAnswer => AppError::NoAnswer,
    })?;

    let Some(turnstile) = &state.turnstile else {
        tracing::error!("uninstall feedback: no Turnstile secret (DEVTAB_TURNSTILE_SECRET_FILE)");
        return Err(AppError::VerificationUnavailable);
    };
    let ip = (!client.0.is_unspecified()).then_some(client.0);
    match turnstile
        .check(&body.turnstile_token, ip, state.clock.now())
        .await
    {
        Verdict::Passed => {}
        Verdict::Used | Verdict::Refused => return Err(AppError::VerificationFailed),
        Verdict::Unavailable => return Err(AppError::VerificationUnavailable),
    }

    let Some(mailer) = &state.mailer else {
        tracing::error!("uninstall feedback: no mail provider (DEVTAB_MAIL)");
        return Err(AppError::MailUnavailable);
    };
    let admins = admins::of(mailer, &state.mail_schedule).await;
    if admins.is_empty() {
        tracing::error!(
            "uninstall feedback: no admin (DEVTAB_MAIL_LISTMONK_ADMIN_LIST_ID, DEVTAB_MAIL_ADMINS, \
             DEVTAB_MAIL_OWNER)"
        );
        return Err(AppError::MailUnavailable);
    }
    let header = |name: &str| headers.get(name).and_then(|value| value.to_str().ok());
    let origin = Origin {
        request_id: header(REQUEST_ID_HEADER.as_str()),
        ip,
        user_agent: header("user-agent"),
    };
    let data = feedback.mail_data(&origin, &state.catalogue.site_url, state.clock.now());
    let delivery = admins::send(
        mailer,
        &admins,
        MailKind::AdminUninstallFeedback,
        &data,
        feedback.reply_to(),
    )
    .await;
    if delivery.accepted == 0 {
        tracing::error!(
            asked = delivery.asked,
            "uninstall feedback: no admin's mail was accepted"
        );
        return Err(AppError::MailUnavailable);
    }
    tracing::info!(
        asked = delivery.asked,
        accepted = delivery.accepted,
        "uninstall feedback sent"
    );
    Ok(StatusCode::NO_CONTENT)
}
