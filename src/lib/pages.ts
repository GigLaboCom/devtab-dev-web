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
 * every build makes search engines ignore every date of the site.
 */
export interface Page {
  readonly path: string;
  readonly modified: string;
}

export const pages = {
  home: { path: '', modified: '2026-12-01' },
  cookies: { path: 'cookies/', modified: '2026-12-01' },
  terms: { path: 'terms/', modified: '2026-12-01' },
  privacy: { path: 'privacy/', modified: '2026-12-01' },
  impressum: { path: 'impressum/', modified: '2026-12-01' },
} as const satisfies Record<string, Page>;

export type PageId = keyof typeof pages;
