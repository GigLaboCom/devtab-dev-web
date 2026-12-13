---
name: og-image
description: Create or update the share cards (Open Graph and X, 1200 × 630) of the site, drawn at build time by src/lib/og/ (Satori and sharp, the site's fonts) from the pages' own words and the product's pictures in src/assets/og/. Use when asked for an og-image, a social preview or share card, when a page should get a card of its own or a new template, when the cards' look changes, or when the store's captures change.
allowed-tools: Read, Edit, Write, Grep, Glob, Bash
---

# Share cards

## How it works

- `src/lib/og/files.ts` (pure): which page shows which file.
  `hasOwnCard(path)` lists the pages with a card of their own (home, the
  list of tools, every tool page, the guide and support, Pro, the
  scratches): `og/<path>.<locale>.png`. Any other page shows its
  language's home card; the 404 `og.png`.
- `src/lib/og/cards.ts` (Astro): each card's words, from the pages' own
  (catalogues, the tools' export, the guide's front matter), its template,
  and its alternative text. `shareCards()` is every card of the build,
  `pageCard(path, locale)` what the head writes.
- `src/lib/og/render.ts` (pure Node): the templates `home`, `feature`,
  `page`; Satori lays them out in Inter and JetBrains Mono
  (`@fontsource/*` files, text as shapes), sharp rasterises; the line's
  size is measured to fit.
- `src/pages/og/[...card].png.ts` and `src/pages/og.png.ts`: prerendered
  endpoints; `src/lib/og/renderer.ts` draws every card at the first one, a
  few at a time.
- `HeadIcons.astro` writes `og:image` (absolute), its type, size and alt,
  `twitter:card`, `twitter:image`, `twitter:image:alt`; the structured data
  names the same file.
- The product's pictures: `src/assets/og/product.<locale>.jpg` and
  `review.<locale>.jpg`, cut from the developer documents' store captures
  by `script/og-pictures.ts` (the cuts are `PRODUCT` and `REVIEW` in
  `render.ts`).

## Workflow

1. A new page with a card of its own: add its path to `hasOwnCard`, its
   words to `specOf` in `cards.ts` and its path to `shareCards()`; a tool,
   docs or locale needs nothing (they follow from data).
2. Look at the cards: `pnpm build`, then Read a few of
   `dist/client/og/**` (a long title, Cyrillic, a long summary). Text must
   not be clipped and must read at 500 px wide.
3. A change of the drawing: `UPDATE_OG_SNAPSHOTS=1 node --test
tests/og.test.ts`, look at `tests/fixtures/og/*.png`, commit them.
4. New captures in the store: `node script/og-pictures.ts --from
<developer documents>/store/assets`, look, commit `src/assets/og/`.
5. `pnpm check`: `tests/og.test.ts` checks every page's tags, every
   card's size (1200 × 630) and weight (under 300 KB), that the build
   draws no card no page shows, the server's caching, and the snapshots.

## Rules

- A card's words are the page's own: no claim, price, rating or tagline
  written for a card.
- Colours are the dark theme's and the mark's (`src/styles/tokens.css`,
  `src/brand/tile.ts`): a card cannot follow the reader's theme.
- Nothing is fetched while drawing: fonts, tile and pictures are files of
  the repository. No script and no new host for the pages: the cards are
  files of the site (`img-src 'self'`).
- 1200 × 630 PNG, under 300 KB; the server caches them for a day
  (`patches/`), as their names stay when their words change.
