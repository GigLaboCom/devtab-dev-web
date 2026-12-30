/**
 * What search engines and agents read from a page, shared by the tests of
 * the static pages (seo.test.ts) and of the server's pages (server.test.ts):
 * its structured data against what the page shows and the page's data, and
 * its title, description and share tags against the limits of
 * `src/lib/seo.ts`.
 */
import { defaultLocale, locales, type Locale } from '../src/i18n/config.ts';
import type en from '../src/i18n/messages/en.ts';
import { firefoxCatalogue } from '../src/lib/firefox.ts';
import { breadcrumbPaths, FIREFOX_REQUIRED } from '../src/lib/ldjson.ts';
import { CARD_SIZE, CARD_TYPE, cardFile } from '../src/lib/og/files.ts';
import { pageAt } from '../src/lib/seo.ts';
import { siteUrl } from '../src/lib/site.ts';
import { edgeStoreUrl, FIREFOX_LISTING, FIREFOX_PREVIEW_DAY, firefoxSince, storeUrl } from '../src/lib/store.ts';
import { decode, tags } from './html.ts';

export type Catalogue = typeof en;

/** Every locale's catalogue as it is written, with the passages for Firefox and their marks. */
const written = Object.fromEntries(
  await Promise.all(
    locales.map(async locale => [
      locale,
      ((await import(`../src/i18n/messages/${locale}.ts`)) as { default: Catalogue }).default,
    ]),
  ),
) as Record<Locale, Catalogue>;

/** The catalogues as a build shows them, with the listing in Firefox Add-ons since a day or without it (`null`). */
export const cataloguesWith = (since: string | null): Record<Locale, Catalogue> =>
  Object.fromEntries(locales.map(locale => [locale, firefoxCatalogue(written[locale], locale, since)])) as Record<
    Locale,
    Catalogue
  >;

/** The catalogues as `pnpm build` shows them. */
export const catalogues = cataloguesWith(firefoxSince);

/** Since when the drafts' build (`pnpm build:drafts`) has the listing: it previews it until there is one. */
export const draftsSince: string = firefoxSince ?? FIREFOX_PREVIEW_DAY;

const origin = new URL(siteUrl).origin;
/** The address a page is served at: the default locale at the root, the others under their prefix. */
export const pathOf = (locale: string, path: string) =>
  `${locale === defaultLocale ? '' : `/${locale.toLowerCase()}`}/${path}`.replace(/\/?$/, '/');
export const urlOf = (locale: string, path: string) => new URL(pathOf(locale, path), origin).href;

type Node = Record<string, unknown>;

/** Every JSON-LD block of a page, parsed (a block that does not parse throws). */
export function ldJsonBlocks(html: string): unknown[] {
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(
    ([, body]) => JSON.parse(body) as unknown,
  );
}

/** Every key anywhere in a JSON value. */
function keys(value: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(value)) for (const item of value) keys(item, found);
  else if (value && typeof value === 'object') {
    for (const [key, inner] of Object.entries(value)) {
      found.add(key);
      keys(inner, found);
    }
  }
  return found;
}

/** Every `{"@id": …}` reference anywhere in a JSON value (a node's own `@id` aside). */
function references(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) for (const item of value) references(item, found);
  else if (value && typeof value === 'object') {
    const entries = Object.entries(value);
    if (entries.length === 1 && entries[0][0] === '@id') found.push(String(entries[0][1]));
    else for (const [, inner] of entries) references(inner, found);
  }
  return found;
}

export interface ExpectedPage {
  locale: string;
  url: string;
  /** The page's own title and description, from the catalogue. */
  name: string;
  description: string;
  modified: string;
  /** The home page's extra node, the extension. */
  home: boolean;
  /** The page about Firefox: its extra node is the extension there. */
  firefox?: boolean;
  /** Since when the page's build has the listing in Firefox Add-ons; without the field, as `pnpm build` has it. */
  since?: string | null;
  /** The absolute URL of the page's share card, which og:image and the structured data name. */
  image: string;
  /** Names and URLs of the breadcrumb, home first; none on the home page. */
  breadcrumbs: { name: string; url: string }[];
  /**
   * A tool page's own nodes: the tool by the page's heading and summary, its
   * questions (as the page shows them, the answer's words without its tags)
   * and its film, if the build publishes it.
   */
  tool?: {
    name: string;
    description: string;
    faq: { question: string; answer: string }[];
    video?: { name: string; thumbnailUrl: string; contentUrl: string; uploadDate: string; captionUrl?: string };
    /** The line under "Try it here", when the page carries the tool working. */
    live?: string;
  };
}

