//! The skeletons of the mails' templates, `mail/listmonk/`, built into the
//! binary so that `admin mail templates` uploads them from the server without
//! the repository: a body for each kind and language, and the subjects in
//! `templates.toml`. A test holds them to [`MailKind::ALL`] and [`LOCALES`].
//!
//! A body is plain HTML (`h1`, `p`, `ul`, `a`); [`dress`] sets it in
//! `layout.html`, in the site's colours (`src/styles/tokens.css`), with every
//! style inline, as mail programs need. A paragraph that is one link and
//! nothing else is a button; the last, `<small>`, is the footer. A letter that
//! names the companion's release writes `%COMPANION_VERSION%`, never the
//! number (`crate::versions`).
//!
//! The panel gets a letter with its [`Mark`]: which letter, which release
//! wrote it, and its text's fingerprint.

use std::collections::BTreeMap;

use anyhow::{Context as _, anyhow, ensure};

use super::mark::{Mark, fingerprint};
use super::{LOCALES, MailKind};
use crate::versions;

macro_rules! body {
    ($kind:literal, $locale:literal) => {
        (
            $kind,
            $locale,
            include_str!(concat!(
                "../../../mail/listmonk/",
                $kind,
                ".",
                $locale,
                ".html"
            )),
        )
    };
}

/// Every body: kind, locale, HTML.
const BODIES: [(&str, &str, &str); 62] = [
    body!("owner-payment", "en"),
    body!("admin-uninstall-feedback", "en"),
    body!("trial-started", "en"),
    body!("trial-started", "ru"),
    body!("trial-started", "de"),
    body!("trial-started", "es"),
    body!("trial-started", "fr"),
    body!("trial-started", "pt-BR"),
    body!("trial-ending", "en"),
    body!("trial-ending", "ru"),
    body!("trial-ending", "de"),
    body!("trial-ending", "es"),
    body!("trial-ending", "fr"),
    body!("trial-ending", "pt-BR"),
    body!("trial-ended", "en"),
    body!("trial-ended", "ru"),
    body!("trial-ended", "de"),
    body!("trial-ended", "es"),
    body!("trial-ended", "fr"),
    body!("trial-ended", "pt-BR"),
    body!("welcome", "en"),
    body!("welcome", "ru"),
    body!("welcome", "de"),
    body!("welcome", "es"),
    body!("welcome", "fr"),
    body!("welcome", "pt-BR"),
    body!("licence-added", "en"),
    body!("licence-added", "ru"),
    body!("licence-added", "de"),
    body!("licence-added", "es"),
    body!("licence-added", "fr"),
    body!("licence-added", "pt-BR"),
    body!("renewal-reminder", "en"),
    body!("renewal-reminder", "ru"),
    body!("renewal-reminder", "de"),
    body!("renewal-reminder", "es"),
    body!("renewal-reminder", "fr"),
    body!("renewal-reminder", "pt-BR"),
    body!("payment-failed", "en"),
    body!("payment-failed", "ru"),
    body!("payment-failed", "de"),
    body!("payment-failed", "es"),
    body!("payment-failed", "fr"),
    body!("payment-failed", "pt-BR"),
    body!("subscription-cancelled", "en"),
    body!("subscription-cancelled", "ru"),
    body!("subscription-cancelled", "de"),
    body!("subscription-cancelled", "es"),
    body!("subscription-cancelled", "fr"),
    body!("subscription-cancelled", "pt-BR"),
    body!("subscription-ended", "en"),
    body!("subscription-ended", "ru"),
    body!("subscription-ended", "de"),
    body!("subscription-ended", "es"),
    body!("subscription-ended", "fr"),
    body!("subscription-ended", "pt-BR"),
    body!("team-invite", "en"),
    body!("team-invite", "ru"),
    body!("team-invite", "de"),
    body!("team-invite", "es"),
    body!("team-invite", "fr"),
    body!("team-invite", "pt-BR"),
];

/// The subjects, by kind and locale.
const SUBJECTS: &str = include_str!("../../../mail/listmonk/templates.toml");

