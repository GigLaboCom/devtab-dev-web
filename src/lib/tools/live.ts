/**
 * The live tools (docs/live-tools.md): the extension's own tool code, built
 * for a web page by its `scripts/tool-web.mjs` and brought here by
 * script/tool-web-sync.ts into `public/live/` (the files) and
 * `tool-web/manifest.json` (what they are). A tool page whose tool the
 * bundle carries shows the working tool above its text; every other page
 * stays as it was.
 *
 * The contract with the bundle is its entry's `mount(element, options)`
 * (LIVE_CONTRACT): the page hands an element, the tool's id, the page's
 * language and mode and the text to start with, and gets the tool drawn in
 * a frame of its own (`.dt-live`) whose stylesheet styles nothing else.
 *
 * Pure, no Astro import: the sync script and the tests run it too.
 */
import type { Block, StepExample } from './page.ts';

/** The version of `mount` this site calls (src/scripts/live-tool.ts); the sync refuses a bundle of another. */
export const LIVE_CONTRACT = 1;

/** Where the bundle's files are served: `public/live/`. */
export const LIVE_BASE = '/live/';

/** `tool-web/manifest.json`, as the extension's scripts/tool-web.mjs writes it. */
export interface LiveManifest {
  readonly generator: string;
  readonly version: number;
  readonly contract: number;
  readonly from: { readonly version: string; readonly commit: string | null; readonly dirty: boolean | null };
  /** The entry module, relative to the bundle. */
  readonly entry: string;
  /** The stylesheet, scoped to the tool's frame. */
  readonly css: string;
  /** The tools it can mount. */
  readonly tools: readonly string[];
  readonly files: Readonly<Record<string, { readonly bytes: number; readonly gzip: number; readonly brotli: number }>>;
}

/** What a page needs to load one tool: the entry's and the stylesheet's addresses. */
export interface LiveAssets {
  readonly entry: string;
  readonly css: string;
}

/** The addresses of the bundle for a tool it carries; undefined for any other tool, or with no bundle. */
export function liveAssets(manifest: LiveManifest | undefined, tool: string): LiveAssets | undefined {
  if (!manifest || !manifest.tools.includes(tool)) return undefined;
  if (manifest.contract !== LIVE_CONTRACT)
    throw new Error(`tool-web/manifest.json: contract ${manifest.contract}, this site speaks ${LIVE_CONTRACT}`);
  return { entry: `${LIVE_BASE}${manifest.entry}`, css: `${LIVE_BASE}${manifest.css}` };
}

/**
 * The example the live tool starts from, and the page shows until the tool is there: the first step of the page's
 * "step by step" whose worked example has both an input and a result (src/lib/tools/page.ts, from the extension's
 * tours, checked there on every run).
 */
export function firstExample(blocks: readonly Block[]): Required<StepExample> | undefined {
  for (const block of blocks) {
    if (block.t !== 'list') continue;
    for (const item of block.items) {
      if (item.example?.input && item.example.result) return item.example as Required<StepExample>;
    }
  }
  return undefined;
}
