/**
 * A tool page, in one language, from the extension's export
 * (`tool-docs/v1/<id>.json`, src/lib/tools/docs.ts): the page's front matter
 * and its Markdown turned into blocks that the page (ToolBlocks.astro) and
 * its Markdown twin (src/lib/tools/twin.ts) both render, so that they never
 * say different things.
 *
 * The Markdown is the small dialect of decision D74 (the extension's
 * `scripts/tool-docs/lib.mjs` checks it): headings, paragraphs, lists, a
 * marker `{#id}` at the end of a heading or a list item, and references in
 * double braces that this module resolves on the page's language:
 *
 * - in a line: `{{ui:<key>}}`, `{{kit:<key>}}` (the name of a control, in the
 *   tool's or the kit's catalogue), `{{ui:<key> max=<limit>}}` (a message of
 *   the tool's that takes a limit: `{max}` filled with that limit's number,
 *   `{{ui:messages.tooLarge max=MAX_INPUT}}`; any parameter, any number of
 *   them; `count` also picks the plural form), `{{tool:<id>}}` (another tool, a link
 *   when it has a page in this language), `{{facts.limits.<name>}}` (a
 *   constant, `MAX_INPUT`, or a field of the logic's `LIMITS` object,
 *   `LIMITS.maxLines`: `LimitName` of docs.ts),
 *   `{{facts.defaults.<field>}}`, `{{facts.summary}}`, `{{facts.title}}`,
 *   `{{logic:<text>}}` (a string of the tool's logic as it is, English on
 *   every page: the scanner's detail of a syntax error; shown as code);
 * - `[words](https://…)`: a link out, to a first source only (the extension
 *   checks the hosts); the page marks it `nofollow noopener` and opens it in
 *   a new tab (`externalLink`); anything but an https address or a site path
 *   stops the build;
 * - `## … {#faq}`: the questions, each `### …? {#faq.<id>}` with its answer
 *   under it, shown as they are written and given to the structured data as
 *   a `FAQPage` (the model's `faq`);
 * - alone on a line, a block: `{{facts.settings}}` (the table of settings:
 *   names, values and defaults from the code, and the line "what it does"
 *   from the list items `{#setting.<field>}`), `{{facts.limits}}`,
 *   `{{facts.history}}`, `{{facts.newTab}}`, `{{facts.shortcut}}`,
 *   `{{facts.related}}`, `{{facts.checked}}`, `{{media.demo}}` (the video,
 *   or its placeholder), `{{media.shot.<name>}}` (a picture of a step).
 *
 * The few words of a block that are the same for every tool (the table's
 * head, "On", a limit's sentence) are the site's, `tools` in its catalogue.
 * A reference this module cannot resolve throws: the build stops, naming
 * the tool, the language and the reference.
 *
 * Pure, no Astro import: the tests run it too.
 */
import {
  exportCode,
  LIMIT_NAME,
  type Catalogue,
  type Front,
  type LimitName,
  type Setting,
  type ToolExport,
  type ToolsIndex,
} from './docs.ts';
import { liveReplay, type LiveStep, type ReplayWords } from './live.ts';
import { videoOf, type MediaFile, type ToolMedia, type ToolVideo } from './media.ts';
import { GUIDE_PAGES, guideTopics, type GuideTopic } from './guide.ts';

/** A piece of a line: text, the name of a control, emphasis, code, or a link (to a site path or another site). */
export type Inline =
  | { readonly t: 'text'; readonly text: string }
  | { readonly t: 'name'; readonly text: string }
  | { readonly t: 'strong' | 'em' | 'code'; readonly text: string }
  | { readonly t: 'link'; readonly text: string; readonly href: string };

export interface SettingRow {
  readonly field: string;
  readonly label: string;
  readonly does: readonly Inline[];
  readonly values: readonly string[];
  readonly default: string;
}

