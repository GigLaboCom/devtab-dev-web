//! The letters in the mail provider's panel against this release's
//! ([`templates`]): each letter's [`Standing`], what differs, and what
//! `admin mail templates --apply` may write. Somebody's edit in the panel is
//! never written over unless `--overwrite` says so.
//!
//! The panel's copy carries a [`Mark`] with the fingerprint of the text we
//! wrote. The copy's own fingerprint, counted again, tells the two changes
//! apart: it is still the mark's when nobody touched the copy, and then a
//! difference from ours is our change; it is not when somebody did. A copy
//! without a mark (loaded before there were marks, or made by hand) that is
//! not our text may be either, so it is kept and shown.
//!
//! `serve` compares them once at its start ([`log_standing`]): a release whose
//! letters nobody loaded says so in the log.

use std::collections::BTreeMap;

use super::listmonk::{Listmonk, ListmonkSettings};
use super::mark::{Mark, fingerprint};
use super::templates::{self, Template};

/// A letter as the panel has it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Stored {
    pub id: i64,
    pub subject: String,
    pub body: String,
}

/// How the panel's copy of a letter stands to ours.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Standing {
    /// The panel has no such letter.
    Missing,
    /// Ours, with its mark.
    UpToDate,
    /// Our text, without a mark or with an older one.
    Unmarked,
    /// As we wrote it, and our text has changed since.
    Changed,
    /// Not as we wrote it: edited in the panel.
    Edited,
    /// Not our text, and no mark to say who changed it.
    Unknown,
}

impl Standing {
    /// Whether `--apply` writes the letter.
    pub fn is_written(self, overwrite: bool) -> bool {
        match self {
            Self::Missing | Self::Unmarked | Self::Changed => true,
            Self::Edited | Self::Unknown => overwrite,
            Self::UpToDate => false,
        }
    }

    /// What the command says of the letter: done, or what it would do.
    pub fn verb(self, apply: bool, overwrite: bool) -> &'static str {
        match (self, apply) {
            (Self::UpToDate, _) => "up to date",
            (Self::Missing, false) => "would create",
            (Self::Missing, true) => "created",
            (Self::Unmarked, false) => "would mark",
            (Self::Unmarked, true) => "marked",
            (Self::Changed, false) => "would update",
            (Self::Changed, true) => "updated",
            (Self::Edited, _) if !overwrite => "edited, kept",
            (Self::Unknown, _) if !overwrite => "differs, kept",
            (Self::Edited | Self::Unknown, false) => "would overwrite",
            (Self::Edited | Self::Unknown, true) => "overwrote",
        }
    }
}

/// One of our letters and the panel's copy of it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Letter {
    pub template: Template,
    /// The copy's id in the panel; none: [`Standing::Missing`].
    pub id: Option<i64>,
    pub standing: Standing,
    /// The release that wrote the copy, from its mark.
    pub written_by: Option<String>,
    /// The copy's subject and body, the mark taken out.
    stored: Option<(String, String)>,
}

impl Letter {
    pub fn new(template: Template, stored: Option<Stored>) -> Self {
        let Some(Stored { id, subject, body }) = stored else {
            return Self {
                template,
                id: None,
                standing: Standing::Missing,
                written_by: None,
                stored: None,
            };
        };
        let (mark, body) = Mark::take(&body);
        let text = fingerprint(&template.key(), &subject, &body);
        let ours = text == template.text;
        let standing = match &mark {
            Some(mark) if mark.text == text && mark.key == template.key() => {
                if ours {
                    Standing::UpToDate
                } else {
                    Standing::Changed
                }
            }
            _ if ours => Standing::Unmarked,
            Some(_) => Standing::Edited,
            None => Standing::Unknown,
        };
        Self {
            template,
            id: Some(id),
            standing,
            written_by: mark.map(|mark| mark.version),
            stored: Some((subject, body)),
        }
    }

