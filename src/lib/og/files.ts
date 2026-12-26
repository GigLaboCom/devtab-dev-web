/**
 * Which share card (Open Graph, X) a page shows, by its address: the file
 * the build draws it into (src/pages/og/), its size and type. Pure: the head
 * (src/layouts/BaseLayout.astro), the build's endpoints and the tests read
 * it.
 *
 * - A page with a card of its own: the home page, the list of tools and
 *   each tool page, the guide's pages and support, Pro, the scratches, the
 *   page about Firefox; one per language it is written in, `og/<path>.<locale>.png`
 *   (`og/tools/json.ru.png`).
 * - Any other page of a language: that language's home card, the product
 *   with the positioning line.
 * - A page of no language (the 404): `og.png`, the English home card.
 */
import { localePath, type Locale } from '../../i18n/config.ts';

export const CARD_SIZE = { width: 1200, height: 630 } as const;
export const CARD_TYPE = 'image/png';
/** The site's card: the English home card at the site's root. */
export const SITE_CARD_FILE = 'og.png';

/** Whether the page at a locale-neutral path (`tools/json/`, `''` for home) has a card of its own. */
export function hasOwnCard(path: string): boolean {
  return (
    path === '' ||
    path === 'scratches/' ||
    path === 'firefox/' ||
    path === 'pro/' ||
    path === 'support/' ||
    path.startsWith('tools/') ||
    path.startsWith('docs/')
  );
}

/** The file of a card of its own: `og/home.<locale>.png` for the home page, else `og/<path>.<locale>.png`. */
export function ownCardFile(path: string, locale: Locale): string {
  const name = path === '' ? 'home' : path.replace(/\/$/, '');
  return `og/${name}.${localePath(locale)}.png`;
}

/** The card a page shows: its own, its language's home card, or the site's (no page, no language). */
export function cardFile(path: string | undefined, locale: Locale | undefined): string {
  if (path === undefined || locale === undefined) return SITE_CARD_FILE;
  return ownCardFile(hasOwnCard(path) ? path : '', locale);
}
