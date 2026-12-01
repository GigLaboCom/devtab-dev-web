---
name: llms-txt-update
description: Audit and update the site's /llms.txt, the map of the site for AI agents (src/lib/llms.ts, src/pages/llms.txt.ts). Use when a page, an indexed server page or a locale is added or removed, when a fact the file states changes (what the product is, its languages, where the plans are), when someone says llms.txt is stale or has dead links, or for a periodic accuracy pass.
allowed-tools: Bash, Read, Write, Edit, Glob, Grep
---

# Keep `/llms.txt` accurate

`/llms.txt` (llmstxt.org) is prerendered into `dist/client/llms.txt`, plain
text, English. It has two halves:

| Half                                                                    | Source                                                       | Goes stale?                      |
| ----------------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------- |
| Page lists: every indexed page × locale, title, description, date, twin | `indexedPages` (`src/lib/seo.ts`) and the catalogues         | No. Never list a page by hand.   |
| Framing: the summary line, "Facts this site states", "Not listed"       | `llmsTxt()` in `src/lib/llms.ts`; `framingModified` dates it | Yes: this is what a pass checks. |

The sitemap lists `/llms.txt` once, dated by the newest of `framingModified`
and the pages' `modified`; `robots.txt` names it in a comment; every page
links it (`<link rel="describedby">`).

## Workflow

1. `pnpm build && cat dist/client/llms.txt`.
2. **Facts**: read every line of the framing against the site. Each claim
   must be on a page or in the data (`src/i18n/config.ts` for the
   languages, `pages.home.description` for what the product is). No price,
   no feature the pages do not state, nothing from `landing` (placeholder
   copy). If a claim cannot be sourced, drop it.
3. **Not listed**: every kind of page that exists but is not indexed
   (`index: false` in `src/lib/serverPages.ts`) is explained there by kind,
   never linked.
4. When the framing changed, set `framingModified` to today.
5. `pnpm check`. `tests/llms.test.ts` proves: every indexed page in every
   locale is listed once with its catalogue's words, no other page is
   linked, every address of the site in the file is a built file or an
   indexed server page, no hidden page appears, no price; every page links
   the file. `tests/twins.test.ts` proves every twin is named.
6. On a deployed site, the global `site-seo-audit` skill checks llms.txt for
   dead links.

Report what changed and the source of each new claim; "no change needed" is
a valid outcome.

## Guardrails

- Prose stays English in every case; only the pages' titles and
  descriptions are in their locales.
- Never hard-code the host: `llmsTxt()` gets `siteUrl` and `url()`.
- Never `noindex` the file; an agent that honours it would refuse the map.
- Never list `/auth/` endpoints or the API.
