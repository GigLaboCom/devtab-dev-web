//! Cloudflare Turnstile, checked on the server: the token its widget gave
//! the browser goes to `siteverify` with the secret and the client's address
//! (<https://developers.cloudflare.com/turnstile/get-started/server-side-validation/>).
//!
//! A token is used once. One seen in the last five minutes (its lifetime at
//! Cloudflare) is refused before Cloudflare is asked; the tokens seen are
//! kept by their SHA-256, in memory, as the rate limits are (one API
//! instance). Cloudflare refuses a spent token itself (`timeout-or-duplicate`),
//! so a second instance would lose only the shortcut. A token whose check
//! could not be made is forgotten again, so that the same token may be tried
//! once Cloudflare answers.
//!
//! Two attempts of five seconds each, the second only when the first could
//! not reach Cloudflare or it answered 5xx, both with the same idempotency
//! key, which makes the retry safe. A secret Cloudflare does not know is the
//! deployment's fault, not the visitor's: it is logged as an error and
//! answered as unavailable. The log never carries the token, the secret or the
//! client's address.

use std::collections::HashMap;
use std::fmt;
use std::net::IpAddr;
use std::path::Path;
use std::sync::{Mutex, PoisonError};
use std::time::Duration as StdDuration;

use anyhow::{Context as _, anyhow};
use serde::Deserialize;
use serde_json::json;
use sha2::{Digest as _, Sha256};
use time::{Duration, OffsetDateTime};

/// Where `siteverify` is (`DEVTAB_TURNSTILE_API_URL`).
pub const DEFAULT_API_URL: &str = "https://challenges.cloudflare.com";
const VERIFY_PATH: &str = "/turnstile/v0/siteverify";

/// How long a token lives at Cloudflare, and how long a used one is kept.
pub const TOKEN_LIFETIME: Duration = Duration::minutes(5);
/// The longest token Cloudflare issues.
pub const TOKEN_MAX: usize = 2048;

const ATTEMPTS: usize = 2;
const ATTEMPT_TIMEOUT: StdDuration = StdDuration::from_secs(5);

/// The widget's secret key, read from its file; never printed.
#[derive(Clone)]
pub struct TurnstileSecret(String);

impl fmt::Debug for TurnstileSecret {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("TurnstileSecret(<redacted>)")
    }
}

impl TurnstileSecret {
    pub fn parse(text: &str) -> Result<Self, String> {
        let secret = text.trim();
        if secret.is_empty() || secret.chars().any(|c| c.is_whitespace() || c.is_control()) {
            return Err("not a Turnstile secret key: empty, or with spaces".to_owned());
        }
        Ok(Self(secret.to_owned()))
    }

    pub fn read(path: &Path) -> anyhow::Result<Self> {
        let text = std::fs::read_to_string(path)
            .with_context(|| format!("reading the Turnstile secret key from {}", path.display()))?;
        Self::parse(&text).map_err(|problem| anyhow!("{}: {problem}", path.display()))
    }
}

/// How a token's check went.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Verdict {
    Passed,
    /// Seen already in the last five minutes.
    Used,
    /// Cloudflare refused it: forged, expired, spent, or none.
    Refused,
    /// Cloudflare could not be asked, or does not know the secret.
    Unavailable,
}

/// `siteverify`'s answer, as far as it is read.
#[derive(Debug, Deserialize)]
struct Answer {
    success: bool,
    #[serde(default, rename = "error-codes")]
    error_codes: Vec<String>,
}

/// The checker: an HTTP client, the secret and the tokens seen.
#[derive(Debug)]
pub struct Turnstile {
    http: reqwest::Client,
    url: String,
    secret: TurnstileSecret,
    seen: Mutex<HashMap<[u8; 32], OffsetDateTime>>,
}

impl Turnstile {
    /// A checker asking `api_url` (`https://challenges.cloudflare.com`, or a
    /// stand-in) with `secret`.
    pub fn new(api_url: &str, secret: TurnstileSecret) -> anyhow::Result<Self> {
        let http = reqwest::Client::builder()
            .timeout(ATTEMPT_TIMEOUT)
            .user_agent(concat!("devtab-api/", env!("CARGO_PKG_VERSION")))
            .build()
            .context("building the HTTP client")?;
        Ok(Self {
            http,
            url: format!("{}{VERIFY_PATH}", api_url.trim_end_matches('/')),
            secret,
            seen: Mutex::new(HashMap::new()),
        })
    }

