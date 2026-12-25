//! The mark of a letter: which letter it is, which release of the API wrote
//! it into the mail provider's panel, and the fingerprint of its text. It is
//! one line of the letter's `<head>`, which no mail program shows:
//!
//! ```html
//! <meta name="devtab-mail" content="welcome.en; version=0.1.0; text=1f2e3d4c5b6a7988">
//! ```
//!
//! A mark is made by the API and never written by hand. The panel's copy
//! carries it, so `admin mail templates` tells a letter we changed from one
//! somebody edited in the panel ([`super::panel`]), and every mail made of
//! that copy carries it too. The fingerprint covers the letter's key, its
//! subject and its body without the mark: a new release alone changes no
//! fingerprint, so an unchanged letter is not written again and its mark goes
//! on naming the release that wrote it.

use std::fmt::Write as _;

use sha2::{Digest as _, Sha256};

/// The line's beginning; its end is [`CLOSE`].
const OPEN: &str = "<meta name=\"devtab-mail\" content=\"";
const CLOSE: &str = "\">";

/// The line of `layout.html` the mark follows.
const ANCHOR: &str = "<meta charset=\"utf-8\">\n";

/// How many hexadecimal digits of the SHA-256 a fingerprint keeps.
const DIGITS: usize = 16;

/// The fingerprint of letter `key` (`welcome.en`): its key, subject and body
/// (without a mark), so a text pasted into another letter is not taken for
/// that letter's own.
pub fn fingerprint(key: &str, subject: &str, body: &str) -> String {
    let digest = Sha256::digest(format!("{key}\n{subject}\n{body}").as_bytes());
    let mut text = String::with_capacity(DIGITS);
    for byte in digest.iter().take(DIGITS / 2) {
        let _ = write!(text, "{byte:02x}");
    }
    text
}

/// What a mark says.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Mark {
    /// `<kind>.<locale>`.
    pub key: String,
    /// The release of the API that wrote the letter into the panel.
    pub version: String,
    /// The [`fingerprint`] of the letter it wrote.
    pub text: String,
}

impl Mark {
    /// `body` with the mark in its head; `None` when the body has no place
    /// for it (no `<meta charset="utf-8">` line).
    pub fn put(&self, body: &str) -> Option<String> {
        let (before, after) = body.split_once(ANCHOR)?;
        let Self { key, version, text } = self;
        Some(format!(
            "{before}{ANCHOR}    {OPEN}{key}; version={version}; text={text}{CLOSE}\n{after}"
        ))
    }

    /// The mark of `body` and the body without the mark's line; no mark, or
    /// one that does not read as ours, leaves the body as it is.
    pub fn take(body: &str) -> (Option<Self>, String) {
        let Some(at) = body.find(OPEN) else {
            return (None, body.to_owned());
        };
        let start = body[..at].rfind('\n').map_or(0, |line| line + 1);
        let end = body[at..].find('\n').map_or(body.len(), |n| at + n + 1);
        match Self::read(&body[at + OPEN.len()..end]) {
            Some(mark) => (Some(mark), format!("{}{}", &body[..start], &body[end..])),
            None => (None, body.to_owned()),
        }
    }

    fn read(rest: &str) -> Option<Self> {
        let (content, _) = rest.split_once(CLOSE)?;
        let mut parts = content.split("; ");
        let mark = Self {
            key: parts.next()?.to_owned(),
            version: parts.next()?.strip_prefix("version=")?.to_owned(),
            text: parts.next()?.strip_prefix("text=")?.to_owned(),
        };
        parts.next().is_none().then_some(mark)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const BODY: &str = "<head>\n    <meta charset=\"utf-8\">\n    <title>x</title>\n</head>\n";

    fn mark(version: &str) -> Mark {
        Mark {
            key: "welcome.en".to_owned(),
            version: version.to_owned(),
            text: fingerprint("welcome.en", "Hello", BODY),
        }
    }

    #[test]
    fn a_mark_comes_back_from_the_body_it_was_put_in_and_leaves_it_as_it_was() {
        let marked = mark("0.1.0").put(BODY).unwrap();
        assert_eq!(marked.lines().count(), BODY.lines().count() + 1);
        assert!(marked.contains(
            "\n    <meta name=\"devtab-mail\" content=\"welcome.en; version=0.1.0; text="
        ));
        assert_eq!(Mark::take(&marked), (Some(mark("0.1.0")), BODY.to_owned()));
        assert_eq!(Mark::take(BODY), (None, BODY.to_owned()));
        assert!(mark("0.1.0").put("<p>no head</p>").is_none());
    }

    #[test]
    fn a_line_that_does_not_read_as_a_mark_is_text() {
        for content in [
            "",
            "welcome.en",
            "welcome.en; text=ab; version=1",
            "welcome.en; version=1; text=ab; more=1",
        ] {
            let body = format!("<head>\n{OPEN}{content}{CLOSE}\n</head>\n");
            assert_eq!(Mark::take(&body), (None, body.clone()), "{content}");
        }
        let cut = format!("<head>{OPEN}welcome.en; version=1");
        assert_eq!(Mark::take(&cut), (None, cut.clone()));
    }

    #[test]
    fn a_fingerprint_is_the_text_s_and_not_the_release_s() {
        let one = fingerprint("welcome.en", "Hello", BODY);
        assert_eq!(one.len(), DIGITS);
        assert!(one.bytes().all(|b| b.is_ascii_hexdigit()));
        let (_, older) = Mark::take(&mark("0.1.0").put(BODY).unwrap());
        let (_, newer) = Mark::take(&mark("0.2.0").put(BODY).unwrap());
        assert_eq!(fingerprint("welcome.en", "Hello", &older), one);
        assert_eq!(fingerprint("welcome.en", "Hello", &newer), one);
        assert_ne!(fingerprint("welcome.ru", "Hello", BODY), one);
        assert_ne!(fingerprint("welcome.en", "Hello!", BODY), one);
        assert_ne!(fingerprint("welcome.en", "Hello", "other"), one);
    }
}
