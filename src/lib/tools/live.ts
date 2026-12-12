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
import type { Catalogue, TourStep } from './docs.ts';
import type { Block, StepExample } from './page.ts';

/**
 * The version of `mount` and `expandable` this site calls (src/scripts/live-tool.ts); the sync refuses a bundle of
 * another. 3: `expandable` — the tool over the whole window and back (src/scripts/live-expand.ts). 4: the visitor's code
 * font (`codeFont`, `setCodeFont`), which this site does not hand the tools: its stylesheet sets their frame's font.
 */
export const LIVE_CONTRACT = 4;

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
  /**
   * The code fonts the bundle carries (absent from older bundles): each font's TTF, which its editors fetch when the page
   * hands the visitor's choice; the size bounds; the fonts' licences. The site's own code uses its own woff2 faces.
   */
  readonly codeFonts?: {
    readonly fonts: readonly {
      readonly id: string;
      readonly family: string;
      readonly ligatures: boolean;
      readonly file: string;
    }[];
    readonly size: { readonly default: number; readonly min: number; readonly max: number };
    readonly notices: readonly string[];
  };
  /** The comparison for Text Diff's page: the review editor in a frame of its own (absent from older bundles). */
  readonly compare?: CompareManifest;
  /** The scratches for their page: the extension's scratches, kept in this browser (absent from older bundles). */
  readonly scratches?: ScratchesManifest;
  readonly files: Readonly<Record<string, { readonly bytes: number; readonly gzip: number; readonly brotli: number }>>;
}

/**
 * The bundle's second entry (its manifest's `compare`): `mountCompare(element, options)` draws the extension's Compare
 * page — its bars and strips around its review editor, gpui-kit compiled to wasm, in an `<iframe>` of the page's
 * origin — with two texts compared, its words in the page's language; its own stylesheet (`css`) the page links. Its files load only when the visitor asks for the editor, and only on the page of COMPARE_TOOL.
 */
export interface CompareManifest {
  /** The version of `mountCompare` (COMPARE_CONTRACT). */
  readonly contract: number;
  /** The entry module, relative to the bundle. */
  readonly entry: string;
  /** The Compare page's stylesheet, scoped to the tool's frame. */
  readonly css: string;
  /** What the editor needs of the page's policy beyond the site's own, as the bundle says (checked against LIVE_NEEDS). */
  readonly needs: { readonly scriptSrc?: readonly string[] };
  /** The review module's wasm, by itself. */
  readonly wasm: string;
  /**
   * Every file the comparison loads: the entry, the Compare page's chunks (every language's words among them) and
   * stylesheet, its frame's chunk and stylesheet, the module's JS, the wasm.
   */
  readonly files: readonly string[];
  /** The licences of what the wasm holds (the Rust crates, gpui-kit, imara-diff, the fonts). */
  readonly notices: readonly string[];
}

/**
 * The version of `mountCompare` and `expandable` this site calls (src/scripts/live-compare.ts); the sync refuses a
 * bundle of another. 2: the extension's Compare page around the editor (its words in the page's `locale`, its stylesheet
 * `css`), and `expandable`. 3: the visitor's code font and size (`codeFont`, `setCodeFont`; src/lib/codeFont.ts), drawn
 * by the editor.
 */
export const COMPARE_CONTRACT = 3;

/**
 * The bundle's third entry (its manifest's `scratches`): `mountScratches(element, options)` draws the extension's
 * scratches — the list, a scratch open in the same review editor as the comparison's — kept in this browser's
 * IndexedDB for the site's origin (`database`), nothing sent anywhere; its own stylesheet (`css`) the page links. Its
 * files load only on the scratches page: the page side when the visitor asks for the scratches (or has some kept here
 * already), the editor's wasm — the comparison's file, the same address, so one cache serves both — when a scratch opens.
 */