    /// Why the letter stands as it does, for a person.
    pub fn why(&self) -> String {
        let by = self.written_by.as_deref().unwrap_or("?");
        match self.standing {
            Standing::Missing => "not in the panel".to_owned(),
            Standing::UpToDate => format!("text {}, written by {by}", self.template.text),
            Standing::Unmarked => "our text, without its mark".to_owned(),
            Standing::Changed => format!("our text has changed since {by} wrote it"),
            Standing::Edited => format!("edited in the panel after {by} wrote it"),
            Standing::Unknown => {
                "no mark and not our text: edited in the panel, or ours has changed since"
                    .to_owned()
            }
        }
    }

    /// The lines that differ: `- ` the panel's, `+ ` ours.
    pub fn difference(&self) -> Vec<String> {
        let Some((subject, body)) = &self.stored else {
            return Vec::new();
        };
        let page = |subject: &str, body: &str| format!("Subject: {subject}\n{body}");
        difference(
            &page(subject, body),
            &page(&self.template.subject, &self.template.body),
        )
    }
}

/// Every letter of this release and the panel's copy of it, by name, in the
/// order of [`templates::keys`].
pub fn compare(mut stored: BTreeMap<String, Stored>) -> anyhow::Result<Vec<Letter>> {
    Ok(templates::all()?
        .into_iter()
        .map(|template| {
            let copy = stored.remove(&template.name);
            Letter::new(template, copy)
        })
        .collect())
}

/// The lines only `old` has (`- `) and only `new` has (`+ `), in their order:
/// what is left of the two beside their longest common run of lines. For
/// texts of a letter's size.
fn difference(old: &str, new: &str) -> Vec<String> {
    let old: Vec<&str> = old.lines().collect();
    let new: Vec<&str> = new.lines().collect();
    // common[i][j]: how many lines old[i..] and new[j..] share, in order.
    let mut common = vec![vec![0_usize; new.len() + 1]; old.len() + 1];
    for i in (0..old.len()).rev() {
        for j in (0..new.len()).rev() {
            common[i][j] = if old[i] == new[j] {
                common[i + 1][j + 1] + 1
            } else {
                common[i + 1][j].max(common[i][j + 1])
            };
        }
    }
    let (mut i, mut j) = (0, 0);
    let mut out = Vec::new();
    while i < old.len() || j < new.len() {
        if i < old.len() && j < new.len() && old[i] == new[j] {
            i += 1;
            j += 1;
        } else if j == new.len() || (i < old.len() && common[i + 1][j] >= common[i][j + 1]) {
            out.push(format!("- {}", old[i]));
            i += 1;
        } else {
            out.push(format!("+ {}", new[j]));
            j += 1;
        }
    }
    out
}

/// The keys of the letters `settings` sends with another template than the
/// one of the letter's name: the letters compared are then not those sent.
pub fn sent_with_another(settings: &ListmonkSettings, letters: &[Letter]) -> Vec<String> {
    letters
        .iter()
        .filter_map(|letter| {
            let key = letter.template.key();
            let sent = settings.templates.get(&key)?;
            (Some(*sent) != letter.id).then_some(key)
        })
        .collect()
}

