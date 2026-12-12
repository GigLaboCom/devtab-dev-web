/**
 * The home page's hero experiment (docs/pages.md, "Hero experiments"): the
 * English home page carries every variant of its hero's title and line under
 * it, and a script in its <head> (`heroScript`, allowed by its hash) picks one
 * before the first paint, so nothing moves and the page stays one cacheable
 * file. The pick goes on <html> as `data-hero`; CSS (src/styles/global.css,
 * "The hero's variants") shows that variant's lines and hides the others.
 *
 * - A link may force a variant: `?utm_content=<id>` (a post's own link) or
 *   `?v=<id>` (a look at one), any variant of `heroVariants`, active or not.
 * - Otherwise the variant kept in localStorage (`HERO_KEY`) when it is still
 *   active, else one of the active ones at random, then kept. No cookie.
 * - Crawlers and browsers without script see the first variant (the
 *   default); so does a browser without storage, picking anew each time.
 *
 * The variant names the campaign of every store link (src/scripts/get-extension.ts,
 * `utm_campaign`) on every page, and rides on the site's own events
 * (src/scripts/site-events.ts, src/lib/events.ts). Pure: the pages, the
 * client scripts and the tests read it.
 */

/** Every variant, the default first; its words are `landing.heroVariants.<id>` in the catalogues. */
export const heroVariants = ['projects-git-terminal', 'projects', 'inside', 'actions', 'agent'] as const;
export type HeroVariant = (typeof heroVariants)[number];

/**
 * The variants a new visitor may get, at random with equal odds. Fewer at a
 * time give an answer sooner on a small audience: two is the practical number
 * (docs/pages.md, "Hero experiments").
 */
export const activeHeroVariants: readonly HeroVariant[] = [
  'projects-git-terminal',
  'projects',
  'inside',
  'actions',
  'agent',
];

/** The default: what crawlers, browsers without script, and the other languages' pages stand for. */
export const defaultHeroVariant: HeroVariant = heroVariants[0];

/** The languages whose home page runs the experiment; the others keep their hero (`landing.hero`). */
export const heroExperimentLocales: readonly string[] = ['en'];

/** The localStorage key that keeps a visitor's variant on this browser. */
export const HERO_KEY = 'devtab-hero';

/** What stands for "no variant" in a store link's campaign and in an event. */
export const NO_VARIANT = 'none';

/** Whether a value is a variant's id. */
export function isHeroVariant(value: unknown): value is HeroVariant {
  return typeof value === 'string' && (heroVariants as readonly string[]).includes(value);
}

/**
 * The script in the English home page's <head>, before the first paint:
 * picks the variant, keeps it, and sets `data-hero` on <html>. Valid script
 * on its own (tests/hero.test.ts runs it); astro.config.mjs allows it by its
 * hash, computed from this same text.
 */
export const heroScript = `(() => {
  const all = ${JSON.stringify(heroVariants)};
  const active = ${JSON.stringify(activeHeroVariants)};
  const key = '${HERO_KEY}';
  // Crawlers see the default, as browsers without script do.
  if (/bot|crawl|spider|slurp|lighthouse|pagespeed|headless/i.test(navigator.userAgent)) return;
  let hero = null;
  try {
    const query = new URLSearchParams(location.search);
    const forced = query.get('utm_content') || query.get('v');
    if (all.includes(forced)) hero = forced;
  } catch {
    // No query to read: pick below.
  }
  let kept = null;
  try {
    kept = localStorage.getItem(key);
  } catch {
    // No storage (a private window, blocked site data): a pick for this page only.
  }
  if (!hero) hero = active.includes(kept) ? kept : active[Math.floor(Math.random() * active.length)];
  if (!all.includes(hero)) return;
  if (hero !== kept) {
    try {
      localStorage.setItem(key, hero);
    } catch {
      // Not kept: the next page picks again.
    }
  }
  document.documentElement.setAttribute('data-hero', hero);
})();`;

/**
 * Where a store button sits, its link's `utm_medium`: the home page's hero,
 * its bands between sections, the free plan's card, its last call to action,
 * the header's bar and menu, the corner reminder, a tool page (and the scratches page), and the documentation's links
 * to the listing.
 */
export const storePlaces = ['hero', 'band', 'plans', 'cta', 'header', 'toast', 'tool', 'docs'] as const;
export type StorePlace = (typeof storePlaces)[number];

/** The source every store link names, for the store's own report of installs by source. */
export const STORE_SOURCE = 'devtab.dev';

/**
 * The store's address with this site's UTM parameters: the source, the
 * button's place, and the campaign, `none` until the page's script names the
 * visitor's variant (src/scripts/get-extension.ts).
 */
export function storeHref(store: string, place: StorePlace, campaign: string = NO_VARIANT): string {
  const url = new URL(store);
  url.searchParams.set('utm_source', STORE_SOURCE);
  url.searchParams.set('utm_medium', place);
  url.searchParams.set('utm_campaign', campaign);
  return url.href;
}

/** The variant a page stands for: its own `data-hero` (the English home page), else the one this browser keeps. */
export function currentVariant(root: { getAttribute(name: string): string | null }, kept: string | null): string {
  const own = root.getAttribute('data-hero');
  if (isHeroVariant(own)) return own;
  return isHeroVariant(kept) ? kept : NO_VARIANT;
}
