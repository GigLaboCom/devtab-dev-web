# Languages and localisation

The site's languages, its catalogues and how to add a locale, a string or a page.
Back to [development](development.md).

## Localisation

- **Languages, as data** (D54, as the extension and its sibling do it),
  in `src/i18n/config.ts`: `supportedLocales`, every language Chrome has
  (55, by BCP 47 tag, with its English name), which the site is built to
  take; and `locales`, the implemented ones, each with a catalogue:
  **en, ru, de, es, fr, pt-BR**, English first and the default. The next
  candidates are it, ja, zh-CN and hi; a language outside the supported list
  is refused by the check.
- **Codes** are BCP 47 tags (`pt-BR`): the catalogue's file name,
  `<html lang>`, `hreflang`, the `locale` the server pages pass to the API
  and the mails' language. Chrome writes `pt_BR`; `matchLocale` takes either.
  Open Graph gets `pt_BR`, its own form.
- **Strings** live in `src/i18n/messages/<locale>.ts`, one catalogue per
  locale; markup only reads them (`messages(locale).pages.home.heading`).
  English is the source; every other catalogue `satisfies` its shape.
- **Routes.** English, the default, is served at the root (`/`); every other
  locale under its prefix, which is its tag in lower case (`/ru/`,
  `/pt-br/`, `localePath`), as Astro writes its links. URLs are directories
  with a trailing slash. A page is written once, in `src/pages/[...locale]/`,
  and `getStaticPaths` builds it for every locale. Any other prefix
  (`/it/`, `/pt-BR/`) is the 404.
- **The language switch** in the header lists the implemented languages
  only, each by its own name (`language.name` of its catalogue) and a flag
  (a language without one shows an empty frame), and links the same page in
  each; the current one carries `aria-current="page"`. It is a plain link:
  no script, no cookie, no redirect by browser language (a prerendered page
  is the same for everyone and is what search engines index).
- **Falling back to English.** A string never does: a catalogue has every
  key, or the build fails. What falls back is a _language from outside_: a
  form's or an address's `locale`, an account's metadata (`resolveLocale`):
  the same language, else its base language (`de-AT` → `de`), else English.
  The plans' texts are data in en and ru (`config/plans.toml`): a plan
  without texts in the page's language shows its English ones, marked with
  their `lang`. Auth's mails pick their language from the account's
  metadata and fall back to English for any other value.
- **Alternates.** Every page has a canonical URL and `<link rel="alternate">`
  for every locale plus `x-default` (English); the sitemap repeats them.
