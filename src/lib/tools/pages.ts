/**
 * The tool pages, as data: one page per tool the extension documents, at
 * `/tools/<slug>/`, in the languages its text is written in (decision D74: a
 * language without the tool's own words gets no page, never an English
 * stand-in). `tool-docs/pages.json`, written by `script/tool-docs-sync.ts`,
 * gives each page's address, its languages and, per language, the day what
 * it shows last changed: the sitemap's `<lastmod>`, the structured data's
 * `dateModified` and /llms.txt read it, as `modified` of `src/lib/pages.ts`.
 *
 * Pure (a JSON import, no Astro): the tests read it too. The pages' words
 * are in the export (src/lib/tools/data.ts reads it for the build).
 */
import record from '../../../tool-docs/pages.json' with { type: 'json' };
import { defaultLocale, locales, type Locale } from '../../i18n/config.ts';

export interface ToolPageEntry {
  /** The tool's id in the extension (`json`). */
  readonly id: string;
  /** The locale-neutral path, `tools/<slug>/`. */
  readonly path: string;
  /** The languages the page is written in, in the site's order. */
  readonly locales: readonly Locale[];
  /** YYYY-MM-DD per language: the day what the page shows in it last changed. */
  readonly modified: Readonly<Partial<Record<Locale, string>>>;
}

interface PagesRecord {
  readonly tools: Readonly<
    Record<
      string,
      { slug: string; order: number; locales: Readonly<Record<string, { hash: string; modified: string }>> }
    >
  >;
}

export const toolPages: readonly ToolPageEntry[] = Object.entries((record as PagesRecord).tools)
  .sort(([, a], [, b]) => a.order - b.order)
  .map(([id, page]) => ({
    id,
    path: `tools/${page.slug}/`,
    locales: locales.filter(locale => locale in page.locales),
    modified: Object.fromEntries(
      Object.entries(page.locales).map(([locale, { modified }]) => [locale, modified]),
    ) as Partial<Record<Locale, string>>,
  }));

/** The locale a tool page's `x-default` alternate names: the default locale, else its first language. */
export const toolDefaultLocale = (page: ToolPageEntry): Locale =>
  page.locales.includes(defaultLocale) ? defaultLocale : page.locales[0];

/** The tool page of a tool in a language, if it has one there. */
export const toolPageIn = (id: string, locale: Locale): ToolPageEntry | undefined =>
  toolPages.find(page => page.id === id && page.locales.includes(locale));