export interface ScratchesManifest {
  /** The version of `mountScratches` (SCRATCHES_CONTRACT). */
  readonly contract: number;
  readonly entry: string;
  readonly css: string;
  /** What the editor needs of the page's policy beyond the site's own (checked against SCRATCHES_NEEDS). */
  readonly needs: { readonly scriptSrc?: readonly string[] };
  /** The IndexedDB database the scratches are kept in: a page that finds it shows them without a press. */
  readonly database: string;
  /** What the page may say of them, from their code: how many, how long each, the languages highlighted. */
  readonly facts: ScratchesFacts;
  /** The review module's wasm: the comparison's. */
  readonly wasm: string;
  /** Every file the scratches load: the entry, the page side and its words, the frame's chunk, the module, the wasm. */
  readonly files: readonly string[];
  /** The licences of what the wasm holds. */
  readonly notices: readonly string[];
}

/** The scratches' limits and the editor's languages (their own names), as the extension's code has them. */
export interface ScratchesFacts {
  readonly maxScratches: number;
  /** In UTF-16 units: JavaScript's characters. */
  readonly maxChars: number;
  readonly languages: readonly string[];
}

/**
 * The version of `mountScratches` and `expandable` this site calls (src/scripts/live-scratches.ts); the sync refuses a
 * bundle of another. 2: the visitor's code font and size (`codeFont`, `setCodeFont`; src/lib/codeFont.ts), drawn by the
 * editors.
 */
export const SCRATCHES_CONTRACT = 2;

/**
 * What the scratches page grants beyond the site's own policy: compiling the editor's wasm on the page (its frame is a
 * `srcdoc` document, under the page's policy). The page grants nothing else, and takes Google's and Cloudflare's hosts
 * away (BaseLayout's `isolated`).
 */
export const SCRATCHES_NEEDS: readonly LiveNeed[] = ['wasm'];

/** What the scratches page needs: the entry's and the stylesheet's addresses, the database's name, the editor's size. */
export interface ScratchesAssets {
  readonly entry: string;
  readonly css: string;
  readonly database: string;
  /** The editor's wasm compressed with brotli as the site serves it, in bytes: what a first scratch opened downloads. */
  readonly editorBytes: number;
  readonly facts: ScratchesFacts;
  /** The third-party notices of the editor's wasm (THIRD-PARTY-RUST.txt). */
  readonly notices: string;
}

/** The addresses of the scratches for their page; undefined with no bundle, or a bundle without them. */
export function scratchesAssets(manifest: LiveManifest | undefined): ScratchesAssets | undefined {
  const scratches = manifest?.scratches;
  if (!manifest || !scratches) return undefined;
  if (scratches.contract !== SCRATCHES_CONTRACT)
    throw new Error(
      `tool-web/manifest.json: scratches contract ${scratches.contract}, this site speaks ${SCRATCHES_CONTRACT}`,
    );
  return {
    entry: `${LIVE_BASE}${scratches.entry}`,
    css: `${LIVE_BASE}${scratches.css}`,
    database: scratches.database,
    facts: scratches.facts,
    editorBytes: manifest.files[scratches.wasm]?.brotli ?? 0,
    notices: `${LIVE_BASE}${scratches.notices.find(file => file.endsWith('/THIRD-PARTY-RUST.txt')) ?? manifest.notices}`,
  };
}

/** What the scratches ask of the policy that their page does not grant (SCRATCHES_NEEDS); empty when it grants all. */
export function scratchesNeedsBeyond(scratches: ScratchesManifest): string[] {
  const granted = SCRATCHES_NEEDS.filter(need => NEED_SOURCES[need].directive === 'script-src').map(
    need => NEED_SOURCES[need].source,
  );
  return Object.entries(scratches.needs).flatMap(([key, sources]) =>
    key === 'scriptSrc' ? (sources ?? []).filter(source => !granted.includes(source)) : [`${key}`],
  );
}

/** The tool whose page carries the comparison instead of a mounted tool. */
export const COMPARE_TOOL = 'text-diff';

/** What a page needs to load the comparison. */
export interface CompareAssets {
  readonly entry: string;
  /** The Compare page's stylesheet. */
  readonly css: string;
  /** What the visitor downloads when they ask for the editor, compressed with brotli as the site serves it, in bytes. */
  readonly bytes: number;
  /**
   * The third-party notices of the editor's wasm (THIRD-PARTY-RUST.txt; the licences it names as files of their own lie
   * beside it). The bundle's npm notices are linked from every page's footer.
   */
  readonly notices: string;
  readonly needs: readonly LiveNeed[];
}