/** A film's date as Google takes it in `uploadDate` and `<video:publication_date>`: ISO 8601, a time and its zone. */
export const VIDEO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

/** The words of an answer's HTML (src/lib/tools/ld.ts writes it), as a reader sees them. */
const answerWords = (html: string) =>
  html
    .replace(/<\/(p|li)>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * The properties a node of these types needs, by schema.org and Google's
 * guidelines (developers.google.com/search/docs/appearance/structured-data):
 * a VideoObject's name, thumbnail, upload date (and the file, its length);
 * a question's name and accepted answer's text; an application's name.
 */
function nodeProblems(node: Node): string[] {
  const problems: string[] = [];
  const type = String(node['@type']);
  const need = (field: string, test: (value: unknown) => boolean) => {
    if (!test(node[field])) problems.push(`${type} ${field} is ${JSON.stringify(node[field])}`);
  };
  const text = (value: unknown) => typeof value === 'string' && value.trim() !== '';
  const absolute = (value: unknown) => typeof value === 'string' && /^https:\/\/[^/]+\//.test(value);
  if (type === 'VideoObject') {
    need('name', text);
    need('description', text);
    need('thumbnailUrl', value => Array.isArray(value) && value.length > 0 && value.every(absolute));
    need('contentUrl', absolute);
    need(
      'uploadDate',
      // Google: a date and time with its zone (src/lib/ldjson.ts, `isoDateTime`); a bare day is "missing a timezone".
      value => typeof value === 'string' && VIDEO_DATE.test(value),
    );
    need('duration', value => typeof value === 'string' && /^PT(\d+M)?\d+S$/.test(value));
  }
  if (type === 'FAQPage') {
    const entities = node.mainEntity as Node[] | undefined;
    if (!Array.isArray(entities) || entities.length === 0) problems.push('a FAQPage without questions');
    for (const entity of entities ?? []) {
      const answer = entity.acceptedAnswer as Node | undefined;
      if (entity['@type'] !== 'Question' || !text(entity.name)) problems.push('a question without its name');
      if (answer?.['@type'] !== 'Answer' || !text(answer.text)) problems.push(`no answer to ${String(entity.name)}`);
    }
  }
  if (type === 'SoftwareApplication') {
    need('name', text);
    need('applicationCategory', text);
    need('operatingSystem', text);
  }
  return problems;
}

/** What a page's structured data must say: its catalogue's title and description, its date, its way down. */
export function expectedPage(
  locale: Locale,
  id: string,
  path: string,
  modified: string,
  since: string | null = firefoxSince,
): ExpectedPage {
  const { pages: t, site } = cataloguesWith(since)[locale];
  const { title, description } = t[id as keyof typeof t];
  return {
    locale,
    url: urlOf(locale, path),
    name: title,
    description,
    modified,
    home: id === 'home',
    firefox: id === 'firefox',
    since,
    image: new URL(`/${cardFile(path, locale)}`, origin).href,
    breadcrumbs:
      path === ''
        ? []
        : breadcrumbPaths(path, level => level === path || pageAt(level) !== undefined).map(level => ({
            name: level === '' ? site.name : level === path ? title : t[pageAt(level) ?? 'home'].title,
            url: urlOf(locale, level),
          })),
  };
}

/** What is wrong with a page's structured data, one line per problem. */
export function ldJsonProblems(html: string, expected: ExpectedPage): string[] {
  const problems: string[] = [];
  let blocks: unknown[];
  try {
    blocks = ldJsonBlocks(html);
  } catch (error) {
    return [`a JSON-LD block does not parse: ${String(error)}`];
  }
  if (blocks.length !== 1) return [`${blocks.length} JSON-LD blocks, not one`];
  const block = blocks[0] as Node;
  if (block['@context'] !== 'https://schema.org') problems.push('@context is not https://schema.org');
  const graph = block['@graph'] as Node[] | undefined;
  if (!Array.isArray(graph)) return [...problems, 'no @graph'];

  const byType = (type: string) => graph.filter(node => node['@type'] === type);
  const one = (type: string) => {
    const found = byType(type);
    if (found.length !== 1) problems.push(`${found.length} ${type} nodes, not one`);
    return found[0] ?? {};
  };
  const page = one('WebPage');
  const site = one('WebSite');
  const organization = one('Organization');

  if (graph[0] !== page) problems.push('WebPage is not the first node');
  for (const [field, value] of [
    ['url', expected.url],
    ['name', expected.name],
    ['description', expected.description],
    ['inLanguage', expected.locale],
    ['dateModified', expected.modified],
  ] as const) {
    if (page[field] !== value) problems.push(`WebPage ${field} is ${JSON.stringify(page[field])}, not ${value}`);
  }
  const image = page.primaryImageOfPage as Node | undefined;
  if (image?.url !== expected.image) problems.push(`the page's image is ${String(image?.url)}, not ${expected.image}`);
  if (!site.name || site.name !== organization.name) problems.push('WebSite and Organization differ in name');
  const logo = organization.logo as Node | undefined;
  if (!logo?.url) problems.push('the Organization has no logo');

  // Where the extension runs and is installed from: Chrome and Edge, and Firefox once it is in Firefox Add-ons.
  const since = expected.since === undefined ? firefoxSince : expected.since;
  const listings = [storeUrl, edgeStoreUrl, since === null ? null : FIREFOX_LISTING].filter(url => url !== null);
  const installs = (app: Node) => {
    const browsers = since === null ? 'Chrome, Edge' : 'Chrome, Edge, Firefox';
    if (app.operatingSystem !== browsers) problems.push(`operatingSystem is ${String(app.operatingSystem)}`);
    if (JSON.stringify([app.installUrl ?? []].flat()) !== JSON.stringify(listings))
      problems.push(`installUrl is ${JSON.stringify(app.installUrl)}, not the listings`);
  };
  const software = byType('SoftwareApplication');
  if (expected.home) {
    const app = one('SoftwareApplication');
    if (app.applicationCategory !== 'BrowserApplication')
      problems.push('applicationCategory is not BrowserApplication');
    if (app.description !== expected.description) problems.push("the extension's description is not the page's");
    installs(app);
  } else if (expected.firefox) {
    const app = one('SoftwareApplication');
    if (app.applicationCategory !== 'BrowserApplication')
      problems.push('applicationCategory is not BrowserApplication');
    if (app.description !== expected.description) problems.push("the extension's description is not the page's");
    if (app.operatingSystem !== 'Firefox') problems.push('operatingSystem is not Firefox');
    if (app.softwareRequirements !== FIREFOX_REQUIRED)
      problems.push(`softwareRequirements is ${String(app.softwareRequirements)}`);
    if (app.installUrl !== FIREFOX_LISTING) problems.push(`installUrl is ${String(app.installUrl)}, not the listing`);
  } else if (expected.tool) {
    const app = one('SoftwareApplication');
    if (app.name !== expected.tool.name) problems.push(`the tool is ${String(app.name)}, not ${expected.tool.name}`);
    if (app.description !== expected.tool.description)
      problems.push("the tool's description is not the page's summary");
    if (app.applicationCategory !== 'DeveloperApplication')
      problems.push('applicationCategory is not DeveloperApplication');
    installs(app);
  } else if (software.length > 0) {
    problems.push('a SoftwareApplication off the home page and the tool pages');
  }

  // The tool working in the page: a free WebApplication at its section, with the action of using it there.
  const web = byType('WebApplication');
  if (expected.tool?.live) {
    const app = one('WebApplication');
    const at = `${expected.url}#try`;
    if (app.name !== expected.tool.name) problems.push(`the web application is ${String(app.name)}`);
    if (app.description !== expected.tool.live) problems.push("the web application's description is not the section's");
    if (app.url !== at) problems.push(`the web application is at ${String(app.url)}, not ${at}`);
    if (app.isAccessibleForFree !== true) problems.push('the web application is not free');
    const action = app.potentialAction as Node | undefined;
    if (action?.['@type'] !== 'UseAction' || action.target !== at)
      problems.push(`the web application's action is ${JSON.stringify(action)}`);
  } else if (web.length > 0) {
    problems.push('a WebApplication on a page without the tool working in it');
  }

  const faqs = byType('FAQPage');
  const asked = expected.tool?.faq ?? [];
  if (asked.length === 0 && faqs.length > 0) problems.push('a FAQPage on a page without questions');
  if (asked.length > 0) {
    const shown = ((one('FAQPage').mainEntity as Node[] | undefined) ?? []).map(entity => ({
      question: entity.name,
      answer: answerWords(String((entity.acceptedAnswer as Node | undefined)?.text ?? '')),
    }));
    // The same words, whatever the whitespace the markup puts between them.
    const bare = (list: { question: unknown; answer: unknown }[]) =>
      JSON.stringify(
        list.map(({ question, answer }) => [String(question), String(answer)].map(w => w.replace(/\s+/g, ''))),
      );
    if (bare(shown) !== bare(asked))
      problems.push(`the FAQPage says ${JSON.stringify(shown)}, the page ${JSON.stringify(asked)}`);
  }
  const videos = byType('VideoObject');
  const film = expected.tool?.video;
  if (expected.home) {
    // The promo film (src/lib/promoVideo.ts): one VideoObject, the extension's subject, on its own file.
    const node = one('VideoObject');
    if (!String(node.contentUrl ?? '').includes('/media/promo/'))
      problems.push('the home VideoObject is not the promo film');
    if (page.video === undefined) problems.push('the home WebPage does not name its video');
  } else if (!film && videos.length > 0) problems.push('a VideoObject on a page without its film');
  if (film) {
    const node = one('VideoObject');
    for (const field of ['name', 'contentUrl', 'uploadDate'] as const) {
      if (node[field] !== film[field])
        problems.push(`VideoObject ${field} is ${String(node[field])}, not ${film[field]}`);
    }
    if (JSON.stringify(node.thumbnailUrl) !== JSON.stringify([film.thumbnailUrl]))
      problems.push('VideoObject thumbnailUrl');
    // Its subtitles, in the page's language, as schema.org gives machine captions: a MediaObject with its format.
    const caption = node.caption as Node | undefined;
    if (film.captionUrl === undefined) {
      if (caption !== undefined) problems.push('a VideoObject caption the page does not publish');
    } else if (
      caption?.['@type'] !== 'MediaObject' ||
      caption.contentUrl !== film.captionUrl ||
      caption.encodingFormat !== 'text/vtt' ||
      caption.inLanguage !== expected.locale
    ) {
      problems.push(
        `VideoObject caption is ${JSON.stringify(caption)}, not ${film.captionUrl} (text/vtt, ${expected.locale})`,
      );
    }
  }
  for (const node of graph) problems.push(...nodeProblems(node));

  const crumbs = byType('BreadcrumbList');
  const items = ((crumbs[0]?.itemListElement as Node[] | undefined) ?? []).map(item => ({
    name: item.name,
    url: item.item,
  }));
  if (JSON.stringify(items) !== JSON.stringify(expected.breadcrumbs)) {
    problems.push(`breadcrumbs ${JSON.stringify(items)}, not ${JSON.stringify(expected.breadcrumbs)}`);
  }

  // Nothing the site cannot back: no price, offer, rating or review, no how-to (Google shows none since 2023).
  const forbidden = ['offers', 'price', 'priceCurrency', 'aggregateRating', 'review', 'reviews', 'ratingValue'];
  for (const key of keys(block)) if (forbidden.includes(key)) problems.push(`claims ${key}`);
  for (const node of graph) {
    if (['HowTo', 'Product', 'Review'].includes(String(node['@type']))) {
      problems.push(`a ${String(node['@type'])} node`);
    }
  }
  const ids = new Set(graph.map(node => node['@id']));
  for (const reference of references(graph)) {
    if (!ids.has(reference)) problems.push(`a reference to ${reference}, which no node is`);
  }
  return problems;
}

/** The page's `<title>`, its meta description and its share tags. */
export function headOf(html: string) {
  const meta = tags(html, 'meta');
  const content = (key: string, value: string) => meta.find(tag => tag.get(key) === value)?.get('content');
  return {
    title: decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''),
    description: content('name', 'description'),
    ogTitle: content('property', 'og:title'),
    ogDescription: content('property', 'og:description'),
    ogImage: content('property', 'og:image'),
    ogImageType: content('property', 'og:image:type'),
    ogImageWidth: content('property', 'og:image:width'),
    ogImageHeight: content('property', 'og:image:height'),
    ogImageAlt: content('property', 'og:image:alt'),
    twitterCard: content('name', 'twitter:card'),
    twitterImage: content('name', 'twitter:image'),
    twitterImageAlt: content('name', 'twitter:image:alt'),
  };
}

