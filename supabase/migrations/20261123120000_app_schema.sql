-- Schema `app` holds every application table. Only the API role reads and
-- writes it; nobody else gets any privilege on it. It is not exposed through
-- Supabase's Data API (supabase/config.toml, [api] schemas), and the Data API
-- roles `anon`, `authenticated` and `service_role` get nothing in it either:
-- the browser's key is public, so every read and write goes through the API.
-- Migrations run as the database owner (`postgres`) and only ever go forward.

CREATE SCHEMA IF NOT EXISTS app;

REVOKE ALL ON SCHEMA app FROM public, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA app REVOKE ALL ON TABLES FROM public, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA app REVOKE ALL ON SEQUENCES FROM public, anon, authenticated, service_role;
-- A per-schema default cannot take away the global EXECUTE that public has on
-- new functions, so every function in `app` also revokes it itself.
ALTER DEFAULT PRIVILEGES IN SCHEMA app REVOKE ALL ON FUNCTIONS FROM public, anon, authenticated, service_role;

-- Shared trigger function for tables with an `updated_at` column.
CREATE FUNCTION app.set_updated_at() RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
begin
  new.updated_at := now();
  return new;
end;
$$;
REVOKE EXECUTE ON FUNCTION app.set_updated_at() FROM public, anon, authenticated, service_role;

-- The role the API connects as, directly to Postgres. Created without a
-- password: each environment sets its own outside the repository (locally
-- script/db-up generates one into the ignored .state/).
-- BYPASSRLS because the API is the only reader and writer and does its own
-- authorisation; row level security on every table stays a second line.
DO $$
begin
  if not exists (select 1 from pg_roles where rolname = 'devtab_api') then
    create role devtab_api login bypassrls;
  end if;
  -- Postgres 16+ does not let the creator `set role` to a new role by default;
  -- the migration owner gets it so that tests and administrators can act as
  -- the API role inside a transaction.
  execute format('grant devtab_api to %I', current_user);
end
$$;

GRANT USAGE ON SCHEMA app TO devtab_api;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA app TO devtab_api;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA app TO devtab_api;
GRANT EXECUTE ON FUNCTION app.set_updated_at() TO devtab_api;
ALTER DEFAULT PRIVILEGES IN SCHEMA app GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO devtab_api;
ALTER DEFAULT PRIVILEGES IN SCHEMA app GRANT USAGE, SELECT ON SEQUENCES TO devtab_api;
