//! `POST /v1/relink`: an installation whose licence ended asks, with its
//! secret, for the account's licence now — the "activation principle": an
//! extension once connected to an account (or activated with a key of that
//! account's licence) picks up the account's next licence on its own normal
//! check, without the person handing anything over again.
//!
//! The account is the licence's owner. The installation must prove itself
//! exactly as for `/v1/refresh` (licence, installation, secret); then it is
//! the activation the site's connect makes for the owner
//! ([`activate::activate_for_user`]), for the same installation id: the
//! licence this installation is already active on, else the longest-running
//! usable one with a free seat. The old installation row stays as it is.

use super::activate::{self, Activated};
use super::secret;
use crate::http::error::AppError;
use crate::state::AppState;
use crate::store::{installations, licences};

/// The account's usable licence for `inst`, or why not: `not-found` for an
/// installation that does not prove itself or a licence without an owner,
/// then the refusals of [`activate::activate_for_user`] (`no-licence`,
/// `seat-limit`, …).
pub async fn relink(
    state: &AppState,
    lid: &str,
    inst: &str,
    secret_text: &str,
) -> Result<Activated, AppError> {
    let owner = {
        let mut conn = state.store.pool().acquire().await?;
        let Some(licence) = licences::find_by_lid(&mut *conn, lid).await? else {
            return Err(AppError::NotFound);
        };
        let Some(installation) = installations::find(&mut *conn, licence.id, inst).await? else {
            return Err(AppError::NotFound);
        };
        if !secret::matches(secret_text, &installation.secret_hash) {
            return Err(AppError::NotFound);
        }
        licence.user_id.ok_or(AppError::NotFound)?
    };
    activate::activate_for_user(state, owner, inst, None).await
}
