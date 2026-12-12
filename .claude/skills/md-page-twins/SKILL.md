---
name: md-page-twins
description: Maintain the Markdown twins of the site's indexed pages (src/lib/twins.ts, src/pages/[...twin].md.ts), the plain-Markdown version of every indexed page in every locale at <page>/index.md and <page>.md. Use when a page or a locale is added, when a page's markup or catalogue section changes, when a twin leaks HTML or a relative link or is missing, when the head link misbehaves, or when asked for Markdown or LLM-readable pages.
allowed-tools: Bash, Read, Write, Edit, Glob, Grep
---

# Markdown twins

An agent should not have to strip a page's HTML. Every indexed page
(`indexedPages` in `src/lib/seo.ts`) has a twin in every locale, which the
site's server answers from the catalogues and the build's values, so it
never says what its page does not.

| Piece                                                          | File                                          |
| -------------------------------------------------------------- | --------------------------------------------- |
| Shape, addresses, and each page's body (`bodies`)              | `src/lib/twins.ts`                            |
| The server's route (`prerender = false`), headers and 404      | `src/pages/[...twin].md.ts`, `twinHeaders`    |
| `<link rel="alternate" type="text/markdown">` on indexed pages | `src/layouts/BaseLayout.astro`                |
| Named in /llms.txt                                             | `src/pages/llms.txt.ts` (`twin`)              |
| The checks                                                     | `tests/twins.test.ts`, `tests/server.test.ts` |

## Decisions

| Decision                 | Value                                                                                                                              | Why                                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Addresses                | `<page>/index.md` (advertised) and `<page>.md`; the default home page `/index.md` and `/.md`                                       | llmstxt.org's form for a URL without a file name; crawlers try `<page>.md`.                               |
| Which pages              | indexed pages only; a `noindex` page has no twin and no head link                                                                  | Same visibility as the page.                                                                              |
| Body                     | built from the catalogue, the page's sections in its order                                                                         | The copy is in catalogues; converting HTML would add a dependency for nothing.                            |
| Home page                | lists the site's pages; the placeholder copy (`landing`) is left out and the twin says so                                          | Never advertise placeholder copy as content.                                                              |
| `/pro/`                  | live: the plans of `GET /internal/plans` on each request, as the page shows them; the page's cache, 503 `no-store` without the API | The page itself shows them; a twin that pointed away would leave an agent without the plans.              |
| Framing lines            | English (provenance, Related)                                                                                                      | For agents, like /llms.txt.                                                                               |
| `Accept: text/markdown`  | not answered on the page URL                                                                                                       | The Node server sends a prerendered file before any site code runs.                                       |
| Served by                | the site's server, never a static file                                                                                             | The adapter sends static files without our headers.                                                       |
| Headers                  | `text/markdown; charset=utf-8`, `inline`, `Content-Language`, `Link` canonical + describedby, `nosniff`, CORS `*`, an hour's cache | What agents look for; the canonical link names the page search engines index. Addresses percent-encoded.  |
| `noindex`                | none                                                                                                                               | An agent that honours it would refuse the twin; `rel="canonical"` already keeps it out of search results. |
| The build's values       | the `PUBLIC_` values of `import.meta.env` and the `site`, inlined when the site is built                                           | The legal pages and the cookie policy read them at build time; the server's environment may differ.       |
| An unknown `.md` address | a plain-text 404                                                                                                                   | A page an agent could quote back is worse than none.                                                      |
| Sitemap                  | twins never listed                                                                                                                 | A twin is not a canonical page.                                                                           |

## Tool pages

A tool page (`/tools/<slug>/`, docs/pages.md "Tool pages") has a twin only in the
languages it is written in. Its body is not in `bodies`: it renders the
same blocks as the page (`src/lib/tools/page.ts`) through
`src/lib/tools/twin.ts`, so a change to what a tool page shows changes its
twin by itself; `tests/tools.test.ts` checks both.

## When a page changes

- **A new indexed page**: add its body to `bodies` in `src/lib/twins.ts`
  (the test fails without one), from its catalogue section, in the order the
  page shows it. Prose through `plain()`, names the page sets in a
  monospace face through `code()`, tables as GFM.
- **A page's markup gains or loses a section**: change its body in the same
  commit, and bump the page's `modified`.
- **A section shown only in some builds** (the analytics rows of the cookie
  policy): follow the same condition (`analytics` in `TwinInput`).
- **The plans page's markup changes** (`src/pages/[...locale]/pro/index.astro`):
  change `proBody` in the same commit; it reads the same catalogue
  (`plans` in `TwinInput`) and must show what the page shows.

## Checks

`pnpm check`: `tests/twins.test.ts` starts the built server and proves a
twin answers at both addresses for every indexed page and locale with its
headers and without `noindex`, an unknown `.md` address is a plain 404, no
twin is a static file, a twin has no HTML, only absolute links and one `#`
heading, carries its title, description, canonical URL, locale and date
and the build's values as its page does; every indexed page links its twin
and the 404 none; /llms.txt names every twin. By hand:

```bash
pnpm build && HOST=127.0.0.1 PORT=4321 pnpm start &
curl -sD - http://127.0.0.1:4321/ru/cookies/index.md
grep -o '<link rel="alternate" type="text/markdown"[^>]*>' dist/client/de/index.html
```