/**
 * The width of a title in Google's results, as the SEO audit estimates it:
 * Arial's advance widths (1/1000 em) at 20 pixels; any other character 556,
 * a CJK one 1000.
 */
const ARIAL: Record<string, number> = (() => {
  const widths: Record<string, number> = {};
  const set = (chars: string, width: number) => {
    for (const char of chars) widths[char] = width;
  };
  set("ijl'|", 222);
  widths['|'] = 260;
  widths["'"] = 191;
  set(' ftI!,./:;[]\\', 278);
  set('r-()`', 333);
  set('{}', 334);
  set('"', 355);
  set('*', 389);
  set('^', 469);
  set('ckszvxyJ', 500);
  set('abdeghnopqu0123456789#$?_L', 556);
  set('+<=>~', 584);
  set('FTZ', 611);
  set('ABEKPSVXY&', 667);
  set('CDHNRUw', 722);
  set('GOQ', 778);
  set('mM', 833);
  set('%', 889);
  set('W', 944);
  set('@', 1015);
  Object.assign(widths, { '—': 1000, '–': 556, '…': 1000, '’': 222, '‘': 222, '“': 333, '”': 333, '«': 556, '»': 556 });
  Object.assign(widths, { '·': 278, '•': 350, '©': 737, '®': 737, '™': 1000, '→': 1000, '×': 584 });
  return widths;
})();

