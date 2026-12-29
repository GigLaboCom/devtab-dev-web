/**
 * The Markdown twin of a documentation page (src/lib/twins.ts says what a
 * twin is): its Markdown file as written, with the framing every twin has,
 * its placeholders filled, its comments (notes for the editors) left out,
 * and every link absolute; a link this build may not make is left as its
 * text, as on the page (src/lib/docs/placeholders.ts). A picture, which the
 * Markdown names under `/images/docs/`, points at its file as the build
 * publishes it (`pictures`), whole. A film stands there by its title, its
 * length and its steps in words, the Video guide as its list (`films`).
 *
 * Pure: the route passes the source and the addresses.
 */
import { filmPassages, filmsInMarkdown, type FilmView, type FilmWords } from './films.ts';
import { fillDocs, toolsByCategoryMarkdown, type DocsToolCategory } from './placeholders.ts';

export interface DocsTwinInput {
  /** The Markdown file as written, front matter included. */
  readonly source: string;
  readonly locale: string;
  readonly pageUrl: string;
  /** The site's origin with a trailing slash. */
  readonly origin: string;
  readonly modified: string;
  readonly llms: string;
  readonly linkable: (path: string) => boolean;
  /** The tools by category, for `{{TOOLS_BY_CATEGORY}}` (src/lib/docs/placeholders.ts). */
  readonly tools?: readonly DocsToolCategory[];
  /** A picture's published path (`/_astro/…`), by the name the Markdown gives it (`/images/docs/…`). */
  readonly pictures?: (name: string) => string | undefined;
  /** The films of the language, for the marks (src/lib/docs/films.ts), and the words around them. */
  readonly films?: { readonly views: readonly FilmView[]; readonly words: FilmWords };
}

/** The front matter's plain `key: value` lines. */
export function docsFrontmatter(source: string): Record<string, string> {
  const head = /^---\n([\s\S]*?)\n---\n/.exec(source)?.[1] ?? '';
  return Object.fromEntries(
    head.split('\n').flatMap(line => {
      const at = line.indexOf(':');
      return at > 0 ? [[line.slice(0, at).trim(), line.slice(at + 1).trim()]] : [];
    }),
  );
}

export function docsTwin(input: DocsTwinInput): string {
  const front = docsFrontmatter(input.source);
  const own = toolsByCategoryMarkdown(input.source.replace(/^---\n[\s\S]*?\n---\n/, ''), input.tools ?? []);
  const settled = filmPassages(own, input.films?.views ?? []);
  const body = fillDocs(input.films ? filmsInMarkdown(settled, input.films.views, input.films.words) : settled)
    .replace(/<!--[\s\S]*?-->\n*/g, '')
    .replace(/(!\[[^\]]*\]\()(\/images\/docs\/[^)\s]+)\)/g, (whole, start: string, name: string) => {
      const path = input.pictures?.(name);
      return path ? `${start}${path})` : whole;
    })
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (_whole, text: string, href: string) =>
      input.linkable(href.replace(/[?#].*$/, '')) ? `[${text}](${new URL(href, input.origin).href})` : text,
    )
    .trim();
  return [
    '---',
    `title: ${JSON.stringify(front.title ?? '')}`,
    `description: ${JSON.stringify(front.description ?? '')}`,
    `canonical: ${input.pageUrl}`,
    `locale: ${input.locale}`,
    `modified: ${input.modified}`,
    '---',
    '',
    `# ${front.title ?? ''}`,
    '',
    `> Markdown version of ${input.pageUrl}: the same page, as plain text, for agents.`,
    `> The map of the whole site: ${input.llms}`,
    '',
    front.description ?? '',
    '',
    body,
    '',
    '## Related',
    '',
    `- This page: ${input.pageUrl}`,
    `- The site for agents: ${input.llms}`,
    '',
  ].join('\n');
}
