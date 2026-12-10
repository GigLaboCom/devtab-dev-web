-- The plans a licence is issued on. `devtab-api admin plans sync` writes the
-- rows from config/plans.toml; no migration inserts any. Their texts and
-- prices are separate tables, added later. An id never changes once synced:
-- licences and the extension's plan cards refer to it.

CREATE TABLE app.plans (
  id text PRIMARY KEY CHECK (id ~ '^[a-z0-9-]{1,32}$'),
  kind text NOT NULL CHECK (kind IN ('free', 'subscription', 'one_time')),
  -- The billing period of a subscription; `term` on the wire.
  "interval" text CHECK ("interval" IN ('month', 'year')),
  -- Installations per licence, copied onto a licence when it is issued.
  seats integer CHECK (seats BETWEEN 1 AND 100),
  -- The order of the plan cards.
  sort smallint NOT NULL,
  -- Whether the plan is shown and sold now.
  available boolean NOT NULL DEFAULT FALSE,
  -- The end of a limited offer.
  until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((kind = 'subscription') = ("interval" IS NOT NULL)),
  CHECK (kind = 'free' OR seats IS NOT NULL)
);

CREATE TRIGGER plans_set_updated_at BEFORE UPDATE ON app.plans
  FOR EACH ROW EXECUTE FUNCTION app.set_updated_at();

ALTER TABLE app.plans ENABLE ROW LEVEL SECURITY;