export const titlePixels = (title: string) =>
  Math.round(
    ([...title].reduce((sum, char) => sum + (ARIAL[char] ?? (/[⺀-￯]/.test(char) ? 1000 : 556)), 0) * 20) / 1000,
  );

/** What is wrong with a page's title, description and share tags, against its catalogue. */
export function headProblems(html: string, title: string, description: string, image: string): string[] {
  const head = headOf(html);
  const problems: string[] = [];
  if (head.title !== title) problems.push(`<title> is ${JSON.stringify(head.title)}, not ${JSON.stringify(title)}`);
  if (head.description !== description) problems.push(`the description is not the catalogue's`);
  if (head.ogTitle !== title) problems.push('og:title is not the <title>');
  if (head.ogDescription !== description) problems.push('og:description is not the description');
  if (head.ogImage !== image) problems.push(`og:image is ${String(head.ogImage)}, not the page's card ${image}`);
  if (head.ogImageType !== CARD_TYPE) problems.push(`og:image:type is ${String(head.ogImageType)}`);
  if (head.ogImageWidth !== String(CARD_SIZE.width) || head.ogImageHeight !== String(CARD_SIZE.height))
    problems.push(`og:image is said to be ${String(head.ogImageWidth)} × ${String(head.ogImageHeight)}`);
  if (!head.ogImageAlt?.trim()) problems.push('no og:image:alt');
  if (head.twitterCard !== 'summary_large_image') problems.push('twitter:card is not summary_large_image');
  if (head.twitterImage !== head.ogImage) problems.push(`twitter:image is ${String(head.twitterImage)}, not og:image`);
  if (head.twitterImageAlt !== head.ogImageAlt) problems.push('twitter:image:alt is not og:image:alt');
  return problems;
}
