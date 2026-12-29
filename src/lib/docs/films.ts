/**
 * The guide's films: short screen films, one job each ("Add a project"),
 * and their steps in words. A page of the guide names a film by a mark of
 * its own, a paragraph under the heading of the job it shows:
 *
 *     {{FILM:add-a-project}}
 *
 * The page and its Markdown twin put the film there (its player, its length,
 * its steps as text, the films it leads to), and the Video guide
 * (`{{VIDEO_GUIDE}}`, /docs/videos/) lists every film in order, each leading
 * to its place. A film is on the site when this build has it:
 * `manual-media/manifest.json`, which `script/manual-media-sync.ts` writes,
 * or the folder `DEVTAB_MANUAL_MEDIA` names (src/lib/docs/filmMedia.ts). The
 * mark of a film that is not there yet shows nothing, and without any film
 * there is no Video guide: films go out one wave after another, and no page
 * waits for them. `tests/films.test.ts` lists what is still missing.
 *
 * A film stands on one page, once: that page alone has its player, its
 * VideoObject and its entry in the sitemap. The Video guide has pictures and
 * links, so the two never compete for one film in a search.
 *
 * Pure (a JSON import, no Astro): the pages, the twins, the sitemap, the
 * script and the tests read it.
 */
import record from '../../../manual-media/manifest.json' with { type: 'json' };
import type { Locale } from '../../i18n/config.ts';
import { isoDateTime } from '../ldjson.ts';
import type { FilmClip, FilmLd } from '../promoVideo.ts';
import type { DocsPageEntry } from './pages.ts';

/** The sections of the Video guide; the catalogues name them (`docs.film.sections`). */
export const FILM_SECTIONS = [
  'install',
  'start',
  'tools',
  'projects',
  'files',
  'scratches',
  'compare',
  'git',
  'log',
  'history',
  'terminal',
  'settings',
  'pro',
] as const;
export type FilmSection = (typeof FILM_SECTIONS)[number];

/** A published file: its address (on the media host, or on the site), its size in bytes and its content's SHA-256. */
export interface FilmFile {
  readonly url: string;
  readonly bytes: number;
  readonly sha256: string;
}

export interface FilmPicture extends FilmFile {
  readonly width: number;
  readonly height: number;
}

export interface FilmStep {
  /** When it begins, in seconds. */
  readonly at: number;
  /** The caption on the screen. */
  readonly text: string;
  /** The control the caption names, as `text` writes it. */
  readonly button?: string;
}

/** A film in one language. */
export interface FilmIn {
  readonly title: string;
  readonly summary: string;
  readonly seconds: number;
  readonly width: number;
  readonly height: number;
  /** YYYY-MM-DD: the day this recording of it was put up. */
  readonly uploaded: string;
  readonly video: FilmFile;
  readonly poster: FilmPicture;
  /** The poster small, for the Video guide's list; without it the list shows the poster. */
  readonly thumb?: FilmPicture;
  readonly captions: FilmFile;
  readonly steps: readonly FilmStep[];
}

export interface ManualFilm {
  /** Its name in the marks, in its address and in its files (`add-a-project`). */
  readonly id: string;
  /** Its script in the developer documents (`P-02`). */
  readonly script: string;
  readonly section: FilmSection;
  /** Its place in the whole guide. */
  readonly order: number;
  /** Whether what it shows needs Pro. */
  readonly pro: boolean;
  /**
   * The page of the guide its mark stands on, by its id (src/lib/docs/pages.ts): the film moves that page's date. Told
   * by the marks when the film is taken in, never written by hand; `--check` holds the two together.
   */
  readonly page?: string | undefined;
  /** The films it leads to: what comes next, and how to undo what it did. */
  readonly next?: string;
  readonly undo?: string;
  readonly languages: Readonly<Partial<Record<Locale, FilmIn>>>;
}

/** `manual-media/manifest.json`: what the media host and the site hold of the guide's films. */
export interface FilmManifest {
  readonly generator: string;
  /** The media host the addresses point at (`TOOL_MEDIA_HOST`, src/lib/tools/media.ts). */
  readonly host: string;
  /** What the films show, as the last folder's `media.json` says it. */
  readonly from: {
    readonly extension: string | null;
    readonly companion: string | null;
    readonly commit: string | null;
  };
  readonly films: readonly ManualFilm[];
}

/** The films of `manual-media/manifest.json`, whatever the build. */
export const publishedFilms: readonly ManualFilm[] = (record as unknown as FilmManifest).films;

/** What astro.config.mjs read from the folder `DEVTAB_MANUAL_MEDIA` names, when a build has one. */
const fromFolder = typeof import.meta.env === 'object' ? import.meta.env.DEVTAB_MANUAL_MEDIA_MANIFEST : undefined;

/** The films of this build. */
export const manualFilms: readonly ManualFilm[] = fromFolder
  ? (JSON.parse(fromFolder) as readonly ManualFilm[])
  : publishedFilms;