/// Compares the panel's letters with this release's and says in the log which
/// are not: `serve` runs it beside its start, which it neither delays nor
/// stops.
pub async fn log_standing(settings: ListmonkSettings) {
    let letters = async {
        let stored = Listmonk::connect(&settings)?.tx_templates().await?;
        compare(stored)
    };
    let letters = match letters.await {
        Ok(letters) => letters,
        Err(err) => {
            tracing::warn!("mail: the letters in listmonk were not compared: {err:#}");
            return;
        }
    };
    let keys = |of: &[Standing]| {
        letters
            .iter()
            .filter(|letter| of.contains(&letter.standing))
            .map(|letter| letter.template.key())
            .collect::<Vec<_>>()
            .join(",")
    };
    let stale = keys(&[Standing::Missing, Standing::Unmarked, Standing::Changed]);
    let edited = keys(&[Standing::Edited, Standing::Unknown]);
    let sent_with_another = sent_with_another(&settings, &letters).join(",");
    if stale.is_empty() && edited.is_empty() && sent_with_another.is_empty() {
        tracing::info!("mail: the letters in listmonk are this release's");
    } else {
        tracing::warn!(
            stale,
            edited,
            sent_with_another,
            "mail: letters in listmonk are not this release's; `devtab-api admin mail templates` \
             says why"
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ours() -> Template {
        templates::all().unwrap().remove(0)
    }

    /// The panel's copy of `template` as release `version` wrote it.
    fn written(template: &Template, version: &str) -> Stored {
        Stored {
            id: 7,
            subject: template.subject.clone(),
            body: template.marked_as(version),
        }
    }

    /// Ours, before its text changed.
    fn earlier() -> Template {
        let mut template = ours();
        template.body = template
            .body
            .replace("  </body>", "  <p>gone</p>\n  </body>");
        template.text = fingerprint(&template.key(), &template.subject, &template.body);
        template
    }

    fn standing(stored: Stored) -> Standing {
        Letter::new(ours(), Some(stored)).standing
    }

    #[test]
    fn a_letter_s_standing_is_told_from_its_mark_and_its_text() {
        let ours = ours();
        assert_eq!(Letter::new(ours.clone(), None).standing, Standing::Missing);
        // The release alone changes nothing.
        assert_eq!(standing(written(&ours, "0.0.1")), Standing::UpToDate);
        assert_eq!(standing(written(&earlier(), "0.0.1")), Standing::Changed);

        let bare = Stored {
            body: ours.body.clone(),
            ..written(&ours, "0.0.1")
        };
        assert_eq!(standing(bare.clone()), Standing::Unmarked);
        let bare_other = Stored {
            subject: "Another subject".to_owned(),
            ..bare
        };
        assert_eq!(standing(bare_other), Standing::Unknown);
    }

    #[test]
    fn an_edit_in_the_panel_is_seen_in_the_subject_as_in_the_body() {
        let ours = ours();
        for template in [&ours, &earlier()] {
            let copy = written(template, "0.0.1");
            let subject = Stored {
                subject: format!("{}!", copy.subject),
                ..copy.clone()
            };
            let body = Stored {
                body: copy.body.replacen("DevTab.Dev", "DevTab", 1),
                ..copy
            };
            assert_eq!(standing(subject), Standing::Edited);
            assert_eq!(standing(body), Standing::Edited);
        }
        // Another letter's text and mark, pasted here, is an edit too.
        let other = templates::all().unwrap().remove(1);
        assert_eq!(standing(written(&other, "0.0.1")), Standing::Edited);
        // Brought to our text by hand: nothing is lost by marking it.
        let by_hand = Stored {
            body: written(&ours, "0.0.1")
                .body
                .replace(&ours.text, "0000000000000000"),
            ..written(&ours, "0.0.1")
        };
        assert_eq!(standing(by_hand), Standing::Unmarked);
    }

    #[test]
    fn only_an_explicit_word_writes_over_an_edit() {
        use Standing::{Changed, Edited, Missing, Unknown, Unmarked, UpToDate};
        for standing in [Missing, Unmarked, Changed] {
            assert!(standing.is_written(false) && standing.is_written(true));
        }
        for standing in [Edited, Unknown] {
            assert!(!standing.is_written(false) && standing.is_written(true));
            assert!(standing.verb(true, false).ends_with("kept"));
        }
        assert!(!UpToDate.is_written(true));
    }

    #[test]
    fn a_difference_is_the_lines_of_each_side_alone() {
        assert_eq!(
            difference("a\nb\nc\nd", "a\nB\nc\nd\ne"),
            ["- b", "+ B", "+ e"]
        );
        assert!(difference("a\nb", "a\nb").is_empty());
        assert_eq!(difference("", "a"), ["+ a"]);
        let letter = Letter::new(ours(), Some(written(&earlier(), "0.0.1")));
        assert_eq!(letter.difference(), ["-   <p>gone</p>"]);
    }
}
