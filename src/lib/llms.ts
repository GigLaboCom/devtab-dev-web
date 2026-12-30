/**
 * `/llms.txt` (llmstxt.org): the map of the site for AI agents, in English.
 * Two halves:
 *
 * - the page lists, generated: every indexed page (`indexedPages`, the
 *   sitemap's set) in every locale, by its title and description from the
 *   catalogues. Never list a page by hand here; a page added to
 *   `src/lib/pages.ts` or indexed in `src/lib/serverPages.ts` appears by
 *   itself, and the tests fail on a link that is no page of the build;
 * - the framing, curated (the summary, the facts, "Not listed"): what the
 *   site is and how its addresses work. It comes before the page lists, as
 *   llmstxt.org (v2.1) wants: `##` sections are lists of links only, notes
 *   go above them, under `###` at most. Every claim must be true and
 *   shown on the site: no price, no feature the pages do not state. What
 *   the product does is said as the home page says it (`landing`). Move
 *   `framingModified` when it changes.
 *
 * Pure, no Astro import: `src/pages/llms.txt.ts` passes the addresses and
 * the catalogues, and the tests run it too.
 */
import { datedWithFirefox } from './firefox.ts';
import type { IndexedPage } from './seo.ts';
import { edgeStoreUrl, firefoxStoreUrl } from './store.ts';
import { stores } from './storeLinks.ts';

/**
 * The day the curated framing below last changed; the sitemap dates /llms.txt from it and the pages. The listing in
 * Firefox Add-ons changes it too: the framing names the browsers.
 */
export const framingModified = datedWithFirefox('2026-12-24');

/**
 * How long a cache may keep /llms.txt or a twin: an hour, and a day more
 * while it fetches a new copy. Both change only with a deployment.
 */
export const agentFileCache = 'public, max-age=3600, stale-while-revalidate=86400';

/**
 * The headers of /llms.txt: plain text; CORS open, since an agent in a
 * browser reads it from another origin and the file is public; no
 * `noindex`, which would make an agent that honours it refuse the map.
 */
export const llmsHeaders: Readonly<Record<string, string>> = {
  'Content-Type': 'text/plain; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': agentFileCache,
};

export interface LlmsInput {
  /** The site's origin with a trailing slash. */
  siteUrl: string;
  siteName: string;
  /** The default locale first. */
  locales: readonly string[];
  /** Each locale's own name (its catalogue's `language.name`) and its English name. */
  languageNames: Readonly<Record<string, { own: string; english: string }>>;
  pages: readonly IndexedPage[];
  /** A page's title and description in a locale, from its catalogue. */
  text: (locale: string, id: IndexedPage['id']) => { title: string; description: string };
  /** A page's absolute URL in a locale. */
  url: (locale: string, path: string) => string;
  /** A page's Markdown twin's absolute URL in a locale, when twins exist. */
  twin?: (locale: string, path: string) => string;
  /**
   * The tool pages (src/lib/tools/pages.ts), each in the languages it is
   * written in only, with its title and description in each and its date.
   */
  tools?: readonly LlmsToolPage[];
  /** The documentation pages (src/lib/docs/pages.ts), each in the languages it is written in only. */
  docs?: readonly LlmsToolPage[];
}

export interface LlmsToolPage {
  readonly path: string;
  readonly locales: readonly string[];
  readonly modified: Readonly<Partial<Record<string, string>>>;
  readonly text: (locale: string) => { title: string; description: string };
}

/**
 * Collapses a catalogue string to one line, as a list item needs it: line
 * breaks and runs of spaces, but not a no-break space (French writes one
 * before : ; ? !).
 */
const oneLine = (text: string) => text.replace(/[ \t\r\n]+/g, ' ').trim();

