/**
 * Brings the extension's scratches onto the scratches page ([data-live-scratches], src/components/tools/LiveScratches.astro;
 * docs/live-tools.md, "Scratches"). It loads nothing by itself on a first visit: it shows «Open scratches» and what the
 * editor weighs when the browser can run the editor (WebAssembly, and WebGL 2 or WebGPU), says so when it cannot, and
 * loads the bundle's `scratches` entry and its stylesheet (public/live/, script/tool-web-sync.ts) when the visitor
 * presses the button. A visitor who keeps scratches here already — this browser has the scratches' database for the
 * site — or comes to an address of one (`#/<id>`) gets them at once, without the press. The entry draws the
 * extension's scratches into the box, their words in the page's language, in the page's mode and the visitor's code
 * font and size (src/lib/codeFont.ts), which they follow when they change; «Expand» lays them over
 * the whole window and back (./live-expand.ts), «Hide» folds the box down to a strip and back (./live-fold.ts). Should anything fail, the box says so.
 *
 * The page counts nothing: it has no analytics (src/lib/isolated.ts).
 */

import { offerExpand, type Expandable } from './live-expand.ts';
import { offerFold } from './live-fold.ts';
import { CODE_FONT_ATTRIBUTES, codeChoiceOn, type CodeChoice } from '../lib/codeFont.ts';

/** The version of `mountScratches` and `expandable` this page calls (src/lib/tools/live.ts, SCRATCHES_CONTRACT). */
const CONTRACT = 2;

type Mode = 'light' | 'dark';
interface ScratchesTool {
  setMode(mode: Mode): void;
  setCodeFont(choice: CodeChoice | null): void;
  unmount(): void;
}
interface ScratchesModule {
  SCRATCHES_CONTRACT: number;
  mountScratches(
    element: HTMLElement,
    options: { locale: string; mode: Mode; codeFont?: CodeChoice },
  ): Promise<ScratchesTool>;
  expandable: Expandable;
}

/** Resolves once the stylesheet is in (as ./live-compare.ts). */
const stylesheet = (href: string) =>
  new Promise<void>((resolve, reject) => {
    if (document.querySelector(`link[data-live-css][href="${href}"]`)) return resolve();
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.liveCss = '';
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`the stylesheet ${href} did not load`));
    document.head.append(link);
  });

const dark = matchMedia('(prefers-color-scheme: dark)');
/** The site's theme (the header's switch: data-theme on <html>), else the system's. */
const pageMode = (): Mode => {
  const chosen = document.documentElement.dataset.theme;
  return chosen === 'dark' || chosen === 'light' ? chosen : dark.matches ? 'dark' : 'light';
};

/** Whether this browser can run the editor, asked without loading it (as ./live-compare.ts and the entry). */
const supported = async (): Promise<boolean> => {
  if (typeof WebAssembly !== 'object' || typeof WebAssembly.instantiate !== 'function') return false;
  if (typeof indexedDB === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (gl) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    }
  } catch {
    // No WebGL 2.
  }
  try {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
    return Boolean(gpu && (await gpu.requestAdapter()));
  } catch {
    return false;
  }
};

/** An address of a scratch of this page: `#/s_` and ten base32 characters. */
const SCRATCH_ADDRESS = /^#\/s_[a-z2-7]{10}$/;

/**
 * Whether the visitor keeps scratches here already: this browser has their database for the site. Asked by the
 * database's name only (`indexedDB.databases()`), so nothing is opened or made; false where the browser cannot say.
 */
export const keepsScratches = async (database: string, idb: IDBFactory | undefined = globalThis.indexedDB) => {
  try {
    if (!database || typeof idb?.databases !== 'function') return false;
    return (await idb.databases()).some(found => found.name === database);
  } catch {
    return false;
  }
};

const start = async (island: HTMLElement) => {
  const {
    liveEntry: entry = '',
    liveCss: css = '',
    liveLocale: locale = 'en',
    liveDatabase: database = '',
  } = island.dataset;
  const part = <T extends HTMLElement>(name: string) => island.querySelector<T>(`[data-live-${name}]`);
  const open = part<HTMLButtonElement>('open');
  const size = part('size');
  const status = part('status');
  const failed = part('failed');
  const unsupported = part('unsupported');
  const fallback = part('fallback');
  const slot = part('slot');
  const stage = part('stage');
  if (!entry || !css || !open || !fallback || !slot || !stage) return;
  // «Hide» folds the box, whatever is in it yet (./live-fold.ts); folded, the scratches still load into it.
  const fold = offerFold(island);
  if (!(await supported())) {
    if (unsupported) unsupported.hidden = false;
    return;
  }

  let loading = false;
  const load = async () => {
    if (loading) return;
    loading = true;
    open.hidden = true;
    if (size) size.hidden = true;
    island.dataset.liveState = 'loading';
    if (status) status.hidden = false;
    if (failed) failed.hidden = true;
    try {
      // An absolute address: `astro dev` (Vite) would add `?import` to a path and refuse a file of public/.
      const [scratches] = await Promise.all([
        import(/* @vite-ignore */ new URL(entry, location.href).href) as Promise<ScratchesModule>,
        stylesheet(css),
      ]);
      if (scratches.SCRATCHES_CONTRACT !== CONTRACT)
        throw new Error(`the bundle speaks contract ${scratches.SCRATCHES_CONTRACT}`);
      const mounted = await scratches.mountScratches(slot, {
        locale,
        mode: pageMode(),
        codeFont: codeChoiceOn(document.documentElement) ?? undefined,
      });
      fallback.hidden = true;
      stage.classList.remove('invisible');
      island.dataset.liveState = 'ready';
      offerExpand(island, scratches.expandable, fold);
      const follow = () => mounted.setMode(pageMode());
      new MutationObserver(follow).observe(document.documentElement, { attributeFilter: ['data-theme'] });
      dark.addEventListener('change', follow);
      // The visitor's code font and size (the header's «Aa»): the editors follow, as they follow the theme.
      new MutationObserver(() => mounted.setCodeFont(codeChoiceOn(document.documentElement))).observe(
        document.documentElement,
        { attributeFilter: CODE_FONT_ATTRIBUTES },
      );
    } catch (error) {
      island.dataset.liveState = 'failed';
      loading = false;
      open.hidden = false;
      if (failed) failed.hidden = false;
      console.warn('The scratches did not load.', error);
    } finally {
      if (status) status.hidden = true;
    }
  };

  open.addEventListener('click', () => void load());
  if (SCRATCH_ADDRESS.test(location.hash) || (await keepsScratches(database))) return load();
  open.hidden = false;
  if (size) size.hidden = false;
};

for (const island of document.querySelectorAll<HTMLElement>('[data-live-scratches]')) void start(island);
