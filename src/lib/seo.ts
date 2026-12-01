/**
 * What search engines and agents are told about the site's pages, as data:
 * the pages they may index, in one order, for the sitemap, /llms.txt, the
 * Markdown twins and the tests. The prerendered pages of `pages.ts` first,
 * then the server's pages of `serverPages.ts` that are indexed; a page the
 * server renders with `index: false` is `noindex` and listed nowhere.
 */
import { pages, type PageId } from './pages.ts';
import { serverPages, type ServerPageId } from './serverPages.ts';

export interface IndexedPage {
  readonly id: PageId | ServerPageId;
  readonly path: string;
  /** YYYY-MM-DD, the day the page's content last changed (`src/lib/pages.ts`). */
  readonly modified: string;
  /** Whether the server renders it on each request (`src/lib/serverPages.ts`). */
  readonly server: boolean;
}

export const indexedPages: readonly IndexedPage[] = [
  ...Object.entries(pages).map(([id, page]) => ({
    id: id as PageId,
    path: page.path,
    modified: page.modified,
    server: false,
  })),
  ...Object.entries(serverPages)
    .filter(([, page]) => page.index)
    .map(([id, page]) => ({ id: id as ServerPageId, path: page.path, modified: page.modified, server: true })),
];

/** The day a page's content last changed, for any page of either list. */
export function modifiedOf(id: PageId | ServerPageId): string {
  return id in pages ? pages[id as PageId].modified : serverPages[id as ServerPageId].modified;
}

/** The page at a locale-neutral path, of either list, if there is one. */
export function pageAt(path: string): PageId | ServerPageId | undefined {
  const page = Object.entries(pages).find(([, page]) => page.path === path);
  if (page) return page[0] as PageId;
  return Object.entries(serverPages).find(([, page]) => page.path === path)?.[0] as ServerPageId | undefined;
}
