/**
 * The values the documentation's Markdown names by placeholder, so that a
 * value lives in one place: `{{STORE_EXTENSION_ID}}` is the id of the
 * extension's build in the Chrome Web Store, which `devtab init` is given.
 * The store has not assigned it yet: until it does, the pages show
 * `STORE_EXTENSION_ID_PENDING`, and setting `storeExtensionId` fills every page and twin.
 *
 * Pure: the pages, the twins and the tests read it.
 */

/** The Chrome Web Store id of the extension (32 letters a–p), once the store gives it. */
export const storeExtensionId: string | null = null;

export const docsPlaceholders: Readonly<Record<string, string>> = {
  STORE_EXTENSION_ID: storeExtensionId ?? 'STORE_EXTENSION_ID_PENDING',
};

/** A text with its `{{NAME}}` placeholders filled. An unknown name is left as it is. */
export const fillDocs = (text: string): string =>
  text.replace(/\{\{([A-Z_]+)\}\}/g, (whole, name: string) => docsPlaceholders[name] ?? whole);

/**
 * A page's rendered Markdown as the build shows it: its placeholders filled,
 * and a link to a site path this build may not make (a tool page that is a
 * draft or not built: a page that is no draft never links a draft) left as
 * its text. A link out of the site opens apart, marked `nofollow noopener`,
 * as on a tool page.
 */
export function docsHtml(html: string, linkable: (path: string) => boolean): string {
  return fillDocs(html)
    .replace(/<a href="(https:\/\/[^"]*)">/g, '<a href="$1" rel="nofollow noopener" target="_blank">')
    .replace(/<a href="(\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (whole, href: string, text: string) =>
      linkable(href.replace(/[?#].*$/, '')) ? whole : text,
    );
}

/** The paths of the tool pages a build may link: those that are no drafts (src/lib/tools/pages.ts). */
export function linkableToolPaths(
  pages: readonly { path: string; locales: readonly string[]; drafts: readonly string[] }[],
) {
  const built = new Set(
    pages.filter(page => page.locales.includes('en') && !page.drafts.includes('en')).map(page => `/${page.path}`),
  );
  if (built.size > 0) built.add('/tools/');
  return (path: string) => !path.startsWith('/tools/') || built.has(path);
}
