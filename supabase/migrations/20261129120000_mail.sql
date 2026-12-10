-- The mails the API sends (D37): each one is a `mail` job in the queue.
--
-- - A job may name a key that makes it once only (`dedupe_key`): one mail per
--   licence, kind and period, however many events ask for it. The key stays
--   once the job is done.
-- - The language a licence's mails are written in (`locale`): the page the
--   purchase was made on.
-- - A team member gets an id, so that a mail to them names the row, never
--   the address, in the queue.

ALTER TABLE app.jobs ADD COLUMN dedupe_key text CHECK (char_length(dedupe_key) BETWEEN 1 AND 300);
CREATE UNIQUE INDEX jobs_dedupe_key_idx ON app.jobs (dedupe_key) WHERE dedupe_key IS NOT NULL;

ALTER TABLE app.licences ADD COLUMN locale text CHECK (locale IN ('en', 'ru'));

ALTER TABLE app.licence_members ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX licence_members_id_idx ON app.licence_members (id);