/** The addresses of the comparison for its tool's page; undefined for any other tool, or with no comparison. */
export function compareAssets(manifest: LiveManifest | undefined, tool: string): CompareAssets | undefined {
  const compare = manifest?.compare;
  if (!manifest || !compare || tool !== COMPARE_TOOL) return undefined;
  if (compare.contract !== COMPARE_CONTRACT)
    throw new Error(
      `tool-web/manifest.json: comparison contract ${compare.contract}, this site speaks ${COMPARE_CONTRACT}`,
    );
  return {
    entry: `${LIVE_BASE}${compare.entry}`,
    css: `${LIVE_BASE}${compare.css}`,
    bytes: compare.files.reduce((sum, file) => sum + (manifest.files[file]?.brotli ?? 0), 0),
    notices: `${LIVE_BASE}${compare.notices.find(file => file.endsWith('/THIRD-PARTY-RUST.txt')) ?? manifest.notices}`,
    needs: LIVE_NEEDS[tool] ?? [],
  };
}

/**
 * What the comparison asks of the policy that this site does not grant (LIVE_NEEDS of COMPARE_TOOL); empty when the
 * site grants all of it. The sync refuses a bundle whose editor would need more.
 */
export function compareNeedsBeyond(compare: CompareManifest): string[] {
  const granted = (LIVE_NEEDS[COMPARE_TOOL] ?? [])
    .filter(need => NEED_SOURCES[need].directive === 'script-src')
    .map(need => NEED_SOURCES[need].source);
  const asked = Object.entries(compare.needs).flatMap(([key, sources]) =>
    key === 'scriptSrc' ? (sources ?? []).filter(source => !granted.includes(source)) : [`${key}`],
  );
  return asked;
}

/**
 * What a live tool needs of its page's policy beyond the site's own, by tool; every other page keeps the site's policy
 * as it is (astro.config.mjs). The page adds it with `Astro.csp` (src/pages/[...locale]/tools/[tool].astro):
 *
 * - `blob-images`: `img-src 'self' blob:` — the tool shows a picture it made or read in the browser, by an object URL
 *   (a preview of the image, of the SVG, of the QR code);
 * - `wasm`: `'wasm-unsafe-eval'` in `script-src` — the tool compiles WebAssembly in the page itself (hash-wasm, the
 *   brotli and zstd codecs; Text Diff's review editor, in its `srcdoc` frame, which takes the page's policy). A worker is not under the page's policy: it gets its own from its file's response, and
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
  // The comparison's review editor (compareAssets), compiled on the page; its frame is a `srcdoc` document, under the
  // page's policy.
  'text-diff': ['wasm'],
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
 * A place in the live tool that a step acts on, as the extension's tour runner finds it (scripts/e2e-tours.mjs,
 * `locate`): an element marked `data-doc` (`doc:input`), or the one element of an accessible name — a field's label,
 * a button's text — in the page's language, of the given role when there is one; inside another place with `in`.
 * The bundle finds it in the tool's frame.
 */
export type LiveTarget =
  | { readonly doc: string; readonly in?: LiveTarget }
  | { readonly name: string; readonly role?: string; readonly in?: LiveTarget };

/**
 * One step of the way a worked example was made, for the live tool to take again: put `text` into a field as a paste
 * does (`paste`), add it as typing does (`type`), empty the field (`clear`), or press a control (`click`).
 */
export interface LiveStep {
  readonly do: 'paste' | 'type' | 'clear' | 'click';
  readonly at: LiveTarget;
  readonly text?: string;
}

/** Steps that change nothing in the tool (waiting, looking): a replay leaves them out. */
const STILL = new Set(['hold', 'show', 'scroll', 'hover']);
const EDITS = new Set(['paste', 'type', 'clear']);
/** A message's parameter: `{name}` (packages/i18n's PARAMETER). */
const PARAMETER = /\{([A-Za-z][A-Za-z0-9]*)\}/g;

/** The catalogues a replay names places with: the tool's and the kit's, in the page's language. */
export interface ReplayWords {
  readonly ui: Catalogue | undefined;
  readonly kit: Catalogue | undefined;
  /** A number as the tools write it (the tour runner's `formatNumber`: Latin digits, the language's grouping). */
  readonly number: (value: number) => string;
}

