/**
 * The three stores side by side: where a page names every browser the
 * extension is for, whatever browser it is read in (the footer's column, the
 * home page's last call to action, its Markdown twin and /llms.txt). A button
 * leads to the visitor's own browser's store instead
 * (src/components/GetExtension.astro). A store without a listing yet
 * (src/lib/store.ts) is left out.
 *
 * Pure: the pages, the twins and the tests read it.
 */
import { storeHref, type StorePlace } from './heroExperiment.ts';
import { edgeStoreUrl, firefoxStoreUrl, storeUrl } from './store.ts';

export interface StoreLink {
  /** The store by its own name, the same in every language. */
  readonly name: string;
  readonly url: string;
}

export const stores: readonly StoreLink[] = [
  { name: 'Chrome Web Store', url: storeUrl },
  { name: 'Microsoft Edge Add-ons', url: edgeStoreUrl },
  { name: 'Firefox Add-ons', url: firefoxStoreUrl },
].flatMap(({ name, url }) => (url === null ? [] : [{ name, url }]));

/** The stores as a page links them: with the site's UTM parameters, `place` as the medium. */
export const storeLinks = (place: StorePlace): readonly StoreLink[] =>
  stores.map(({ name, url }) => ({ name, url: storeHref(url, place) }));
