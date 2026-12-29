/**
 * The documentation pages, as data: the user's guide under `/docs/` and the
 * support page `/support/`. Each page's words are a Markdown file of
 * `src/content/docs/<locale>/<id>.md` (its front matter gives the title, the
 * description and the sidebar's section); this list gives the order, the
 * address, the languages and the day each language last changed.
 *
 * The guide is written in English only for now: a language without its own
 * text gets no page and no alternate, never an English stand-in (as the tool
 * pages, src/lib/tools/pages.ts). The addresses are fixed: the extension
 * links them.
 *
 * The Video guide is a page only of a build that has a film
 * (src/lib/docs/films.ts): `docsPagesWith` gives the pages for any set of
 * them, `docsPages` those of this build. A film moves the date of the page it
 * stands on by itself: it is something new there.
 *
 * Pure (no Astro): the tests read it too.
 */
import type { Locale } from '../../i18n/config.ts';
import { datedWithFirefox } from '../firefox.ts';
import { manualFilms, type ManualFilm } from './films.ts';

export interface DocsPageEntry {
  /** The Markdown file's name, without `.md`. */
  readonly id: string;
  /** The locale-neutral path. */
  readonly path: string;
  /** The languages the page is written in. */
  readonly locales: readonly Locale[];
  /** YYYY-MM-DD per language: the day what the page shows in it last changed. */
  readonly modified: Readonly<Partial<Record<Locale, string>>>;
}

/**
 * The pages with passages for Firefox (src/lib/firefox.ts): the listing in
 * Firefox Add-ons changes them, so it dates them too.
 */
export const docsWithFirefox: readonly string[] = [
  'index',
  'getting-started',
  'companion-install',
  'terminal',
  'projects',
  'pro',
  'privacy-and-data',
  'troubleshooting',
  'faq',
  'support',
];

const en = (id: string, path: string, modified: string): DocsPageEntry => ({
  id,
  path,
  locales: ['en'],
  modified: { en: docsWithFirefox.includes(id) ? datedWithFirefox(modified) : modified },
});

/** The day the Video guide's own words last changed; the page is dated by it or by its newest film. */
const videoGuideFramingModified = '2026-12-29';

const uploads = (films: readonly ManualFilm[]): string[] =>
  films.flatMap(film => film.languages.en?.uploaded ?? []).sort();

/** The later of a day and the days the films were put up. */
const withFilms = (modified: string, films: readonly ManualFilm[]): string =>
  [modified, ...uploads(films)].sort().at(-1) as string;

/** The pages of a build with these films, in the sidebar's order; prev and next follow it. */
export function docsPagesWith(films: readonly ManualFilm[]): readonly DocsPageEntry[] {
  const inEnglish = films.filter(film => film.languages.en);
  const page = (id: string, path: string, modified: string) =>
    en(
      id,
      path,
      withFilms(
        modified,
        inEnglish.filter(film => film.page === id),
      ),
    );
  // The guide's first page links to the Video guide from the day there is one.
  const linked = ['2026-12-19', ...uploads(inEnglish).slice(0, 1)].sort().at(-1) as string;
  return [
    page('index', 'docs/', linked),
    page('getting-started', 'docs/getting-started/', '2026-12-29'),
    // Only with a film in the guide's language: without one it would be an empty list.
    ...(inEnglish.length > 0 ? [en('videos', 'docs/videos/', withFilms(videoGuideFramingModified, inEnglish))] : []),
    page('companion-install', 'docs/companion/install/', '2026-12-29'),
    page('companion', 'docs/companion/', '2026-12-29'),
    page('terminal', 'docs/terminal/', '2026-12-29'),
    page('projects', 'docs/projects/', '2026-12-29'),
    page('browser-profiles', 'docs/browser-profiles/', '2026-12-27'),
    page('tools', 'docs/tools/', '2026-12-29'),
    page('pro', 'docs/pro/', '2026-12-29'),
    page('privacy-and-data', 'docs/privacy-and-data/', '2026-12-27'),
    page('troubleshooting', 'docs/troubleshooting/', '2026-12-29'),
    page('faq', 'docs/faq/', '2026-12-24'),
    page('support', 'support/', '2026-12-19'),
  ];
}

/** The pages of this build. */
export const docsPages: readonly DocsPageEntry[] = docsPagesWith(manualFilms);

/** The language of a documentation page's `x-default` alternate. */
export const docsDefaultLocale = (page: DocsPageEntry): Locale =>
  page.locales.includes('en') ? 'en' : page.locales[0];

/** The documentation pages written in a language, in order. */
export const docsIn = (locale: Locale): readonly DocsPageEntry[] =>
  docsPages.filter(page => page.locales.includes(locale));

/** The guide's home, `/docs/`. */
export const docsHome: DocsPageEntry = docsPages[0];
