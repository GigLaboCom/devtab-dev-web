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
 * Pure (no Astro): the tests read it too.
 */
import type { Locale } from '../../i18n/config.ts';
import { datedWithFirefox } from '../firefox.ts';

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

/** In the sidebar's order; prev and next follow it. */
export const docsPages: readonly DocsPageEntry[] = [
  en('index', 'docs/', '2026-12-19'),
  en('getting-started', 'docs/getting-started/', '2026-12-19'),
  en('companion-install', 'docs/companion/install/', '2026-12-26'),
  en('companion', 'docs/companion/', '2026-12-24'),
  en('terminal', 'docs/terminal/', '2026-12-09'),
  en('projects', 'docs/projects/', '2026-12-24'),
  en('browser-profiles', 'docs/browser-profiles/', '2026-12-24'),
  en('tools', 'docs/tools/', '2026-12-12'),
  en('pro', 'docs/pro/', '2026-12-12'),
  en('privacy-and-data', 'docs/privacy-and-data/', '2026-12-24'),
  en('troubleshooting', 'docs/troubleshooting/', '2026-12-26'),
  en('faq', 'docs/faq/', '2026-12-24'),
  en('support', 'support/', '2026-12-19'),
];

/** The language of a documentation page's `x-default` alternate. */
export const docsDefaultLocale = (page: DocsPageEntry): Locale =>
  page.locales.includes('en') ? 'en' : page.locales[0];

/** The documentation pages written in a language, in order. */
export const docsIn = (locale: Locale): readonly DocsPageEntry[] =>
  docsPages.filter(page => page.locales.includes(locale));

/** The guide's home, `/docs/`. */
export const docsHome: DocsPageEntry = docsPages[0];
