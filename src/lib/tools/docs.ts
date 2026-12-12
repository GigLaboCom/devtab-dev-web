/**
 * The extension's export of a tool's documentation (`scripts/tool-docs.mjs`
 * of the extension, version 1), as `script/tool-docs-sync.ts` copies it into
 * `tool-docs/v1/<id>.json`: what the tool's code says (its settings, limits,
 * history, whether the new tab opens it), its catalogues in every language,
 * and its documentation (tours and pages, decision D74 of the developer
 * documents). Only the parts the site reads are typed here.
 *
 * The export writes languages as the extension does (`pt_BR`); the site's
 * own codes are BCP 47 (`pt-BR`): `exportCode` turns one into the other.
 *
 * Pure, no Astro import: the sync script and the tests run it too.
 */
import { createHash } from 'node:crypto';

/**
 * The name a limit of a tool's logic goes by in the export, in a page's
 * `params.limits` and in `{{facts.limits.<name>}}`: a constant of the logic
 * (`MAX_INPUT`) or a number field of its `LIMITS` object (`LIMITS.maxLines`),
 * as the extension's `scripts/tool-docs/limits.mjs` reads them. The site's
 * sentence of a limit (`tools.limits` of the catalogue) is keyed by it.
 */
export type LimitName = string;

/** What a `LimitName` looks like; the extension's `scripts/tool-docs/lib.mjs` allows the same. */
export const LIMIT_NAME = /^[A-Z][A-Z0-9_]*(?:\.[a-z][A-Za-z0-9]*)?$/;

/** A catalogue word: a string, or a plural message by category. */
export type Word = string | Readonly<Record<string, string>>;
export type Catalogue = Readonly<Record<string, Word>>;

export interface Setting {
  readonly field: string;
  readonly kind: 'boolean' | 'oneOf' | 'integer' | 'number' | 'text' | 'list';
  readonly default: unknown;
  readonly values?: readonly unknown[];
  readonly range?: { readonly min?: number; readonly max?: number };
  readonly max?: number;
  /** The default is read from the machine (a time zone): the export gives `null` for it. */
  readonly followsMachine?: boolean;
}

/** How a page shows one setting (`params.settings.<field>` of its front matter). */
export interface SettingParams {
  readonly label: string;
  readonly values?: Readonly<Record<string, string>>;
  readonly shot?: string;
  readonly hide?: boolean;
}

/** A page's front matter, merged (`page.md` under `page.<code>.md`): Hugo's keys, the tool's under `params`. */
export interface Front {
  readonly title: string;
  readonly description: string;
  readonly slug?: string;
  readonly aliases?: readonly string[];
  readonly weight?: number;
  readonly draft?: boolean;
  readonly keywords?: readonly string[];
  readonly date?: string;
  readonly lastmod?: string;
  readonly params: {
    readonly demo?: { readonly tour: string; readonly poster: string };
    readonly settings: Readonly<Record<string, SettingParams>>;
    readonly limits?: readonly LimitName[];
    readonly keyphrases?: readonly string[];
  };
}

export interface TourStep {
  readonly id: string;
  readonly do: string;
  /** Where the step acts (`ui:panes.input`); an object when it names a control inside another. */
  readonly at?: unknown;
  /** What a `paste` or `type` step puts in: a worked example's input. */
  readonly text?: string;
  /**
   * What the extension's tour run checks after the step: among others a field's `value` — a worked example's
   * result, checked on every run of the tours.
   */
  readonly expect?: readonly { readonly at?: unknown; readonly value?: unknown }[];
  readonly hold?: number;
  readonly silent?: boolean;
  readonly shot?: string;
}

export interface Tour {
  readonly id: string;
  readonly film?: boolean;
  readonly steps: readonly TourStep[];
}

/**
 * A tool's links (the extension's `packages/tools/docs/links.yaml`): its
 * category, the categories' order, and its related tools, each with the
 * reason to go there by language (the export's codes: `pt_BR`).
 */
export interface ToolLinks {
  readonly categories: readonly string[];
  readonly category: string;
  readonly related: readonly { readonly tool: string; readonly reason: Readonly<Record<string, string>> }[];
}

export interface ToolExport {
  readonly generator: string;
  readonly version: number;
  /** The extension's build the facts were read from. */
  readonly from: { readonly version: string; readonly commit: string | null; readonly dirty: boolean | null };
  readonly tool: string;
  readonly order: number;
  readonly detect: boolean;
  readonly shortcut: unknown;
  readonly title: Readonly<Record<string, string>>;
  readonly summary: Readonly<Record<string, string>>;
  readonly settings: readonly Setting[];
  readonly limits: Readonly<Record<LimitName, number>>;
  readonly history: { readonly kinds: readonly string[]; readonly secretKinds: readonly string[] } | null;
  readonly ui: Readonly<Record<string, Catalogue>>;
  readonly kit: Readonly<Record<string, Catalogue>>;
  readonly docs?: {
    readonly tour: { readonly tours: readonly Tour[] } | null;
    readonly pages: Readonly<Record<string, { readonly front: Front; readonly body: string }>>;
    readonly links?: ToolLinks | null;
  };
}

/** Every tool's order, title and summary (`tool-docs/v1/tools.json`), for the links between pages. */
export interface ToolsIndex {
  readonly tools: Readonly<
    Record<
      string,
      {
        readonly order: number;
        readonly title: Readonly<Record<string, string>>;
        readonly summary: Readonly<Record<string, string>>;
      }
    >
  >;
}

/** The export's code of a site locale: `pt-BR` → `pt_BR`. */
export const exportCode = (locale: string) => locale.replace('-', '_');

/** JSON with its object keys sorted, so that the same content always hashes the same. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value)
      .sort()
      .map(key => `${JSON.stringify(key)}:${canonical((value as Record<string, unknown>)[key])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

/**
 * The hash of everything one language's page of a tool shows: its front
 * matter and Markdown, the facts it reads, the tool's and the kit's words in
 * that language, the titles of the tools it may name, the version it was
 * checked with. A page's `modified` moves only when this does
 * (`script/tool-docs-sync.ts`). The first 16 hexadecimal digits of SHA-256.
 */
export function pageHash(
  doc: ToolExport,
  code: string,
  titles: Readonly<Record<string, Readonly<Record<string, string>>>>,
): string {
  const page = doc.docs?.pages[code];
  const shown = {
    page,
    title: doc.title[code],
    summary: doc.summary[code],
    settings: doc.settings,
    limits: doc.limits,
    history: doc.history,
    detect: doc.detect,
    shortcut: doc.shortcut,
    ui: doc.ui[code],
    kit: doc.kit[code],
    tours: doc.docs?.tour,
    links: doc.docs?.links
      ? {
          category: doc.docs.links.category,
          related: doc.docs.links.related.map(({ tool, reason }) => [tool, reason[code]]),
        }
      : null,
    titles: Object.fromEntries(Object.entries(titles).map(([id, title]) => [id, title[code] ?? title.en])),
    version: doc.from.version,
  };
  return createHash('sha256').update(canonical(shown)).digest('hex').slice(0, 16);
}
