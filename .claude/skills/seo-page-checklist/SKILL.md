---
name: seo-page-checklist
description: The checklist for adding, renaming, removing or rewriting a page of the site, or adding a locale, so that search engines and agents see it right - the page list and its date, six catalogues with a title and description within the limits, the sitemap, robots, the JSON-LD graph, /llms.txt, the Markdown twin and the share card. Use whenever a page is added or removed, a page's text changes, or a page moves between indexed and noindex.
allowed-tools: Read, Edit, Write, Grep, Glob, Bash
---

# Adding or changing a page: what to touch

Most of it follows from data; this is what you write and what to look at.

## Adding a page

1. **The page**: `src/pages/[...locale]/<path>.astro`, once for every
   locale (`localeStaticPaths`, or `localeOfParam` on a server page), in
   `<BaseLayout locale={locale} page="<id>">`. No text in the template.
2. **The list, with its date**:
   - prerendered: `<id>: { path: '<path>/', modified: '<today>' }` in
     `src/lib/pages.ts`;
   - rendered by the server: an entry in `src/lib/serverPages.ts` with
     `index` (whether search engines may index it), `session`, `signIn`,
     `script` and `modified`.
3. **Six catalogues**: `pages.<id>.title` and `pages.<id>.description` (and
   the page's strings) in `src/i18n/messages/{en,ru,de,es,fr,pt-BR}.ts`.
   English is the source; the others are working translations (D55: a
   separate Sonnet pass translates; until then mark copies
   `// English until translated`). For an indexed page
   (`TITLE_MAX_CHARS`, `TITLE_MAX_PIXELS`, `DESCRIPTION_MIN_CHARS`,
   `DESCRIPTION_MAX_CHARS` in `src/lib/seo.ts`): `<title>` (the title and
   ` · DevTab.Dev`) at most 60 characters and about 580 px, description 120
   to 160 characters, both unique in the locale. A description that must
   stay short because its text awaits the owner goes on
   `shortDescriptionsAwaitingOwner`, never padded with invented words.
4. **The Markdown twin** (indexed pages only): its body in `bodies` in
   `src/lib/twins.ts`, from the catalogue, in the page's order. See the
   `md-page-twins` skill.
5. **Share card**: nothing to do (the site's card), unless the page needs
   its own: the `og-image` skill.
6. **Structured data**: nothing to do; `src/lib/ldjson.ts` builds the
   page's `WebPage` and breadcrumb from the title, description and date.
   A new kind of node: the `generate-ldjson` skill.
7. **Sitemap, robots, /llms.txt**: nothing to write. An indexed page joins
   `indexedPages` (`src/lib/seo.ts`) and with it the sitemap (with
   `<lastmod>` and alternates incl. `x-default`), /llms.txt and the twins;
   a `noindex` page joins none and carries `<meta name="robots"
content="noindex">`. Never block a page in `robots.txt` (its `noindex`
   would never be seen). Read the framing of /llms.txt if the page changes
   what the site is: the `llms-txt-update` skill.
8. `pnpm check`; `pnpm test:layout` after `pnpm build` when the page has
   markup; `PUBLIC_GA_ID=G-TEST12345 pnpm build && PUBLIC_GA_ID=G-TEST12345
pnpm test` when it shows something only with analytics.

## Changing a page's text

- Bump its `modified` to the day the visible text changed, in the same
  commit (markup or any catalogue). Not for typos or style alone.
- Change its twin's body if a section came or went.
- Its share card follows from its words at the next build (src/lib/og/).

## Removing a page or hiding it

- Take it out of `pages.ts` / set `index: false`: the sitemap, /llms.txt and
  the twin follow. Remove its body from `bodies` (its share card
  goes with the page: src/lib/og/files.ts), and say in "Not listed" of /llms.txt why a kind of page is
  hidden.

## Adding a locale

docs/localisation.md, "Add a locale". The sitemap, alternates, JSON-LD `inLanguage`,
/llms.txt and twins follow from `locales`; the new catalogue needs every
page's title and description within the limits above.

## What guards it

`tests/site.test.ts` (pages, sitemap with dates, robots), `tests/seo.test.ts`
(titles and descriptions, share tags, JSON-LD), `tests/llms.test.ts`,
`tests/twins.test.ts`, `tests/icons.test.ts`, `tests/server.test.ts` (the
same for server pages). On a deployed site: the global `site-seo-audit` and
`seo-change-monitor` skills.
