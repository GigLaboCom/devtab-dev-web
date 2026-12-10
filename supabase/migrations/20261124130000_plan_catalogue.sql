-- The plans' catalogue: the texts of a plan's card in each language, its
-- prices at the payment providers, and the catalogue's version. Like the plans
-- themselves, every row is written by `devtab-api admin plans sync` from
-- config/plans.toml; no migration inserts any. The extension's rules for a
-- catalogue (lengths in Unicode code points, at most eight lines of what a plan
-- includes, the test currency only at the fake provider) are checked by the
-- sync; the checks below are the second line.

-- The texts of a plan's card in one language. Every plan has English texts;
-- GET /v1/plans sends only those.
CREATE TABLE app.plan_texts (
  plan_id text NOT NULL REFERENCES app.plans(id) ON DELETE CASCADE,
  locale text NOT NULL CHECK (locale IN ('en', 'ru')),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 32),
  summary text CHECK (char_length(summary) BETWEEN 1 AND 140),
  -- What the plan includes: a JSON array of 0 to 8 lines of 1 to 100
  -- characters, in the order to show.
  includes jsonb NOT NULL DEFAULT '[]'
    CHECK (jsonb_typeof(includes) = 'array' AND jsonb_array_length(includes) <= 8),
  price_note text CHECK (char_length(price_note) BETWEEN 1 AND 60),
  badge text CHECK (char_length(badge) BETWEEN 1 AND 24),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (plan_id, locale)
);

CREATE TRIGGER plan_texts_set_updated_at BEFORE UPDATE ON app.plan_texts
  FOR EACH ROW EXECUTE FUNCTION app.set_updated_at();

ALTER TABLE app.plan_texts ENABLE ROW LEVEL SECURITY;

-- A plan's price at a payment provider. The amount and the currency are the
-- provider's, read from it by its price id when the plans are synced (for the
-- fake provider, from the file); nobody types them in. A price that leaves
-- the file is deactivated, not deleted: purchases will refer to it.
CREATE TABLE app.plan_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id text NOT NULL REFERENCES app.plans(id),
  provider text NOT NULL CHECK (provider ~ '^[a-z0-9-]{2,32}$'),
  provider_price_id text NOT NULL CHECK (char_length(provider_price_id) BETWEEN 1 AND 255),
  currency char(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  -- In the currency's minor units; the extension accepts at most 100 000 000.
  amount_minor bigint NOT NULL CHECK (amount_minor BETWEEN 0 AND 100000000),
  active boolean NOT NULL DEFAULT TRUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_price_id),
  -- XTS, the code ISO 4217 reserves for tests, belongs to the fake provider
  -- alone.
  CHECK (currency <> 'XTS' OR provider = 'fake')
);

-- One active price per plan, provider and currency.
CREATE UNIQUE INDEX plan_prices_active ON app.plan_prices (plan_id, provider, currency) WHERE active;

ALTER TABLE app.plan_prices ENABLE ROW LEVEL SECURITY;

-- Small values of the application, one row each. `plans.catalog` is the
-- catalogue's version, `catalog` in GET /v1/plans: the date of the sync that
-- changed it and a sequence number of that day.
CREATE TABLE app.settings (
  key text PRIMARY KEY CHECK (key ~ '^[a-z0-9._-]{1,64}$'),
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER settings_set_updated_at BEFORE UPDATE ON app.settings
  FOR EACH ROW EXECUTE FUNCTION app.set_updated_at();

ALTER TABLE app.settings ENABLE ROW LEVEL SECURITY;
