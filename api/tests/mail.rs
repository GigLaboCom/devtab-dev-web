//! The listmonk provider and `admin mail templates` against a stand-in of
//! listmonk's API on a loopback port; no real instance is ever reached.
#![allow(clippy::unwrap_used, clippy::expect_used)]

use std::collections::BTreeMap;
use std::sync::{Arc, Mutex};

use axum::extract::{Path, State};
use axum::http::{HeaderMap, StatusCode, Uri};
use axum::routing::{get, post, put};
use axum::{Json, Router};
use devtab_api::admin::TemplatesArgs;
use devtab_api::mail::listmonk::{ApiToken, ListmonkMailer, ListmonkSettings};
use devtab_api::mail::{
    LOCALES, Mail, MailError, MailKind, MailSchedule, MailSettings, Mailer, admins, mark, templates,
};
use devtab_api::{Config, versions};
use serde_json::{Map, Value, json};

/// What the stand-in was asked, and how it answers.
#[derive(Debug, Default)]
struct StandIn {
    asked: Mutex<Vec<(String, Value, String)>>,
    /// The status of the next `POST /api/tx` answers, in order (200 after).
    tx_status: Mutex<Vec<u16>>,
    /// The members `GET /api/subscribers` answers; none: 403.
    members: Mutex<Option<Value>>,
    /// Subscribers that exist (a second create answers 409).
    subscribers: Mutex<Vec<String>>,
    templates: Mutex<Vec<Value>>,
}

/// `GET /api/subscribers`: the list's members, or 403 as for an API user whose role may not read them.
async fn members(
    State(s): State<Arc<StandIn>>,
    headers: HeaderMap,
    uri: Uri,
) -> (StatusCode, Json<Value>) {
    let auth = headers
        .get("authorization")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("")
        .to_owned();
    let query = json!(uri.query().unwrap_or_default());
    s.asked
        .lock()
        .unwrap()
        .push(("members".to_owned(), query, auth));
    match s.members.lock().unwrap().clone() {
        Some(results) => (StatusCode::OK, Json(json!({"data": {"results": results}}))),
        None => (
            StatusCode::FORBIDDEN,
            Json(json!({"message": "Permission denied."})),
        ),
    }
}

