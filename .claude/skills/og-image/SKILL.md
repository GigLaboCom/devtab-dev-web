---
name: og-image
description: Create or update the share cards (Open Graph and X, 1200 × 630) of the site: the site's card public/og.png, and a page's own card in public/og/, drawn by `pnpm icons` from the brand art and the page's title. Use when asked for an og-image, a social preview or share card for a page, when a page's title changes and it has its own card, or when the brand art changes.
allowed-tools: Read, Edit, Write, Grep, Glob, Bash
---

# Share cards

## How it works

- **The site's card**, `public/og.png` (`OG_IMAGE` in `src/brand/icons.ts`):
  the brand's tile and the wordmark on the theme colour with a blue and
  violet glow. Every page shows it unless it has its own.
- **A page's own card**: an entry in `pageCards` (`src/brand/icons.ts`),
  `{ name, localised }`. `script/icons.ts` draws the site's card with the
  page's title from its catalogue under the wordmark (`renderOg(headline)`)
  into `public/og/<name>.png` (English) or, with `localised: true`,
  `public/og/<name>.<locale>.png` for every locale.
- `shareCard(page, locale)` picks the file; `HeadIcons.astro` writes
  `og:image` (absolute, on the site's host) and its size, and the structured
  data names the same image (`primaryImageOfPage`).
- Everything is drawn with sharp from SVG, at build of the cards, not of the
  site: the PNGs are committed (the build needs no sharp). The text is set
  in the fonts of the machine that runs it (Inter first).

## Workflow

1. Pick the page and decide whether the card needs its words in each
   language (`localised: true`, the usual case for a page with a title).
2. Add `<id>: { name: '<slug>', localised: true }` to `pageCards`.
3. `pnpm icons --out .scratch/icons` and **look at** the new PNGs (Read the
   images): no clipped text, readable at small size. A title wider than the
   card fails the script: shorten the title in the catalogue, or leave the
   page on the site's card.
4. `pnpm icons` (into `public/`), then `pnpm check`: `tests/icons.test.ts`
   fails on a listed card that is missing or of the wrong size, and the seo
   tests check that the page's `og:image` and structured data name it.
5. Commit the PNGs with the change to `pageCards`.

## Rules

- A card's words are the page's own title from its catalogue: no claim,
  price, rating or tagline. No card from placeholder copy: while the
  pages' texts await the owner, pages stay on the site's card.
- Keep `public/og.png` byte for byte when changing the script: compare
  `pnpm icons --out .scratch/icons` with `public/og.png` (`cmp`).
- Colours come from `src/brand/tile.ts` (`BRAND_BACKGROUND`,
  `GRADIENT_FROM`, `GRADIENT_TO`); the card cannot follow the reader's theme.
- 1200 × 630 PNG, under about 200 KB.
