-- Purchases: the checkouts a signed-in person starts, the payment provider's
-- events as they arrive, and the keys still to be shown once; plus when a
-- subscription's payment was first seen overdue.
--
-- A checkout belongs to the person who started it, and only that person
-- may see the key it led to. An event's body is kept as it came, for replay
-- and diagnosis; it may carry the buyer's e-mail address, so it is cleared
-- after 90 days. A key waiting to be shown is the only key ever stored in
-- plain text, until it is shown or a day has passed; the backups skip it.

-- When the API first saw the subscription's payment overdue (the API's
-- clock); null while it is paid. The provider moves its period ahead while
-- it retries, so the paid period stays where it was and this marks the
-- start of the grace.
ALTER TABLE app.licences ADD COLUMN past_due_since timestamptz;

CREATE TABLE app.checkouts (
  -- Also the `ref` of the return address.
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Who started it; only they see the key. Deleting the account deletes it.
  user_id uuid NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  plan_id text NOT NULL REFERENCES app.plans(id),
  price_id uuid NOT NULL REFERENCES app.plan_prices(id),
  provider text NOT NULL CHECK (provider ~ '^[a-z0-9-]{2,32}$'),
  -- Set once the provider has started its side.
  provider_checkout_id text CHECK (char_length(provider_checkout_id) BETWEEN 1 AND 255),
  -- A change of plan of this licence; null for a new purchase.
  for_licence_id uuid REFERENCES app.licences(id) ON DELETE SET NULL,
  -- The licence it led to, once completed.
  licence_id uuid REFERENCES app.licences(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'completed', 'expired')),
  -- The language of the mail with the key.
  locale text NOT NULL CHECK (locale IN ('en', 'ru')),
  created_at timestamptz NOT NULL,
  completed_at timestamptz,
  expires_at timestamptz NOT NULL,
  UNIQUE (provider, provider_checkout_id),
  CHECK ((status = 'completed') = (completed_at IS NOT NULL)),
  CHECK (expires_at > created_at)
);
CREATE INDEX checkouts_user_idx ON app.checkouts (user_id, created_at);
CREATE INDEX checkouts_licence_idx ON app.checkouts (licence_id);

-- Every event a provider delivered with a valid signature.
CREATE TABLE app.provider_events (
  id bigserial PRIMARY KEY,
  provider text NOT NULL CHECK (provider ~ '^[a-z0-9-]{2,32}$'),
  -- The provider's id of the event: a repeated delivery is not stored twice.
  event_id text NOT NULL CHECK (char_length(event_id) BETWEEN 1 AND 255),
  event_type text NOT NULL CHECK (char_length(event_type) BETWEEN 1 AND 100),
  -- When the provider made it; for the record only, never an order.
  occurred_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL,
  processed_at timestamptz,
  status text NOT NULL DEFAULT 'received'
    CHECK (status IN ('received', 'processed', 'ignored', 'failed')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  -- Never personal data.
  last_error text CHECK (char_length(last_error) <= 1000),
  -- The body as it came; personal data (the buyer's address): cleared after
  -- 90 days.
  payload jsonb,
  UNIQUE (provider, event_id)
);
CREATE INDEX provider_events_pending_idx ON app.provider_events (status, received_at)
  WHERE status IN ('received', 'failed');

-- A key to show once to the buyer and to mail. Secret: never in a backup.
CREATE TABLE app.key_reveals (
  licence_id uuid PRIMARY KEY REFERENCES app.licences(id) ON DELETE CASCADE,
  key_plain text NOT NULL,
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  revealed_at timestamptz,
  mailed_at timestamptz,
  CHECK (expires_at > created_at)
);

ALTER TABLE app.checkouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.provider_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.key_reveals ENABLE ROW LEVEL SECURITY;
