//! The versions the API names, each written in one place and only read here.
//!
//! - **Its own release** is its tag, `api-v0.1.0`: the image's build passes
//!   it as `DEVTAB_BUILD_VERSION` and the commit as `DEVTAB_BUILD_SHA`
//!   (`api/Dockerfile`, `.github/workflows/api-image.yml`). `Cargo.toml` says
//!   `0.0.0`, as the site's `package.json` does: a number there would be a
//!   second place, and would fall behind the tags.
//! - **The companion's release** is `companion` in `config/versions.json`,
//!   the same file the site's download links read (`src/lib/companion.ts`). A
//!   letter names it `%COMPANION_VERSION%` ([`crate::mail::templates`]).

use anyhow::Context as _;
use serde::Deserialize;

/// What a build without a tag calls its release and its commit.
const UNRELEASED: &str = "dev";

const fn given(value: Option<&'static str>) -> &'static str {
    match value {
        Some(value) if !value.is_empty() => value,
        _ => UNRELEASED,
    }
}

/// The API's release, `0.1.0`; `dev` in a build that is not one.
pub const RELEASE: &str = given(option_env!("DEVTAB_BUILD_VERSION"));

/// The commit the release was built from; `dev` in a build that is not one.
pub const COMMIT: &str = given(option_env!("DEVTAB_BUILD_SHA"));

/// How the API names itself to the services it calls: `devtab-api/0.1.0`.
pub fn user_agent() -> String {
    format!("devtab-api/{RELEASE}")
}

/// `config/versions.json`, the versions the API shares with the site.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Versions {
    #[serde(rename = "$comment")]
    _comment: String,
    /// The companion's release the site offers.
    pub companion: String,
}

/// The shared versions, built into the binary.
pub fn shared() -> anyhow::Result<Versions> {
    serde_json::from_str(include_str!("../../config/versions.json")).context("config/versions.json")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_build_without_a_tag_says_so() {
        assert_eq!(given(Some("0.1.0")), "0.1.0");
        assert_eq!(given(Some("")), "dev");
        assert_eq!(given(None), "dev");
        assert_eq!(user_agent(), format!("devtab-api/{RELEASE}"));
        assert_eq!(env!("CARGO_PKG_VERSION"), "0.0.0", "the release is the tag");
    }

    #[test]
    fn the_shared_versions_are_three_numbers() {
        let companion = shared().unwrap().companion;
        let numbers: Vec<&str> = companion.split('.').collect();
        assert_eq!(numbers.len(), 3, "{companion}");
        assert!(numbers.iter().all(|n| n.parse::<u32>().is_ok()));
    }
}
