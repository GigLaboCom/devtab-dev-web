-- The site's languages grow from English and Russian to six (D54): German,
-- Spanish, French and Brazilian Portuguese join them, by their BCP 47 tags,
-- as the site's src/i18n/config.ts and the API's LOCALES have them. A plan's
-- texts, a checkout's mail and a licence's mails may be in any of the six.
-- Only widens: every row that passed the old checks passes the new ones.

ALTER TABLE app.plan_texts DROP CONSTRAINT plan_texts_locale_check;
ALTER TABLE app.plan_texts ADD CONSTRAINT plan_texts_locale_check
  CHECK (locale IN ('en', 'ru', 'de', 'es', 'fr', 'pt-BR'));

ALTER TABLE app.checkouts DROP CONSTRAINT checkouts_locale_check;
ALTER TABLE app.checkouts ADD CONSTRAINT checkouts_locale_check
  CHECK (locale IN ('en', 'ru', 'de', 'es', 'fr', 'pt-BR'));

ALTER TABLE app.licences DROP CONSTRAINT licences_locale_check;
ALTER TABLE app.licences ADD CONSTRAINT licences_locale_check
  CHECK (locale IN ('en', 'ru', 'de', 'es', 'fr', 'pt-BR'));
