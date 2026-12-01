---
name: md-page-twins
description: Maintain the Markdown twins of the site's indexed pages (src/lib/twins.ts, src/pages/[...twin].md.ts), the plain-Markdown version of every indexed page in every locale at <page>/index.md and <page>.md. Use when a page or a locale is added, when a page's markup or catalogue section changes, when a twin leaks HTML or a relative link or is missing, when the head link misbehaves, or when asked for Markdown or LLM-readable pages.
allowed-tools: Bash, Read, Write, Edit, Glob, Grep
---

# Markdown twins

An agent should not have to strip a page's HTML. Every indexed page
(`indexedPages` in `src/lib/seo.ts`) has a twin in every locale, prerendered
from the catalogues, so it never says what its page does not.

| Piece                                                          | File                                          |
| -------------------------------------------------------------- | --------------------------------------------- |
| Shape, addresses, and each page's body (`bodies`)              | `src/lib/twins.ts`                            |
| The prerendered route                                          | `src/pages/[...twin].md.ts`                   |
| `<link rel="alternate" type="text/markdown">` on indexed pages | `src/layouts/BaseLayout.astro`                |
| Named in /llms.txt                                             | `src/pages/llms.txt.ts` (`twin`)              |
| The checks                                                     | `tests/twins.test.ts`, `tests/server.test.ts` |

## Decisions

| Decision                              | Value                                                                                     | Why                                                                                                                              |
| ------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Addresses                             | `<page>/index.md` (advertised) and `<page>.md`; the default home page `/index.md` only    | llmstxt.org's form for a URL without a file name; crawlers try `<page>.md`.                                                      |
| Which pages                           | indexed pages only; a `noindex` page has no twin and no head link                         | Same visibility as the page.                                                                                                     |
| Body                                  | built from the catalogue, the page's sections in its order                                | The copy is in catalogues; converting HTML would add a dependency for nothing.                                                   |
| Home page                             | lists the site's pages; the placeholder copy (`landing`) is left out and the twin says so | Never advertise placeholder copy as content.                                                                                     |
| `/pro/`                               | points at the page                                                                        | Plans and prices come from the API per request; a prerendered twin cannot hold them.                                             |
| Framing lines                         | English (provenance, Related)                                                             | For agents, like /llms.txt.                                                                                                      |
| `Accept: text/markdown`               | not answered on the page URL                                                              | The Node server sends a prerendered file before any site code runs; the static files are served as `text/markdown` by extension. |
| Headers (`Link: rel=canonical`, CORS) | none                                                                                      | Static files; the front matter carries `canonical`.                                                                              |
| Sitemap                               | twins never listed                                                                        | A twin is not a canonical page.                                                                                                  |

## When a page changes

- **A new indexed page**: add its body to `bodies` in `src/lib/twins.ts`
  (the test fails without one), from its catalogue section, in the order the
  page shows it. Prose through `plain()`, names the page sets in a
  monospace face through `code()`, tables as GFM.
- **A page's markup gains or loses a section**: change its body in the same
  commit, and bump the page's `modified`.
- **A section shown only in some builds** (the analytics rows of the cookie
  policy): follow the same condition (`analytics` in `TwinInput`).

## Checks

`pnpm check`: `tests/twins.test.ts` proves a twin exists at both addresses
for every indexed page and locale and nowhere else, has no HTML, only
absolute links and one `#` heading, carries its title, description,
canonical URL, locale and date; every indexed page links its twin and the
404 none; /llms.txt names every twin. By hand:

```bash
pnpm build && cat dist/client/ru/cookies/index.md
grep -o '<link rel="alternate" type="text/markdown"[^>]*>' dist/client/de/index.html
```
