#!/bin/sh
#
# The migrations image's entry point (Dockerfile.migrations), run by the
# cluster before every rollout of the API: applies the migrations of
# supabase/migrations/ that the database does not have yet, recorded in
# supabase_migrations.schema_migrations as the CLI does locally, then gives
# the API role devtab_api the password of the API's own database URL, so that
# the role and the API's secret never disagree and nobody sets it by hand.
#
#   DEVTAB_MIGRATION_DATABASE_URL  the owner (postgres.<ref>), session pooler
#                                  5432 or a direct connection, percent-encoded
#   DEVTAB_DATABASE_URL            the API's URL (devtab_api.<ref>:<password>@…)
#
# Idempotent: with nothing new it applies nothing and sets the same password.
# Neither URL is ever printed.

set -eu

: "${DEVTAB_MIGRATION_DATABASE_URL:?DEVTAB_MIGRATION_DATABASE_URL is required}"
: "${DEVTAB_DATABASE_URL:?DEVTAB_DATABASE_URL is required}"

export SUPABASE_TELEMETRY_DISABLED=1 DO_NOT_TRACK=1

supabase --workdir /app db push --db-url "$DEVTAB_MIGRATION_DATABASE_URL" --include-all --yes

# The password between "devtab_api…:" and "@", percent-decoded.
userinfo="${DEVTAB_DATABASE_URL#*://}"
userinfo="${userinfo%%@*}"
case "$userinfo" in
  devtab_api*:*) ;;
  *) echo "migrate: DEVTAB_DATABASE_URL is not devtab_api's URL with a password" >&2; exit 1 ;;
esac
encoded="${userinfo#*:}"
password="$(printf '%b' "$(printf '%s' "$encoded" | sed 's/%\([0-9A-Fa-f][0-9A-Fa-f]\)/\\x\1/g')")"
[ -n "$password" ] || { echo "migrate: the API's URL has an empty password" >&2; exit 1; }

# On stdin as a psql variable, quoted by psql (:'pw'): never in argv or logs.
printf '%s\n' "\\set pw '$(printf '%s' "$password" | sed "s/'/''/g")'" \
  "select format('alter role devtab_api password %L', :'pw') \\gexec" |
  psql "$DEVTAB_MIGRATION_DATABASE_URL" -X -q -v ON_ERROR_STOP=1 >/dev/null
echo "migrate: migrations applied; devtab_api's password set from the API's URL"
