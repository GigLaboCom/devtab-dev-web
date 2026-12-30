//! The feedback after the extension is removed: the form on `/uninstalled/`,
//! posted to `POST /api/v1/forms/uninstall-feedback` (`http::forms`). Its
//! questions and the ids of their answers are data,
//! `config/uninstall-feedback.json`, which the site reads too; a body is
//! checked against them here, and its answers become the admins' mail
//! (`admin-uninstall-feedback`, `mail::admins`).
//!
//! Every question is optional, but at least one must be answered: a choice or
//! the comment. An address or a version alone is no answer. A version that
//! does not look like one (digits and dots) and a system the file does not
//! name are dropped, not refused.
//!
//! Nothing of it is stored. The mail carries the answers, the comment, the
//! address the person may leave (its `Reply-To` too), the page's language,
//! the version, the system, the request id, the client address and the
//! browser; the
//! server log, only the request id and how many mails were accepted.

use std::net::IpAddr;
use std::sync::LazyLock;

use serde::Deserialize;
use serde_json::{Map, Value, json};
use time::OffsetDateTime;

use crate::clock::rfc3339;
use crate::mail::LOCALES;

const QUESTIONS_JSON: &str = include_str!("../../config/uninstall-feedback.json");

/// What the mail says for a question left unanswered.
pub const NOT_GIVEN: &str = "not given";

/// The longest request id and browser name the mail repeats.
const REQUEST_ID_MAX: usize = 128;
const USER_AGENT_MAX: usize = 512;

/// The form's questions (`config/uninstall-feedback.json`).
#[derive(Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Questions {
    /// The longest comment, in characters.
    pub comment_max: usize,
    /// The longest address, in bytes.
    pub email_max: usize,
    /// The operating systems the page's address may name (`?os=`).
    pub systems: Vec<Answer>,
    pub questions: Vec<Question>,
}

/// A question with its answers, in the form's order.
#[derive(Debug, Deserialize)]
pub struct Question {
    pub id: String,
    /// Several answers may be chosen.
    pub multiple: bool,
    /// The English question, as the mail asks it.
    pub question: String,
    pub answers: Vec<Answer>,
}

/// An answer: its id and its English words, as the mail shows them.
#[derive(Debug, Deserialize)]
pub struct Answer {
    pub id: String,
    pub label: String,
}

// Built into the binary; a test holds it to parse and to name the body's
// fields, so the default (no question, every answer refused) is never served.
static QUESTIONS: LazyLock<Questions> =
    LazyLock::new(|| serde_json::from_str(QUESTIONS_JSON).unwrap_or_default());

/// The form's questions.
pub fn questions() -> &'static Questions {
    &QUESTIONS
}

/// The body of `POST /api/v1/forms/uninstall-feedback`: every field optional
/// but the token; no other field. No `Debug`: it holds the comment, the
/// address and the token.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct FeedbackBody {
    #[serde(default)]
    pub reasons: Vec<String>,
    #[serde(default)]
    pub stage: Option<String>,
    #[serde(default)]
    pub usage: Option<String>,
    #[serde(default)]
    pub comeback: Vec<String>,
    #[serde(default)]
    pub comment: Option<String>,
    #[serde(default)]
    pub email: Option<String>,
    /// The extension's version, from the page's address (`?v=`).
    #[serde(default)]
    pub version: Option<String>,
    /// The operating system, from the page's address (`?os=`).
    #[serde(default)]
    pub os: Option<String>,
    /// The page's language.
    #[serde(default)]
    pub locale: Option<String>,
    /// What Cloudflare Turnstile's widget gave the browser.
    pub turnstile_token: String,
}

/// Why a body is refused.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Problem {
    /// Not as the questions allow: an unknown answer, two answers to a
    /// question of one, a comment too long, an address that is not one.
    Body(String),
    /// Nothing answered.
    NoAnswer,
}

/// A checked body.
#[derive(Debug, Clone)]
pub struct Feedback {
    /// Each question with the answers chosen, in the form's order.
    answers: Vec<(&'static Question, Vec<&'static Answer>)>,
    comment: String,
    email: Option<String>,
    version: Option<String>,
    system: Option<&'static str>,
    locale: Option<&'static str>,
}

/// Where a body came from, for the mail.
#[derive(Debug, Clone, Copy)]
pub struct Origin<'a> {
    pub request_id: Option<&'a str>,
    /// None when unknown.
    pub ip: Option<IpAddr>,
    pub user_agent: Option<&'a str>,
}