/**
 * A worked example of a step of the tool's tours (the extension's `tour.yaml`): what the step pastes or types, and the
 * value a field holds after it, as the extension's tour run checks it on every run — never written by hand here. Each
 * part is labelled with the field's name in the tool's catalogue (`ui:panes.result` → "Result"), or by the site's
 * words where the field has none (`labelled: false`).
 */
export interface StepExample {
  readonly input?: ExamplePart;
  readonly result?: ExamplePart;
  /**
   * How the live tool makes this example again from its defaults: the tour's steps up to this one (liveReplay,
   * src/lib/tools/live.ts); absent when the page cannot take one of them again.
   */
  readonly live?: readonly LiveStep[];
}

export interface ExamplePart {
  readonly label: string;
  readonly text: string;
  /** False when the label is the site's `tools.live.input` or `result`: the field has no name in the catalogue. */
  readonly labelled: boolean;
}

export type Block =
  | { readonly t: 'heading'; readonly level: number; readonly id?: string; readonly content: readonly Inline[] }
  | { readonly t: 'paragraph'; readonly content: readonly Inline[]; readonly lead?: boolean }
  | {
      readonly t: 'list';
      readonly ordered: boolean;
      readonly items: readonly {
        readonly id?: string;
        readonly content: readonly Inline[];
        /** A step's worked example, from the tour the extension runs (`{#step.<tour>.<step>}`). */
        readonly example?: StepExample;
      }[];
    }
  | { readonly t: 'settings'; readonly rows: readonly SettingRow[] }
  | { readonly t: 'limits'; readonly items: readonly string[] }
  | { readonly t: 'facts'; readonly name: string; readonly paragraphs: readonly string[] }
  | {
      readonly t: 'related';
      readonly items: readonly {
        readonly id: string;
        readonly title: string;
        /** Why to go there: the reason of the extension's links, in the page's language. */
        readonly reason: string;
        readonly href?: string;
      }[];
    }
  | {
      /** The pages of the guide the tool leads to (src/lib/tools/guide.ts). */
      readonly t: 'guide';
      readonly heading: string;
      readonly items: readonly {
        readonly topic: GuideTopic;
        readonly title: string;
        readonly reason: string;
        /** In this page's language where the guide is written in it, else in English (as every link to the guide). */
        readonly href: string;
      }[];
    }
  | {
      /** The page's foot: its category in the list of tools, and the list. */
      readonly t: 'category';
      readonly id: string;
      readonly name: string;
      /** "Category: {category}", split around the name. */
      readonly before: string;
      readonly after: string;
      readonly href?: string;
      readonly all: string;
      readonly allHref?: string;
    }
  | {
      readonly t: 'video';
      readonly tour: string;
      readonly title: string;
      /** "Video: …, 18 s, no sound." */
      readonly caption: string;
      readonly seconds: number;
      readonly video?: ToolVideo;
      /** The tour's steps' captions, as the list "step by step" shows them: the video's description. */
      readonly captions: readonly string[];
    }
  | { readonly t: 'shot'; readonly name: string; readonly caption: string; readonly file?: MediaFile };

/** The site's words of a tool page (`tools` of the catalogue). */
export interface ToolWords {
  readonly draft: string;
  readonly draftNote: string;
  readonly settingsTable: {
    readonly setting: string;
    readonly does: string;
    readonly values: string;
    readonly default: string;
  };
  readonly on: string;
  readonly off: string;
  readonly machineDefault: string;
  readonly range: string;
  readonly textUpTo: string;
  readonly listUpTo: string;
  /** A limit's sentence (`{value}`), by its name: `MAX_INPUT`, `LIMITS.maxLines`. */
  readonly limits: Readonly<Record<LimitName, string>>;
  readonly offline: string;
  readonly historyKeeps: string;
  readonly historyNever: string;
  readonly newTab: string;
  readonly shortcut: string;
  readonly checked: string;
  readonly video: string;
  readonly videoPending: string;
  readonly subtitles: string;
  readonly shot: string;
  readonly shotPending: string;
  readonly categories: Readonly<Record<string, string>>;
  readonly inCategory: string;
  readonly allTools: string;
  /** The live tool on the page and the worked examples' labels where a field has no name of its own. */
  readonly live: {
    readonly heading: string;
    readonly note: string;
    readonly example: string;
    readonly input: string;
    readonly result: string;
    readonly loading: string;
    readonly more: string;
  };
  /** "In the guide": the pages of the guide a tool page points to (src/lib/tools/guide.ts). */
  readonly guide: {
    readonly heading: string;
    readonly topics: Readonly<Record<GuideTopic, { readonly title: string; readonly reason: string }>>;
  };
}

