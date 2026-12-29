/**
 * The documentation's Markdown files (src/content/docs/<locale>/<id>.md),
 * compiled by Astro: each page's front matter, its rendered text and its
 * headings; and the same files as written, for their Markdown twins. Vite
 * bundles both, so the server answers the twins without reading files. The
 * films of the guide in a language (`docsFilms`) come from the marks in those
 * files (src/lib/docs/films.ts).
 */
import type { MarkdownInstance } from 'astro';
import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from '../../i18n/config.ts';
import { filmViews, manualFilms, type FilmView } from './films.ts';
import { docsIn, type DocsPageEntry } from './pages.ts';

export interface DocsFrontmatter {
  /** The page's title: its `<title>`, its heading and its name in the sidebar. */
  title: string;
  /** Its meta description, 120 to 160 characters. */
  description: string;
  /** The sidebar's section it is listed under. */
  section: string;
  /** A shorter name for the sidebar and prev/next, when the title is long. */
  nav?: string;
  /** Its film on YouTube (src/components/YouTube.astro), shown under the heading: the id, 11 characters. */
  youtube?: string;
  /** The film's title, and its length in whole seconds, for the page and its VideoObject. */
  youtubeTitle?: string;
  youtubeSeconds?: number;
}

const compiled = import.meta.glob<MarkdownInstance<DocsFrontmatter>>('../../content/docs/*/*.md', { eager: true });
const raw = import.meta.glob<string>('../../content/docs/*/*.md', { eager: true, query: '?raw', import: 'default' });

const key = (page: DocsPageEntry, locale: Locale) => `../../content/docs/${locale}/${page.id}.md`;

/** A page's compiled Markdown in a language. */
export function docsDocument(page: DocsPageEntry, locale: Locale): MarkdownInstance<DocsFrontmatter> {
  const doc = compiled[key(page, locale)];
  if (!doc) throw new Error(`No ${key(page, locale)} for ${page.path}`);
  return doc;
}

/** A page's Markdown as written, front matter included. */
export function docsSource(page: DocsPageEntry, locale: Locale): string {
  const text = raw[key(page, locale)];
  if (text === undefined) throw new Error(`No ${key(page, locale)} for ${page.path}`);
  return text;
}

const films = new Map<Locale, readonly FilmView[]>();

/** This build's films in a language, in the guide's order, each at the place its mark gives it. */
export function docsFilms(locale: Locale): readonly FilmView[] {
  let its = films.get(locale);
  if (!its) {
    its = filmViews(
      manualFilms,
      docsIn(locale).map(entry => {
        const front = docsDocument(entry, locale).frontmatter;
        return {
          entry,
          name: front.nav ?? front.title,
          markdown: docsSource(entry, locale),
          href: getRelativeLocaleUrl(locale, entry.path),
        };
      }),
      locale,
    );
    films.set(locale, its);
  }
  return its;
}
