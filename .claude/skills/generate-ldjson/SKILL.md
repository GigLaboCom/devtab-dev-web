---
name: generate-ldjson
description: Maintain the JSON-LD structured data of the site's pages (src/lib/ldjson.ts, one schema.org @graph per page and locale, written by BaseLayout.astro). Use when asked to add or change structured data or schema.org types, when a page is added, when the audit reports a JSON-LD name, date or type problem, or before adding any product fact (price, rating, platform) to the markup.
allowed-tools: Read, Edit, Grep, Glob, Bash
---

# Structured data (JSON-LD)

Every page with a `page` (all but the 404) carries one
`<script type="application/ld+json">` with one `@graph`, built from data on
every build. Nothing is written by hand per page: the graph follows from
`src/lib/pages.ts` / `src/lib/serverPages.ts` and the catalogues.

| Piece                                        | File                                                                           |
| -------------------------------------------- | ------------------------------------------------------------------------------ |
| The builder (pure, no Astro import)          | `src/lib/ldjson.ts` (`pageGraph`, `ldJsonText`, `breadcrumbPaths`)             |
| Where it is rendered, with the page's inputs | `src/layouts/BaseLayout.astro`                                                 |
| The page's date (`dateModified`)             | `modified` in `src/lib/pages.ts` / `src/lib/serverPages.ts`                    |
| The logo, the share card                     | `LOGO` in `src/brand/icons.ts`, `pageCard()` in `src/lib/og/cards.ts`          |
| The checks                                   | `tests/seo.ts` (`ldJsonProblems`), `tests/seo.test.ts`, `tests/server.test.ts` |

## The graph

| Node                  | On           | Fields and their source                                                                                                                                                                                                                                                          |
| --------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WebPage` (first)     | every page   | `url` canonical, `name` = `pages.<id>.title`, `description` = `pages.<id>.description`, `inLanguage`, `dateModified` = `modified`, `primaryImageOfPage` = the page's share card                                                                                                  |
| `WebSite`             | every page   | the site's origin, the wordmark, `inLanguage` = every locale                                                                                                                                                                                                                     |
| `Organization`        | every page   | the publisher: the wordmark, the origin, `logo` = `LOGO` (512 px icon)                                                                                                                                                                                                           |
| `BreadcrumbList`      | not the home | home → each level of the path that is a page → this page, by titles                                                                                                                                                                                                              |
| `SoftwareApplication` | home only    | the extension: wordmark, the home description, `BrowserApplication`, `operatingSystem: Chrome`                                                                                                                                                                                   |
| `SoftwareApplication` | tool pages   | the tool (`src/lib/tools/ld.ts`): the page's `#` heading, its summary, `DeveloperApplication`, `operatingSystem: Chrome`; no price                                                                                                                                               |
| `VideoObject`         | tool pages   | only when the build publishes the film and its poster: the tour's title, its steps' captions, poster, mp4, `duration` as the caption rounds it, `uploadDate` = `modified` as a date and time with its zone, `caption` (the WebVTT as a `MediaObject`, `text/vtt`) when published |
| `FAQPage`             | tool pages   | the page's `{#faq}` questions and answers, the words it shows (an answer as small HTML: paragraphs, lists, links, emphasis)                                                                                                                                                      |

The `WebPage` is first because an audit takes the first node whose `url` is
the page as the page's own (its dates and name).

## Rules

1. **Only what the page shows and what is true.** Names and descriptions are
   the catalogue's strings, never reworded. No `offers`, `price`,
   `aggregateRating`, `review`: the prices come from the API at request time
   and the home page's copy is a placeholder. The test refuses these keys.
2. **No `HowTo`**: Google shows none since 2023-09-13. `FAQPage` only on a
   tool page, from its own `{#faq}` section (the owner's word), though
   Google no longer shows FAQ results either (since 2026-05-07): it is for
   the other readers of schema.org; the test checks it says the page's words.
3. **One date.** `dateModified` is the page's `modified`, the same value as
   the sitemap's `<lastmod>`. Never the build time. Bump `modified` when the
   page's visible text changes (markup or catalogue, any locale). A film's
   `uploadDate` (and the sitemap's `<video:publication_date>`) is the one
   exception to "a day": Google wants a time and its zone there, so
   `isoDateTime()` makes the day its midnight in UTC
   (`2026-12-12T00:00:00+00:00`); a film without a date gets no VideoObject.
4. **Absolute URLs from the site's address** (`Astro.site`, `SITE_URL`);
   never a hard-coded host.
5. A new type is added in `pageGraph` from data (a field of the page's entry
   or its catalogue), with its check in `ldJsonProblems` in the same change.
   A `SoftwareApplication` gets `offers` only when the owner publishes a
   price on the page itself, and a rating never without a real, sourced one.

## Workflow

1. Read the page (`src/pages/[...locale]/…`) and its catalogue entry.
2. Change `src/lib/ldjson.ts` (and the inputs in `BaseLayout.astro`).
3. `pnpm build` and look at one page:
   `grep -o '<script type="application/ld+json">[^<]*' dist/client/ru/cookies/index.html`
4. `pnpm check`. For a server page, `tests/server.test.ts` checks the same
   graph on the built server.
5. On a live site, the global `site-seo-audit` skill compares JSON-LD names
   with the visible text and `dateModified` with `<lastmod>`.
