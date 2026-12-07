//! The skeletons of the mails' templates, `mail/listmonk/`, built into the
//! binary so that `admin mail templates` uploads them from the server without
//! the repository: a body for each kind and language, and the subjects in
//! `templates.toml`. A test holds them to [`MailKind::ALL`] and [`LOCALES`].

use std::collections::BTreeMap;

use anyhow::{Context as _, anyhow};

use super::{LOCALES, MailKind};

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
const BODIES: [(&str, &str, &str); 61] = [
    body!("owner-payment", "en"),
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

/// One template of the instance.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Template {
    pub kind: MailKind,
    pub locale: &'static str,
    /// What the instance calls it: `DevTab.Dev: <kind> (<locale>)`.
    pub name: String,
    pub subject: String,
    pub body: &'static str,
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
    let mut out = Vec::new();
    for (kind, locale) in keys() {
        let body = BODIES
            .iter()
            .find(|(k, l, _)| *k == kind.as_str() && *l == locale)
            .map(|(_, _, body)| *body)
            .ok_or_else(|| anyhow!("no body for {kind}.{locale}"))?;
        let subject = subjects
            .get(kind.as_str())
            .and_then(|by| by.get(locale))
            .ok_or_else(|| anyhow!("no subject for {kind}.{locale} in templates.toml"))?;
        out.push(Template {
            kind,
            locale,
            name: format!("DevTab.Dev: {kind} ({locale})"),
            subject: subject.clone(),
            body,
        });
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
        }
    }
}
