# Development

How to set up, build and check the site and its backend: what the repository holds,
the commands, its layout and its licence. The other topics: [localisation](localisation.md), [the site's
server](server.md), [the pages](pages.md) and [the backend](backend.md).

## Overview

The product site of **DevTab.Dev**, a Chrome extension for comparing and
reviewing code. `devtab-dev` is the project's code name; the site shows the
product's name as its wordmark.

The site has a home page laid out in sections (see [Styling](pages.md#styling)), the tool pages, the
documentation, the plans and the legal pages, a 404, `robots.txt`, a sitemap,
structured data, `/llms.txt` and Markdown twins of the pages for agents (see
[Search engines and agents](pages.md#search-engines-and-agents)) and a language switch, in six languages (see [Localisation](localisation.md#localisation)). It is an Astro site whose pages are
prerendered into static files, with almost no client-side JavaScript and
nothing loaded from another host, except Google Analytics in a build given
its id (see [Analytics and cookies](pages.md#analytics-and-cookies)). Astro's Node
adapter adds a server that serves those files and renders the few pages that
need it (see [The server](server.md#the-server)): the plans page, buying, and signing in to an
account of the site.

The project has three sibling repositories: `devtab-dev-extension` (the
extension), `devtab-dev-docs` (developer documents, private) and
`devtab-dev-server` (the companion app that gives the extension local
projects and a terminal). This repository imports nothing from any of them and does not
need them checked out.

The site's backend lives here too, in `api/` (see [Backend](backend.md#backend-api)).

## Requirements

- Node 22.23.4 or newer, Astro's minimum (`.nvmrc`, which nvm and fnm read).
- pnpm 12 (`packageManager` in `package.json`).
- [gitleaks](https://github.com/gitleaks/gitleaks), which the git hooks require.

## Set up a clone

```bash
script/install-hooks                 # once per clone: the git hooks, and .git/info/privacy-patterns
git config --local user.name  "…"    # the repository's own identity, before the first commit
git config --local user.email "…"
pnpm install --frozen-lockfile
```

`.npmrc` points every install at the public npm registry
(`registry.npmjs.org`), and `pnpm-workspace.yaml` refuses any version, direct
or transitive, published less than two weeks ago.

## Commands

| Command             | What it does                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`          | Development server at http://localhost:4321                                                                         |
| `pnpm build`        | Build: static pages to `dist/client/`, the server to `dist/server/`                                                 |
| `pnpm build:drafts` | The same with the draft tool pages and the [Firefox](pages.md#firefox) preview, to `dist-drafts/` (part of `check`) |
| `pnpm preview`      | Serves the build                                                                                                    |
| `pnpm start`        | Runs the built server, `dist/server/entry.mjs` (`HOST`, `PORT`)                                                     |
| `pnpm check`        | Everything below, in order: the one command to run before a commit                                                  |
| `pnpm typecheck`    | `astro check`: TypeScript and the templates                                                                         |
| `pnpm lint`         | ESLint                                                                                                              |
| `pnpm format:check` | Prettier (`pnpm format` writes)                                                                                     |
| `pnpm test`         | `node --test`: the catalogues and templates, then the build in `dist/`                                              |
| `pnpm test:server`  | The server's pages alone, on the built server (part of `pnpm test`)                                                 |
| `pnpm test:layout`  | Every page in every language fits (headless Chrome; not in `check`)                                                 |

`pnpm test` checks the build, so it runs after `pnpm build` (as `pnpm check`
does). It proves that:

- the implemented locales are supported ones (Chrome's), each once, English
  first, and a language tag from outside finds its locale, its base language
  or English;
- every locale has every string of the English catalogue, none empty, with
  the same `{placeholders}` and the names every language keeps
  (`keptTerms`: DevTab.Dev, Pro, Team, Chrome, Google, Firefox, Mozilla);
- no `.astro` template carries user-visible text of its own;
- every page exists in every locale, with the right `<html lang>`, canonical
  URL, `hreflang` alternates and `x-default`;
- the language switch links the same page in every locale and marks the
  current one;
- every built page is listed in `src/lib/pages.ts`, and the sitemap lists
  exactly the indexed localised URLs, each with its date and its
  alternates, and /llms.txt; every page's date is a real day, not ahead;
- every indexed page in every locale has a title and a description within
  the limits, unique in its locale, and its share tags say the same; every
  page's structured data names what its catalogue and its date say, and
  claims no price or rating (`tests/seo.test.ts`);
- /llms.txt, as the built server answers it, lists every indexed page in
  every locale and no other, every address in it is a page of the build or
  a twin, its notes come before its lists of links, and its headers are
  right (`tests/llms.test.ts`); every indexed page has a Markdown twin at
  both addresses, plain Markdown with absolute links, served as
  `text/markdown` with a `Link` to its page and no `noindex`, showing the
  build's values as its page does, linked from its head; any other `.md`
  address is a plain 404 (`tests/twins.test.ts`);
- internal links and references reach a file of the build;
- the built pages load nothing from another host;
- every page carries the content security policy, and nothing on a page
  breaks it;
- every page the server renders (`src/lib/serverPages.ts`) answers in every
  locale on the built server, `dist/server/entry.mjs`, started against one
  stub (`node:http`) of the API's internal listener (the plans of
  `tests/fixtures/internal-plans.json`) and of Supabase Auth, with the same
  checks of language, canonical URL, alternates, switch and policy, and no
  script; `/pro/` shows what the catalogue says; the forms of every sign-in
  method (the mail's link and code, a password with sign-up and reset,
  Google) ask Supabase Auth what they should, keep `next` to the site, refuse
  a form from another site and count attempts per address, and a method that
  is off is neither shown nor served (`tests/server.test.ts`, with more
  servers for fewer methods);
- the site's code reads only public values (the sign-in methods among them)
  and a rate limit from its environment and never names Supabase's secret key, and neither does the
  build (`tests/no-secrets.test.ts`).

## Layout

```
astro.config.mjs          site address, URL shape, i18n routing, the Node adapter, the content security policy, Tailwind
src/i18n/config.ts        the supported locales (Chrome's 55) and the implemented ones; the first is the default
src/i18n/messages/*.ts    one string catalogue per locale (en.ts is the source)
src/i18n/wordmark.ts      the wordmark every locale shows
src/i18n/validate.ts      the catalogue check (the build and the tests)
src/i18n/index.ts         messages(locale), the routes of a localised page
src/lib/pages.ts          every localised page, by id: path, the day its content last changed
src/lib/serverPages.ts    every localised page the server renders, by id: path, whether indexed, its day
src/lib/seo.ts            the indexed pages, the limits of titles and descriptions, the <title>
src/lib/ldjson.ts         a page's structured data (JSON-LD @graph)
src/lib/llms.ts           /llms.txt, the map of the site for agents
src/lib/twins.ts          the Markdown twins of the indexed pages, and each page's body
src/lib/tools/            the tool pages: the export's types, their list, Markdown to blocks, the twin, the media
tool-docs/                the extension's tool documentation, copied by script/tool-docs-sync.ts with checksums
manual-media/             the list of the guide's films on the media host, written by script/manual-media-sync.ts
tool-web/, public/live/    the extension's live tools (manifest, checksums; the files), by script/tool-web-sync.ts
docs/live-tools.md        the live tools: how the tools' code reaches the site, all 44 tools, the plan
src/lib/site.ts           the site's address
src/lib/operator.ts       who provides the site (the legal notice), from the build's environment
src/lib/legal.ts          the legal pages, in their order
src/lib/analytics.ts      the GA4 id of the build, gtag's first script, the consent script, Google's hosts
src/components/consent/   the cookie banner and the consent's choices (with analytics only)
src/lib/price.ts          a plan's price as the page shows it
src/lib/api/client.ts     the server's calls to the API's internal listener, as the signed-in person
src/lib/auth/             sign-in's settings and methods, the Supabase server client, the pending addresses, attempts
src/middleware.ts         reads the session on the pages that need it
src/env.d.ts              what the middleware gives a page (`locals.auth`)
src/lib/api/schema.gen.ts the internal API's types, written by script/gen
src/layouts/              <html lang>, title, canonical URL, alternates, share tags, structured data; the content in
                          the header's container (max-w-6xl), text at a measure of ~80ch (`.measure`)
src/components/           the header, the language, code font and theme switches; WithAside: the sticky aside with the table of
                          contents at lg (tool, legal and cookie pages); auth/: the sign-in pages' card, Google link;
                          tools/: a tool page's blocks, settings table and video
src/pages/[...locale]/    the localised pages; pro/ and the sign-in pages are rendered by the server
src/pages/auth/           the sign-in endpoints: sign-in (mail), password, google, callback, signout
src/pages/                404, robots.txt, sitemap.xml, llms.txt, [...twin].md (the Markdown twins),
                          install.sh (the companion in one command: a 302 to its latest release's script)
src/styles/tokens.css     the design tokens (working values)
src/styles/global.css     Tailwind, the token utilities and the style's shared pieces
src/brand/                the owner's mark (icon-16/48/128.svg, as the extension's), the drawings (tile.ts), the icons and cards (icons.ts)
script/tool-docs-sync.ts  brings the extension's tool documentation into tool-docs/ (or checks the copies)
script/manual-media-sync.ts  puts the guide's films on the media host and writes manual-media/ (or checks it)
script/tool-web-sync.ts   brings the extension's live tools into public/live/ (or checks the copies)
script/live-heights.ts    measures the room each live tool takes on its page (src/styles/live-heights.css)
script/companion-release.ts  asks GitHub whether the site names the companion's latest release
script/icons.ts           writes the icon set and the share cards into public/ from src/brand/
.claude/skills/           the project's skills: structured data, llms.txt, twins, share cards, the page checklist
tests/                    node:test, from the sources and from the build (dist/client/)
```

## Licence

The source is available under the
[Fair Core License, Version 1.0, ALv2 Future License](../LICENSE.md)
(`FCL-1.0-ALv2`), the same licence as the extension. It is not an open source
licence. In short, and the licence itself is what counts:

- You may read, build, use and change the code for any purpose except a
  competing one: you may not offer it, or a product made from it, to others as
  a commercial product or service that replaces this one or does substantially
  the same.
- You may not remove, change or get around a licence key check that protects
  paid features.
- Each version becomes available under the Apache License, Version 2.0 two
  years after it is published.

The name DevTab.Dev, its icons and the site's texts and images are not
licensed.
