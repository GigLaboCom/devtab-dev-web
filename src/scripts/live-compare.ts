/**
 * Brings the extension's comparison onto Text Diff's page ([data-live-compare], src/components/tools/LiveCompare.astro;
 * docs/live-tools.md, «Text Diff»). The editor weighs about 5 MB with brotli, so this script loads nothing by itself:
 * it shows the button and the size when the browser can run the editor (WebAssembly, and WebGPU or WebGL 2), says so
 * when it cannot, and loads the bundle's `compare` entry (public/live/, script/tool-web-sync.ts) when the visitor
 * presses the button. The entry draws the editor in a frame of its own inside the box, with the example texts compared,
 * in the page's mode; once it has drawn, the box shows it. Should anything fail, the box says so and the store button
 * stays.
 *
 * Analytics, when the build has them (as src/scripts/live-tool.ts): `live_tool_ready` once the editor is on the page,
 * `live_tool_use` at the visitor's first edit in it; the parameter `tool` is `text-diff`.
 */

/** The version of `mountCompare` this page calls (src/lib/tools/live.ts, COMPARE_CONTRACT). */
const CONTRACT = 1;
const TOOL = 'text-diff';

type Mode = 'light' | 'dark';
interface CompareTool {
  setMode(mode: Mode): void;
  unmount(): void;
}
interface CompareModule {
  COMPARE_CONTRACT: number;
  compareSupport(): Promise<string | null>;
  mountCompare(element: HTMLElement, options: { mode: Mode; title: string; onUse?: () => void }): Promise<CompareTool>;
}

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
  const { liveEntry: entry = '', liveFrame: title = '' } = island.dataset;
  const part = <T extends HTMLElement>(name: string) => island.querySelector<T>(`[data-live-${name}]`);
  const box = part('box');
  const open = part<HTMLButtonElement>('open');
  const size = part('size');
  const status = part('status');
  const failed = part('failed');
  const unsupported = part('unsupported');
  const fallback = part('fallback');
  const slot = part('slot');
  if (!entry || !box || !open || !fallback || !slot) return;
  box.hidden = false;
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
      const compare = (await import(/* @vite-ignore */ new URL(entry, location.href).href)) as CompareModule;
      if (compare.COMPARE_CONTRACT !== CONTRACT)
        throw new Error(`the bundle speaks contract ${compare.COMPARE_CONTRACT}`);
      let used = false;
      const mounted = await compare.mountCompare(slot, {
        mode: pageMode(),
        title,
        onUse: () => {
          if (used) return;
          used = true;
          track('live_tool_use');
        },
      });
      fallback.hidden = true;
      slot.classList.remove('invisible');
      island.dataset.liveState = 'ready';
      track('live_tool_ready');
      const follow = () => mounted.setMode(pageMode());
      new MutationObserver(follow).observe(document.documentElement, { attributeFilter: ['data-theme'] });
      dark.addEventListener('change', follow);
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

// A module of its own: its names stay out of the other scripts' (src/scripts/live-tool.ts).
export {};