export function llmsTxt(input: LlmsInput): string {
  const [main, ...others] = input.locales;
  const home = input.text(main, 'home');
  /** A page other than the home page, to show a twin's second address on. */
  const example = input.pages.find(page => page.path !== '');
  const names = ['Google Chrome', edgeStoreUrl && 'Microsoft Edge', firefoxStoreUrl && 'Firefox'].filter(Boolean);
  const browsers = new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(names as string[]);
  const lines: string[] = [
    `# ${input.siteName}`,
    '',
    `> ${oneLine(home.description)} This is the product's site.`,
    '',
    'Facts this site states:',
    '',
    `- ${input.siteName} is an extension for ${browsers}. It replaces the new tab page with a developer workspace: offline tools, an editor to compare code, your local git projects and a terminal.`,
    `- It is installed from the browser's own store: ${stores.map(store => `${store.name} (${store.url})`).join(', ')}. Brave, Opera and Vivaldi install it from the Chrome Web Store.`,
    '- The 40+ tools run in the browser and work without a network; nothing typed, pasted or opened in them is sent anywhere. All of them are free and complete, with no account; Pro adds history, saved options and more.',
    "- Local projects and the terminal need the companion app: a free program for macOS, Linux and Windows (preview) that runs on the user's computer and opens no network port. With it the extension shows the changes in local git repositories, commits, branches and the history of every file.",
    `- The site is in ${input.locales.length} languages: ${input.locales
      .map(locale => `${input.languageNames[locale].english} (${input.url(locale, '')})`)
      .join(
        ', ',
      )}. English is the default, at the root; every other language is under its own prefix, with the same paths.`,
    `- Plans and prices are on the plans page (${input.url(main, 'pro/')}), served from the live catalogue; this file does not repeat them, and the plans page's Markdown version gives them as the page shows them at the time of the request.`,
    '- Every page lists its translations as `hreflang` alternates, and the sitemap repeats them.',
    `- The scratches page (${input.url(main, 'scratches/')}) runs the extension's scratch files in the page: they are kept in the visitor's browser only, for this site, and never sent to the site or anyone else; that page loads no analytics and no script of another site.`,
    ...(input.tools && input.tools.length > 0
      ? [
          `- A tool page (${input.url(main, input.tools[0].path)}) describes one tool of the extension: what it does, its settings with their values and defaults, its limits and what stays on the computer; the settings, defaults and limits are read from the extension's code. A tool page exists only in the languages its text is written in, and lists only those as alternates; a page marked as a draft says so, and its text may change. Its foot links the guide's pages about the tool (Tools, and Privacy and data or Pro where they apply), and the guide's Tools page lists every tool by category.`,
        ]
      : []),
    ...(input.twin
      ? [
          `- Every page listed here has a Markdown version: append \`index.md\` to its address (${input.twin(main, '')}), or replace its last slash with \`.md\`${example ? ` (${new URL(`${example.path.replace(/\/$/, '')}.md`, input.siteUrl).href} for ${input.url(main, example.path)})` : ''}. Each entry below names it. It is the same page as plain text, with every link absolute; it is served as \`text/markdown\` with a \`Link: rel="canonical"\` header back to the page, and an address that is no page's twin is not found.`,
        ]
      : []),
    '',
    `Sitemap: ${new URL('sitemap.xml', input.siteUrl).href}`,
    '',
    '### Not listed',
    '',
    '- The pages for signing in, buying, a free trial, managing your licences and subscription, and connecting the extension to an account: they are personal, carry `noindex`, and are reached from the pages above.',
    '',
  ];

  const section = (locale: string) =>
    input.pages.map(page => {
      const { title, description } = input.text(locale, page.id);
      const twin = input.twin ? ` Markdown: ${input.twin(locale, page.path)}` : '';
      return `- [${oneLine(title)}](${input.url(locale, page.path)}): ${oneLine(description)} (updated ${page.modified})${twin}`;
    });

  const listed = (list: readonly LlmsToolPage[] | undefined, locale: string) =>
    (list ?? [])
      .filter(page => page.locales.includes(locale))
      .map(page => {
        const { title, description } = page.text(locale);
        const twin = input.twin ? ` Markdown: ${input.twin(locale, page.path)}` : '';
        return `- [${oneLine(title)}](${input.url(locale, page.path)}): ${oneLine(description)} (updated ${page.modified[locale]})${twin}`;
      });
  const docs = (locale: string) => listed(input.docs, locale);
  const tools = (locale: string) =>
    (input.tools ?? [])
      .filter(page => page.locales.includes(locale))
      .map(page => {
        const { title, description } = page.text(locale);
        const twin = input.twin ? ` Markdown: ${input.twin(locale, page.path)}` : '';
        return `- [${oneLine(title)}](${input.url(locale, page.path)}): ${oneLine(description)} (updated ${page.modified[locale]})${twin}`;
      });

  lines.push(`## Pages`, '', ...section(main), '');
  if (tools(main).length > 0) lines.push(`## Tools`, '', ...tools(main), '');
  if (docs(main).length > 0) lines.push(`## Documentation`, '', ...docs(main), '');
  for (const locale of others) {
    const { own, english } = input.languageNames[locale];
    lines.push(`## Pages in ${english} (${own}, ${locale})`, '', ...section(locale), '');
    if (tools(locale).length > 0) lines.push(`## Tools in ${english} (${own}, ${locale})`, '', ...tools(locale), '');
    if (docs(locale).length > 0)
      lines.push(`## Documentation in ${english} (${own}, ${locale})`, '', ...docs(locale), '');
  }
  return lines.join('\n');
}
