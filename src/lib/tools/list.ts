/**
 * The list of tools, `/tools/` (src/lib/tools/pages.ts, `toolIndexWith`):
 * the tool pages of a language by category, in the order of the extension's
 * categories (`packages/tools/docs/links.yaml`), each by its page's title
 * and the tool's summary, the words the tool page itself shows. Its page
 * (`src/pages/[...locale]/tools/index.astro`), its Markdown twin
 * (src/lib/tools/twin.ts) and the guide's list of tools render the same model.
 *
 * A few tools are named in the list by the site's own words, not their
 * page's title (`tools.index.names`), and stand first in their category
 * (`LISTED_FIRST`): Text Diff's title is a search phrase ("Diff checker: …"),
 * under which a visitor looking for "Text Diff" or "compare" did not find it
 * (tasks/text-diff-visible in the developer documents). The page keeps its
 * title and heading.
 *
 * Pure, no Astro import: the tests run it too.
 */
import { exportCode, type ToolExport } from './docs.ts';
import type { ToolIndexEntry, ToolPageEntry } from './pages.ts';

/** The site's words of the list (`tools` of the catalogue). */
export interface ToolListWords {
  readonly categories: Readonly<Record<string, string>>;
  readonly index: {
    /** A tool's name in the list (by tool id) in place of its page's title. */
    readonly names: Readonly<Record<string, string>>;
    readonly crumb: string;
    readonly title: string;
    readonly description: string;
    readonly heading: string;
    readonly lead: string;
  };
}

/** The tools that stand first in their category, in this order; the others follow in the extension's order. */
export const LISTED_FIRST: readonly string[] = ['text-diff'];

/** A tool's place among the others of its category: the first ones by `LISTED_FIRST`, then every other. */
const rank = (id: string) => {
  const at = LISTED_FIRST.indexOf(id);
  return at < 0 ? LISTED_FIRST.length : at;
};

export interface ToolListModel {
  readonly locale: string;
  readonly draft: boolean;
  readonly title: string;
  readonly description: string;
  readonly heading: string;
  readonly lead: string;
  readonly categories: readonly {
    readonly id: string;
    readonly name: string;
    readonly items: readonly {
      readonly id: string;
      readonly title: string;
      readonly summary: string;
      readonly href: string;
    }[];
  }[];
}

export interface ToolListInput {
  readonly entry: ToolIndexEntry;
  /** A site locale (`pt-BR`). */
  readonly locale: string;
  readonly words: ToolListWords;
  readonly docOf: (id: string) => ToolExport | undefined;
  /** A tool page's site path in this language. */
  readonly hrefOf: (page: ToolPageEntry) => string;
}

export function toolList({ entry, locale, words, docOf, hrefOf }: ToolListInput): ToolListModel {
  const code = exportCode(locale);
  const listed = entry.listed[locale as keyof typeof entry.listed] ?? [];
  const items = listed.map(page => {
    const doc = docOf(page.id);
    const links = doc?.docs?.links;
    const front = doc?.docs?.pages[code]?.front;
    if (!doc || !links || !front) throw new Error(`/tools/ (${locale}): no export, links or page of ${page.id}`);
    return {
      links,
      item: {
        id: page.id,
        title: words.index.names[page.id] ?? front.title,
        summary: doc.summary[code] ?? doc.summary.en,
        href: hrefOf(page),
      },
    };
  });
  const order = items[0]?.links.categories ?? [];
  return {
    locale,
    draft: entry.drafts.includes(locale as (typeof entry.drafts)[number]),
    title: words.index.title,
    description: words.index.description,
    heading: words.index.heading,
    lead: words.index.lead,
    categories: order
      .map(id => {
        const name = words.categories[id];
        if (!name)
          throw new Error(`/tools/ (${locale}): the site has no name for the category ${id} (tools.categories)`);
        const inCategory = items.filter(({ links }) => links.category === id).map(({ item }) => item);
        // A stable sort: the extension's order among the rest.
        return { id, name, items: inCategory.sort((a, b) => rank(a.id) - rank(b.id)) };
      })
      .filter(category => category.items.length > 0),
  };
}
