//! A mail to the admins, sent at once rather than queued: one mail per
//! address, all at the same time, through the configured provider. It is
//! delivered when at least one admin's mail was accepted; none accepted (or
//! no admin, or no provider) is for the caller to answer as a failure, so
//! that the person may try again instead of believing it went.
//!
//! The admins ([`of`]) are the members of the provider's own list, where the
//! deployment names one (`DEVTAB_MAIL_LISTMONK_ADMIN_LIST_ID`), else
//! `DEVTAB_MAIL_ADMINS`, else `DEVTAB_MAIL_OWNER`
//! ([`super::MailSchedule::admins`]). A list that cannot be read, or is
//! empty, is logged and loses no mail: the settings' addresses get it. Each refusal is logged with the kind
//! and the provider's reason, never an address or the data.

use std::sync::Arc;

use serde_json::{Map, Value};
use tokio::task::JoinSet;

use super::{LOCALES, Mail, MailKind, MailSchedule, Mailer};

/// How a mail to the admins went.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Delivery {
    /// The admins asked.
    pub asked: usize,
    /// The mails the provider accepted.
    pub accepted: usize,
}

/// The admins' addresses now: the provider's list, else `schedule`'s.
pub async fn of(mailer: &Arc<dyn Mailer>, schedule: &MailSchedule) -> Vec<String> {
    match mailer.admins().await {
        Ok(None) => {}
        Ok(Some(list)) if !list.is_empty() => return list,
        Ok(Some(_)) => {
            tracing::warn!(
                provider = mailer.name(),
                "the admins' list is empty: the settings' addresses get the mail"
            );
        }
        Err(err) => {
            tracing::warn!(
                provider = mailer.name(),
                error = %err,
                "the admins' list could not be read: the settings' addresses get the mail"
            );
        }
    }
    schedule.admins()
}

/// Sends `kind` with `data` to each of `admins` through `mailer`, in
/// English, with `reply_to` as the `Reply-To` when given.
pub async fn send(
    mailer: &Arc<dyn Mailer>,
    admins: &[String],
    kind: MailKind,
    data: &Map<String, Value>,
    reply_to: Option<&str>,
) -> Delivery {
    let mut sends = JoinSet::new();
    for admin in admins {
        let mailer = Arc::clone(mailer);
        let mail = Mail {
            kind,
            to: admin.clone(),
            locale: LOCALES[0].to_owned(),
            data: data.clone(),
            reply_to: reply_to.map(str::to_owned),
        };
        sends.spawn(async move { mailer.send(&mail).await });
    }
    let mut accepted = 0;
    while let Some(done) = sends.join_next().await {
        match done {
            Ok(Ok(())) => accepted += 1,
            Ok(Err(err)) => {
                tracing::warn!(kind = %kind, provider = mailer.name(), error = %err, "an admin's mail was not accepted");
            }
            Err(err) => {
                tracing::error!(kind = %kind, error = %err, "an admin's mail failed");
            }
        }
    }
    Delivery {
        asked: admins.len(),
        accepted,
    }
}

#[cfg(test)]
mod tests {
    use std::sync::Mutex;

    use super::super::{MailError, MailFuture};
    use super::*;

    /// Refuses the addresses of `refuse`, records the rest.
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
                    return Err(MailError::Permanent("refused".to_owned()));
                }
                self.sent.lock().unwrap().push(mail.clone());
                Ok(())
            })
        }
    }

    #[tokio::test]
    async fn each_admin_gets_one_mail_with_the_reply_to_and_the_accepted_are_counted() {
        let recorder = Arc::new(Recorder {
            refuse: vec!["bob@example.com".to_owned()],
            ..Recorder::default()
        });
        let mailer: Arc<dyn Mailer> = recorder.clone();
        let data: Map<String, Value> = [("usage".to_owned(), "A few days".into())]
            .into_iter()
            .collect();
        let admins = ["ann@example.com".to_owned(), "bob@example.com".to_owned()];
        let delivery = send(
            &mailer,
            &admins,
            MailKind::AdminUninstallFeedback,
            &data,
            Some("writer@example.com"),
        )
        .await;
        assert_eq!(
            delivery,
            Delivery {
                asked: 2,
                accepted: 1
            }
        );
        let sent = recorder.sent.lock().unwrap().clone();
        assert_eq!(sent.len(), 1);
        assert_eq!(sent[0].to, "ann@example.com");
        assert_eq!(sent[0].locale, "en");
        assert_eq!(sent[0].kind, MailKind::AdminUninstallFeedback);
        assert_eq!(sent[0].reply_to.as_deref(), Some("writer@example.com"));
        assert_eq!(sent[0].data, data);

        let none = send(&mailer, &[], MailKind::AdminUninstallFeedback, &data, None).await;
        assert_eq!(
            none,
            Delivery {
                asked: 0,
                accepted: 0
            }
        );
    }
}
