# AGENTS.md

Shared guidance for coding agents working in this repository. Keep project
rules here; `CLAUDE.md` imports this file for Claude Code. `README.md` says
what the repository is; `docs/` how to run, build and deploy it
(`docs/development.md` first).

## Commands

```bash
# Git hooks, once per clone: pre-commit refuses secrets (gitleaks), local-only
# files and private data; commit-msg refuses agent attribution and private
# data; pre-push repeats the scan on what leaves the machine. They refuse to
# run without gitleaks. Private patterns go to
# <git common dir>/info/privacy-patterns, never committed.
script/install-hooks

pnpm install --frozen-lockfile
pnpm dev        # http://localhost:4321
pnpm check      # type check, lint, format check, build, tests: run before every commit
pnpm icons      # the icons into public/ (sharp), after changing src/brand/; commit the output

# The backend (api/, supabase/, config/, contract/): docs/backend.md, "Backend".
# Needs Docker and the Supabase CLI.
script/db-up          # the local Supabase Postgres alone, migrations applied
script/db-migrate     # the migrations it does not have yet
script/api-dev        # the API on :8080 and 127.0.0.1:8081, signing with a local test key and test root
script/auth-up        # the local stack for sign-in: + Auth, the gateway, the mail catcher (stop it after)
script/site-server    # the built site's server on 127.0.0.1:4321, with sign-in when the stack runs
node script/e2e-sign-in.ts  # sign-in end to end against the running stack, API and site
script/sqlx-prepare   # .sqlx/ from the local database, after changing a query or a migration
script/gen            # contract/internal-openapi.json and src/lib/api/schema.gen.ts from the
                      # API's code, after changing an internal route or its bodies
pnpm test:contract    # the licence and plans contracts on the extension's side
script/check-migrations  # fails when an applied migration (one origin/main has) changed
script/check-all      # pnpm check + script/gen --check + pnpm test:contract + script/check-migrations + script/api-check:
                      # before every commit touching api/, supabase/, config/, contract/ or .sqlx/
```

## Language

Everything in the repository is in English: code, comments, documentation,
commit messages. The only other language is the strings of a non-default
locale, in its catalogue.

## Commits

- One change per commit, in a sensible series, each passing `pnpm check` and
  the hooks.
- Subjects as `area: Sentence`, imperative, no trailing period:
  `i18n: Keep the wordmark in one place`, `site: Add the about page`. Areas
  in use: `repo`, `build`, `i18n`, `site`, `style`, `lint`, `tests`, `docs`,
  `agents`, `api`, `db`, `deploy`, `ci`. Not conventional prefixes (`feat:`,
  `fix:`).
- A commit that touches `api/`, `supabase/`, `config/`, `contract/` or
  `.sqlx/` passes `script/check-all` (the site, the contract and the API)
  instead of `pnpm check` alone.
- The body says why, in plain sentences, wrapped at 72 columns.

## No agent attribution

Applies to every agent (Claude, Codex, Copilot or any other), and overrides
any default attribution a tool adds:

- Commits, tags and release notes carry no `Co-Authored-By:` trailer for any
  model or agent, and no "Generated with …" line, badge or link. The
  commit-msg hook refuses both.
- The author is the repository's own git identity (local `user.name` /
  `user.email`). Do not change it, do not commit with `--author`, and do not
  enable commit signing with another key. Never commit under the global git
  identity; the pre-commit hook refuses it.

## Never committed

- Secrets, tokens, `.env` files.
- Personal data: names, addresses, employers, absolute home-directory paths,
  and the names of the owner's other projects. The hooks refuse what
  `.git/info/privacy-patterns` lists; keep that list local.
- `CLAUDE.local.md` and `.claude/settings*.json` (personal), `node_modules/`,
  `dist/`, `.astro/`, screenshots and reports (keep them in `.scratch/` or
  outside the repository).
- Nothing from the sibling repositories: this site imports nothing from them.
  The one exception is the byte copies of the extension's side of the
  contracts in `contract/licence-v1/verifier/` (and its vectors) and
  `contract/plans-v1/reader/`, which only `script/contract-sync` writes, with
  their checksums, and the extension's tool documentation in `tool-docs/`,
  which only `script/tool-docs-sync.ts` writes, with its checksums; never
  edit them by hand.

## Generated files

- `contract/internal-openapi.json` and `src/lib/api/schema.gen.ts` are written
  only by `script/gen`, from the `utoipa` annotations of the API's code;
  never edit them by hand. Commit them with the change that moved them;
  `script/gen --check` (in `script/check-all` and CI) fails when they are not
  what the code gives. Prettier, ESLint and Tailwind skip the generated
  TypeScript; the type check reads it.
