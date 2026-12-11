-- A change of plan to the lifetime one costs its price less the unused part
-- of the subscription it replaces (app.checkouts.for_licence_id): what that
-- checkout asked for, so that the operator's mail and the business event say
-- what was paid and not the catalogue's price.

SET lock_timeout = '5s';
SET statement_timeout = '30s';

ALTER TABLE app.checkouts
ADD COLUMN amount_minor bigint CHECK (amount_minor >= 0);
COMMENT ON COLUMN app.checkouts.amount_minor IS
'What the checkout asked for without tax, in the price''s currency; null: the price''s own amount';
