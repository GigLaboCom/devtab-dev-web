/**
 * Every share card of the build, with its words: what the endpoints draw
 * (src/pages/og/, src/pages/og.png.ts, with src/lib/og/render.ts) and what
 * the head says of it (`og:image:alt`, `twitter:image:alt`). Which page
 * shows which file is src/lib/og/files.ts.
 *
 * The words are the pages' own, from the catalogues and the tool pages'
 * export, in the page's language; none is written for the cards:
 *
 * - home: the hero's default line (`landing.heroVariants`, the default
 *   variant of src/lib/heroExperiment.ts) and the hero's badge;
 * - a tool page: its category, the tool's name, its summary (the line
 *   under the page's heading); Text Diff's page: its name in the list of
 *   tools (`tools.index.names`) and the page's heading beside the
 *   side-by-side diff;
 * - the list of tools, Pro, the scratches, the page about Firefox: the
 *   page's heading or title and its description;
 * - the guide's pages and support: the page's section, title and
 *   description.
 *
 * The alternative text is the card's words, as they read on it.
 */
import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { defaultLocale, locales, messages, type Locale } from '../../i18n';
import { wordmark } from '../../i18n/wordmark';
import { docsDocument } from '../docs/content';
import { docsPages } from '../docs/pages';
import { defaultHeroVariant } from '../heroExperiment';
import { pages } from '../pages';
import { toolModel, toolsIndex } from '../tools/data';
import { toolIndex, toolPages } from '../tools/pages';
import { CARD_SIZE, CARD_TYPE, cardFile, hasOwnCard, ownCardFile, SITE_CARD_FILE } from './files';
import type { CardSpec } from './render';

/** The tool whose page shows the product's diff on its card (`feature`): Text Diff, /tools/compare-code/. */
const FEATURE_TOOL = 'text-diff';

export interface CardEntry {
  readonly file: string;
  readonly spec: CardSpec;
  readonly alt: string;
}

/** The page's address as a card prints it: the absolute one without its scheme. */
const address = (locale: Locale, path: string) => getAbsoluteLocaleUrl(locale, path).replace(/^https?:\/\//, '');

const altOf = (spec: CardSpec): string =>
  spec.template === 'home'
    ? `${wordmark}: ${spec.lines.join(' ')}`
    : spec.template === 'feature'
      ? `${spec.chip} — ${spec.title}`
      : `${spec.title} — ${spec.text}`;

const entry = (file: string, spec: CardSpec): CardEntry => ({ file, spec, alt: altOf(spec) });

function homeCard(locale: Locale): CardSpec {
  const t = messages(locale).landing;
  // The hero's lines: two or three, as the variant has them.
  const words: { title1: string; title2: string; title3?: string } = t.heroVariants[defaultHeroVariant];
  return {
    template: 'home',
    locale,
    lines: [words.title1, words.title2, ...(words.title3 ? [words.title3] : [])],
    chip: t.hero.badge,
  };
}

/** The words of the card of a page with one of its own (`hasOwnCard`), in a language it is written in. */
function specOf(path: string, locale: Locale): CardSpec {
  const t = messages(locale);
  if (path === '') return homeCard(locale);
  if (path === 'pro/')
    return {
      template: 'page',
      locale,
      chip: 'Pro',
      title: t.pages.pro.heading,
      text: t.pages.pro.description,
      address: address(locale, path),
    };
  if (path === 'scratches/')
    return {
      template: 'page',
      locale,
      chip: t.pages.scratches.nav,
      title: t.pages.scratches.title,
      text: t.pages.scratches.description,
      address: address(locale, path),
    };
  if (path === pages.firefox?.path)
    return {
      template: 'page',
      locale,
      chip: 'Firefox',
      title: t.pages.firefox.title,
      text: t.pages.firefox.description,
      address: address(locale, path),
    };
  if (toolIndex && path === toolIndex.path)
    return {
      template: 'page',
      locale,
      title: t.tools.index.title,
      text: t.tools.index.description,
      address: address(locale, path),
      badge: t.landing.hero.badge,
    };
  const tool = toolPages.find(page => page.path === path);
  if (tool) {
    const model = toolModel(tool, locale);
    const names = toolsIndex.tools[tool.id]?.title;
    const name = names?.[locale.replace('-', '_')] ?? names?.en ?? model.heading;
    // Text Diff's chip: its name in the list of tools where the list has one ("Text Diff — compare code").
    const listed = (t.tools.index.names as Readonly<Record<string, string>>)[tool.id];
    return tool.id === FEATURE_TOOL
      ? { template: 'feature', locale, chip: listed ?? name, title: model.heading, address: address(locale, path) }
      : {
          template: 'page',
          locale,
          chip: (t.tools.categories as Readonly<Record<string, string>>)[model.category],
          title: name,
          text: model.summary,
          address: address(locale, path),
          badge: t.landing.hero.badge,
        };
  }
  const doc = docsPages.find(page => page.path === path);
  if (doc) {
    const front = docsDocument(doc, locale).frontmatter;
    return {
      template: 'page',
      locale,
      chip: front.section,
      title: front.title,
      text: front.description,
      address: address(locale, path),
    };
  }
  throw new Error(`No share card of its own for the page ${path} (src/lib/og/files.ts, hasOwnCard)`);
}

/** Every card the build draws: the pages' own, in each language each is written in, then the site's (`og.png`). */
export function shareCards(): CardEntry[] {
  const own: { path: string; locales: readonly Locale[] }[] = [
    { path: '', locales },
    { path: 'pro/', locales },
    { path: 'scratches/', locales },
    ...(pages.firefox ? [{ path: pages.firefox.path, locales }] : []),
    ...(toolIndex ? [toolIndex] : []),
    ...toolPages,
    ...docsPages,
  ];
  return [
    ...own.flatMap(page =>
      page.locales.map(locale => entry(ownCardFile(page.path, locale), specOf(page.path, locale))),
    ),
    entry(SITE_CARD_FILE, homeCard(defaultLocale)),
  ];
}

export interface PageCardInfo {
  /** The file, from the site's root (`og/tools/json.ru.png`). */
  readonly file: string;
  readonly width: number;
  readonly height: number;
  readonly type: string;
  readonly alt: string;
}

/** The card a page shows (src/lib/og/files.ts) and its alternative text; the 404's is the site's. */
export function pageCard(path: string | undefined, locale: Locale | undefined): PageCardInfo {
  const spec =
    path === undefined || locale === undefined ? homeCard(defaultLocale) : specOf(hasOwnCard(path) ? path : '', locale);
  return { file: cardFile(path, locale), ...CARD_SIZE, type: CARD_TYPE, alt: altOf(spec) };
}