/// The browser a user agent names, of those with a store of ours; `None` for
/// any other, whose user agent the mail repeats anyway. The site reads its
/// removals the same way (src/lib/browsers.ts).
fn browser_of(user_agent: &str) -> Option<&'static str> {
    let has = |mark: &str| user_agent.contains(mark);
    if has("Edg/") {
        Some("Edge")
    } else if has("OPR/") || has("YaBrowser/") {
        None
    } else if has("Firefox/") {
        Some("Firefox")
    } else if has("Chrome/") {
        Some("Chrome")
    } else {
        None
    }
}

/// The operating system a user agent names, in the words of the questions'
/// file: for a form whose address named none, as from Firefox.
fn system_of(user_agent: &str) -> Option<&'static str> {
    let has = |mark: &str| user_agent.contains(mark);
    let id = if has("Android") || has("iPhone") || has("iPad") {
        return None;
    } else if has("Windows NT") {
        "win"
    } else if has("Macintosh") {
        "mac"
    } else if has("CrOS") {
        "cros"
    } else if has("Linux") {
        "linux"
    } else {
        return None;
    };
    questions()
        .systems
        .iter()
        .find(|known| known.id == id)
        .map(|known| known.label.as_str())
}

/// `1`, `0.2.0`, `10.4.1.7`: one to four numbers with dots, at most 32
/// characters.
pub fn is_version(text: &str) -> bool {
    let parts: Vec<&str> = text.split('.').collect();
    text.len() <= 32
        && (1..=4).contains(&parts.len())
        && parts
            .iter()
            .all(|p| !p.is_empty() && p.bytes().all(|b| b.is_ascii_digit()))
}

/// `text` cut to `max` characters.
fn cut(text: &str, max: usize) -> String {
    text.chars().take(max).collect()
}

impl Feedback {
    /// Checks `body` against the questions.
    pub fn check(body: &FeedbackBody) -> Result<Self, Problem> {
        let all = questions();
        let mut answers = Vec::new();
        for question in &all.questions {
            let given: Vec<&str> = match question.id.as_str() {
                "reasons" => body.reasons.iter().map(String::as_str).collect(),
                "comeback" => body.comeback.iter().map(String::as_str).collect(),
                "stage" => body.stage.iter().map(String::as_str).collect(),
                "usage" => body.usage.iter().map(String::as_str).collect(),
                _ => Vec::new(),
            };
            let given: Vec<&str> = given
                .into_iter()
                .map(str::trim)
                .filter(|g| !g.is_empty())
                .collect();
            if let Some(unknown) = given
                .iter()
                .find(|g| !question.answers.iter().any(|a| a.id == **g))
            {
                return Err(Problem::Body(format!(
                    "`{unknown}` is not an answer to `{}`",
                    question.id
                )));
            }
            // In the form's order, each once.
            let chosen: Vec<&'static Answer> = question
                .answers
                .iter()
                .filter(|a| given.contains(&a.id.as_str()))
                .collect();
            if !question.multiple && chosen.len() > 1 {
                return Err(Problem::Body(format!("`{}` takes one answer", question.id)));
            }
            answers.push((question, chosen));
        }

        let comment = body.comment.as_deref().unwrap_or("").trim().to_owned();
        if comment.chars().count() > all.comment_max {
            return Err(Problem::Body(format!(
                "the comment is longer than {} characters",
                all.comment_max
            )));
        }
        let email = match body.email.as_deref().map(str::trim) {
            None | Some("") => None,
            Some(email)
                if email.len() <= all.email_max
                    && crate::accounts::normal_email(email).is_some() =>
            {
                Some(email.to_owned())
            }
            Some(_) => return Err(Problem::Body("not an e-mail address".to_owned())),
        };
        let version = body
            .version
            .as_deref()
            .map(str::trim)
            .filter(|v| is_version(v))
            .map(str::to_owned);
        let system = body
            .os
            .as_deref()
            .and_then(|os| all.systems.iter().find(|known| known.id == os.trim()))
            .map(|known| known.label.as_str());
        let locale = body
            .locale
            .as_deref()
            .and_then(|l| LOCALES.into_iter().find(|known| *known == l));

        let feedback = Self {
            answers,
            comment,
            email,
            version,
            system,
            locale,
        };
        if feedback.answered() {
            Ok(feedback)
        } else {
            Err(Problem::NoAnswer)
        }
    }

    /// A choice or the comment: the address, the version and the system are no
    /// answer.
    fn answered(&self) -> bool {
        !self.comment.is_empty() || self.answers.iter().any(|(_, chosen)| !chosen.is_empty())
    }