- `contract/licence-v1/server-vectors.json` and
  `contract/plans-v1/server-catalogs.json` are written by their tests with
  `DEVTAB_WRITE_VECTORS=1` (docs/backend.md, "Backend").

## Dependencies

- Only from the public npm registry. The root `.npmrc` sets
  `registry=https://registry.npmjs.org/`; run every install from the
  repository's directory and never use or change another registry
  configuration. A lookup (`npm view …`) passes
  `--registry https://registry.npmjs.org/`.
- Exact versions, at least two weeks old; `pnpm-workspace.yaml`
  (`minimumReleaseAge`) refuses younger ones, transitive ones included.
- After an install, `grep -c -i -E "jfrog|artifactory" pnpm-lock.yaml`
  prints 0.
- No UI framework until a page needs an interactive island; when one does,
  React (as the extension), through `@astrojs/react`.

## Backend

- Rust crates come from crates.io only (`deny.toml`), at versions at least two
  weeks old, transitive ones included, as `Cargo.lock` records them;
  `cargo deny check` passes without blanket ignores.
- No `unsafe` (`unsafe_code = "forbid"`). No `unwrap`/`expect` outside tests
  and startup; errors are `AppError` and leave the API in one shape,
  `{"error":"<kebab-case code>","message":"<English text>"}`, with internal
  details in the log only.
- Queries: `sqlx::query!` checked against the schema, every relation named with
  its schema (`app.licences`), with the offline data in `.sqlx/` committed.
  After changing a query or a migration, `script/db-migrate` and
  `script/sqlx-prepare`, and commit `.sqlx/` with the change; checks build
  with `SQLX_OFFLINE=true`. Untyped queries only where no schema is involved
  (the readiness `select 1`) and in tests.
- Logic that depends on the time takes a `Clock` (`api/src/clock.rs`), never
  the system time directly, so that tests move time instead of sleeping. SQL
  that decides by time gets the time as a parameter, not `now()`.
- Licence keys and installation secrets are stored only as SHA-256 hashes and
  never logged; logs carry a licence id and the first four characters of an
  installation id, never a key, a secret, a token, an e-mail address or an IP
  address.
- The API's mails go through `crate::mail` only: a queued `mail` job with
  ids, never an address or a key, checked again when due; the provider is a
  deployment's setting (`DEVTAB_MAIL`, listmonk first) with its secrets in
  files. The one exception is the admins' mail of the form after removal
  (`admin-uninstall-feedback`, `mail::admins`): sent at once, because the
  form answers whether it went and its free text is kept nowhere, the queue
  included; never store that text or log it. The mails' texts are templates
  in `mail/listmonk/` (each of the site's languages for every kind, English
  only for the operator's and the admins'), awaiting the owner like the
  site's; never invent their copy.
  Supabase Auth's own mails stay in `supabase/templates/`.
- The trial without a card is a deployment's setting (`DEVTAB_TRIAL_DAYS`,
  7 to 14) and an ordinary licence of kind `trial`, once per canonical inbox;
  never a parallel path for its expiry.
- Every change made through `devtab-api admin` writes an `app.admin_audit`
  row in the same transaction, with no personal data in it.
- The plans' texts and prices are data, not code: `config/plans.toml`, synced
  by `admin plans sync`. The owner decides the wording and the prices; never
  invent either. No real price anywhere: amounts come from the payment
  provider by its price id, and the only prices in the repository are the
  fake provider's, in XTS, the test code of ISO 4217, which only `dev`
  serves. What is particular to a provider lives in `api/src/payments/`
  only.
- The database and the users are Supabase's: Postgres and Supabase Auth.
  Locally that is the Supabase CLI's stack (`supabase/config.toml`):
  `script/db-up` starts Postgres alone, `script/auth-up` adds Auth, the
  gateway and the mail catcher for sign-in. Start the full stack only when
  you need it and stop it after: its ports are on every interface.
- The API trusts a signed-in person only through `CurrentUser`: a Supabase
  access token checked against the project's JWKS (ES256/RS256, `iss`,
  `aud`, `exp` by the `Clock`, a UUID `sub`), never an id from a body, a
  query or another header. Local Auth signs with an ES256 key of this machine
  in the ignored `.state/supabase/`; never commit it.