export const FILM_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The films a page's Markdown has marks for, in its order. */
export const filmMarks = (markdown: string): string[] =>
  [...markdown.matchAll(/^\{\{FILM:([a-z0-9-]+)\}\}$/gm)].map(([, id = '']) => id);

/** The anchor of a film on its page. */
export const filmAnchor = (id: string): string => `film-${id}`;

/** A length as the page shows it: `0:41`, `1:05`. */
export const filmLength = (seconds: number): string => {
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/** A film as a page of the guide shows it, in the page's language. */
export interface FilmView extends FilmIn {
  readonly id: string;
  readonly section: FilmSection;
  readonly pro: boolean;
  /** Its number in the Video guide: the films a build has, counted from 1. */
  readonly number: number;
  /** Its page of the guide, and the address of its place there. */
  readonly page: { readonly id: string; readonly path: string; readonly name: string };
  readonly href: string;
  readonly next?: FilmLink;
  readonly undo?: FilmLink;
}

export interface FilmLink {
  readonly title: string;
  readonly href: string;
}

/** A page of the guide in a language, as `filmViews` needs it. */
export interface FilmHostPage {
  readonly entry: DocsPageEntry;
  /** The page's name in the sidebar. */
  readonly name: string;
  readonly markdown: string;
  readonly href: string;
}

/**
 * The films of a language in the guide's order: those a page of the guide
 * has a mark for, among `films`. A film with a mark on two pages, or twice on
 * one, stops the build: it would have two addresses.
 */
export function filmViews(films: readonly ManualFilm[], pages: readonly FilmHostPage[], locale: Locale): FilmView[] {
  const placed = new Map<string, FilmHostPage>();
  for (const page of pages) {
    for (const id of filmMarks(page.markdown)) {
      const other = placed.get(id);
      if (other) throw new Error(`{{FILM:${id}}} is on ${other.entry.id} and again on ${page.entry.id}: once only`);
      placed.set(id, page);
    }
  }
  const shown = films
    .flatMap(film => {
      const its = film.languages[locale];
      const page = placed.get(film.id);
      return its && page ? [{ film, its, page, href: `${page.href}#${filmAnchor(film.id)}` }] : [];
    })
    .sort((a, b) => a.film.order - b.film.order);
  const link = (id: string | undefined): FilmLink | undefined => {
    const target = shown.find(entry => entry.film.id === id);
    return target && { title: target.its.title, href: target.href };
  };
  return shown.map(({ film, its, page, href }, index) => {
    const next = link(film.next);
    const undo = link(film.undo);
    return {
      ...its,
      id: film.id,
      section: film.section,
      pro: film.pro,
      number: index + 1,
      page: { id: page.entry.id, path: page.entry.path, name: page.name },
      href,
      ...(next ? { next } : {}),
      ...(undo ? { undo } : {}),
    };
  });
}

/** The Video guide's sections: the films by section, the sections in the order of their first films. */
export function filmSections(views: readonly FilmView[]): { section: FilmSection; films: FilmView[] }[] {
  const sections: { section: FilmSection; films: FilmView[] }[] = [];
  for (const view of views) {
    const known = sections.find(entry => entry.section === view.section);
    if (known) known.films.push(view);
    else sections.push({ section: view.section, films: [view] });
  }
  return sections;
}

/** The anchor of a section of the Video guide. */
export const sectionAnchor = (section: FilmSection): string => `videos-${section}`;

const PASSAGE = /<!-- films -->([\s\S]*?)<!-- \/films -->/g;

/**
 * A page's text (its Markdown, or the HTML made of it) with its passages
 * `<!-- films -->…<!-- /films -->` settled: what is said only once a build
 * has a film, as a link to the Video guide. The rules are the passages' for
 * Firefox (src/lib/firefox.ts).
 */
export const filmPassages = (text: string, films: readonly unknown[]): string =>
  text.replace(PASSAGE, (_whole, passage: string) => (films.length > 0 ? passage : '')).replace(/\n{3,}/g, '\n\n');

/** A page's HTML in pieces: its text, and between two texts the film or the list a mark asks for. */
export type DocsPiece = { readonly html: string } | { readonly film: FilmView } | { readonly videoGuide: true };

/** The rendered page cut at its marks; the mark of a film the build does not have leaves nothing. */
export function docsPieces(html: string, views: readonly FilmView[]): DocsPiece[] {
  return html.split(/<p>\{\{(FILM:[a-z0-9-]+|VIDEO_GUIDE)\}\}<\/p>\n?/).flatMap((part, index): DocsPiece[] => {
    if (index % 2 === 0) return part ? [{ html: part }] : [];
    if (part === 'VIDEO_GUIDE') return [{ videoGuide: true }];
    const film = views.find(view => `FILM:${view.id}` === part);
    return film ? [{ film }] : [];
  });
}

/** A caption in pieces, the control it names apart. */
export function stepPieces(step: FilmStep): { before: string; button: string; after: string } {
  const at = step.button ? step.text.indexOf(step.button) : -1;
  return at < 0 || !step.button
    ? { before: step.text, button: '', after: '' }
    : { before: step.text.slice(0, at), button: step.button, after: step.text.slice(at + step.button.length) };
}

/** The words around a film (`docs.film` of the catalogues), as its Markdown needs them. */
export interface FilmWords {
  readonly film: string;
  readonly next: string;
  readonly undo: string;
  readonly pro: string;
  readonly sections: Readonly<Record<FilmSection, string>>;
}

const plain = (value: string) => value.replace(/([\\`*_[\]<>|])/g, '\\$1');

/** A film in the Markdown twin of its page: its title and length, what it shows, its steps, the films it leads to. */
export function filmMarkdown(view: FilmView, words: FilmWords): string {
  const links = [
    view.next && `${words.next}: [${plain(view.next.title)}](${view.next.href})`,
    view.undo && `${words.undo}: [${plain(view.undo.title)}](${view.undo.href})`,
  ].filter(Boolean);
  return [
    `**${words.film}: [${plain(view.title)}](${view.video.url})** (${filmLength(view.seconds)}${view.pro ? `, ${words.pro}` : ''}). ${plain(view.summary)}`,
    view.steps.map((step, index) => `${index + 1}. ${plain(step.text)}`).join('\n'),
    ...(links.length > 0 ? [`${links.join('. ')}.`] : []),
  ].join('\n\n');
}

/** The Video guide's list in its Markdown twin. */
export const videoGuideMarkdown = (views: readonly FilmView[], words: FilmWords): string =>
  filmSections(views)
    .map(({ section, films }) =>
      [
        `## ${words.sections[section]}`,
        films
          .map(
            film =>
              `${film.number}. [${plain(film.title)}](${film.href}) (${filmLength(film.seconds)}${film.pro ? `, ${words.pro}` : ''}): ${plain(film.summary)}`,
          )
          .join('\n'),
      ].join('\n\n'),
    )
    .join('\n\n');

/** A page's Markdown with its films in place of their marks. */
export const filmsInMarkdown = (markdown: string, views: readonly FilmView[], words: FilmWords): string =>
  markdown
    .replace(/^\{\{FILM:([a-z0-9-]+)\}\}\n*/gm, (_whole, id: string) => {
      const view = views.find(entry => entry.id === id);
      return view ? `${filmMarkdown(view, words)}\n\n` : '';
    })
    .replace(/^\{\{VIDEO_GUIDE\}\}$/m, () => videoGuideMarkdown(views, words));

/** Google shows key moments only of a video of at least this length. */
export const CLIPS_MIN_SECONDS = 30;

/**
 * A film's steps as its key moments (`hasPart`, Google's `Clip`): each named
 * by its caption, from its second to the next one's, with the page's address
 * that opens the film there (`?film=<id>&t=<second>`, read by
 * src/scripts/docs-films.ts). No two begin in the same second, as Google asks.
 */
export function filmClips(view: Pick<FilmView, 'id' | 'seconds' | 'steps'>, pageUrl: string): FilmClip[] {
  if (view.seconds < CLIPS_MIN_SECONDS) return [];
  const starts = view.steps
    .map(step => ({ name: step.text, start: Math.floor(step.at) }))
    .filter((step, index, all) => all.findIndex(other => other.start === step.start) === index);
  const end = Math.floor(view.seconds);
  return starts.map(({ name, start }, index) => ({
    name,
    start,
    end: starts[index + 1]?.start ?? end,
    url: `${pageUrl}?film=${view.id}&t=${start}`,
  }));
}

/** A film as its page's VideoObject and its sitemap entry give it (src/lib/ldjson.ts); none without a date. */
export function filmLd(
  view: FilmView,
  input: { origin: string; pageUrl: string; siteName: string; locale: Locale },
): (FilmLd & { anchor: string }) | undefined {
  const uploadDate = isoDateTime(view.uploaded);
  if (!uploadDate) return undefined;
  const absolute = (url: string) => new URL(url, input.origin).href;
  return {
    anchor: filmAnchor(view.id),
    // As a page's <title>: the job, then the product, for a job alone ("Undo a commit") says nothing of whose it is.
    name: `${view.title} · ${input.siteName}`,
    description: view.summary,
    thumbnailUrl: absolute(view.poster.url),
    contentUrl: absolute(view.video.url),
    url: `${input.pageUrl}#${filmAnchor(view.id)}`,
    captionUrl: absolute(view.captions.url),
    seconds: Math.round(view.seconds),
    uploadDate,
    inLanguage: input.locale,
    clips: filmClips(view, input.pageUrl),
  };
}