    /// The address to reply to, when the person left one.
    pub fn reply_to(&self) -> Option<&str> {
        self.email.as_deref()
    }

    /// The labels chosen for `question`, in the form's order.
    fn labels(&self, question: &str) -> Vec<&'static str> {
        self.answers
            .iter()
            .find(|(q, _)| q.id == question)
            .map(|(_, chosen)| chosen.iter().copied().map(|a| a.label.as_str()).collect())
            .unwrap_or_default()
    }

    /// The admins' mail's data (`mail/listmonk/admin-uninstall-feedback.en.html`):
    /// each question's answers by the question's id (`not given` when none),
    /// `first_reason` and `more_reasons` for the subject, the comment, the
    /// address and `reply` (`yes` when there is one), `version`, `system` (the
    /// address's, else the user agent's), `browser` (the user agent's),
    /// `locale`, `request_id`, `ip`, `user_agent`, `submitted_at` and `site_url`.
    pub fn mail_data(
        &self,
        origin: &Origin<'_>,
        site_url: &str,
        now: OffsetDateTime,
    ) -> Map<String, Value> {
        let given = |text: Option<&str>| {
            text.filter(|t| !t.is_empty())
                .unwrap_or(NOT_GIVEN)
                .to_owned()
        };
        let mut data = Map::new();
        for (question, chosen) in &self.answers {
            let labels: Vec<&str> = chosen.iter().map(|a| a.label.as_str()).collect();
            let text = if labels.is_empty() {
                NOT_GIVEN.to_owned()
            } else {
                labels.join("; ")
            };
            data.insert(question.id.clone(), json!(text));
        }
        let reasons = self.labels("reasons");
        let mut put = |key: &str, value: String| {
            data.insert(key.to_owned(), json!(value));
        };
        put(
            "first_reason",
            reasons.first().copied().unwrap_or("").to_owned(),
        );
        put(
            "more_reasons",
            if reasons.len() > 1 {
                (reasons.len() - 1).to_string()
            } else {
                String::new()
            },
        );
        put("comment", given(Some(&self.comment)));
        put("email", given(self.email.as_deref()));
        put(
            "reply",
            if self.email.is_some() { "yes" } else { "" }.to_owned(),
        );
        put("version", given(self.version.as_deref()));
        put(
            "system",
            given(
                self.system
                    .or_else(|| origin.user_agent.and_then(system_of)),
            ),
        );
        put("browser", given(origin.user_agent.and_then(browser_of)));
        put("locale", given(self.locale));
        put(
            "request_id",
            given(
                origin
                    .request_id
                    .map(|id| cut(id, REQUEST_ID_MAX))
                    .as_deref(),
            ),
        );
        put("ip", given(origin.ip.map(|ip| ip.to_string()).as_deref()));
        put(
            "user_agent",
            given(
                origin
                    .user_agent
                    .map(|ua| cut(ua, USER_AGENT_MAX))
                    .as_deref(),
            ),
        );
        put("submitted_at", rfc3339(now));
        put("site_url", site_url.to_owned());
        data
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn body_of(json: Value) -> FeedbackBody {
        serde_json::from_value(json).unwrap()
    }

    #[test]
    fn the_questions_parse_and_name_the_body_s_fields() {
        let all = questions();
        let ids: Vec<(&str, bool)> = all
            .questions
            .iter()
            .map(|q| (q.id.as_str(), q.multiple))
            .collect();
        assert_eq!(
            ids,
            [
                ("reasons", true),
                ("stage", false),
                ("usage", false),
                ("comeback", true)
            ]
        );
        assert_eq!(all.comment_max, 5000);
        assert_eq!(all.email_max, 320);
        for question in &all.questions {
            assert!(!question.question.is_empty());
            assert!(question.answers.len() >= 2, "{}", question.id);
            for answer in &question.answers {
                assert!(
                    answer
                        .id
                        .bytes()
                        .all(|b| b.is_ascii_lowercase() || b == b'_'),
                    "{}",
                    answer.id
                );
                assert!(!answer.label.is_empty());
            }
        }
    }

    #[test]
    fn the_admins_template_asks_every_question_and_shows_every_datum() {
        let body = include_str!("../../mail/listmonk/admin-uninstall-feedback.en.html");
        let all = questions();
        for question in &all.questions {
            assert!(body.contains(&question.question), "{}", question.question);
        }
        let data = Feedback::check(&body_of(json!({ "turnstile_token": "t", "usage": "days" })))
            .unwrap()
            .mail_data(
                &Origin {
                    request_id: None,
                    ip: None,
                    user_agent: None,
                },
                "https://web.example.invalid",
                crate::clock::now_utc(),
            );
        // The subject (templates.toml) reads these two; the body, the rest.
        let subject_only = ["first_reason", "more_reasons"];
        for key in data.keys().filter(|k| !subject_only.contains(&k.as_str())) {
            assert!(
                body.contains(&format!(".Tx.Data.{key}")),
                "the template does not use {key}"
            );
        }
        let subjects = include_str!("../../mail/listmonk/templates.toml");
        for key in subject_only {
            assert!(data.contains_key(key), "{key}");
            assert!(subjects.contains(&format!(".Tx.Data.{key}")), "{key}");
        }
    }

    #[test]
    fn at_least_one_answer_and_an_address_or_a_version_is_none() {
        let token = "t";
        assert_eq!(
            Feedback::check(&body_of(json!({ "turnstile_token": token }))).unwrap_err(),
            Problem::NoAnswer
        );
        assert_eq!(
            Feedback::check(&body_of(json!({
                "turnstile_token": token,
                "email": "ann@example.com",
                "version": "0.2.0",
                "os": "mac",
                "locale": "en",
                "comment": "   ",
                "reasons": [],
                "stage": ""
            })))
            .unwrap_err(),
            Problem::NoAnswer
        );
        assert!(
            Feedback::check(&body_of(
                json!({ "turnstile_token": token, "usage": "days" })
            ))
            .is_ok()
        );
        assert!(
            Feedback::check(&body_of(
                json!({ "turnstile_token": token, "comment": "Too slow." })
            ))
            .is_ok()
        );
    }

    #[test]
    fn only_known_answers_one_for_a_question_of_one_and_a_comment_of_its_length() {
        let refused =
            |json: Value| matches!(Feedback::check(&body_of(json)), Err(Problem::Body(_)));
        assert!(refused(
            json!({ "turnstile_token": "t", "reasons": ["spam"] })
        ));
        assert!(refused(
            json!({ "turnstile_token": "t", "stage": "microphone" })
        ));
        assert!(refused(
            json!({ "turnstile_token": "t", "comeback": ["not_working"] })
        ));
        assert!(refused(
            json!({ "turnstile_token": "t", "comment": "x".repeat(5001) })
        ));
        assert!(refused(
            json!({ "turnstile_token": "t", "usage": "days", "email": "not an address" })
        ));
        assert!(!refused(
            json!({ "turnstile_token": "t", "comment": "ж".repeat(5000) })
        ));
        assert!(
            serde_json::from_value::<FeedbackBody>(json!({ "turnstile_token": "t", "extra": 1 }))
                .is_err(),
            "no other field"
        );
        assert!(
            serde_json::from_value::<FeedbackBody>(json!({ "usage": "days" })).is_err(),
            "the token is required"
        );
    }

    #[test]
    fn a_system_the_file_names_is_written_out_and_another_is_dropped() {
        let system = |os: Value| {
            let body = json!({ "turnstile_token": "t", "usage": "days", "os": os });
            Feedback::check(&body_of(body)).unwrap().system
        };
        assert_eq!(system(json!("mac")), Some("macOS"));
        assert_eq!(system(json!(" win ")), Some("Windows"));
        assert_eq!(system(json!("linux")), Some("Linux"));
        assert_eq!(system(json!("cros")), Some("ChromeOS"));
        for dropped in [json!("Windows"), json!("openbsd"), json!(""), Value::Null] {
            assert_eq!(system(dropped.clone()), None, "{dropped}");
        }
    }

    #[test]
    fn the_browser_and_a_system_the_address_did_not_name_come_from_the_user_agent() {
        let mail = |os: Value, user_agent: &str| {
            let body = json!({ "turnstile_token": "t", "usage": "days", "os": os });
            let origin = Origin {
                request_id: None,
                ip: None,
                user_agent: Some(user_agent),
            };
            let at = crate::clock::parse_rfc3339("2026-12-30T10:00:00Z").unwrap();
            let data = Feedback::check(&body_of(body)).unwrap().mail_data(
                &origin,
                "https://web.example.invalid",
                at,
            );
            let text = |key: &str| data[key].as_str().unwrap().to_owned();
            (text("browser"), text("system"))
        };
        let pair = |browser: &str, system: &str| (browser.to_owned(), system.to_owned());
        let chromium = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36";
        let firefox = "Mozilla/5.0 (X11; Linux x86_64; rv:153.0) Gecko/20100101 Firefox/153.0";
        assert_eq!(mail(Value::Null, chromium), pair("Chrome", "Windows"));
        assert_eq!(
            mail(Value::Null, &format!("{chromium} Edg/144.0.0.0")),
            pair("Edge", "Windows")
        );
        assert_eq!(
            mail(Value::Null, &format!("{chromium} OPR/128.0.0.0")),
            pair(NOT_GIVEN, "Windows")
        );
        assert_eq!(mail(Value::Null, firefox), pair("Firefox", "Linux"));
        // What the extension said comes first.
        assert_eq!(mail(json!("cros"), firefox), pair("Firefox", "ChromeOS"));
    }

    #[test]
    fn a_version_is_digits_and_dots_or_it_is_dropped() {
        for good in ["1", "0.2.0", "10.4.1.7"] {
            assert!(is_version(good), "{good}");
        }
        for bad in [
            "",
            "1.",
            ".1",
            "1..2",
            "v1.2",
            "1.2.3.4.5",
            "1.2-beta",
            "1 2",
        ] {
            assert!(!is_version(bad), "{bad}");
        }
        let feedback = Feedback::check(&body_of(json!({
            "turnstile_token": "t", "usage": "days", "version": "<b>1</b>", "locale": "xx"
        })))
        .unwrap();
        assert_eq!(feedback.version, None);
        assert_eq!(feedback.locale, None);
    }

    #[test]
    fn the_mail_has_every_question_the_subject_s_parts_and_where_it_came_from() {
        let feedback = Feedback::check(&body_of(json!({
            "turnstile_token": "t",
            "reasons": ["other", "not_working", "companion", "not_working"],
            "usage": "weeks",
            "comment": "  The companion did not start.\nOn Linux.  ",
            "email": " ann@example.com ",
            "version": "0.2.0",
            "locale": "pt-BR"
        })))
        .unwrap();
        assert_eq!(feedback.reply_to(), Some("ann@example.com"));
        let origin = Origin {
            request_id: Some("req-1"),
            ip: Some("203.0.113.2".parse().unwrap()),
            user_agent: Some("Mozilla/5.0 (test)"),
        };
        let at = crate::clock::parse_rfc3339("2026-12-19T10:00:00Z").unwrap();
        let data = feedback.mail_data(&origin, "https://web.example.invalid", at);
        let text = |key: &str| data[key].as_str().unwrap().to_owned();
        // The form's order, each once.
        assert_eq!(
            text("reasons"),
            "It did not work; Setting up the companion app was too hard; Something else"
        );
        assert_eq!(text("first_reason"), "It did not work");
        assert_eq!(text("more_reasons"), "2");
        assert_eq!(text("stage"), NOT_GIVEN);
        assert_eq!(text("usage"), "A few weeks");
        assert_eq!(text("comeback"), NOT_GIVEN);
        assert_eq!(text("comment"), "The companion did not start.\nOn Linux.");
        assert_eq!(text("email"), "ann@example.com");
        assert_eq!(text("reply"), "yes");
        assert_eq!(text("version"), "0.2.0");
        assert_eq!(text("locale"), "pt-BR");
        assert_eq!(text("request_id"), "req-1");
        assert_eq!(text("ip"), "203.0.113.2");
        assert_eq!(text("user_agent"), "Mozilla/5.0 (test)");
        assert_eq!(text("system"), NOT_GIVEN);
        assert_eq!(text("browser"), NOT_GIVEN);
        assert_eq!(text("submitted_at"), "2026-12-19T10:00:00Z");
        assert_eq!(text("site_url"), "https://web.example.invalid");

        let bare = Feedback::check(&body_of(json!({ "turnstile_token": "t", "stage": "pro" })))
            .unwrap()
            .mail_data(
                &Origin {
                    request_id: None,
                    ip: None,
                    user_agent: None,
                },
                "https://web.example.invalid",
                at,
            );
        for key in [
            "reasons",
            "comment",
            "email",
            "version",
            "locale",
            "request_id",
            "ip",
            "user_agent",
            "system",
            "browser",
        ] {
            assert_eq!(bare[key], NOT_GIVEN, "{key}");
        }
        assert_eq!(bare["first_reason"], "");
        assert_eq!(bare["more_reasons"], "");
        assert_eq!(bare["reply"], "");
        assert_eq!(bare["stage"], "Buying or activating Pro");
    }
}