/// The page every body is set in: `%LANG%`, `%BODY%`, `%FOOT%`.
const LAYOUT: &str = include_str!("../../../mail/listmonk/layout.html");

const FACE: &str = "Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/// What the panel calls each of our letters begins so; the instance has other
/// products' templates too.
pub const NAME_PREFIX: &str = "DevTab.Dev: ";

/// A subject or a body with the companion's release where it is named.
fn fill(text: &str, companion: &str) -> String {
    text.replace("%COMPANION_VERSION%", companion)
}

/// `body` (a file of `mail/listmonk/`) in the layout, its styles inline.
fn dress(body: &str, locale: &str) -> anyhow::Result<String> {
    let (note, rest) = body
        .split_once("<!doctype html>")
        .ok_or_else(|| anyhow!("no doctype"))?;
    let (_, inner) = rest
        .split_once("<body>")
        .ok_or_else(|| anyhow!("no <body>"))?;
    let (inner, foot) = inner
        .split_once("<p><small>")
        .ok_or_else(|| anyhow!("no <small> footer"))?;
    let (foot, _) = foot
        .split_once("</small></p>")
        .ok_or_else(|| anyhow!("the footer has no end"))?;

    let text = format!("font:400 16px/1.6 {FACE};color:#0b0f15;");
    let anchor = "<a class=\"link\" style=\"color:#0e7490;text-decoration:underline;\" href=\"";
    let mut styled = String::new();
    for line in inner.lines().map(str::trim).filter(|l| !l.is_empty()) {
        let button = line
            .strip_prefix("<p><a href=\"")
            .and_then(|l| l.strip_suffix("</a></p>"))
            .filter(|l| !l.contains("<a "));
        let line = match button.and_then(|l| l.split_once("\">")) {
            Some((href, label)) => format!(
                "<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" \
                 style=\"margin:26px 0 20px;\"><tr><td bgcolor=\"#0e7490\" \
                 style=\"border-radius:12px;background-color:#0e7490;\
                 background-image:linear-gradient(135deg,#0e7490,#047857);\">\
                 <a href=\"{href}\" style=\"display:inline-block;padding:13px 24px;\
                 font:600 16px/1.25 {FACE};color:#ffffff;text-decoration:none;\">{label}</a>\
                 </td></tr></table>"
            ),
            None => line
                .replace("<a href=\"", anchor)
                .replace(
                    "<h1>",
                    &format!(
                        "<h1 class=\"text\" style=\"margin:0 0 18px;font:700 25px/1.25 {FACE};\
                         letter-spacing:-0.02em;color:#0b0f15;\">"
                    ),
                )
                .replace(
                    "<p>",
                    &format!("<p class=\"text\" style=\"margin:0 0 16px;{text}\">"),
                )
                .replace("<ul>", "<ul style=\"margin:0 0 16px;padding:0 0 0 22px;\">")
                .replace(
                    "<li>",
                    &format!("<li class=\"text\" style=\"margin:0 0 8px;{text}\">"),
                ),
        };
        styled.push_str(&line);
        styled.push('\n');
    }
    let page = LAYOUT
        .replace("%LANG%", locale)
        .replace("%BODY%", styled.trim_end())
        .replace("%FOOT%", &foot.replace("<a href=\"", anchor));
    Ok(format!("{note}{page}"))
}

/// One template of the instance.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Template {
    pub kind: MailKind,
    pub locale: &'static str,
    /// What the instance calls it: `DevTab.Dev: <kind> (<locale>)`.
    pub name: String,
    pub subject: String,
    /// The letter without its mark.
    pub body: String,
    /// The [`fingerprint`] of the subject and the body.
    pub text: String,
}

impl Template {
    /// `<kind>.<locale>`, as the settings, the mark and the headers name it.
    pub fn key(&self) -> String {
        format!("{}.{}", self.kind, self.locale)
    }

    /// The body as the panel gets it: marked as written by this release.
    pub fn marked(&self) -> String {
        self.marked_as(versions::RELEASE)
    }

