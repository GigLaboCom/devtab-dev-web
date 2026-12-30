/**
 * The extension in the browsers' stores: the one place of its listings and
 * its id.
 *
 * - `storeUrl`, the listing's address
 *   (`https://chromewebstore.google.com/detail/<name>/<id>`), public since
 *   2026-12-12: every "Add to Chrome" leads there, the documentation links it
 *   and the structured data names it as the place to install. Set back to
 *   `null`, the site says the extension is on its way to the store, and no
 *   button leads nowhere.
 * - `storeExtensionId`, the id of the store's build (32 letters a–p): the
 *   documentation's `devtab init --extension-id` gets it.
 *
 * Not here: `DEVTAB_EXTENSION_IDS` (src/lib/extension.ts), the builds the
 * running site may hand a licence to, and the API's
 * `DEVTAB_EXTENSION_ORIGINS`; both are the deployment's and name that id too.
 *
 * Pure: the pages and the tests read it.
 */

/**
 * Since when the site offers the extension in Firefox Add-ons: `null` until
 * Mozilla has approved the listing and it is public, then the day of the
 * site's release that says so (YYYY-MM-DD). The one switch of everything
 * about Firefox (docs/pages.md, "Firefox"): with a day here Firefox's
 * visitors get "Add to Firefox", /firefox/ is built, listed and linked, the
 * passages for Firefox show in the documentation and the catalogues
 * (src/lib/firefox.ts), and the pages they change are dated by that day.
 */
const FIREFOX_SINCE: string | null = '2026-12-29';

/** The day a preview of that build stands for: the day the texts were written. */
export const FIREFOX_PREVIEW_DAY = '2026-12-26';

/**
 * The listing's address in Firefox Add-ons: without a language, Mozilla
 * opens it in the visitor's. For the documentation's text and the tests; a
 * button or a link of a page reads `firefoxStoreUrl`, which is `null` until
 * the listing is public.
 */
export const FIREFOX_LISTING = 'https://addons.mozilla.org/firefox/addon/devtab-dev/';

/**
 * Whether the build previews the pages as they will be with the listing:
 * `DEVTAB_FIREFOX_PREVIEW=1`, which `pnpm build:drafts` sets and no
 * deployment does (the image's build takes no such argument). Vite writes
 * the build's value into the site's code (`define` in astro.config.mjs);
 * Node reads its environment.
 */
const preview: boolean =
  (typeof import.meta.env === 'object'
    ? import.meta.env.DEVTAB_FIREFOX_PREVIEW
    : process.env.DEVTAB_FIREFOX_PREVIEW) === '1';

/** Since when this build has the listing in Firefox Add-ons: a day, or `null`. */
export const firefoxSince: string | null = FIREFOX_SINCE ?? (preview ? FIREFOX_PREVIEW_DAY : null);

/** The listing in Firefox Add-ons, once there is one; without it Firefox gets a note of where the extension works. */
export const firefoxStoreUrl: string | null = firefoxSince ? FIREFOX_LISTING : null;

/** The listing in the Chrome Web Store. */
export const storeUrl: string | null =
  'https://chromewebstore.google.com/detail/devtabdev/mnfcfkpleneokhfpkimoogljdhighhfn';

/**
 * The listing in Microsoft Edge Add-ons, public since 2026-12-29: in Edge
 * every install button leads there (src/scripts/get-extension.ts), and the
 * documentation links it (`{{EDGE_LISTING}}`). With `null` here Edge installs
 * from the Chrome Web Store (it asks once to allow extensions from other
 * stores), and the button says so.
 */
export const edgeStoreUrl: string | null =
  'https://microsoftedge.microsoft.com/addons/detail/lkegjfaeaokdejijbkjlmmmifkmopcll';

/** The id of Edge's build, the last part of its listing's address: another one than Chrome's (32 letters a–p). */
export const edgeExtensionId: string | null = edgeStoreUrl?.split('/').at(-1) ?? null;

export const storeExtensionId: string | null = 'mnfcfkpleneokhfpkimoogljdhighhfn';
