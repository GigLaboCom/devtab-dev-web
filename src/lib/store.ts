/**
 * The extension in the Chrome Web Store: the one place of its listing and
 * its id. Both are empty until the store gives them.
 *
 * - `storeUrl`, the listing's address
 *   (`https://chromewebstore.google.com/detail/<name>/<id>`): set it the day
 *   the listing is public. Every "Add to Chrome" then leads there, and the
 *   documentation links it; until then the site says the extension is on its
 *   way to the store, and no button leads nowhere.
 * - `storeExtensionId`, the id of the store's build (32 letters a–p), known
 *   once the first package is uploaded: the documentation's
 *   `devtab init --extension-id` gets it.
 *
 * Not here: `DEVTAB_EXTENSION_IDS` (src/lib/extension.ts), the builds the
 * running site may hand a licence to, and the API's
 * `DEVTAB_EXTENSION_ORIGINS`; both are the deployment's and name that id too.
 *
 * Pure: the pages and the tests read it.
 */
export const storeUrl: string | null = previewStoreUrl() ?? null;

/**
 * The listing in Microsoft Edge Add-ons, once there is one. Until then Edge
 * installs from the Chrome Web Store (it asks once to allow extensions from
 * other stores), and the button says so (src/scripts/get-extension.ts).
 */
export const edgeStoreUrl: string | null = null;

/**
 * A local look at the pages as they will be once the listing is public:
 * `DEVTAB_STORE_URL_PREVIEW=https://… astro dev`. Never set in a deployment.
 */
function previewStoreUrl(): string | undefined {
  const value = typeof process === 'undefined' ? undefined : process.env.DEVTAB_STORE_URL_PREVIEW;
  return value?.startsWith('https://') ? value : undefined;
}

export const storeExtensionId: string | null = 'mnfcfkpleneokhfpkimoogljdhighhfn';
