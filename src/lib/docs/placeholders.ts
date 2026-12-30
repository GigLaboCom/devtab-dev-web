/**
 * The values the documentation's Markdown names by placeholder, so that a
 * value lives in one place (src/lib/store.ts): `{{STORE_EXTENSION_ID}}` is
 * the id of the extension's build in the Chrome Web Store, which `devtab
 * init` is given (`STORE_EXTENSION_ID_PENDING` until the store assigns it),
 * and `{{STORE_LISTING}}` is "Chrome Web Store", a link once the listing is
 * public. A passage that is true only until then stands between
 * `<!-- until-store-id -->` (the id) or `<!-- until-store -->` (the listing)
 * and the same comment with a slash, each on a line of its own.
 * `{{EDGE_LISTING}}` is "Microsoft Edge Add-ons", a link once the extension
 * is listed there, and `{{EDGE_EXTENSION_ID}}` the id of its build there,
 * which `devtab init` lets in by itself.
 * `{{COMPANION_RELEASES}}` is the companion's releases on GitHub
 * (src/lib/repos.ts) and `{{COMPANION_VERSION}}` the release the site
 * offers (src/lib/companion.ts, from config/versions.json), in a link's
 * address as in the text: the install page names its downloads with both, so
 * that a release of the companion changes one line.
 *
 * Pure: the pages, the twins and the tests read it.
 */
import { defaultLocale, localePath, type Locale } from '../../i18n/config.ts';
import { companionVersion } from '../companion.ts';
import { storeHref } from '../heroExperiment.ts';
import { repos } from '../repos.ts';
import { edgeExtensionId, edgeStoreUrl, storeExtensionId, storeUrl } from '../store.ts';

/** The store's values the documentation depends on; the tests pass their own. */
export interface StoreValues {
  readonly url: string | null;
  readonly id: string | null;
}

// The listing with the site's UTM parameters, the documentation as their place (src/lib/heroExperiment.ts).
const site: StoreValues = { url: storeUrl ? storeHref(storeUrl, 'docs') : null, id: storeExtensionId };

const LISTING = 'Chrome Web Store';

const EDGE = { name: 'Microsoft Edge Add-ons', url: edgeStoreUrl ? storeHref(edgeStoreUrl, 'docs') : null };

const untilStore = (text: string, store: StoreValues): string =>
  text.replace(
    /<!-- (until-store(?:-id)?) -->\n*([\s\S]*?)<!-- \/\1 -->\n*/g,
    (_whole, which: string, passage: string) => ((which === 'until-store' ? store.url : store.id) ? '' : passage),
  );

/** A Markdown text with its passages settled and its `{{NAME}}` placeholders filled. An unknown name is left as it is. */
export const fillDocs = (text: string, store: StoreValues = site): string => {
  const values: Readonly<Record<string, string>> = {
    STORE_EXTENSION_ID: store.id ?? 'STORE_EXTENSION_ID_PENDING',
    STORE_LISTING: store.url ? `[${LISTING}](${store.url})` : LISTING,
    EDGE_LISTING: EDGE.url ? `[${EDGE.name}](${EDGE.url})` : EDGE.name,
    EDGE_EXTENSION_ID: edgeExtensionId ?? 'EDGE_EXTENSION_ID_PENDING',
    COMPANION_RELEASES: `${repos.companion}/releases`,
    COMPANION_VERSION: companionVersion,
  };
  // In a link's address the rendered Markdown carries a placeholder percent-encoded (`%7B%7BNAME%7D%7D`).
  return untilStore(text, store).replace(
    /\{\{([A-Z_]+)\}\}|%7B%7B([A-Z_]+)%7D%7D/g,
    (whole, name: string | undefined, encoded: string | undefined) => values[name ?? encoded ?? ''] ?? whole,
  );
};

/**
 * A page's rendered Markdown as the build shows it: its placeholders filled,
 * and a link to a tool page this build does not make (a draft in a build
 * without `DEVTAB_BUILD_DRAFTS=1`, or a page not written in that language)
 * left as its text. A tool page the build makes is linked, a draft or not. A
 * link out of the site opens apart, marked `nofollow noopener`, as on a tool
 * page.
 */
export function docsHtml(html: string, linkable: (path: string) => boolean, store: StoreValues = site): string {
  const listing = store.url ? `<a href="${store.url}">${LISTING}</a>` : LISTING;
  const edge = EDGE.url ? `<a href="${EDGE.url.replaceAll('&', '&amp;')}">${EDGE.name}</a>` : EDGE.name;
  return fillDocs(html.replaceAll('{{STORE_LISTING}}', listing).replaceAll('{{EDGE_LISTING}}', edge), store)
    .replace(/<a href="(https:\/\/[^"]*)">/g, '<a href="$1" rel="nofollow noopener" target="_blank">')
    .replace(/<a href="(\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (whole, href: string, text: string) =>
      linkable(href.replace(/[?#].*$/, '')) ? whole : text,
    );
}

/**
 * The tool paths a build may link: every tool page it makes, a draft or not, in each language it makes it
 * (`/tools/json/`, `/ru/tools/json/`), and `/tools/` in each language that has one (src/lib/tools/pages.ts). Any
 * other site path is linkable; a tool path the build does not make is not.
 */
export function linkableToolPaths(pages: readonly { path: string; locales: readonly Locale[] }[]) {
  const prefix = (locale: Locale) => (locale === defaultLocale ? '/' : `/${localePath(locale)}/`);
  const built = new Set(pages.flatMap(page => page.locales.map(locale => `${prefix(locale)}${page.path}`)));
  for (const locale of new Set(pages.flatMap(page => page.locales))) built.add(`${prefix(locale)}tools/`);
  return (path: string) => !/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?tools\//.test(path) || built.has(path);
}

/**
 * The tools by category, for `{{TOOLS_BY_CATEGORY}}` (a paragraph of its own in Tools, src/content/docs/<locale>/
 * tools.md): every documented tool of the list of tools (src/lib/tools/list.ts) in the page's language, each linking
 * its page. Built from the tools' data, so a new tool is listed by itself; a link to a page this build does not make
 * is left as its text, as every link of the guide.
 */
export interface DocsToolCategory {
  readonly id: string;
  readonly name: string;
  readonly items: readonly { readonly title: string; readonly summary: string; readonly href: string }[];
}

const TOOLS_BY_CATEGORY = '{{TOOLS_BY_CATEGORY}}';
const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The rendered page with the list in place of its paragraph. */
export const toolsByCategoryHtml = (html: string, categories: readonly DocsToolCategory[]): string =>
  html.replace(
    `<p>${TOOLS_BY_CATEGORY}</p>`,
    categories
      .map(
        category =>
          `<h3 id="tools-${category.id}">${escapeHtml(category.name)}</h3>\n<ul>\n${category.items
            .map(
              item =>
                `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.title)}</a> — ${escapeHtml(item.summary)}</li>`,
            )
            .join('\n')}\n</ul>`,
      )
      .join('\n'),
  );

/** The Markdown with the list in place of its paragraph (the page's twin). */
export const toolsByCategoryMarkdown = (text: string, categories: readonly DocsToolCategory[]): string =>
  text.replace(
    TOOLS_BY_CATEGORY,
    categories
      .map(
        category =>
          `### ${category.name}\n\n${category.items.map(item => `- [${item.title}](${item.href}) — ${item.summary}`).join('\n')}`,
      )
      .join('\n\n'),
  );
