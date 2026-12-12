/**
 * What search engines and agents are told about the site's pages, as data:
 * the pages they may index, in one order, for the sitemap, /llms.txt, the
 * Markdown twins and the tests. The prerendered pages of `pages.ts` first,
 * then the server's pages of `serverPages.ts` that are indexed; a page the
 * server renders with `index: false` is `noindex` and listed nowhere.
 */
import { pages, type PageId } from './pages.ts';
import { serverPages, type ServerPageId } from './serverPages.ts';

/**
 * The limits of an indexed page's title and description, in every locale
 * (tests/seo.test.ts): the numbers the owner's other sites and the SEO audit
 * hold to. Google cuts a title at about 600 pixels of its 20-pixel Arial,
 * some 60 characters, and a description at about 160 characters; a
 * description under 120 says too little to be shown instead of a snippet of
 * the page.
 */
export const TITLE_MAX_CHARS = 60;
/** The audit's estimate of a title's width in Google's results (Arial, 20 px). */
export const TITLE_MAX_PIXELS = 580;
export const DESCRIPTION_MIN_CHARS = 120;
export const DESCRIPTION_MAX_CHARS = 160;

/**
 * The pages whose description is still shorter than the minimum because
 * their texts await the owner (docs/localisation.md, "Texts awaiting the owner"): no
 * description is lengthened with invented words. The test fails for a short
 * description of any other page, and for a page listed here whose
 * descriptions are all long enough, so that the list only ever shrinks.
 */
export const shortDescriptionsAwaitingOwner: readonly (PageId | ServerPageId)[] = ['home', 'cookies', 'pro'];

/** The `<title>` of a page: its title and the site's name, or the name alone when the title is the name. */
export function documentTitle(title: string, siteName: string): string {
  return title === siteName ? title : `${title} · ${siteName}`;
}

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