/**
 * The steps that make a tour's step `index` from the tool as it opens — its defaults, nothing typed: every step of the
 * tour up to it and itself, the still ones left out. Undefined when one of them cannot be taken again on a page: a
 * choice from a list or a key press (`choose`, `press`), a file or a fixture (`file`, a paste of a fixture), a Copy
 * button (nothing reaches the clipboard unasked), or a place this site cannot name (a plural message, a name made of
 * parts the runner formats). The live tool then does not start from that step: it starts where the extension's run
 * started, so it shows what the tour checked.
 */
export function liveReplay(
  steps: readonly TourStep[],
  index: number,
  words: ReplayWords,
): readonly LiveStep[] | undefined {
  const out: LiveStep[] = [];
  for (const step of steps.slice(0, index + 1)) {
    if (STILL.has(step.do)) continue;
    if (!EDITS.has(step.do) && step.do !== 'click') return undefined;
    if (step.do !== 'clear' && step.do !== 'click' && typeof step.text !== 'string') return undefined;
    if (step.do === 'click' && /copy/i.test(JSON.stringify(step.at ?? ''))) return undefined;
    const at = target(step.at, words);
    if (!at) return undefined;
    out.push({
      do: step.do as LiveStep['do'],
      at,
      ...(step.do === 'paste' || step.do === 'type' ? { text: step.text } : {}),
    });
  }
  return out;
}

/** A message of a catalogue, filled with its parameters; undefined for a plural message or a missing word. */
const message = (ref: string, params: unknown, words: ReplayWords): string | undefined => {
  const m = /^(ui|kit):(.+)$/.exec(ref);
  if (!m) return ref;
  const word = (m[1] === 'ui' ? words.ui : words.kit)?.[m[2]!];
  if (typeof word !== 'string') return undefined;
  if (params === undefined) return word;
  if (!params || typeof params !== 'object') return undefined;
  let failed = false;
  const filled = word.replace(PARAMETER, (all, name: string) => {
    const value = (params as Record<string, unknown>)[name];
    if (value === undefined) return all;
    if (typeof value === 'number') return words.number(value);
    const text = typeof value === 'string' ? message(value, undefined, words) : undefined;
    if (text === undefined) failed = true;
    return text ?? all;
  });
  return failed ? undefined : filled;
};

/** A step's `at` as a place the bundle finds; undefined for one this site cannot name. */
const target = (at: unknown, words: ReplayWords): LiveTarget | undefined => {
  if (typeof at === 'string') at = { at };
  if (!at || typeof at !== 'object') return undefined;
  const t = at as { at?: unknown; role?: unknown; in?: unknown; with?: unknown; name?: unknown };
  if (typeof t.at !== 'string' || t.name !== undefined) return undefined;
  const scope = t.in === undefined ? undefined : target(t.in, words);
  if (t.in !== undefined && !scope) return undefined;
  const inside = scope ? { in: scope } : {};
  const doc = /^doc:(.+)$/.exec(t.at);
  if (doc) return { doc: doc[1]!, ...inside };
  const name = message(t.at, t.with, words);
  if (name === undefined || name === t.at) return undefined;
  return { name, ...(typeof t.role === 'string' ? { role: t.role } : {}), ...inside };
};

/**
 * The example the live tool starts from, and the page shows until the tool is there: among the steps of the page's
 * "step by step" whose worked example the live tool can make again from its defaults (`live`, liveReplay), the first
 * with both an input and a result, else the first with a result (a tool that makes its result from nothing typed),
 * else the first with an input (src/lib/tools/page.ts, from the extension's tours, checked there on every run). None:
 * the tool starts as it opens, and the page shows no example in its place.
 */
export function firstExample(blocks: readonly Block[]): StepExample | undefined {
  const examples = blocks.flatMap(block =>
    block.t === 'list' ? block.items.flatMap(item => (item.example?.live ? [item.example] : [])) : [],
  );
  return (
    examples.find(example => example.input && example.result) ??
    examples.find(example => example.result) ??
    examples.find(example => example.input)
  );
}
