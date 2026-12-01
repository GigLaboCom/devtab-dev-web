/**
 * The Markdown twins of the indexed pages: the same page as plain Markdown,
 * for AI agents, at `<page>/index.md` (llmstxt.org's form for an address
 * without a file name) and at `<page>.md` (the form crawlers try), in every
 * locale. `src/pages/[...twin].md.ts` prerenders them from the catalogues,
 * as the pages are, so a twin never says what its page does not; the head
 * of every indexed page links its twin (`rel="alternate"`,
 * `type="text/markdown"`), /llms.txt names them, and the sitemap never
 * lists them: a twin is not a page of its own.
 *
 * A twin: front matter (title, description, canonical URL, locale, date),
 * one `#` heading, a few lines saying what it is, the description, the
 * page's body as `bodies` builds it from the catalogue, and links to the
 * page, its other languages and /llms.txt. Every link is absolute: a twin
 * is read away from the site. The framing lines are English, for agents,
 * like /llms.txt; the page's own words are its locale's.
 *
 * Pure, no Astro import: the route passes the addresses and the catalogue.
 */
import type { Messages } from '../i18n/messages/en.ts';
import { legalValues, operator } from './operator.ts';
import type { PageId } from './pages.ts';
import type { IndexedPage } from './seo.ts';
import type { ServerPageId } from './serverPages.ts';

/** A page's twin's address, from the page's own (which ends with `/`). */
export const twinUrl = (pageUrl: string) => `${pageUrl}index.md`;

/**
 * The site paths a page's twin is served at, without the leading slash:
 * `cookies/index.md` and `cookies.md`; the default locale's home page has
 * only `index.md`.
 */
export function twinPaths(localePrefix: string, path: string): string[] {
  const base = `${localePrefix}${path}`.replace(/\/$/, '');
  return base === '' ? ['index.md'] : [`${base}/index.md`, `${base}.md`];
}

export interface TwinInput {
  locale: string;
  page: IndexedPage;
  t: Messages;
  /** A page's absolute URL in a locale. */
  url: (locale: string, path: string) => string;
  /** Every locale and its own name, the default first. */
  languages: readonly { locale: string; name: string }[];
  /** Every indexed page, for the home page's list. */
  pages: readonly IndexedPage[];
  /** The address of /llms.txt. */
  llms: string;
  /** Whether the build has analytics (the cookie policy then lists Google Analytics' cookies). */
  analytics: boolean;
}

/** Text from a catalogue, safe in a Markdown paragraph: no markup of its own. */
const plain = (text: string) => text.replace(/([\\`*_[\]<>|])/g, '\\$1');
/** Inline code, for names a page sets in a monospace face. */
const code = (text: string) => `\`${text.replace(/`/g, "'")}\``;
const cell = (text: string) => plain(text).replace(/\n/g, ' ');

type Body = (input: TwinInput) => string[];

/** A catalogue string with its `{placeholders}` filled in (as `fill` of src/i18n, which imports Astro). */
const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);

interface LegalDocument {
  updated: string;
  intro: string;
  sections: readonly { heading: string; paragraphs: readonly string[]; items: readonly string[] }[];
}

/** A legal document of the catalogues (the terms, the privacy policy), its placeholders filled from the deployment. */
function legalBody(document: LegalDocument): string[] {
  const text = (value: string) => plain(fill(value, legalValues()));
  return [
    plain(document.updated),
    '',
    text(document.intro),
    ...document.sections.flatMap((section, i) => [
      '',
      `## ${i + 1}. ${plain(section.heading)}`,
      ...section.paragraphs.flatMap(paragraph => ['', text(paragraph)]),
      ...(section.items.length > 0 ? ['', ...section.items.map(item => `- ${text(item)}`)] : []),
    ]),
  ];
}

/**
 * The body of each indexed page's twin, from its catalogue: the page's
 * sections in its order. A page without one fails the tests.
 */