export interface ToolPageInput {
  readonly doc: ToolExport;
  /** A site locale (`pt-BR`): the page's language. */
  readonly locale: string;
  readonly index: ToolsIndex;
  readonly words: ToolWords;
  /** A tool's page's site path in this language (`/tools/json/`), when this page may link it. */
  readonly pageOf: (id: string) => string | undefined;
  /** The list of tools' site path in this language (`/tools/`), when this page may link it. */
  readonly listPath?: string | undefined;
  /** Whether that list shows this tool (its category's section, `#<category>`, is there). */
  readonly listed?: boolean;
  /**
   * A page of the guide by its id: its site path, in this language where it is written, else in the language it is;
   * none, no "In the guide".
   */
  readonly guideOf?: (id: string) => { readonly href: string } | undefined;
  readonly media?: ToolMedia;
}

/** A question of the page's `{#faq}` section and its answer, the blocks under it until the next heading. */
export interface FaqEntry {
  readonly id: string;
  readonly question: readonly Inline[];
  readonly answer: readonly Block[];
}

export interface ToolPageModel {
  readonly id: string;
  readonly locale: string;
  readonly front: Front;
  readonly title: string;
  readonly description: string;
  readonly draft: boolean;
  readonly blocks: readonly Block[];
  /** The page's own `#` heading, as it reads. */
  readonly heading: string;
  /** The line under it: the tool's summary. */
  readonly summary: string;
  /** The questions and answers, in the page's order; empty without a `{#faq}` section. */
  readonly faq: readonly FaqEntry[];
  /** The tool's category (the extension's links). */
  readonly category: string;
}

/** Whether a link leaves the site: an absolute address, which the page marks `nofollow noopener` and opens apart. */
export const externalLink = (href: string) => /^https?:\/\//.test(href);

const BLOCKS = new Set([
  'facts.settings',
  'facts.limits',
  'facts.history',
  'facts.newTab',
  'facts.shortcut',
  'facts.related',
  'facts.checked',
  'media.demo',
]);
const MARKER = /\s*\{#([A-Za-z0-9_.-]+)\}\s*$/;
/** `ui:<key> <name>=<limit> …`: a message of the tool's with its parameters filled by limits. */
const UI_WITH_LIMITS = /^ui:([A-Za-z0-9_.-]+)((?:\s+[a-z][A-Za-z0-9]*=\S+)+)$/;

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);

/** The text of a catalogue word: the string, or a plural message's `other` form. */
const wordText = (word: Catalogue[string] | undefined) => (typeof word === 'string' ? word : word?.other);

/** Blocks of Markdown before the references are resolved. */
type Raw =
  | { t: 'heading'; level: number; id?: string; text: string }
  | { t: 'paragraph'; text: string }
  | { t: 'list'; ordered: boolean; items: { id?: string; text: string }[] }
  | { t: 'block'; ref: string };

/** A marker `{#id}` at the end of a line, taken off it. */
function marked(text: string): { id?: string; text: string } {
  const match = MARKER.exec(text);
  return match ? { id: match[1], text: text.slice(0, match.index).trim() } : { text: text.trim() };
}

