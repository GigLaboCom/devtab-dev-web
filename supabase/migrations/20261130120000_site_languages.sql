-- The site's languages grow from English and Russian to six (D54): German,
-- Spanish, French and Brazilian Portuguese join them, by their BCP 47 tags,
-- as the site's src/i18n/config.ts and the API's LOCALES have them. A plan's
-- texts, a checkout's mail and a licence's mails may be in any of the six.
-- Only widens: every row that passed the old checks passes the new ones.

alter table app.plan_texts drop constraint plan_texts_locale_check;
alter table app.plan_texts add constraint plan_texts_locale_check
  check (locale in ('en', 'ru', 'de', 'es', 'fr', 'pt-BR'));

alter table app.checkouts drop constraint checkouts_locale_check;
alter table app.checkouts add constraint checkouts_locale_check
  check (locale in ('en', 'ru', 'de', 'es', 'fr', 'pt-BR'));

alter table app.licences drop constraint licences_locale_check;
alter table app.licences add constraint licences_locale_check
  check (locale in ('en', 'ru', 'de', 'es', 'fr', 'pt-BR'));
