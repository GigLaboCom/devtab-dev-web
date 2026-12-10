-- Purchases without an account (a guest checkout): anyone may start a
-- checkout without signing in; the account comes from the payment. When the
-- provider reports the subscription paid, the API finds the Supabase Auth
-- user of the address the buyer paid with, or invites one, and the licence,
-- the checkout and the provider's customer go to that user.
--
-- - A guest checkout has no user until then. The browser that started it is
--   the only one that may see its key before the buyer's account does: it
--   holds a random secret in a cookie, and the checkout keeps only the
--   secret's SHA-256 (`claim_hash`).
-- - `buyer` records how the buyer got the account: `invited` (a new user,
--   invited by mail) or `existing` (the address had an account already, and
--   nobody is invited twice).
-- - A person may now be the provider's customer more than once: a guest
--   checkout cannot name the account's customer (nobody is signed in), so the
--   provider makes a new one with each guest purchase.

ALTER TABLE app.checkouts ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE app.checkouts ADD COLUMN claim_hash bytea
  CHECK (octet_length(claim_hash) = 32);
ALTER TABLE app.checkouts ADD COLUMN buyer text
  CHECK (buyer IN ('invited', 'existing'));
ALTER TABLE app.checkouts ADD CONSTRAINT checkouts_user_or_claim
  CHECK (user_id IS NOT NULL OR claim_hash IS NOT NULL);
ALTER TABLE app.checkouts ADD CONSTRAINT checkouts_buyer_has_user
  CHECK (buyer IS NULL OR user_id IS NOT NULL);

ALTER TABLE app.customers DROP CONSTRAINT customers_user_id_provider_key;
CREATE INDEX customers_user_idx ON app.customers (user_id, provider);
