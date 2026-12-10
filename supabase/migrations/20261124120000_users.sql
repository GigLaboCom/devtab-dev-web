-- One row in app.users per Supabase Auth user (`auth.users`), with the same
-- id (the `sub` of a sign-in token). The e-mail address, sign-in identities
-- and sessions stay in Supabase Auth's tables; app keeps no copy of them.
--
-- A trigger on `auth.users` creates the row; the same idempotent function
-- runs once over the users that already exist. The API role cannot read
-- `auth`: the two lookups by e-mail address it needs (the key e-mail, the
-- admin commands) go through two security definer functions below.
-- Row level security is on with no policies, like every table in `app`.

CREATE TABLE app.users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'blocked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER users_set_updated_at BEFORE UPDATE ON app.users
  FOR EACH ROW EXECUTE FUNCTION app.set_updated_at();

ALTER TABLE app.users ENABLE ROW LEVEL SECURITY;

-- Creates the user's row. Idempotent, so the trigger and the backfill share it.
CREATE FUNCTION app.provision_user(p_id uuid) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
begin
  insert into app.users (id) values (p_id)
  on conflict (id) do nothing;
end;
$$;
REVOKE EXECUTE ON FUNCTION app.provision_user(uuid) FROM public, anon, authenticated, service_role;

CREATE FUNCTION app.on_auth_user_created() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
begin
  perform app.provision_user(new.id);
  return new;
end;
$$;
REVOKE EXECUTE ON FUNCTION app.on_auth_user_created() FROM public, anon, authenticated, service_role;

CREATE TRIGGER app_on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION app.on_auth_user_created();

-- Users who signed up before this migration.
DO $$
begin
  perform app.provision_user(u.id) from auth.users u;
end
$$;

-- The e-mail address of a user, for the API role, which cannot read `auth`.
-- plpgsql, so that the body is checked when it runs rather than when it is
-- created: Supabase Auth owns `auth.users` and may change it.
CREATE FUNCTION app.user_email(p_id uuid) RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
begin
  return (select u.email from auth.users u where u.id = p_id);
end;
$$;
REVOKE EXECUTE ON FUNCTION app.user_email(uuid) FROM public, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION app.user_email(uuid) TO devtab_api;

-- The user with this e-mail address (case and surrounding spaces ignored),
-- or null.
CREATE FUNCTION app.user_id_by_email(p_email text) RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
begin
  return (
    select u.id from auth.users u
    where lower(u.email) = lower(btrim(p_email))
    order by u.created_at, u.id
    limit 1
  );
end;
$$;
REVOKE EXECUTE ON FUNCTION app.user_id_by_email(text) FROM public, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION app.user_id_by_email(text) TO devtab_api;