export const bodies: Partial<Record<PageId | ServerPageId, Body>> = {
  terms: ({ t }) => legalBody(t.pages.terms),
  privacy: ({ t }) => legalBody(t.pages.privacy),
  impressum: ({ t, locale, url }) => {
    const i = t.pages.impressum;
    const who = operator();
    return [
      `## ${plain(i.provider)}`,
      '',
      // The name and the address, one line each (a Markdown line break is two spaces at the end).
      ...[who.name, ...who.address].map((line, n, all) => `${plain(line)}${n < all.length - 1 ? '  ' : ''}`),
      ...(who.representative ? ['', `## ${plain(i.representedBy)}`, '', plain(who.representative)] : []),
      '',
      `## ${plain(i.contact)}`,
      '',
      `- ${plain(i.email)}: ${plain(who.email)}`,
      `- ${plain(i.website)}: ${url(locale, '')}`,
    ];
  },
  // The home page's own copy is a placeholder (`landing`): the twin lists the site instead.
  home: ({ locale, t, url, pages }) => [
    "The home page's own text is a placeholder until the product's texts are written; it is not repeated here.",
    '',
    '## On this site',
    '',
    ...pages
      .filter(page => page.id !== 'home')
      .map(page => {
        const { title, description } = t.pages[page.id];
        return `- [${plain(title)}](${twinUrl(url(locale, page.path))}): ${plain(description)}`;
      }),
  ],
  cookies: ({ t, analytics }) => {
    const c = t.pages.cookies;
    const { ga, ...always } = c.items;
    const items = analytics ? [...Object.values(always), ga] : Object.values(always);
    const categories = ['essential', 'analytics', 'marketing', 'personalization'] as const;
    return [
      plain(c.updated),
      '',
      plain(c.intro),
      '',
      `## ${plain(c.whatTitle)}`,
      '',
      plain(c.whatText),
      '',
      `## ${plain(c.categoriesTitle)}`,
      '',
      ...categories.map(
        category => `- **${plain(t.consent.categories[category].name)}**: ${plain(c.categories[category])}`,
      ),
      '',
      `## ${plain(c.listTitle)}`,
      '',
      `| ${[c.tableName, c.tablePurpose, c.tableDuration, c.tableCategory].map(cell).join(' | ')} |`,
      '| --- | --- | --- | --- |',
      ...items.map(
        item => `| ${[code(item.name), cell(item.purpose), cell(item.duration), cell(item.category)].join(' | ')} |`,
      ),
      '',
      `## ${plain(c.manageTitle)}`,
      '',
      plain(analytics ? c.manageText : c.manageNone),
      '',
      `## ${plain(c.contactTitle)}`,
      '',
      plain(c.contactText),
    ];
  },
  // The plans and their prices come from the API on every request; a prerendered twin cannot hold them.
  pro: ({ locale, page, url }) => [
    `The plans and their prices are read from the live catalogue each time the page is shown, and are not repeated in this file: see ${url(locale, page.path)}.`,
  ],
};

export function twin(input: TwinInput): string {
  const { locale, page, t, url } = input;
  const { title, description } = t.pages[page.id];
  const pageUrl = url(locale, page.path);
  const body = bodies[page.id];
  if (!body) throw new Error(`No twin body for the page ${page.id}: add one to bodies in src/lib/twins.ts`);
  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `canonical: ${pageUrl}`,
    `locale: ${locale}`,
    `modified: ${page.modified}`,
    '---',
    '',
    `# ${plain(title)}`,
    '',
    `> Markdown version of ${pageUrl}: the same page, as plain text, for agents.`,
    `> The map of the whole site: ${input.llms}`,
    '',
    plain(description),
    '',
    ...body(input),
    '',
    '## Related',
    '',
    `- This page: ${pageUrl}`,
    ...input.languages
      .filter(other => other.locale !== locale)
      .map(other => `- ${plain(other.name)} (${other.locale}): ${twinUrl(url(other.locale, page.path))}`),
    `- The site for agents: ${input.llms}`,
    '',
  ].join('\n');
}