async fn stand_in() -> (String, Arc<StandIn>) {
    let state = Arc::new(StandIn::default());
    let record = |s: &StandIn, what: &str, body: Value, headers: &HeaderMap| {
        let auth = headers
            .get("authorization")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("")
            .to_owned();
        s.asked.lock().unwrap().push((what.to_owned(), body, auth));
    };
    let app = Router::new()
        .route(
            "/api/tx",
            post(
                move |State(s): State<Arc<StandIn>>,
                      headers: HeaderMap,
                      Json(body): Json<Value>| async move {
                    record(&s, "tx", body, &headers);
                    let mut statuses = s.tx_status.lock().unwrap();
                    let status = if statuses.is_empty() {
                        200
                    } else {
                        statuses.remove(0)
                    };
                    (
                        StatusCode::from_u16(status).unwrap(),
                        Json(json!({"data": status == 200})),
                    )
                },
            ),
        )
        .route(
            "/api/subscribers",
            post(
                move |State(s): State<Arc<StandIn>>,
                      headers: HeaderMap,
                      Json(body): Json<Value>| async move {
                    let email = body["email"].as_str().unwrap_or("").to_owned();
                    record(&s, "subscribe", body, &headers);
                    let mut known = s.subscribers.lock().unwrap();
                    if known.contains(&email) {
                        return (
                            StatusCode::CONFLICT,
                            Json(json!({"message": "E-mail already exists."})),
                        );
                    }
                    known.push(email);
                    (StatusCode::OK, Json(json!({"data": {"id": known.len()}})))
                },
            )
            .get(members),
        )
        .route(
            "/api/templates",
            get(|State(s): State<Arc<StandIn>>| async move {
                Json(json!({"data": s.templates.lock().unwrap().clone()}))
            })
            .post(
                move |State(s): State<Arc<StandIn>>,
                      headers: HeaderMap,
                      Json(body): Json<Value>| async move {
                    record(&s, "create-template", body.clone(), &headers);
                    let mut all = s.templates.lock().unwrap();
                    let id = 100 + all.len();
                    let mut template = body;
                    template["id"] = json!(id);
                    all.push(template);
                    Json(json!({"data": {"id": id}}))
                },
            ),
        )
        .route(
            "/api/templates/{id}",
            put(
                move |State(s): State<Arc<StandIn>>,
                      Path(id): Path<i64>,
                      headers: HeaderMap,
                      Json(body): Json<Value>| async move {
                    record(&s, &format!("update-template {id}"), body.clone(), &headers);
                    let mut all = s.templates.lock().unwrap();
                    let template = all.iter_mut().find(|t| t["id"] == id).expect("a template");
                    *template = body;
                    template["id"] = json!(id);
                    Json(json!({"data": {"id": id}}))
                },
            ),
        )
        .with_state(state.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (format!("http://{addr}"), state)
}

fn settings(url: &str, list_id: Option<i64>) -> ListmonkSettings {
    ListmonkSettings {
        url: url.to_owned(),
        api_user: "devtab".to_owned(),
        token_file: "unused".into(),
        templates: BTreeMap::from([("welcome.ru".to_owned(), 7)]),
        list_id,
        admin_list_id: None,
        from: Some("DevTab.Dev <no-reply@example.invalid>".to_owned()),
    }
}

fn mailer(url: &str, list_id: Option<i64>) -> ListmonkMailer {
    ListmonkMailer::with_token(&settings(url, list_id), ApiToken::parse("tok3n").unwrap()).unwrap()
}

fn welcome(locale: &str) -> Mail {
    let mut data = Map::new();
    data.insert("plan_name".to_owned(), json!("Pro"));
    Mail {
        kind: MailKind::Welcome,
        to: "buyer@example.invalid".to_owned(),
        locale: locale.to_owned(),
        data,
        reply_to: None,
    }
}

/// `devtab:tok3n` in HTTP basic auth.
const BASIC: &str = "Basic ZGV2dGFiOnRvazNu";

#[tokio::test]
async fn without_a_list_a_mail_goes_in_external_mode_with_its_template_and_data() {
    let (url, stand) = stand_in().await;
    mailer(&url, None).send(&welcome("ru")).await.unwrap();
    let asked = stand.asked.lock().unwrap().clone();
    assert_eq!(asked.len(), 1, "no subscriber is made: {asked:?}");
    let (what, body, auth) = &asked[0];
    assert_eq!(what, "tx");
    assert_eq!(auth, BASIC);
    assert_eq!(
        body,
        &json!({
            "subscriber_mode": "external",
            "subscriber_emails": ["buyer@example.invalid"],
            "template_id": 7,
            "data": {"plan_name": "Pro"},
            "content_type": "html",
            "from_email": "DevTab.Dev <no-reply@example.invalid>",
            "headers": [
                {"X-DevTab-Mail": "welcome.ru"},
                {"X-DevTab-Mail-Version": versions::RELEASE},
                {"X-DevTab-Mail-Text": text_of("welcome.ru")},
            ],
        })
    );
}

/// The fingerprint of letter `key` in this release.
fn text_of(key: &str) -> String {
    let all = templates::all().unwrap();
    all.into_iter().find(|t| t.key() == key).unwrap().text
}

#[tokio::test]
async fn a_mail_s_headers_say_which_letter_it_is_and_nothing_of_who_gets_it() {
    let (url, stand) = stand_in().await;
    let mut settings = settings(&url, None);
    for (id, template) in (1..).zip(templates::all().unwrap()) {
        settings.templates.insert(template.key(), id);
    }
    let mailer = ListmonkMailer::with_token(&settings, ApiToken::parse("tok3n").unwrap()).unwrap();
    for (kind, locale) in templates::keys() {
        let mut mail = welcome(locale);
        mail.kind = kind;
        mailer.send(&mail).await.unwrap();
        let (_, body, _) = stand.asked.lock().unwrap().pop().unwrap();
        let headers = body["headers"].as_array().unwrap();
        let key = format!("{kind}.{locale}");
        assert_eq!(headers.len(), 3, "{key}");
        assert_eq!(headers[0], json!({ "X-DevTab-Mail": key }));
        assert_eq!(headers[2], json!({ "X-DevTab-Mail-Text": text_of(&key) }));
        let text = body["headers"].to_string();
        assert!(!text.contains("example.invalid") && !text.contains("Pro"));
    }
}

#[tokio::test]
async fn a_reply_to_goes_as_the_request_s_header_and_only_when_given() {
    let (url, stand) = stand_in().await;
    let mut settings = settings(&url, None);
    settings
        .templates
        .insert("admin-uninstall-feedback.en".to_owned(), 9);
    let mailer = ListmonkMailer::with_token(&settings, ApiToken::parse("tok3n").unwrap()).unwrap();
    let mut mail = welcome("en");
    mail.kind = MailKind::AdminUninstallFeedback;
    mail.to = "admin@example.invalid".to_owned();
    mail.reply_to = Some("ann@example.com".to_owned());
    mailer.send(&mail).await.unwrap();
    mail.reply_to = None;
    mailer.send(&mail).await.unwrap();
    let asked = stand.asked.lock().unwrap().clone();
    assert_eq!(asked[0].1["template_id"], 9);
    assert_eq!(
        asked[0].1["subscriber_emails"],
        json!(["admin@example.invalid"])
    );
    assert_eq!(
        asked[0].1["headers"][3],
        json!({ "Reply-To": "ann@example.com" })
    );
    assert_eq!(asked[1].1["headers"].as_array().unwrap().len(), 3);
}

#[tokio::test]
async fn the_admins_are_their_list_s_members_and_without_it_the_settings_addresses() {
    let schedule = MailSchedule {
        owner_address: Some("owner@example.com".to_owned()),
        ..MailSchedule::default()
    };
    let (url, stand) = stand_in().await;
    let of = async |list: Option<i64>| {
        let settings = ListmonkSettings {
            admin_list_id: list,
            ..settings(&url, None)
        };
        let mailer: Arc<dyn Mailer> = Arc::new(
            ListmonkMailer::with_token(&settings, ApiToken::parse("tok3n").unwrap()).unwrap(),
        );
        admins::of(&mailer, &schedule).await
    };
    assert_eq!(of(None).await, ["owner@example.com"]);
    assert!(stand.asked.lock().unwrap().is_empty(), "no list: not asked");

    let member = |email: &str, status: &str, subscription: &str| {
        json!({"email": email, "status": status, "lists": [
            {"id": 9, "subscription_status": "unsubscribed"},
            {"id": 3, "subscription_status": subscription},
        ]})
    };
    *stand.members.lock().unwrap() = Some(json!([
        member("ann@example.com", "enabled", "confirmed"),
        member("bob@example.com", "enabled", "unconfirmed"),
        member("gone@example.com", "enabled", "unsubscribed"),
        member("blocked@example.com", "blocklisted", "confirmed"),
        member("not an address", "enabled", "confirmed"),
    ]));
    assert_eq!(of(Some(3)).await, ["ann@example.com", "bob@example.com"]);
    assert_eq!(
        stand.asked.lock().unwrap().clone(),
        [(
            "members".to_owned(),
            json!("list_id=3&per_page=100"),
            BASIC.to_owned()
        )]
    );

    // An empty list, or one the API user may not read, loses no mail.
    *stand.members.lock().unwrap() = Some(json!([]));
    assert_eq!(of(Some(3)).await, ["owner@example.com"]);
    *stand.members.lock().unwrap() = None;
    assert_eq!(of(Some(3)).await, ["owner@example.com"]);
}

#[tokio::test]
async fn with_a_list_the_recipient_joins_it_first_once_and_the_mail_names_the_subscriber() {
    let (url, stand) = stand_in().await;
    let mailer = mailer(&url, Some(4));
    mailer.send(&welcome("ru")).await.unwrap();
    mailer.send(&welcome("ru")).await.unwrap();
    let asked = stand.asked.lock().unwrap().clone();
    let whats: Vec<&str> = asked.iter().map(|(w, _, _)| w.as_str()).collect();
    assert_eq!(
        whats,
        ["subscribe", "tx", "subscribe", "tx"],
        "a 409 is a subscriber that exists"
    );
    assert_eq!(
        asked[0].1,
        json!({"email": "buyer@example.invalid", "name": "", "status": "enabled", "lists": [4],
               "preconfirm_subscriptions": true})
    );
    assert_eq!(asked[1].1["subscriber_email"], "buyer@example.invalid");
    assert!(asked[1].1.get("subscriber_mode").is_none());
}

#[tokio::test]
async fn a_kind_without_a_template_or_a_refusal_is_permanent_and_an_outage_is_retried() {
    let (url, stand) = stand_in().await;
    let mailer = mailer(&url, None);
    let err = mailer.send(&welcome("en")).await.unwrap_err();
    assert!(
        matches!(&err, MailError::Permanent(m) if m.contains("welcome.en")),
        "{err}"
    );
    assert!(stand.asked.lock().unwrap().is_empty(), "nothing asked");
    stand.tx_status.lock().unwrap().extend([400, 503, 429]);
    assert!(matches!(
        mailer.send(&welcome("ru")).await,
        Err(MailError::Permanent(_))
    ));
    assert!(matches!(
        mailer.send(&welcome("ru")).await,
        Err(MailError::Retry(_))
    ));
    assert!(matches!(
        mailer.send(&welcome("ru")).await,
        Err(MailError::Retry(_))
    ));
    let err = devtab_api::mail::listmonk::ListmonkMailer::with_token(
        &settings("http://127.0.0.1:9", None),
        ApiToken::parse("t").unwrap(),
    )
    .unwrap()
    .send(&welcome("ru"))
    .await
    .unwrap_err();
    assert!(matches!(err, MailError::Retry(_)), "unreachable: {err}");
}

/// What `admin mail templates` with `args` prints.
async fn templates_command(config: &Config, args: TemplatesArgs) -> anyhow::Result<String> {
    let mut out = Vec::new();
    devtab_api::admin::mail_templates(config, &args, &mut out).await?;
    Ok(String::from_utf8(out).unwrap())
}

fn apply() -> TemplatesArgs {
    TemplatesArgs {
        apply: true,
        ..TemplatesArgs::default()
    }
}

/// The configuration of an instance at `url`, its token in a file of its own
/// (removed with the folder it gives).
fn instance(url: &str) -> (Config, std::path::PathBuf) {
    let dir = std::env::temp_dir().join(format!("devtab-mail-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    let mut listmonk = settings(url, None);
    listmonk.token_file = dir.join("token");
    listmonk.templates.clear();
    std::fs::write(&listmonk.token_file, "tok3n\n").unwrap();
    let config = Config {
        mail: MailSettings::Listmonk(listmonk),
        ..Config::default()
    };
    (config, dir)
}

/// How many letters there are.
fn count() -> usize {
    MailKind::ALL.len() * LOCALES.len() + MailKind::OWNER.len()
}

/// The template of letter `key` in the stand-in's panel, changed by `edit`.
fn in_panel(stand: &StandIn, key: &str, edit: impl FnOnce(&mut Value)) {
    let all = templates::all().unwrap();
    let name = all.into_iter().find(|t| t.key() == key).unwrap().name;
    let mut panel = stand.templates.lock().unwrap();
    edit(panel.iter_mut().find(|t| t["name"] == name).unwrap());
}

fn replace(template: &mut Value, field: &str, from: &str, to: &str) {
    let text = template[field].as_str().unwrap();
    assert!(text.contains(from), "{field} has no {from}");
    template[field] = json!(text.replacen(from, to, 1));
}

/// The names of the requests that changed the panel, which are then forgotten.
fn writes(stand: &StandIn) -> Vec<String> {
    stand
        .asked
        .lock()
        .unwrap()
        .drain(..)
        .map(|(what, _, _)| what)
        .collect()
}

#[tokio::test]
async fn the_letters_are_listed_dry_then_created_marked_and_then_up_to_date() {
    // Offline: nothing to ask, nothing changed.
    let text = templates_command(&Config::default(), TemplatesArgs::default())
        .await
        .unwrap();
    let made = |text: &str, verb: &str| text.matches(&format!("{verb} DevTab.Dev: ")).count();
    assert_eq!(made(&text, "would create   "), count(), "{text}");
    assert!(text.contains("dry run") && text.contains("nothing to compare"));
    assert!(
        templates_command(&Config::default(), apply())
            .await
            .is_err(),
        "--apply needs an instance"
    );

    let (url, stand) = stand_in().await;
    let (config, dir) = instance(&url);
    let text = templates_command(&config, apply()).await.unwrap();
    assert_eq!(made(&text, "created        "), count(), "{text}");
    let line = text
        .lines()
        .find(|l| l.starts_with("DEVTAB_MAIL_LISTMONK_TEMPLATES="))
        .expect("the mapping");
    let mapping =
        devtab_api::mail::listmonk::parse_templates(line.split_once('=').unwrap().1).unwrap();
    assert_eq!(mapping.len(), count());
    assert_eq!(mapping.get("trial-started.en"), Some(&100));
    {
        let asked = stand.asked.lock().unwrap();
        let first = &asked[0].1;
        assert_eq!(first["type"], "tx");
        assert_eq!(first["name"], "DevTab.Dev: trial-started (en)");
        let body = first["body"].as_str().unwrap();
        assert!(body.contains("{{ .Tx.Data.ends_on }}"));
        assert!(body.contains(&format!(
            "<meta name=\"devtab-mail\" content=\"trial-started.en; version={}; text={}\">",
            versions::RELEASE,
            text_of("trial-started.en")
        )));
        assert!(!first["subject"].as_str().unwrap().is_empty());
    }

    // Again, dry or not: all up to date, and nothing is written.
    writes(&stand);
    for args in [TemplatesArgs::default(), apply()] {
        let text = templates_command(&config, args).await.unwrap();
        assert_eq!(made(&text, "up to date     "), count(), "{text}");
        assert!(text.contains("DEVTAB_MAIL_LISTMONK_TEMPLATES=trial-started.en=100,"));
        assert!(writes(&stand).is_empty());
    }
    assert_eq!(
        stand.templates.lock().unwrap().len(),
        count(),
        "matched by name, none twice"
    );
    std::fs::remove_dir_all(&dir).unwrap();
}

#[tokio::test]
async fn an_edit_in_the_panel_is_named_shown_and_kept_until_told_otherwise() {
    let (url, stand) = stand_in().await;
    let (config, dir) = instance(&url);
    templates_command(&config, apply()).await.unwrap();
    writes(&stand);
    // One edited by hand, one gone, one from an earlier release: its text was other, its mark right.
    in_panel(&stand, "welcome.de", |t| {
        replace(t, "body", "</h1>", ", servus</h1>");
    });
    in_panel(&stand, "welcome.fr", |t| {
        t["name"] = json!("Something else");
    });
    let all = templates::all().unwrap();
    let mut earlier = all.into_iter().find(|t| t.key() == "welcome.es").unwrap();
    earlier.subject = "Hola".to_owned();
    earlier.text = mark::fingerprint(&earlier.key(), &earlier.subject, &earlier.body);
    in_panel(&stand, "welcome.es", |t| {
        t["subject"] = json!(earlier.subject);
        t["body"] = json!(earlier.marked_as("0.0.1"));
    });

    let text = templates_command(&config, TemplatesArgs::default())
        .await
        .unwrap();
    assert!(writes(&stand).is_empty(), "dry: only read");
    let line = |text: &str, letter: &str| {
        let name = format!("DevTab.Dev: welcome ({letter})");
        text.lines().find(|l| l.contains(&name)).unwrap().to_owned()
    };
    assert!(line(&text, "de").starts_with("edited, kept"), "{text}");
    assert!(line(&text, "fr").starts_with("would create"), "{text}");
    assert!(line(&text, "es").starts_with("would update"), "{text}");
    assert!(line(&text, "es").contains("since 0.0.1 wrote it"), "{text}");
    assert!(text.contains(", servus</h1>"), "the edit is shown");
    assert!(text.contains("    - Subject: Hola\n"), "and what changes");
    assert!(text.contains(&format!("{} up to date", count() - 3)));
    assert!(text.contains("--apply --overwrite --only welcome.de"));
    assert!(
        !text.contains("DEVTAB_MAIL_LISTMONK_TEMPLATES="),
        "one is missing"
    );

    // Writes what needs it and leaves the edit.
    let text = templates_command(&config, apply()).await.unwrap();
    assert_eq!(writes(&stand).len(), 2, "{text}");
    assert!(line(&text, "de").starts_with("edited, kept"), "{text}");
    in_panel(&stand, "welcome.de", |t| {
        assert!(t["body"].as_str().unwrap().contains(", servus</h1>"));
    });

    // One letter only, over its edit: the edit is shown once more, then gone.
    let only = TemplatesArgs {
        overwrite: true,
        only: vec!["welcome.de".to_owned()],
        ..apply()
    };
    let text = templates_command(&config, only).await.unwrap();
    assert!(line(&text, "de").starts_with("overwrote"), "{text}");
    assert!(text.contains(", servus</h1>"));
    assert_eq!(text.matches("DevTab.Dev: ").count(), 1, "that one alone");
    assert_eq!(writes(&stand).len(), 1);
    let text = templates_command(&config, TemplatesArgs::default())
        .await
        .unwrap();
    assert!(text.contains(&format!("{} up to date", count())), "{text}");

    let unknown = TemplatesArgs {
        only: vec!["welcome.it".to_owned()],
        ..apply()
    };
    let err = templates_command(&config, unknown).await.unwrap_err();
    assert!(err.to_string().contains("welcome.it: no such letter"));
    std::fs::remove_dir_all(&dir).unwrap();
}

#[tokio::test]
async fn a_panel_from_before_the_marks_gets_them_and_what_differs_is_kept() {
    let (url, stand) = stand_in().await;
    let (mut config, dir) = instance(&url);
    // As the letters were loaded before: the text alone, one of them not ours any more.
    for (id, template) in (1..).zip(templates::all().unwrap()) {
        let body = match template.key().as_str() {
            "admin-uninstall-feedback.en" => template
                .body
                .lines()
                .filter(|line| !line.contains("System:"))
                .fold(String::new(), |page, line| page + line + "\n"),
            _ => template.body,
        };
        stand.templates.lock().unwrap().push(json!({
            "id": id, "name": template.name, "type": "tx", "subject": template.subject,
            "body": body,
        }));
    }
    let text = templates_command(&config, TemplatesArgs::default())
        .await
        .unwrap();
    assert!(
        text.contains(&format!("1 differs, kept; {} would mark", count() - 1)),
        "{text}"
    );
    let shown: Vec<&str> = text.lines().filter(|l| l.starts_with("    ")).collect();
    assert_eq!(shown.len(), 1, "{shown:?}");
    assert!(shown[0].starts_with("    + <li") && shown[0].contains("System:"));

    // Another product's template is none of ours, whatever it holds.
    stand.templates.lock().unwrap().push(json!({
        "id": 900, "name": "Another product: hello", "type": "tx", "body": null,
    }));

    // One letter first, then the rest: the one that differs stays as it is.
    let one = TemplatesArgs {
        only: vec!["welcome.en".to_owned()],
        ..apply()
    };
    templates_command(&config, one).await.unwrap();
    assert_eq!(writes(&stand).len(), 1);
    templates_command(&config, apply()).await.unwrap();
    assert_eq!(writes(&stand).len(), count() - 2);
    in_panel(&stand, "admin-uninstall-feedback.en", |t| {
        assert!(!t["body"].as_str().unwrap().contains("devtab-mail"));
    });

    // A letter the settings send with another template is named.
    if let MailSettings::Listmonk(settings) = &mut config.mail {
        settings.templates = BTreeMap::from([
            ("trial-started.en".to_owned(), 1),
            ("trial-started.ru".to_owned(), 400),
        ]);
    }
    let text = templates_command(&config, TemplatesArgs::default())
        .await
        .unwrap();
    assert!(
        text.contains("another template than the one of their name: trial-started.ru\n"),
        "{text}"
    );
    std::fs::remove_dir_all(&dir).unwrap();
}
