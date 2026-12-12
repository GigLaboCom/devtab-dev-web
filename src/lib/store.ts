/**
 * The extension in the Chrome Web Store: the one place of its listing and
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
export const storeUrl: string | null =
  'https://chromewebstore.google.com/detail/devtabdev/mnfcfkpleneokhfpkimoogljdhighhfn';

/**
 * The listing in Microsoft Edge Add-ons, once there is one. Until then Edge
 * installs from the Chrome Web Store (it asks once to allow extensions from
 * other stores), and the button says so (src/scripts/get-extension.ts).
 */
export const edgeStoreUrl: string | null = null;

export const storeExtensionId: string | null = 'mnfcfkpleneokhfpkimoogljdhighhfn';
