/**
 * Brings the live tool onto a tool page ([data-live-tool], src/components/tools/LiveTool.astro; docs/live-tools.md).
 * The page is complete without it: its static example says what the tool does. This script loads the extension's own
 * tool code (public/live/, the bundle of script/tool-web-sync.ts) only when the visitor comes near it — the section
 * scrolls into view and the browser is idle, or the visitor touches the example first — then mounts the tool with the
 * page's language and mode, makes the example again in it by the tour's steps (`data-live-steps`: from the tool's
 * defaults, the last one typing the example's input — or what the visitor typed into it instead), and swaps it in.
 * Should anything fail, the example stays.
 *
 * The visitor's code font and size (the header's «Aa», src/lib/codeFont.ts) reach the tool through the page's stylesheet:
 * global.css sets the frame's --font-mono and --text-code from <html>'s attributes, with the site's own faces (woff2,
 * the ones its other code uses), so the tool is not handed `codeFont` (which would fetch the bundle's TTF of the same
 * font as well) and follows a change with no call.
 *
 * Once the tool is there, the section's «Expand» lays it over the whole window and back (./live-expand.ts, the bundle's
 * `expandable`): nothing is moved, the tool keeps its state.
 *
 * Analytics, when the build has them (gtag, as the consent script calls it): `live_tool_ready` once the tool is on the
 * page, `live_tool_use` at the visitor's first change in it, `live_tool_copy` on a press of its Copy button.
 */

import { offerExpand, type Expandable } from './live-expand.ts';

/** The version of `mount` and `expandable` this page calls (src/lib/tools/live.ts, LIVE_CONTRACT). */
const CONTRACT = 4;

type Mode = 'light' | 'dark';
interface LiveTool {
  setMode(mode: Mode): void;
  unmount(): void;
}
/** A step of the example (src/lib/tools/live.ts, LiveStep). */
interface LiveStep {
  do: 'paste' | 'type' | 'clear' | 'click';
  at: unknown;
  text?: string;
}
interface LiveModule {
  LIVE_CONTRACT: number;
  tools: readonly string[];
  mount(
    element: HTMLElement,
    options: { tool: string; locale: string; mode: Mode; steps?: readonly LiveStep[] },
  ): Promise<LiveTool>;
  expandable: Expandable;
}

/** The steps of the example, the last one's text the visitor's when they changed the example's input before. */
const stepsOf = (island: HTMLElement, typed: HTMLTextAreaElement | null): LiveStep[] | undefined => {
  const steps = JSON.parse(island.dataset.liveSteps ?? '[]') as LiveStep[];
  const last = steps.at(-1);
  if (typed && last && last.text !== undefined && typed.value !== typed.defaultValue) last.text = typed.value;
  return steps.length > 0 ? steps : undefined;
};

const track = (name: string, tool: string) => {
  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === 'function') gtag('event', name, { tool });
};

const dark = matchMedia('(prefers-color-scheme: dark)');
/** The site's theme (the header's switch: data-theme on <html>), else the system's. */
const pageMode = (): Mode => {
  const chosen = document.documentElement.dataset.theme;
  return chosen === 'dark' || chosen === 'light' ? chosen : dark.matches ? 'dark' : 'light';
};

/** Resolves once the stylesheet is in (or failed: the tool is still usable unstyled, but we do not show it then). */
const stylesheet = (href: string) =>
  new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLLinkElement>(`link[data-live-css][href="${href}"]`);
    if (existing) return resolve();
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.liveCss = '';
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`the stylesheet ${href} did not load`));
    document.head.append(link);
  });

const start = (island: HTMLElement) => {
  const { liveTool: tool = '', liveLocale: locale = 'en', liveEntry: entry = '', liveCss: css = '' } = island.dataset;
  const fallback = island.querySelector<HTMLElement>('[data-live-fallback]');
  const slot = island.querySelector<HTMLElement>('[data-live-slot]');
  const status = island.querySelector<HTMLElement>('[data-live-status]');
  const typed = island.querySelector<HTMLTextAreaElement>('[data-live-input]');
  if (!tool || !entry || !css || !fallback || !slot) return;

  let started = false;
  const load = async () => {
    if (started) return;
    started = true;
    island.dataset.liveState = 'loading';
    if (status) status.hidden = false;
    try {
      // An absolute address: `astro dev` (Vite) would add `?import` to a path and refuse a file of public/; a build
      // imports it as it is either way.
      const [live] = await Promise.all([
        import(/* @vite-ignore */ new URL(entry, location.href).href) as Promise<LiveModule>,
        stylesheet(css),
      ]);
      if (live.LIVE_CONTRACT !== CONTRACT) throw new Error(`the bundle speaks contract ${live.LIVE_CONTRACT}`);
      const mounted = await live.mount(slot, { tool, locale, mode: pageMode(), steps: stepsOf(island, typed) });
      fallback.hidden = true;
      slot.hidden = false;
      island.dataset.liveState = 'ready';
      offerExpand(island, live.expandable);
      track('live_tool_ready', tool);
      const follow = () => mounted.setMode(pageMode());
      new MutationObserver(follow).observe(document.documentElement, { attributeFilter: ['data-theme'] });
      dark.addEventListener('change', follow);
      const used = () => {
        track('live_tool_use', tool);
        slot.removeEventListener('input', used);
        slot.removeEventListener('change', used);
      };
      slot.addEventListener('input', used);
      slot.addEventListener('change', used);
      slot.addEventListener('click', event => {
        // The kit's Copy button (@workspace/ui/copy-button) marks itself so.
        if ((event.target as Element).closest('[data-slot="copy-button"]')) track('live_tool_copy', tool);
      });
    } catch (error) {
      island.dataset.liveState = 'failed';
      console.warn('The live tool did not load; the example stays.', error);
    } finally {
      if (status) status.hidden = true;
    }
  };

  // The visitor reaches for the example first: load at once.
  for (const kind of ['pointerdown', 'focusin', 'keydown'] as const)
    fallback.addEventListener(kind, load, { once: true });
  // Near the viewport: load when the browser is idle (within two seconds), so the page's own paint comes first.
  const idle = (run: () => void) =>
    'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 200);
  new IntersectionObserver(
    (entries, observer) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      idle(() => void load());
    },
    { rootMargin: '200px' },
  ).observe(island);
};

for (const island of document.querySelectorAll<HTMLElement>('[data-live-tool]')) start(island);
