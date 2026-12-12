/**
 * The tool pages, as data: one page per tool the extension documents, at
 * `/tools/<slug>/`, in the languages its text is written in (decision D74: a
 * language without the tool's own words gets no page, never an English
 * stand-in). `tool-docs/pages.json`, written by `script/tool-docs-sync.ts`,
 * gives each page's address, its languages and, per language, the day its
 * text last changed; with the day of the site's own part of the pages
 * (toolPageFramingModified), the day what it shows last changed: the sitemap's `<lastmod>`, the structured data's
 * `dateModified` and /llms.txt read it, as `modified` of `src/lib/pages.ts`.
 *
 * A page whose front matter says `draft: true` is built only when the build
 * asks for drafts, as Hugo's `--buildDrafts`: `DEVTAB_BUILD_DRAFTS=1`.
 * Without it, it is nowhere: no page, no twin, no line in the sitemap or
 * /llms.txt, no link from another tool page.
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
  /** The languages the page is built in, in the site's order. */
  readonly locales: readonly Locale[];
  /** YYYY-MM-DD per language: the day what the page shows in it last changed. */
  readonly modified: Readonly<Partial<Record<Locale, string>>>;
  /** The languages whose page is a draft (`draft: true` in its front matter). */
  readonly drafts: readonly Locale[];
}

interface PagesRecord {
  readonly tools: Readonly<
    Record<
      string,
      {
        slug: string;
        order: number;
        locales: Readonly<Record<string, { hash: string; modified: string; draft?: boolean }>>;
      }
    >
  >;
}

/**
 * The day what the site itself adds to every tool page last changed what the pages show: the tool working in the page
 * ("Try it here") and the worked examples of the steps (docs/live-tools.md). A page's date is the newer of this and its
 * text's own day.
 */
export const toolPageFramingModified = '2026-12-12';

/**
 * The tool pages a build makes: with `drafts`, every page in every language
 * it is written in; without, a language whose page is a draft is left out,
 * and a page left with no language is no page (Hugo's `--buildDrafts`).
 */
export function toolPagesWith(drafts: boolean): readonly ToolPageEntry[] {
  return Object.entries((record as PagesRecord).tools)
    .sort(([, a], [, b]) => a.order - b.order)
    .map(([id, page]) => ({
      id,
      path: `tools/${page.slug}/`,
      locales: locales.filter(locale => locale in page.locales && (drafts || !page.locales[locale].draft)),
      modified: Object.fromEntries(
        Object.entries(page.locales).map(([locale, { modified }]) => [
          locale,
          modified > toolPageFramingModified ? modified : toolPageFramingModified,
        ]),
      ) as Partial<Record<Locale, string>>,
      drafts: locales.filter(locale => page.locales[locale]?.draft === true),
    }))
    .filter(page => page.locales.length > 0);
}

/**
 * Whether this build makes the draft pages: `DEVTAB_BUILD_DRAFTS=1` when the
 * site is built. Vite writes the build's value into the site's code
 * (`define` in astro.config.mjs), so the server answers the twins of the
 * same pages the build wrote, whatever its own environment says; Node (the
 * tests, the scripts) reads its environment.
 */
export const buildDrafts: boolean =
  (typeof import.meta.env === 'object' ? import.meta.env.DEVTAB_BUILD_DRAFTS : process.env.DEVTAB_BUILD_DRAFTS) === '1';

/** The tool pages of this build. */
export const toolPages: readonly ToolPageEntry[] = toolPagesWith(buildDrafts);

/** The locale a tool page's `x-default` alternate names: the default locale, else its first language. */
export const toolDefaultLocale = (page: ToolPageEntry): Locale =>
  page.locales.includes(defaultLocale) ? defaultLocale : page.locales[0];

/** The tool page of a tool in a language, if it has one there. */
export const toolPageIn = (id: string, locale: Locale): ToolPageEntry | undefined =>
  toolPages.find(page => page.id === id && page.locales.includes(locale));

/**
 * Whether a page may link a tool page in a language: the target is built
 * there, and a page that is no draft never links a draft (a draft is built
 * only with `DEVTAB_BUILD_DRAFTS=1`; a page that is no draft is published
 * without it, where the link would lead nowhere).
 */
export const mayLink = (fromDraft: boolean, target: ToolPageEntry, locale: Locale): boolean =>
  target.locales.includes(locale) && (fromDraft || !target.drafts.includes(locale));

/** The day the list of tools' own words last changed (`tools.index` of the catalogue). */
export const toolIndexFramingModified = '2026-12-05';

/**
 * `/tools/`: the tool pages of a language, by category, in each language
 * that has a tool page. It lists the pages that are no drafts; where a
 * language has only drafts (a build with `DEVTAB_BUILD_DRAFTS=1`), it lists
 * them and is a draft itself, so that no page that is no draft links a
 * draft. Its date in a language is the newest of its own words' day and the
 * days of the pages it lists.
 */
export interface ToolIndexEntry {
  readonly path: string;
  readonly locales: readonly Locale[];
  readonly modified: Readonly<Partial<Record<Locale, string>>>;
  readonly listed: Readonly<Partial<Record<Locale, readonly ToolPageEntry[]>>>;
  /** The languages where it lists only drafts. */
  readonly drafts: readonly Locale[];
}

export function toolIndexWith(pages: readonly ToolPageEntry[]): ToolIndexEntry | undefined {
  const listed: Partial<Record<Locale, readonly ToolPageEntry[]>> = {};
  const drafts: Locale[] = [];
  for (const locale of locales) {
    const built = pages.filter(page => page.locales.includes(locale));
    const published = built.filter(page => !page.drafts.includes(locale));
    if (published.length > 0) listed[locale] = published;
    else if (built.length > 0) {
      listed[locale] = built;
      drafts.push(locale);
    }
  }
  const its = locales.filter(locale => listed[locale] !== undefined);
  if (its.length === 0) return undefined;
  return {
    path: 'tools/',
    locales: its,
    modified: Object.fromEntries(
      its.map(locale => [
        locale,
        [toolIndexFramingModified, ...(listed[locale] ?? []).map(page => page.modified[locale] ?? '')].sort().at(-1),
      ]),
    ),
    listed,
    drafts,
  };
}

/** The list of tools of this build, if it has a tool page. */
export const toolIndex: ToolIndexEntry | undefined = toolIndexWith(toolPages);

/** Whether the list of tools of this build lists a tool in a language (its category's section is there). */
export const toolListed = (id: string, locale: Locale): boolean =>
  toolIndex?.listed[locale]?.some(page => page.id === id) ?? false;
