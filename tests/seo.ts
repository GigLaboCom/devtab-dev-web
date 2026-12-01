/**
 * What search engines and agents read from a page, shared by the tests of
 * the static pages (seo.test.ts) and of the server's pages (server.test.ts):
 * its structured data against what the page shows and the page's data, and
 * its title, description and share tags against the limits of
 * `src/lib/seo.ts`.
 */
import { defaultLocale, locales, type Locale } from '../src/i18n/config.ts';
import type en from '../src/i18n/messages/en.ts';
import { breadcrumbPaths } from '../src/lib/ldjson.ts';
import { pageAt } from '../src/lib/seo.ts';
import { siteUrl } from '../src/lib/site.ts';
import { decode, tags } from './html.ts';

export type Catalogue = typeof en;

/** Every locale's catalogue. */
export const catalogues = Object.fromEntries(
  await Promise.all(
    locales.map(async locale => [
      locale,
      ((await import(`../src/i18n/messages/${locale}.ts`)) as { default: Catalogue }).default,
    ]),
  ),
) as Record<Locale, Catalogue>;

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
  /** Names and URLs of the breadcrumb, home first; none on the home page. */
  breadcrumbs: { name: string; url: string }[];
}

/** What a page's structured data must say: its catalogue's title and description, its date, its way down. */
export function expectedPage(locale: Locale, id: string, path: string, modified: string): ExpectedPage {
  const t = catalogues[locale].pages;
  const { title, description } = t[id as keyof typeof t];
  return {
    locale,
    url: urlOf(locale, path),
    name: title,
    description,
    modified,
    home: id === 'home',
    breadcrumbs:
      path === ''
        ? []
        : breadcrumbPaths(path, level => pageAt(level) !== undefined).map(level => ({
            name: t[pageAt(level) ?? 'home'].title,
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
  if (!site.name || site.name !== organization.name) problems.push('WebSite and Organization differ in name');
  const logo = organization.logo as Node | undefined;
  if (!logo?.url) problems.push('the Organization has no logo');

  const software = byType('SoftwareApplication');
  if (expected.home) {
    const app = one('SoftwareApplication');
    if (app.applicationCategory !== 'BrowserApplication')
      problems.push('applicationCategory is not BrowserApplication');
    if (app.operatingSystem !== 'Chrome') problems.push('operatingSystem is not Chrome');
    if (app.description !== expected.description) problems.push("the extension's description is not the page's");
  } else if (software.length > 0) {
    problems.push('a SoftwareApplication off the home page');
  }

  const crumbs = byType('BreadcrumbList');
  const items = ((crumbs[0]?.itemListElement as Node[] | undefined) ?? []).map(item => ({
    name: item.name,
    url: item.item,
  }));
  if (JSON.stringify(items) !== JSON.stringify(expected.breadcrumbs)) {
    problems.push(`breadcrumbs ${JSON.stringify(items)}, not ${JSON.stringify(expected.breadcrumbs)}`);
  }

  // Nothing the site cannot back: no price, offer, rating or review, no FAQ or how-to.
  const forbidden = ['offers', 'price', 'priceCurrency', 'aggregateRating', 'review', 'reviews', 'ratingValue'];
  for (const key of keys(block)) if (forbidden.includes(key)) problems.push(`claims ${key}`);
  for (const node of graph) {
    if (['FAQPage', 'HowTo', 'Product', 'Review'].includes(String(node['@type']))) {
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
    twitterCard: content('name', 'twitter:card'),
  };
}
