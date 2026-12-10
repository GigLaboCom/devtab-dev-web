-- A trial without a card (D36).
--
-- - A trial is a licence of kind `trial`: a plan's seats until `paid_until`,
--   with no customer and no provider, read by the token's rules like a
--   complimentary licence with an end (no payment grace, never renews).
-- - One trial per inbox, whatever its spelling: `app.trial_inboxes` keeps the
--   SHA-256 of the canonical inbox (`app.users.email_canonical`) of every
--   trial ever started, not the address, and outlives the account, so that
--   deleting the account and signing up again with `a.b+2@gmail.com` gives no
--   second trial.

ALTER TABLE app.licences DROP CONSTRAINT licences_kind_check;
ALTER TABLE app.licences ADD CONSTRAINT licences_kind_check
  CHECK (kind IN ('subscription', 'one_time', 'complimentary', 'trial'));
ALTER TABLE app.licences DROP CONSTRAINT licences_check1;
ALTER TABLE app.licences ADD CONSTRAINT licences_customer_check
  CHECK (kind IN ('complimentary', 'trial') OR customer_id IS NOT NULL);
ALTER TABLE app.licences ADD CONSTRAINT licences_trial_ends
  CHECK (kind <> 'trial' OR paid_until IS NOT NULL);

CREATE TABLE app.trial_inboxes (
  -- SHA-256 of the canonical inbox; the address itself is not kept.
  inbox_hash bytea PRIMARY KEY CHECK (octet_length(inbox_hash) = 32),
  licence_id uuid REFERENCES app.licences(id) ON DELETE SET NULL,
  started_at timestamptz NOT NULL
);
ALTER TABLE app.trial_inboxes ENABLE ROW LEVEL SECURITY;
