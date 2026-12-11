-- A change to a shorter plan takes effect when the paid period is over
-- (annual to monthly). Until then /pro/manage/ says which plan is next, and
-- the reminder of the yearly renewal is not sent.

SET lock_timeout = '5s';
SET statement_timeout = '30s';

ALTER TABLE app.licences ADD COLUMN next_plan_id text;
COMMENT ON COLUMN app.licences.next_plan_id IS
'The plan (app.plans.id) the subscription changes to at paid_until; null: no change is scheduled';
