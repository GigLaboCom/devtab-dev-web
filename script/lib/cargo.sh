# shellcheck shell=bash
#
# Shared by the scripts that run cargo (sourced, not run):
#
#   find_cargo <the calling script's name> || exit 2
#
# Finds cargo on PATH, then in $CARGO_HOME/bin, then in ~/.cargo/bin (rustup's
# default): a shell started without the profile (from an editor, by ssh, by
# another program) often lacks rustup's folder on PATH. A folder found outside
# PATH is put first on PATH, so cargo's subcommands and the toolchain's
# programs come from the same place. Without cargo, says what to do on stderr
# and returns 1.

find_cargo() {
  local who="$1" dir
  command -v cargo >/dev/null 2>&1 && return 0
  if [[ -n "${CARGO_HOME:-}" && -x "$CARGO_HOME/bin/cargo" ]]; then
    dir="$CARGO_HOME/bin"
  elif [[ -n "${HOME:-}" && -x "$HOME/.cargo/bin/cargo" ]]; then
    dir="$HOME/.cargo/bin"
  else
    {
      echo "$who: cargo not found: not on PATH, ${CARGO_HOME:+not in $CARGO_HOME/bin, }not in ~/.cargo/bin."
      echo "Install Rust with rustup (https://rustup.rs). If cargo is installed elsewhere, put its folder on PATH"
      echo "or set CARGO_HOME to the folder that holds bin/cargo."
    } >&2
    return 1
  fi
  PATH="$dir:$PATH"
  export PATH
}