- Migrations live in `supabase/migrations/<timestamp>_<name>.sql` and are
  applied by the Supabase CLI. They only go forward: never edit or delete an
  applied one (`script/check-migrations` fails on it); a destructive change
  is expand, migrate, contract over separate releases. Row level security is enabled on everything a
  migration creates in `app`.
- Schema `app` is reachable only by the API, as `devtab_api`, directly over
  Postgres. It is never listed in the Data API's schemas, and nothing in it
  is granted to `anon`, `authenticated` or `service_role`.
- No command that talks to a hosted Supabase project without the owner's
  word: no `supabase login`, `supabase link`, `supabase db push`, no
  `projects`, `secrets` or `functions deploy`. Local commands only. The
  sign-in methods are the owner's decision: a mail with a link and a code,
  an address and a password, and Google; add no other provider without the
  owner's word. Google's client id and secret, and the SMTP sender, are
  Supabase's settings, read from the environment (`env(...)` and
  `SUPABASE_AUTH_*` in `supabase/config.toml`), never written into a file.
- The Supabase CLI runs with `SUPABASE_TELEMETRY_DISABLED=1` and
  `DO_NOT_TRACK=1` (`script/lib/supabase.sh`, CI).
- Private keys, secrets and passwords are never in the repository, in CI or
  in its secrets: they live in files on the server. That holds for test keys
  too: tests make theirs in memory, `script/api-dev` makes a developer's in
  the ignored `.state/`, and the contract's vectors are signed by a key made
  for one run and never stored. A root private key never reaches the API:
  only `script/licence-root` holds one, offline. `config/root-keys.json`
  and `contract/licence-v1/production-roots.json` never list a test root,
  and `config/key-plan.json` never a test key. The local stack's keys
  and URLs are read from `supabase status` at run time, never written into
  a tracked file; the API role's local password is generated into the
  ignored `.state/`. Thresholds that guard against abuse come from the
  environment, not the code.

## Localisation

- No user-visible string outside the catalogues. Text, `alt`, `title` and
  `aria-*` labels come from `src/i18n/messages/<locale>.ts` through
  `messages(locale)`; `pnpm test` fails on literal text in a template.
- The languages are data (`src/i18n/config.ts`, D54): Chrome's supported
  ones, and the implemented six (en, ru, de, es, fr, pt-BR). Add no
  language beyond them without the owner's word; a new one follows docs/localisation.md,
  "Add a locale", the API's list and the mails included.
- The one exception is the framing for agents, in English: the prose of
  `/llms.txt` (`src/lib/llms.ts`) and the lines around a Markdown twin's
  page text (`src/lib/twins.ts`). The pages' own words in them come from
  the catalogues.
- Every string goes into every catalogue, in the same change. A missing key
  fails the type check, the build and the tests. Never fall back to English
  at run time for a string; only a language that comes from outside (a
  form, an address, metadata) falls back, through `resolveLocale`.
- While the English texts await the owner, the other languages are working
  translations of them, marked so; product and plan names (DevTab.Dev, Pro,
  Team) stay as they are.
- A text that names Chrome says what holds in Firefox too, and what will
  hold once Firefox Add-ons has the extension stands beside it as a passage
  (`<!-- firefox -->…<!-- /firefox -->`), shown by one switch
  (docs/pages.md, "Firefox").
- A page is written once, in `src/pages/[...locale]/`, and listed in
  `src/lib/pages.ts` (prerendered) or `src/lib/serverPages.ts` (rendered by
  the server); never fork a page per locale.
- The texts of the server's pages are not the owner's yet (docs/localisation.md,
  "Texts awaiting the owner"): the specifications' words, otherwise the
  shortest factual text, kept under their page's key. Never invent copy,
  claims or prices; the plans' own texts are data, from the API.
- The wordmark is `src/i18n/wordmark.ts`. Do not invent a product name, a
  tagline or a logo; the product has no display name yet.

## The site

- Pages are prerendered (`output: 'static'`); only a page that needs the
  server opts out with `export const prerender = false`, and the Node
  adapter's server renders it. No client-side JavaScript unless a page needs
  it; sign-in is plain forms posting to the site's own endpoints.
- The site's server holds no secret: it reads only the variables
  `tests/no-secrets.test.ts` allows (public values and a rate limit) and
  never Supabase's secret key. It reads the session only on pages marked
  `session` in `src/lib/serverPages.ts`; a cacheable page never sets a
  cookie. Which of the sign-in methods a deployment offers is its setting,
  `DEVTAB_SIGN_IN_METHODS`, never a constant in the code; a method that is
  off is not shown and its pages and endpoints answer 404.
  Buying without an account is a deployment's setting too
  (`DEVTAB_GUEST_CHECKOUT`, on the site and the API); only the API holds the
  Supabase secret key that invites a guest buyer, in a file
  (`DEVTAB_SUPABASE_SECRET_KEY_FILE`), and it never invites an address that
  has an account (exact address first, then the canonical inbox).
