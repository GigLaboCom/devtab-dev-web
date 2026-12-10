-- Licences, the installations of the extension that use them, the customers
-- of a payment provider who own them, the queue of side effects and the
-- record of administrators' actions.
--
-- Nothing here identifies a person beyond the user id: a licence key and an
-- installation secret are stored only as SHA-256 hashes, an installation id
-- is random and tied to neither a person nor a device, and no IP address is
-- kept anywhere. Row level security is on with no policies on every table.

-- A user as the customer of a payment provider. Created from a verified
-- provider event; the provider's customer id is a pseudonym.
CREATE TABLE app.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Null once the user's account is deleted.
  user_id uuid REFERENCES app.users(id) ON DELETE SET NULL,
  provider text NOT NULL,
  provider_customer_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- When the account was deleted and the row lost its user.
  detached_at timestamptz,
  UNIQUE (user_id, provider),
  UNIQUE (provider, provider_customer_id)
);

CREATE TABLE app.licences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- The licence id in tokens and in the extension's requests: 16 random
  -- bytes in Crockford base32, no time and no order in it.
  lid text NOT NULL UNIQUE CHECK (lid ~ '^lic_[0-9A-HJKMNP-TV-Z]{26}$'),
  -- The owner; null for a complimentary licence issued to nobody, and after
  -- the owner's account is deleted.
  user_id uuid REFERENCES app.users(id) ON DELETE SET NULL,
  customer_id uuid REFERENCES app.customers(id),
  plan_id text NOT NULL REFERENCES app.plans(id),
  kind text NOT NULL CHECK (kind IN ('subscription', 'one_time', 'complimentary')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended', 'revoked')),
  revoke_reason text CHECK (revoke_reason IN ('refund', 'key-blocked')),
  -- Installations allowed, copied from the plan when the licence is issued.
  seats integer NOT NULL CHECK (seats BETWEEN 1 AND 100),
  -- A subscription: the end of the paid period. A complimentary licence: its
  -- end, or null for none. A one-time purchase: null.
  paid_until timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT FALSE,
  provider text,
  provider_subscription_id text,
  provider_order_id text,
  -- SHA-256 of the canonical licence key; the key itself is never stored.
  key_hash bytea NOT NULL UNIQUE CHECK (octet_length(key_hash) = 32),
  -- The key's last four characters, so that a person recognises it.
  key_hint text NOT NULL CHECK (key_hint ~ '^[0-9A-HJKMNP-TV-Z]{4}$'),
  -- Grows each time the key is replaced.
  key_version integer NOT NULL DEFAULT 1 CHECK (key_version > 0),
  key_blocked_at timestamptz,
  -- An administrator's note; never personal data.
  note text CHECK (char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  revoked_at timestamptz,
  CHECK ((status = 'revoked') = (revoke_reason IS NOT NULL)),
  CHECK (kind = 'complimentary' OR customer_id IS NOT NULL),
  UNIQUE (provider, provider_subscription_id),
  UNIQUE (provider, provider_order_id)
);
CREATE INDEX licences_user_id_idx ON app.licences (user_id);
CREATE INDEX licences_customer_id_idx ON app.licences (customer_id);
CREATE INDEX licences_status_paid_until_idx ON app.licences (status, paid_until);

-- One installation of the extension (one profile of one browser) in a
-- licence. `inst` is random, made by the extension.
CREATE TABLE app.installations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  licence_id uuid NOT NULL REFERENCES app.licences(id) ON DELETE CASCADE,
  inst text NOT NULL CHECK (inst ~ '^[A-Za-z0-9_-]{22}$'),
  -- SHA-256 of the installation's secret; the secret itself is never stored.
  secret_hash bytea NOT NULL CHECK (octet_length(secret_hash) = 32),
  status text NOT NULL CHECK (status IN ('active', 'released', 'deactivated')),
  released_reason text CHECK (released_reason IN ('inactive', 'manual', 'admin')),
  -- The last time the installation took a seat.
  activated_at timestamptz NOT NULL,
  last_seen_at timestamptz NOT NULL,
  released_at timestamptz,
  UNIQUE (licence_id, inst),
  CHECK ((status = 'released') = (released_reason IS NOT NULL))
);
CREATE INDEX installations_active_licence_idx ON app.installations (licence_id)
  WHERE status = 'active';
CREATE INDEX installations_active_last_seen_idx ON app.installations (last_seen_at)
  WHERE status = 'active';

-- Side effects to run later (an outbox). The payload holds record ids only:
-- never an e-mail address and never a key.
CREATE TABLE app.jobs (
  id bigserial PRIMARY KEY,
  kind text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  run_at timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0,
  last_error text,
  done_at timestamptz
);
CREATE INDEX jobs_due_idx ON app.jobs (run_at) WHERE done_at IS NULL;

-- Every change an administrator makes through `devtab-api admin`.
CREATE TABLE app.admin_audit (
  id bigserial PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  -- The machine's user name the command ran as.
  actor text NOT NULL,
  action text NOT NULL,
  licence_id uuid REFERENCES app.licences(id) ON DELETE SET NULL,
  -- Never personal data.
  details jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX admin_audit_licence_idx ON app.admin_audit (licence_id, at);

CREATE TRIGGER customers_set_updated_at BEFORE UPDATE ON app.customers
  FOR EACH ROW EXECUTE FUNCTION app.set_updated_at();
CREATE TRIGGER licences_set_updated_at BEFORE UPDATE ON app.licences
  FOR EACH ROW EXECUTE FUNCTION app.set_updated_at();

ALTER TABLE app.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.licences ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.installations ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.admin_audit ENABLE ROW LEVEL SECURITY;

-- The record of administrators' actions only grows.
REVOKE UPDATE, DELETE, TRUNCATE ON app.admin_audit FROM devtab_api;
