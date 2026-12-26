/**
 * Every localised page of the site, by id: its locale-neutral path (`''` is
 * the home page) and the day its content last changed. The page itself is
 * `src/pages/[...locale]/<path>`; its title and description are `pages.<id>`
 * in every catalogue. The language switch, the alternates, the sitemap, the
 * structured data, /llms.txt, the Markdown twins and the tests read this
 * list, so a page missing here is a page the tests report as unlisted.
 *
 * `modified` (YYYY-MM-DD) is the one date of a page: the sitemap's
 * `<lastmod>` and the structured data's `dateModified` both read it, so they
 * cannot disagree. Set it to the day the page's visible content changes (its
 * markup or its catalogue strings, in any locale); a typo or a change of
 * style alone does not move it. Never the build's time: a date that moves on
 * every build makes search engines ignore every date of the site. A page
 * with passages for Firefox (src/lib/firefox.ts) is dated by the listing in
 * Firefox Add-ons once there is one (`datedWithFirefox`).
 */
import { datedWithFirefox } from './firefox.ts';
import { firefoxSince } from './store.ts';

export interface Page {
  readonly path: string;
  readonly modified: string;
}

/** The pages of every build, and the one the listing in Firefox Add-ons adds. */
type Pages = Readonly<Record<'home' | 'cookies' | 'terms' | 'privacy' | 'scratches', Page>> & {
  readonly firefox?: Page;
};

export type PageId = keyof Pages;

/**
 * The pages of a build whose listing in Firefox Add-ons is public since a
 * day (`null`: not yet, and no page about Firefox is built, listed or
 * linked). For the build's own list, `pages`, and for the tests of both.
 */
export const pagesWith = (since: string | null): Pages => ({
  home: { path: '', modified: datedWithFirefox('2026-12-24', since) },
  cookies: { path: 'cookies/', modified: '2026-12-19' },
  terms: { path: 'terms/', modified: datedWithFirefox('2026-12-11', since) },
  privacy: { path: 'privacy/', modified: datedWithFirefox('2026-12-24', since) },
  scratches: { path: 'scratches/', modified: datedWithFirefox('2026-12-12', since) },
  ...(since === null ? {} : { firefox: { path: 'firefox/', modified: datedWithFirefox('2026-12-26', since) } }),
});

export const pages = pagesWith(firefoxSince);