- The content security policy (`security.csp` in `astro.config.mjs`) stays
  `default-src 'self'`, `form-action 'self'`, `object-src 'none'`,
  `base-uri 'self'`; never add another host to it. The one exception is
  Google Analytics 4, by the owner's word, and only in a build given a
  measurement id (`PUBLIC_GA_ID`): then the policy names Google's hosts for
  gtag.js and its pings (`GA_HOSTS` in `src/lib/analytics.ts`) and nothing
  else. No `style` attributes and no scripts of a page's own in its markup:
  the policy blocks them. No `data:` URLs either, and no `data:` in the
  policy: fonts and other files are served from the site, never inlined
  (`vite.build.assetsInlineLimit`).
- No third-party scripts but gtag.js in a build with a GA4 id, no other
  analytics, no fonts or assets from other hosts; `pnpm test` checks the
  build for references to other hosts. The one other script, by the owner's
  word (2026-12-19), is Cloudflare Turnstile's on `/uninstalled/`, only when
  the deployment sets `DEVTAB_TURNSTILE_SITE_KEY` (its host is already in
  `CLOUDFLARE_CSP`; docs/server.md, "The form after removal").
- The site's own events (`POST /e/`, docs/pages.md, "Hero experiments and
  the site's own events"), by the owner's word, are the one other count of
  visits: first-party, without consent, so they never carry an IP address,
  a cookie, a user or session id, a full user agent or a full referring
  address, and nothing that tells one visitor from another. A new field or
  event goes into `src/lib/events.ts`, its tests, and the privacy policy
  in all six catalogues. Analytics waits for consent: every
  storage is denied until the visitor chooses, the banner asks in the EU,
  and its logic stays in `src/lib/analytics.ts` (docs/pages.md, "Analytics and
  cookies"). A new cookie or stored value is listed on the cookie policy
  page (`pages.cookies.items`).
- Colours, radius and type faces come only from `src/styles/tokens.css`,
  through Tailwind utilities; no colour values in components.

## Legal pages

- The terms, the privacy policy, the cookie policy and the legal notice
  (`src/lib/legal.ts`) are working texts awaiting the owner: never present
  them as approved, never add a legal promise, a price, a refund rule or a
  fact about data the specifications do not record. When the product starts
  collecting, sending or keeping something new (a cookie, a stored value, a
  request, a processor), change the privacy policy and the cookie policy in
  the same change, in all six catalogues, and bump their `modified`.
- Who provides the site (name, address, representative, contact address)
  comes only from the build's environment (`PUBLIC_LEGAL_*`,
  `src/lib/operator.ts`); never write it into the repository.

## Search engines and agents

docs/pages.md, "Search engines and agents", says how it works; these are the
obligations.

- Every page is listed in `src/lib/pages.ts` or `src/lib/serverPages.ts`
  with its `modified` day (YYYY-MM-DD). Set it to the day the page's
  visible text changes (its markup or any of its catalogue strings, in
  any locale), in the same commit; not for typos or style. The sitemap's
  `<lastmod>` and the JSON-LD `dateModified` both read it; never derive a
  page's date from the build, a file's time or the clock.
- Every indexed page has `pages.<id>.title` and `pages.<id>.description`
  in all six catalogues within the limits of `src/lib/seo.ts`: a
  `<title>` of at most 60 characters and about 580 pixels, a description
  of 120 to 160 characters, each unique in its locale; `og:title` and
  `og:description` repeat them. Never pad a description with invented
  words: one that must stay short while its text awaits the owner goes on
  `shortDescriptionsAwaitingOwner`, and comes off once it is long enough.