    /// The body marked as written by release `version`.
    pub fn marked_as(&self, version: &str) -> String {
        let mark = Mark {
            key: self.key(),
            version: version.to_owned(),
            text: self.text.clone(),
        };
        // `all` refuses a letter without a place for the mark.
        mark.put(&self.body).unwrap_or_else(|| self.body.clone())
    }
}

/// The kind and language of every template: the users' kinds in every
/// language of [`LOCALES`], the operator's in English.
pub fn keys() -> Vec<(MailKind, &'static str)> {
    MailKind::ALL
        .into_iter()
        .flat_map(|kind| LOCALES.into_iter().map(move |locale| (kind, locale)))
        .chain(MailKind::OWNER.into_iter().map(|kind| (kind, LOCALES[0])))
        .collect()
}

/// Every template, in the order of [`keys`].
pub fn all() -> anyhow::Result<Vec<Template>> {
    let subjects: BTreeMap<String, BTreeMap<String, String>> =
        toml::from_str(SUBJECTS).context("mail/listmonk/templates.toml")?;
    let companion = versions::shared()?.companion;
    let mut out = Vec::new();
    for (kind, locale) in keys() {
        let body = BODIES
            .iter()
            .find(|(k, l, _)| *k == kind.as_str() && *l == locale)
            .map(|(_, _, body)| dress(body, locale))
            .ok_or_else(|| anyhow!("no body for {kind}.{locale}"))?
            .with_context(|| format!("mail/listmonk/{kind}.{locale}.html"))?;
        let body = fill(&body, &companion);
        let subject = subjects
            .get(kind.as_str())
            .and_then(|by| by.get(locale))
            .ok_or_else(|| anyhow!("no subject for {kind}.{locale} in templates.toml"))?;
        let subject = fill(subject, &companion);
        let template = Template {
            kind,
            locale,
            name: format!("{NAME_PREFIX}{kind} ({locale})"),
            text: fingerprint(&format!("{kind}.{locale}"), &subject, &body),
            subject,
            body,
        };
        ensure!(
            Mark::take(&template.marked()).0.is_some(),
            "mail/listmonk/layout.html has no place for the mark ({kind}.{locale})"
        );
        out.push(template);
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_kind_has_a_subject_and_a_body_in_every_language() {
        let all = all().unwrap();
        assert_eq!(
            all.len(),
            MailKind::ALL.len() * LOCALES.len() + MailKind::OWNER.len()
        );
        for template in &all {
            assert!(
                template
                    .body
                    .contains(&format!("<html lang=\"{}\">", template.locale))
            );
            assert!(
                !template.body.contains(".Subscriber"),
                "{}: data only",
                template.name
            );
            assert!(!template.subject.is_empty());
            assert!(!template.subject.contains("%COMPANION"));
            // Every piece is dressed, and nothing of the layout's is left over.
            for bare in [
                "<h1>",
                "<p>",
                "<ul>",
                "<li>",
                "<small>",
                "%LANG%",
                "%BODY%",
                "%FOOT%",
                "%COMPANION_VERSION%",
            ] {
                assert!(
                    !template.body.contains(bare),
                    "{}: bare {bare}",
                    template.name
                );
            }
            assert_eq!(
                template
                    .body
                    .matches("linear-gradient(135deg,#0e7490")
                    .count(),
                usize::from(!MailKind::OWNER.contains(&template.kind)),
                "{}: one button, none to the operator",
                template.name
            );
        }
    }

    #[test]
    fn every_letter_carries_its_mark_out_of_sight() {
        for template in all().unwrap() {
            let (mark, body) = Mark::take(&template.marked());
            let mark = mark.expect("a mark");
            assert_eq!(mark.key, template.key());
            assert_eq!(mark.version, versions::RELEASE);
            assert_eq!(mark.text, template.text);
            assert_eq!(body, template.body, "{}: the mark alone", template.name);
            // In the head, before anything a reader sees.
            let marked = template.marked();
            assert!(marked.find("devtab-mail") < marked.find("</head>"));
        }
    }

    #[test]
    fn a_letter_names_the_companion_s_release_from_the_shared_file() {
        assert_eq!(
            fill("Companion %COMPANION_VERSION%", "4.5.6"),
            "Companion 4.5.6"
        );
    }
}