/** The Markdown of a page as raw blocks. */
export function parseBlocks(body: string): Raw[] {
  const blocks: Raw[] = [];
  let paragraph: string[] = [];
  let list: Extract<Raw, { t: 'list' }> | undefined;
  const flush = () => {
    if (paragraph.length > 0) blocks.push({ t: 'paragraph', text: paragraph.join(' ') });
    paragraph = [];
    list = undefined;
  };
  for (const line of body.split('\n')) {
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    const block = /^\{\{([A-Za-z0-9_.:-]+)\}\}\s*$/.exec(line.trim());
    const item = /^(?:(\d+)\.|[-*])\s+(.*)$/.exec(line);
    if (line.trim() === '') {
      flush();
    } else if (heading) {
      flush();
      blocks.push({ t: 'heading', level: heading[1].length, ...marked(heading[2]) });
    } else if (block && (BLOCKS.has(block[1]) || block[1].startsWith('media.shot.'))) {
      flush();
      blocks.push({ t: 'block', ref: block[1] });
    } else if (item) {
      if (paragraph.length > 0) flush();
      const ordered = item[1] !== undefined;
      if (!list || list.ordered !== ordered) {
        list = { t: 'list', ordered, items: [] };
        blocks.push(list);
      }
      list.items.push({ text: item[2] });
    } else if (list && /^\s+\S/.test(line)) {
      const last = list.items[list.items.length - 1];
      last.text = `${last.text} ${line.trim()}`;
    } else {
      list = undefined;
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks.map(raw =>
    raw.t === 'list' ? { ...raw, items: raw.items.map(item => ({ ...marked(item.text) })) } : raw,
  );
}

/** A tool's page, in one language, as blocks. */
export function toolPage(input: ToolPageInput): ToolPageModel {
  const { doc, locale, index, words, pageOf, media, listPath, listed = false } = input;
  const code = exportCode(locale);
  const page = doc.docs?.pages[code];
  if (!page) throw new Error(`${doc.tool}: no page in ${locale}`);
  const front = page.front;
  const where = `${doc.tool} (${locale})`;
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  /** A limit's number; a year (`MIN_YEAR`) without a group separator, as the extension's check writes it. */
  const limitNumber = (name: string, value: number) => (/(?:^|_)YEAR$/.test(name) ? String(value) : number(value));
  const tours = doc.docs?.tour?.tours ?? [];
  const links = doc.docs?.links;
  if (!links) throw new Error(`${where}: no links (category, related tools) in the export`);
  const categoryName = words.categories[links.category];
  if (!categoryName)
    throw new Error(`${where}: the site has no name for the category ${links.category} (tools.categories)`);

  const catalogueWord = (catalogue: Readonly<Record<string, Catalogue>>, key: string, which: string) => {
    const text = wordText(catalogue[code]?.[key]);
    if (text === undefined) throw new Error(`${where}: no ${key} in the ${which} catalogue`);
    return text;
  };
  /** The words for a setting's value: a catalogue reference, or a name written as it is (Base64, JWK). */
  const valueWord = (ref: string) =>
    ref.startsWith('ui:')
      ? catalogueWord(doc.ui, ref.slice(3), 'tool’s')
      : ref.startsWith('kit:')
        ? catalogueWord(doc.kit, ref.slice(4), 'kit’s')
        : ref;
  const toolTitle = (id: string) => {
    const tool = index.tools[id];
    if (!tool) throw new Error(`${where}: no tool ${id}`);
    return tool.title[code] ?? tool.title.en;
  };
  const settingDefault = (setting: Setting): string => {
    if (setting.followsMachine) return words.machineDefault;
    if (setting.kind === 'boolean') return setting.default ? words.on : words.off;
    const ref = front.params.settings[setting.field]?.values?.[String(setting.default)];
    if (ref) return valueWord(ref);
    return typeof setting.default === 'number' ? number(setting.default) : String(setting.default);
  };

  /** One reference in a line, as pieces of it. */
  const reference = (ref: string): Inline => {
    let match: RegExpExecArray | null;
    if ((match = UI_WITH_LIMITS.exec(ref))) {
      const key = match[1];
      const word = doc.ui[code]?.[key];
      if (word === undefined) throw new Error(`${where}: no ${key} in the tool’s catalogue`);
      const values: Record<string, string> = {};
      let count: number | undefined;
      for (const [, name, limit] of match[2].matchAll(/([a-z][A-Za-z0-9]*)=(\S+)/g)) {
        const value = LIMIT_NAME.test(limit) ? doc.limits[limit] : undefined;
        if (value === undefined) throw new Error(`${where}: the tool has no limit ${limit}`);
        values[name] = limitNumber(limit, value);
        if (name === 'count') count = value;
      }
      const text =
        typeof word === 'string'
          ? word
          : ((count === undefined ? undefined : word[new Intl.PluralRules(locale).select(count)]) ?? word.other);
      return { t: 'name', text: fill(text, values) };
    }
    if ((match = /^ui:(.+)$/.exec(ref))) return { t: 'name', text: catalogueWord(doc.ui, match[1], 'tool’s') };
    if ((match = /^kit:(.+)$/.exec(ref))) return { t: 'name', text: catalogueWord(doc.kit, match[1], 'kit’s') };
    if ((match = /^tool:(.+)$/.exec(ref))) {
      const href = pageOf(match[1]);
      const text = toolTitle(match[1]);
      return href ? { t: 'link', text, href } : { t: 'text', text };
    }
    if ((match = /^logic:(.+)$/s.exec(ref))) return { t: 'code', text: match[1] };
    if (ref === 'facts.summary') return { t: 'text', text: doc.summary[code] ?? doc.summary.en };
    if (ref === 'facts.title') return { t: 'text', text: doc.title[code] ?? doc.title.en };
    if ((match = /^facts\.limits\.(.+)$/.exec(ref)) && LIMIT_NAME.test(match[1])) {
      const value = doc.limits[match[1]];
      if (value === undefined) throw new Error(`${where}: the tool has no limit ${match[1]}`);
      return { t: 'text', text: limitNumber(match[1], value) };
    }
    if ((match = /^facts\.defaults\.(.+)$/.exec(ref))) {
      const setting = doc.settings.find(s => s.field === match?.[1]);
      if (!setting) throw new Error(`${where}: the tool has no setting ${match[1]}`);
      return { t: 'text', text: settingDefault(setting) };
    }
    throw new Error(`${where}: unknown reference {{${ref}}}`);
  };

  /** A line of Markdown: references, **strong**, *emphasis*, `code` and [links](…). */
  const inline = (text: string): Inline[] => {
    const pieces: Inline[] = [];
    const pattern = /\{\{([^{}]+)\}\}|\*\*(.+?)\*\*|\*([^*\s][^*]*?)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
    let at = 0;
    for (const match of text.matchAll(pattern)) {
      if (match.index > at) pieces.push({ t: 'text', text: text.slice(at, match.index) });
      if (match[1] !== undefined) pieces.push(reference(match[1].trim()));
      else if (match[2] !== undefined) pieces.push({ t: 'strong', text: match[2] });
      else if (match[3] !== undefined) pieces.push({ t: 'em', text: match[3] });
      else if (match[4] !== undefined) pieces.push({ t: 'code', text: match[4] });
      else if (!/^(?:https:\/\/|\/)/.test(match[6]))
        throw new Error(`${where}: the link ${match[6]} is neither an https address nor a site path`);
      else pieces.push({ t: 'link', text: match[5], href: match[6] });
      at = match.index + match[0].length;
    }
    if (at < text.length) pieces.push({ t: 'text', text: text.slice(at) });
    return pieces;
  };
  const plainText = (pieces: readonly Inline[]) => pieces.map(piece => piece.text).join('');

  const raw = parseBlocks(page.body);
  // The lines "what it does" of the settings' table: list items marked {#setting.<field>}, taken out of their list.
  const does = new Map<string, Inline[]>();
  for (const block of raw) {
    if (block.t !== 'list') continue;
    block.items = block.items.filter(item => {
      const field = item.id?.startsWith('setting.') ? item.id.slice('setting.'.length) : undefined;
      if (field !== undefined) does.set(field, inline(item.text));
      return field === undefined;
    });
  }
  const tourTitles = new Map(
    raw.flatMap(block =>
      block.t === 'heading' && block.id?.startsWith('tour.') ? [[block.id.slice('tour.'.length), block.text]] : [],
    ),
  );
  const htmlId = (id: string | undefined) => id?.replace(/\./g, '-');
  /** A field's name from the tool's catalogue (`ui:panes.result`), or undefined for any other place. */
  const fieldName = (at: unknown) =>
    typeof at === 'string' && at.startsWith('ui:') ? wordText(doc.ui[code]?.[at.slice(3)]) : undefined;
  const replayWords: ReplayWords = {
    ui: doc.ui[code],
    kit: doc.kit[code],
    number: value => new Intl.NumberFormat(`${locale}-u-nu-latn`).format(value),
  };
  const part = (at: unknown, text: string, fallback: string): ExamplePart => {
    const name = fieldName(at);
    return { label: name ?? fallback, text, labelled: name !== undefined };
  };
  /** Input fields: what a step pastes into is the example's input; a value checked there is not its result. */
  const isInput = (at: unknown) => typeof at === 'string' && /(?:^|[.:])input$/.test(at);
  /** The worked example of a list item `{#step.<tour>.<step>}`, from that step of the tour. */
  const stepExample = (id: string | undefined): StepExample | undefined => {
    const match = /^step\.([^.]+)\.([^.]+)$/.exec(id ?? '');
    if (!match) return undefined;
    const steps = tours.find(tour => tour.id === match[1])?.steps ?? [];
    const index = steps.findIndex(candidate => candidate.id === match[2]);
    const step = steps[index];
    if (!step) return undefined;
    const typed = (step.do === 'paste' || step.do === 'type') && typeof step.text === 'string' && step.text.trim();
    // A value checked in the field the step typed into is what was typed, not a result.
    const own = JSON.stringify(step.at);
    const checked = step.expect?.find(
      entry =>
        typeof entry.value === 'string' &&
        entry.value !== '' &&
        !isInput(entry.at) &&
        !(typed && JSON.stringify(entry.at) === own),
    );
    const live = liveReplay(steps, index, replayWords);
    const example: StepExample = {
      ...(typed ? { input: part(step.at, step.text as string, words.live.input) } : {}),
      ...(checked ? { result: part(checked.at, checked.value as string, words.live.result) } : {}),
      ...(live ? { live } : {}),
    };
    return example.input || example.result ? example : undefined;
  };
  /** A tour's steps' captions, from the list items `{#step.<tour>.<step>}`, as they read. */
  const stepCaptions = (tour: string) =>
    raw.flatMap(block =>
      block.t === 'list'
        ? block.items.filter(item => item.id?.startsWith(`step.${tour}.`)).map(item => plainText(inline(item.text)))
        : [],
    );

  const settingsRows = (): SettingRow[] =>
    doc.settings.flatMap(setting => {
      const shown = front.params.settings[setting.field];
      if (!shown) throw new Error(`${where}: the setting ${setting.field} is not in params.settings`);
      if (shown.hide) return [];
      const line = does.get(setting.field);
      if (!line) throw new Error(`${where}: no line {#setting.${setting.field}} for the settings' table`);
      const values =
        setting.kind === 'boolean'
          ? [words.on, words.off]
          : setting.kind === 'oneOf'
            ? (setting.values ?? []).map(value => {
                const ref = shown.values?.[String(value)];
                if (!ref) throw new Error(`${where}: no word for the value ${String(value)} of ${setting.field}`);
                return valueWord(ref);
              })
            : setting.range && setting.range.min !== undefined && setting.range.max !== undefined
              ? [fill(words.range, { min: number(setting.range.min), max: number(setting.range.max) })]
              : setting.max !== undefined
                ? [fill(setting.kind === 'list' ? words.listUpTo : words.textUpTo, { max: number(setting.max) })]
                : [];
      return [
        {
          field: setting.field,
          label: valueWord(shown.label),
          does: line,
          values,
          default: settingDefault(setting),
        },
      ];
    });

  const block = (ref: string): Block | undefined => {
    if (ref === 'facts.settings') return { t: 'settings', rows: settingsRows() };
    if (ref === 'facts.limits') {
      return {
        t: 'limits',
        items: (front.params.limits ?? []).map(name => {
          if (!LIMIT_NAME.test(name)) throw new Error(`${where}: ${name} in params.limits is not the name of a limit`);
          const sentence = words.limits[name];
          if (!sentence) throw new Error(`${where}: the site has no sentence for the limit ${name} (tools.limits)`);
          const value = doc.limits[name];
          if (value === undefined) throw new Error(`${where}: the tool has no limit ${name}`);
          return fill(sentence, { value: limitNumber(name, value) });
        }),
      };
    }
    if (ref === 'facts.history') {
      const records = wordText(doc.ui[code]?.['history.records']);
      const never = wordText(doc.ui[code]?.['history.never']);
      return {
        t: 'facts',
        name: 'history',
        paragraphs: [
          words.offline,
          ...(doc.history && records ? [fill(words.historyKeeps, { records })] : []),
          ...(doc.history && never ? [fill(words.historyNever, { never })] : []),
        ],
      };
    }
    if (ref === 'facts.newTab')
      return doc.detect ? { t: 'facts', name: 'newTab', paragraphs: [words.newTab] } : undefined;
    if (ref === 'facts.shortcut') {
      const keys = (doc.shortcut as { keys?: unknown } | null)?.keys;
      return typeof keys === 'string'
        ? { t: 'facts', name: 'shortcut', paragraphs: [fill(words.shortcut, { keys })] }
        : undefined;
    }
    if (ref === 'facts.checked') {
      return { t: 'facts', name: 'checked', paragraphs: [fill(words.checked, { version: doc.from.version })] };
    }
    if (ref === 'facts.related') {
      return {
        t: 'related',
        items: links.related.map(({ tool, reason }) => {
          const why = reason[code];
          if (!why) throw new Error(`${where}: no reason in ${code} for the related tool ${tool}`);
          return { id: tool, title: toolTitle(tool), reason: why, href: pageOf(tool) };
        }),
      };
    }
    if (ref === 'media.demo') {
      const demo = front.params.demo;
      if (!demo) throw new Error(`${where}: {{media.demo}} without params.demo`);
      const tour = tours.find(t => t.id === demo.tour);
      if (!tour) throw new Error(`${where}: no tour ${demo.tour}`);
      const video = videoOf(media, demo.tour, locale, demo.tour);
      // The film's own length when the media list gives it, else the tour's: the sum of its steps' holds.
      const seconds = Math.round(video?.seconds ?? tour.steps.reduce((sum, step) => sum + (step.hold ?? 0), 0) / 1000);
      const title = plainText(inline(tourTitles.get(demo.tour) ?? front.title));
      return {
        t: 'video',
        tour: demo.tour,
        title,
        caption: fill(words.video, { title, seconds: number(seconds) }),
        seconds,
        video,
        captions: stepCaptions(demo.tour),
      };
    }
    const shot = /^media\.shot\.(.+)$/.exec(ref);
    if (shot) {
      const step = tours
        .flatMap(t => t.steps.map(s => ({ tour: t.id, step: s })))
        .find(({ step: s }) => s.shot === shot[1]);
      if (!step) throw new Error(`${where}: no shot ${shot[1]} in the tours`);
      return {
        t: 'shot',
        name: shot[1],
        caption: fill(words.shot, { title: plainText(inline(tourTitles.get(step.tour) ?? front.title)) }),
        file: media?.shots[shot[1]]?.[locale],
      };
    }
    throw new Error(`${where}: unknown block {{${ref}}}`);
  };

  const blocks: Block[] = [];
  const faq: { id: string; question: Inline[]; answer: Block[] }[] = [];
  /** The question whose answer the blocks now go to, while in the `{#faq}` section. */
  let asked: { answer: Block[] } | undefined;
  for (const item of raw) {
    const before = blocks.length;
    if (item.t === 'heading') {
      const content = inline(item.text);
      blocks.push({ t: 'heading', level: item.level, id: htmlId(item.id), content });
      asked = undefined;
      if (item.id?.startsWith('faq.')) {
        const entry = { id: item.id.slice('faq.'.length), question: content, answer: [] };
        faq.push(entry);
        asked = entry;
      }
      continue;
    }
    if (item.t === 'paragraph') {
      blocks.push({
        t: 'paragraph',
        content: inline(item.text),
        ...(item.text === '{{facts.summary}}' ? { lead: true } : {}),
      });
    } else if (item.t === 'list') {
      if (item.items.length > 0) {
        blocks.push({
          t: 'list',
          ordered: item.ordered,
          items: item.items.map(entry => {
            const example = stepExample(entry.id);
            return { id: htmlId(entry.id), content: inline(entry.text), ...(example ? { example } : {}) };
          }),
        });
      }
    } else {
      const built = block(item.ref);
      if (built) blocks.push(built);
    }
    if (asked) asked.answer.push(...blocks.slice(before));
  }
  for (const entry of faq) {
    if (entry.answer.length === 0) throw new Error(`${where}: the question {#faq.${entry.id}} has no answer`);
  }
  const [before = '', after = ''] = words.inCategory.split('{category}');
  // Right under the related tools, else at the foot.
  const related = blocks.findIndex(block => block.t === 'related');
  blocks.splice(related >= 0 ? related + 1 : blocks.length, 0, {
    t: 'category',
    id: links.category,
    name: categoryName,
    before,
    after,
    href: listPath && listed ? `${listPath}#${links.category}` : undefined,
    all: words.allTools,
    allHref: listPath,
  });
  // Under the category: the guide's pages about this tool.
  const guide = input.guideOf
    ? guideTopics(doc).flatMap(topic => {
        const target = input.guideOf?.(GUIDE_PAGES[topic]);
        return target
          ? [
              {
                topic,
                ...words.guide.topics[topic],
                href: target.href,
              },
            ]
          : [];
      })
    : [];
  if (guide.length > 0) {
    const category = blocks.findIndex(block => block.t === 'category');
    blocks.splice(category + 1, 0, { t: 'guide', heading: words.guide.heading, items: guide });
  }
  const first = blocks[0];
  for (const field of does.keys()) {
    if (!doc.settings.some(setting => setting.field === field))
      throw new Error(`${where}: a line for no setting ${field}`);
  }

  return {
    id: doc.tool,
    locale,
    front,
    title: front.title,
    description: front.description,
    draft: front.draft === true,
    blocks,
    heading: first?.t === 'heading' && first.level === 1 ? plainText(first.content) : front.title,
    summary: doc.summary[code] ?? doc.summary.en,
    faq,
    category: links.category,
  };
}

/** The words of a line, without their marks (a title, an alternative text). */
export const inlineText = (pieces: readonly Inline[]) => pieces.map(piece => piece.text).join('');