- Every page but the 404 carries the one JSON-LD `@graph` that
  `src/lib/ldjson.ts` builds; never a hand-written block. Its names and
  descriptions are the page's visible title and description, word for
  word. Never put a price, an offer, a rating, a review, a feature or any
  other product fact into structured data, /llms.txt, a twin or a card
  unless the page itself shows it and it is true; no `HowTo` (Google
  shows none since 2023). A tool page alone adds its own nodes
  (`src/lib/tools/ld.ts`, by the owner's word): the tool as a
  `SoftwareApplication` (its heading and summary, no price), its film as a
  `VideoObject` only when the build publishes the file and its poster (its
  `uploadDate`, as every film's and the sitemap's `<video:publication_date>`,
  a date and time with its zone: `isoDateTime` in `src/lib/ldjson.ts`), and
  its `{#faq}` questions as a `FAQPage` in the words the page shows (Google
  no longer shows FAQ results; it is there for other readers). A link out
  of a tool page carries `rel="nofollow noopener"` and opens in a new tab.
  The sitemap lists a published film with its page (the video extension).
  A tool page and `/tools/` show a breadcrumb (home › tools › page) whose
  steps are their `BreadcrumbList`, word for word; every step but the last
  is a built page. A page links a tool page whenever the build makes it,
  a draft or not; one the build does not make stays text.
- The sitemap lists exactly the indexed pages (the prerendered ones and
  the server's with `index: true`) in every locale, each with its
  `<lastmod>` and its alternates in every locale and `x-default`, and
  `/llms.txt` once. It never lists a `noindex` page, the 404 or a twin.
  `robots.txt` blocks nothing (hide a page with `noindex`, which a blocked
  page could never show) and names the sitemap and /llms.txt.
- `/llms.txt` (`src/lib/llms.ts`) and the Markdown twins
  (`src/lib/twins.ts`, `<page>/index.md` and `<page>.md`) are generated
  from the page lists and the catalogues; never write a page into either
  by hand. The site's server answers both (`prerender = false`), for
  their headers: never turn them back into static files, and never add
  `noindex` to either (a twin's `Link: rel="canonical"` keeps it out of
  search results). What a page reads when the site is built (who
  provides it, analytics, the site's address) reaches its twin from the
  build too (the `PUBLIC_` values Vite inlines, the `site`), never from the
  server's environment. When a page or a locale is added or removed, or a page moves
  between indexed and `noindex`, check both: an indexed page needs its
  twin's body in `bodies`, a change to what the site is needs the framing
  of /llms.txt and `framingModified`. Their framing is English, for
  agents; the pages' own words come from the catalogues. The tests guard
  that every indexed page in every locale is listed once and has a twin,
  that every address in /llms.txt is a built page or a twin, that twins
  are plain Markdown with absolute links, and the headers of both.
- Share cards (Open Graph, X; docs/pages.md, "Share cards") are drawn by
  the build (`src/lib/og/`, Satori and sharp, the site's fonts): the home
  page, the list of tools, each tool page, the guide, Pro and the
  scratches have their own in each language, any other page shows its
  language's home card, the 404 `og.png`. Their words are the pages' own
  (catalogues, the tools' export): never words written for a card. The
  product's pictures on them are `src/assets/og/`, cut from the store's
  captures by `script/og-pictures.ts`.
- Tool pages (`/tools/<slug>/`, docs/pages.md, "Tool pages") take their words
  and facts from the extension's export in `tool-docs/`, which only
  `script/tool-docs-sync.ts` writes, with its checksums; never edit it or
  write a tool's text into the site. A tool page exists only in the
  languages its text is written in, and lists only those (alternates,
  sitemap, /llms.txt, twin). Its frame's words are `tools` of the
  catalogues, in all six. Videos and pictures are never committed: they are on
  media.devtab.dev, listed in `tool-media/manifest.json` with the subtitles
  in `public/media/tools/`, all written only by `script/tool-media-sync.ts`
  (`DEVTAB_TOOL_MEDIA` takes them from a folder instead, for development).
  The guide's films are the same: `manual-media/manifest.json` and
  `public/media/manual/`, written only by `script/manual-media-sync.ts`; a page
  names a film by `{{FILM:<id>}}`, once in the whole guide (docs/pages.md, "The
  guide's films"). A page with `draft: true` is built
  only with `DEVTAB_BUILD_DRAFTS=1` (Hugo's `--buildDrafts`); without it,
  it is nowhere. Whether a deployment builds with it is the image's build
  argument (`DEVTAB_BUILD_DRAFTS`); the site is deployed with it, the
  drafts' texts going out as they are by the owner's word (D89). Since
  2026-12-12 no tool page is a draft (the owner published them all): both
  builds make the same pages, and the switch waits for a draft to come.
- Adding a page: the page list with its date, six catalogues within the
  limits, its twin's body; the sitemap, the JSON-LD, /llms.txt and the
  share card follow from data; then `pnpm check` (the
  `seo-page-checklist` skill has the whole list).
- No push, no remotes, no deploy unless the owner asks.