    /// Checks `token` once, at `now`, for the client at `client` (none when
    /// unknown).
    pub async fn check(&self, token: &str, client: Option<IpAddr>, now: OffsetDateTime) -> Verdict {
        if token.is_empty() || token.len() > TOKEN_MAX {
            return Verdict::Refused;
        }
        let key: [u8; 32] = Sha256::digest(token.as_bytes()).into();
        if !self.remember(key, now) {
            return Verdict::Used;
        }
        let verdict = self.verify(token, client).await;
        if verdict == Verdict::Unavailable {
            self.seen
                .lock()
                .unwrap_or_else(PoisonError::into_inner)
                .remove(&key);
        }
        verdict
    }

    /// Keeps `key` as seen at `now`; false when it was seen already. Tokens
    /// older than their lifetime are dropped first.
    fn remember(&self, key: [u8; 32], now: OffsetDateTime) -> bool {
        let mut seen = self.seen.lock().unwrap_or_else(PoisonError::into_inner);
        seen.retain(|_, at| now - *at < TOKEN_LIFETIME);
        if seen.contains_key(&key) {
            return false;
        }
        seen.insert(key, now);
        true
    }

    /// Asks Cloudflare.
    async fn verify(&self, token: &str, client: Option<IpAddr>) -> Verdict {
        let mut body = json!({
            "secret": self.secret.0,
            "response": token,
            "idempotency_key": uuid::Uuid::new_v4().to_string(),
        });
        if let Some(ip) = client {
            body["remoteip"] = json!(ip.to_string());
        }
        for attempt in 1..=ATTEMPTS {
            let response = match self.http.post(&self.url).json(&body).send().await {
                Ok(response) => response,
                Err(err) => {
                    tracing::warn!(attempt, error = %err.without_url(), "turnstile: siteverify not reached");
                    continue;
                }
            };
            let status = response.status();
            if status.is_server_error() {
                tracing::warn!(attempt, %status, "turnstile: siteverify failed");
                continue;
            }
            if !status.is_success() {
                tracing::error!(%status, "turnstile: siteverify refused the request");
                return Verdict::Unavailable;
            }
            let Ok(answer) = response.json::<Answer>().await else {
                tracing::warn!(attempt, "turnstile: siteverify's answer is not its JSON");
                continue;
            };
            if answer.success {
                return Verdict::Passed;
            }
            let codes = answer.error_codes.join(",");
            if answer.error_codes.iter().any(|code| {
                matches!(
                    code.as_str(),
                    "missing-input-secret" | "invalid-input-secret" | "internal-error"
                )
            }) {
                tracing::error!(codes = %codes, "turnstile: the secret key is wrong, or Cloudflare failed");
                return Verdict::Unavailable;
            }
            tracing::info!(codes = %codes, "turnstile: token refused");
            return Verdict::Refused;
        }
        Verdict::Unavailable
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_secret_is_one_word_and_never_printed() {
        assert!(TurnstileSecret::parse(" 0x4AAAA-secret\n").is_ok());
        assert!(TurnstileSecret::parse("").is_err());
        assert!(TurnstileSecret::parse("a b").is_err());
        assert!(!format!("{:?}", TurnstileSecret::parse("hidden").unwrap()).contains("hidden"));
    }

    #[test]
    fn a_token_is_remembered_for_its_lifetime() {
        let turnstile =
            Turnstile::new("http://127.0.0.1:1", TurnstileSecret::parse("s").unwrap()).unwrap();
        let at = crate::clock::parse_rfc3339("2026-12-19T10:00:00Z").unwrap();
        let key = [7; 32];
        assert!(turnstile.remember(key, at));
        assert!(!turnstile.remember(key, at + Duration::minutes(4)));
        assert!(turnstile.remember(key, at + Duration::minutes(5)));
        assert!(turnstile.remember([8; 32], at + Duration::minutes(5)));
    }
}