- **A missing translation** fails three times over: `pnpm typecheck` (the
  catalogue does not satisfy English's shape), `pnpm build` and `pnpm dev`
  (loading the catalogues throws, naming the locale and the key), and
  `pnpm test`. The same check (`src/i18n/validate.ts`) refuses an empty
  string, a `{placeholder}` that differs from English's, a key English does
  not have, a catalogue without a locale or a locale without a catalogue, a
  translation that drops one of the names every language keeps
  (`keptTerms`), a translation whose [passages for Firefox](pages.md#firefox)
  are not English's, and a list of locales with an unsupported or repeated code
  or a default other than English.
- **Whether it fits.** `pnpm build && pnpm test:layout`
  (`script/layout-check.ts`) opens every page, the server's included, in
  every locale at 320, 768 and 1280 pixels with the language menu closed
  and open, in a headless Chrome with a fresh profile against stubs of the
  API and of Auth, and fails on a horizontal scroll, an element out of the
  window or text wider than its box. It saves a screenshot of the page with
  the most text, in the language that makes it longest, to
  `.scratch/layout/`. Run it after adding a language or a long string.
- **The 404** is rendered by the server (`src/pages/404.astro`,
  `prerender = false`) with status 404 and `Cache-Control: no-store`, in the
  language of the address's prefix (`/ru/nothing/` in Russian), in English
  for any other address (no prefix, `/en/…`, a language the site lacks:
  `/it/…`): the address alone decides, never the browser's language and
  never a redirect. Not indexed; it links the home page and, where that
  language has one, the list of tools; its switch links each locale's home
  page.
- **Working translations.** German, Spanish, French and Brazilian
  Portuguese are working translations of the working English texts, and
  their catalogues and mails say so: once the owner approves the English,
  they are translated again. Product and plan names stay as they are
  (DevTab.Dev, Pro, Team), as do Chrome's and Google's.

### Texts awaiting the owner

The texts of the pages the server renders (`pages.pro`, `pages.signIn`,
`pages.signUp`, `pages.forgotPassword`, `pages.resetPassword`,
`pages.checkout`, `pages.thanks`, `pages.trial`), of the API's mails
(`mail/listmonk/`) and of Auth's mails
(`supabase/templates/sign_in.html`, `recovery.html` and `invite.html`, and their
subjects in `supabase/config.toml`) are not the owner's yet: they are the specifications' words where those give any,
otherwise the shortest factual text, and the English catalogue says so. They
stay together under their page's key, so that the owner approves or replaces
them in one place. No marketing copy and no claim about the product beyond
the specifications. Their German, Spanish, French and Brazilian Portuguese
versions (the catalogues, the listmonk mails, Auth's mails) are working
translations of these working English texts, translated again once the
owner approves the English.

### Add a locale

One of the supported languages; `it` as the example:

1. Copy `src/i18n/messages/en.ts` to `src/i18n/messages/it.ts`, translate the
   strings, and declare the shape as `ru.ts` does
   (`export default { … } satisfies Messages;`), with `language.name` its
   own name (`Italiano`) and a header saying whether it is a working
   translation.
2. Add its code to `locales` in `src/i18n/config.ts`:
   `export const locales = ['en', 'ru', 'de', 'es', 'fr', 'pt-BR', 'it'] as const …;`
   Optionally a flag for it in `src/components/LanguageSwitch.astro`.
3. The API, in the same change: the server pages pass their language to it,
   and it refuses one it does not know (the plans page would answer 503).
   The code in the API's `Locale`
   (`api/src/http/plans.rs`) and `LOCALES` (`api/src/plans/mod.rs`,
   `api/src/mail/mod.rs`), a migration widening the three `locale` checks
   (`app.plan_texts`, `app.checkouts`, `app.licences`), every
   `mail/listmonk/<kind>.it.html` with its subject in `templates.toml` and
   its line in `api/src/mail/templates.rs`, a branch in each of
   `supabase/templates/*.html` and their subjects in `supabase/config.toml`;
   then `script/gen` and `script/check-all`. The tests hold the API's lists
   and the columns together. The plans' texts in it are the owner's to give
   (`config/plans.toml`); until then its pages show the English ones.

The routes (`/it/`), the switch, the alternates and the sitemap follow from
step 2. Then `pnpm check` and `pnpm test:layout`.

### Add a string

Into `src/i18n/messages/en.ts` under its page's key, and into every other
catalogue in the same change (a working translation when the English is
still awaiting the owner): `pnpm typecheck` names every catalogue that
lacks it. Markup reads it through `messages(locale)`; `pnpm test` fails on
text written into a template.

### Add a page

Four steps; an `about` page as the example (the whole list, with what to
check: `.claude/skills/seo-page-checklist/SKILL.md`):

1. `src/pages/[...locale]/about.astro`, like `index.astro`:
   `export const getStaticPaths = localeStaticPaths;` and
   `<BaseLayout locale={locale} page="about">`.
2. `about: { path: 'about/', modified: '<today>' }` in `src/lib/pages.ts`;
   `modified` is the day the page's content last changed, which the sitemap's
   `<lastmod>` gives (move it when the page's text changes).
3. `pages.about` (at least `title` and `description`) in every catalogue,
   within the limits of [Search engines and agents](pages.md#search-engines-and-agents).
4. Its Markdown twin's body, `about` in `bodies` of `src/lib/twins.ts`.

The sitemap, the structured data, /llms.txt and the twin's address follow
from the list.
