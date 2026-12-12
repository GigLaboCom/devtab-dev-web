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

/**
 * The third-party notices of the bundle (its manifest's `notices`; tests/live-tools.test.ts holds them to it): the
 * footer of every page links them, beside the site's own licence.
 */
export const LIVE_NOTICES = `${LIVE_BASE}licenses/THIRD-PARTY-NPM.txt`;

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
  /** The third-party notices of what the bundle holds. */
  readonly notices: string;
  /** The tools it can mount. */
  readonly tools: readonly string[];
  /** What a page of each tool loads before its tool shows, in English (the entry, the tool's chunks, the stylesheet). */
  readonly pages: Readonly<Record<string, readonly string[]>>;
  readonly files: Readonly<Record<string, { readonly bytes: number; readonly gzip: number; readonly brotli: number }>>;
}

/**
 * What a live tool needs of its page's policy beyond the site's own, by tool; every other page keeps the site's policy
 * as it is (astro.config.mjs). The page adds it with `Astro.csp` (src/pages/[...locale]/tools/[tool].astro):
 *
 * - `blob-images`: `img-src 'self' blob:` — the tool shows a picture it made or read in the browser, by an object URL
 *   (a preview of the image, of the SVG, of the QR code);
 * - `wasm`: `'wasm-unsafe-eval'` in `script-src` — the tool compiles WebAssembly in the page itself (hash-wasm, the
 *   brotli and zstd codecs). A worker is not under the page's policy: it gets its own from its file's response, and
 *   the site serves its scripts without one.
 */
export type LiveNeed = 'blob-images' | 'wasm';
export const LIVE_NEEDS: Readonly<Record<string, readonly LiveNeed[]>> = {
  'base64-image': ['blob-images'],
  'image-convert': ['blob-images'],
  qr: ['blob-images'],
  'svg-to-css': ['blob-images'],
  compress: ['wasm'],
  hash: ['wasm'],
  'password-hash': ['wasm'],
};

/** The directive each need adds, as a policy writes it. */
export const NEED_SOURCES: Readonly<Record<LiveNeed, { directive: 'img-src' | 'script-src'; source: string }>> = {
  'blob-images': { directive: 'img-src', source: 'blob:' },
  wasm: { directive: 'script-src', source: "'wasm-unsafe-eval'" },
};

/** What a page needs to load one tool: the entry's and the stylesheet's addresses. */
export interface LiveAssets {
  readonly entry: string;
  readonly css: string;
  /** The third-party notices of the bundle. */
  readonly notices: string;
  /** What the tool needs of the page's policy (LIVE_NEEDS). */
  readonly needs: readonly LiveNeed[];
}

/** The addresses of the bundle for a tool it carries; undefined for any other tool, or with no bundle. */
export function liveAssets(manifest: LiveManifest | undefined, tool: string): LiveAssets | undefined {
  if (!manifest || !manifest.tools.includes(tool)) return undefined;
  if (manifest.contract !== LIVE_CONTRACT)
    throw new Error(`tool-web/manifest.json: contract ${manifest.contract}, this site speaks ${LIVE_CONTRACT}`);
  return {
    entry: `${LIVE_BASE}${manifest.entry}`,
    css: `${LIVE_BASE}${manifest.css}`,
    notices: `${LIVE_BASE}${manifest.notices}`,
    needs: LIVE_NEEDS[tool] ?? [],
  };
}

/**
 * The example the live tool starts from, and the page shows until the tool is there: the first step of the page's
 * "step by step" whose worked example has both an input and a result, else the first with a result (a tool that makes
 * its result from nothing typed: a UUID, a password) (src/lib/tools/page.ts, from the extension's tours, checked there
 * on every run).
 */
export function firstExample(blocks: readonly Block[]): StepExample | undefined {
  const examples = blocks.flatMap(block =>
    block.t === 'list' ? block.items.flatMap(item => (item.example ? [item.example] : [])) : [],
  );
  return examples.find(example => example.input && example.result) ?? examples.find(example => example.result);
}
