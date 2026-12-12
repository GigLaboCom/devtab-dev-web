/**
 * Brings the extension's comparison onto Text Diff's page ([data-live-compare], src/components/tools/LiveCompare.astro;
 * docs/live-tools.md, «Text Diff»). The editor weighs about 5 MB with brotli, so this script loads nothing by itself:
 * it shows the button and the size when the browser can run the editor (WebAssembly, and WebGPU or WebGL 2), says so
 * when it cannot, and loads the bundle's `compare` entry and its stylesheet (public/live/, script/tool-web-sync.ts)
 * when the visitor presses the button. The entry draws the extension's Compare page into the box — its bars, its strips
 * of buttons, its words in the page's language — with its editor in a frame of its own, the example compared, in the
 * page's mode and the visitor's code font and size (src/lib/codeFont.ts), which it follows when they change; once the editor has drawn, the box shows it, and «Expand» lays it over the whole window and back
 * (./live-expand.ts); «Hide» folds the box down to a strip and back (./live-fold.ts). Should anything fail, the box says so and the store button stays.
 *
 * Analytics, when the build has them (as src/scripts/live-tool.ts): `live_tool_ready` once the editor is on the page,
 * `live_tool_use` at the visitor's first edit in it; the parameter `tool` is `text-diff`.
 */

import { offerExpand, type Expandable } from './live-expand.ts';
import { offerFold } from './live-fold.ts';
import { CODE_FONT_ATTRIBUTES, codeChoiceOn, type CodeChoice } from '../lib/codeFont.ts';

/** The version of `mountCompare` and `expandable` this page calls (src/lib/tools/live.ts, COMPARE_CONTRACT). */
const CONTRACT = 3;
const TOOL = 'text-diff';

type Mode = 'light' | 'dark';
interface CompareTool {
  setMode(mode: Mode): void;
  setCodeFont(choice: CodeChoice | null): void;
  unmount(): void;
}
interface CompareModule {
  COMPARE_CONTRACT: number;
  compareSupport(): Promise<string | null>;
  mountCompare(
    element: HTMLElement,
    options: { locale: string; mode: Mode; codeFont?: CodeChoice; onUse?: () => void },
  ): Promise<CompareTool>;
  expandable: Expandable;
}

/** Resolves once the stylesheet is in (as src/scripts/live-tool.ts). */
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

const track = (name: string) => {
  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === 'function') gtag('event', name, { tool: TOOL });
};

const dark = matchMedia('(prefers-color-scheme: dark)');
/** The site's theme (the header's switch: data-theme on <html>), else the system's. */
const pageMode = (): Mode => {
  const chosen = document.documentElement.dataset.theme;
  return chosen === 'dark' || chosen === 'light' ? chosen : dark.matches ? 'dark' : 'light';
};

/**
 * Whether this browser can run the editor, asked without loading it: the same test as the entry's `compareSupport`
 * (WebAssembly; WebGL 2, else WebGPU with an adapter), which the entry repeats before it draws.
 */
const supported = async (): Promise<boolean> => {
  if (typeof WebAssembly !== 'object' || typeof WebAssembly.instantiate !== 'function') return false;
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

const start = async (island: HTMLElement) => {
  const { liveEntry: entry = '', liveCss: css = '', liveLocale: locale = 'en' } = island.dataset;
  const part = <T extends HTMLElement>(name: string) => island.querySelector<T>(`[data-live-${name}]`);
  const box = part('box');
  const open = part<HTMLButtonElement>('open');
  const size = part('size');
  const status = part('status');
  const failed = part('failed');
  const unsupported = part('unsupported');
  const fallback = part('fallback');
  const slot = part('slot');
  const stage = part('stage');
  if (!entry || !css || !box || !open || !fallback || !slot || !stage) return;
  box.hidden = false;
  // «Hide» folds the box, whatever is in it yet (./live-fold.ts).
  const fold = offerFold(island);
  if (!(await supported())) {
    if (unsupported) unsupported.hidden = false;
    return;
  }
  open.hidden = false;
  if (size) size.hidden = false;

  open.addEventListener('click', async () => {
    open.disabled = true;
    island.dataset.liveState = 'loading';
    if (status) status.hidden = false;
    if (failed) failed.hidden = true;
    try {
      // An absolute address: `astro dev` (Vite) would add `?import` to a path and refuse a file of public/.
      const [compare] = await Promise.all([
        import(/* @vite-ignore */ new URL(entry, location.href).href) as Promise<CompareModule>,
        stylesheet(css),
      ]);
      if (compare.COMPARE_CONTRACT !== CONTRACT)
        throw new Error(`the bundle speaks contract ${compare.COMPARE_CONTRACT}`);
      let used = false;
      const mounted = await compare.mountCompare(slot, {
        locale,
        mode: pageMode(),
        codeFont: codeChoiceOn(document.documentElement) ?? undefined,
        onUse: () => {
          if (used) return;
          used = true;
          track('live_tool_use');
        },
      });
      fallback.hidden = true;
      stage.classList.remove('invisible');
      island.dataset.liveState = 'ready';
      // «Compare here» asked for the comparison: it opens over the whole window at once, as the extension's Compare
      // page fills its tab; «Collapse», Escape or Back put it into the page's box.
      const over = offerExpand(island, compare.expandable, fold);
      if (over) {
        // The focus comes back to «Expand» when the stage closes («Compare here» is gone by then).
        island.querySelector<HTMLButtonElement>('[data-live-expand]')?.focus({ preventScroll: true });
        over.expand();
      }
      track('live_tool_ready');
      const follow = () => mounted.setMode(pageMode());
      new MutationObserver(follow).observe(document.documentElement, { attributeFilter: ['data-theme'] });
      dark.addEventListener('change', follow);
      // The visitor's code font and size (the header's «Aa»): the editor follows, as it follows the theme.
      new MutationObserver(() => mounted.setCodeFont(codeChoiceOn(document.documentElement))).observe(
        document.documentElement,
        { attributeFilter: CODE_FONT_ATTRIBUTES },
      );
    } catch (error) {
      island.dataset.liveState = 'failed';
      open.disabled = false;
      if (failed) failed.hidden = false;
      console.warn('The editor did not load.', error);
    } finally {
      if (status) status.hidden = true;
    }
  });
};

for (const island of document.querySelectorAll<HTMLElement>('[data-live-compare]')) void start(island);
