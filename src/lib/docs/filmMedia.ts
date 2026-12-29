/**
 * The guide's films as files: reads the folder they are handed over in, with
 * its `media.json`, and says where each file is published.
 *
 *     media.json: { "version": 1, "build": { "extension", "companion", "commit" }, "films": [ {
 *       "id": "add-a-project", "script": "P-02", "section": "projects", "order": 202, "pro": false,
 *       "next": "make-a-project-writable", "undo": "remove-a-project",
 *       "languages": { "en": {
 *         "title", "summary", "seconds", "width", "height",
 *         "video":    { "file": "add-a-project.en.<hash>.mp4",  "sha256", "bytes" },
 *         "poster":   { "file": "add-a-project.en.<hash>.webp", "sha256", "bytes", "width", "height" },
 *         "captions": { "file": "add-a-project.en.vtt" },
 *         "steps": [ { "at": 2.0, "text": "Press “Add a folder…”.", "button": "Add a folder…" } ] } } } ] }
 *
 * Everything the site relies on is checked here, and all that is wrong is
 * said at once: a film with a mistake never reaches a page. A build given
 * `DEVTAB_MANUAL_MEDIA=<folder>` (astro.config.mjs) publishes the films under
 * `/media/manual/<id>/`; `script/manual-media-sync.ts` puts the same files on
 * the media host (`manual/<id>/`), the subtitles in git, and the list in
 * `manual-media/manifest.json` (`hostedFilms`).
 *
 * Pure Node (no Astro import): the configuration, the script and the tests
 * run it.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { locales, matchLocale, type Locale } from '../../i18n/config.ts';
import { DESCRIPTION_MAX_CHARS, TITLE_MAX_CHARS } from '../seo.ts';
import {
  FILM_ID,
  FILM_SECTIONS,
  filmMarks,
  type FilmFile,
  type FilmIn,
  type FilmManifest,
  type ManualFilm,
} from './films.ts';

export const FILM_GENERATOR = 'devtab manual-media v1 (script/manual-media-sync.ts)';

/** A film's title with ` · DevTab.Dev` after it (its name for search engines) is within a page's title. */
export const FILM_TITLE_MAX = TITLE_MAX_CHARS - ' · DevTab.Dev'.length;
export const FILM_SUMMARY_MIN = 40;
export const FILM_SUMMARY_MAX = DESCRIPTION_MAX_CHARS - 10;

/** A file to publish: where it is, and its path under the build's output (`media/manual/<id>/<name>`). */
export interface FilmCopy {
  readonly from: string;
  readonly to: string;
}

/** Whether a published file stays on the site rather than going to the media host: the subtitles (a `<track>`). */
export const filmStaysOnSite = (url: string): boolean => url.endsWith('.vtt');

/** Where the guide has a place for a film: the ids of its marks, each with the page it stands on. Throws on a second one. */
export function filmPlaces(root: string): Map<string, string> {
  const pages = join(root, 'src/content/docs/en');
  const places = new Map<string, string>();
  for (const file of readdirSync(pages).filter(name => name.endsWith('.md'))) {
    const page = file.slice(0, -'.md'.length);
    for (const id of filmMarks(readFileSync(join(pages, file), 'utf8'))) {
      if (places.has(id)) throw new Error(`{{FILM:${id}}} is on ${places.get(id)} and again on ${page}: once only`);
      places.set(id, page);
    }
  }
  return places;
}

/** The films, each with the page its mark stands on now. */
export const placedFilms = (films: readonly ManualFilm[], places: ReadonlyMap<string, string>): ManualFilm[] =>
  films.map(film => ({ ...film, page: places.get(film.id) }));

type Fields = Record<string, unknown>;
const fields = (value: unknown): Fields =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Fields) : {};
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const positive = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0;

/** What is wrong with a film's words and steps, one line per problem: of `media.json` as of the manifest. */
export function filmProblems(film: ManualFilm): string[] {
  const found: string[] = [];
  if (!FILM_ID.test(film.id)) found.push(`the id ${JSON.stringify(film.id)}: small letters, digits and hyphens only`);
  if (!FILM_SECTIONS.includes(film.section)) found.push(`${film.id}: no such section, ${String(film.section)}`);
  if (!positive(film.order)) found.push(`${film.id}: order ${String(film.order)}`);
  for (const other of [film.next, film.undo])
    if (other !== undefined && (!FILM_ID.test(other) || other === film.id))
      found.push(`${film.id}: leads to ${JSON.stringify(other)}`);
  if (Object.keys(film.languages).length === 0) found.push(`${film.id}: no language`);
  for (const [locale, its] of Object.entries(film.languages) as [Locale, FilmIn][]) {
    const where = `${film.id} ${locale}`;
    if (!its.title || its.title.length > FILM_TITLE_MAX)
      found.push(`${where}: a title of ${its.title.length} characters, 1 to ${FILM_TITLE_MAX}`);
    if (its.summary.length < FILM_SUMMARY_MIN || its.summary.length > FILM_SUMMARY_MAX)
      found.push(`${where}: a summary of ${its.summary.length} characters, ${FILM_SUMMARY_MIN} to ${FILM_SUMMARY_MAX}`);
    if (!positive(its.seconds)) found.push(`${where}: ${String(its.seconds)} seconds`);
    if (!positive(its.width) || !positive(its.height)) found.push(`${where}: no size`);
    if (its.steps.length < 2) found.push(`${where}: ${its.steps.length} steps`);
    its.steps.forEach((step, index) => {
      if (!step.text) found.push(`${where}: step ${index + 1} has no words`);
      if (typeof step.at !== 'number' || step.at < 0 || step.at >= its.seconds)
        found.push(`${where}: step ${index + 1} is at ${String(step.at)}, outside the film`);
      else if (index > 0 && step.at <= its.steps[index - 1].at)
        found.push(`${where}: step ${index + 1} does not come after step ${index}`);
      if (step.button !== undefined && (!step.button || !step.text.includes(step.button)))
        found.push(`${where}: step ${index + 1} does not name its button ${JSON.stringify(step.button)}`);
    });
  }
  return found;
}

/** What is wrong between films: an id, a place in the order, or a language's title or summary used twice. */
export function filmsProblems(films: readonly ManualFilm[]): string[] {
  const found: string[] = [];
  const twice = (what: string, values: readonly (string | number)[]) => {
    for (const value of new Set(values.filter((entry, index) => values.indexOf(entry) !== index)))
      found.push(`${what} ${JSON.stringify(value)} is there twice`);
  };
  twice(
    'the id',
    films.map(film => film.id),
  );
  twice(
    'the order',
    films.map(film => film.order),
  );
  for (const locale of locales) {
    const its = films.flatMap(film => film.languages[locale] ?? []);
    twice(
      `the ${locale} title`,
      its.map(entry => entry.title),
    );
    twice(
      `the ${locale} summary`,
      its.map(entry => entry.summary),
    );
  }
  return found;
}

export interface FilmFolder {
  readonly films: readonly ManualFilm[];
  readonly copies: readonly FilmCopy[];
  readonly from: FilmManifest['from'];
}

/**
 * The films of a folder, each file checked against `media.json` and named
 * after its content, with their addresses under `/media/manual/` and the
 * files to copy there. `day` (YYYY-MM-DD) is the day they are put up. Throws
 * with everything that is wrong.
 */
export function readFilmFolder(folder: string, day: string, only?: readonly string[]): FilmFolder {
  const list = join(folder, 'media.json');
  if (!existsSync(list)) throw new Error(`${folder} has no media.json`);
  const media = fields(JSON.parse(readFileSync(list, 'utf8')) as unknown);
  const build = fields(media.build);
  const found: string[] = [];
  if (media.version !== 1) found.push(`media.json: version ${String(media.version)}, not 1`);
  const entries = (Array.isArray(media.films) ? media.films : []).map(fields);
  if (entries.length === 0) found.push('media.json: no films');
  for (const id of only ?? [])
    if (!entries.some(entry => entry.id === id)) found.push(`${id}: no such film in media.json`);

  const copies: FilmCopy[] = [];
  /** A file of the folder as the site publishes it: `<id>.<locale>.<hash>.<ext>`. */
  const publish = (id: string, locale: Locale, value: unknown, ext: string, where: string): FilmFile => {
    const given = fields(value);
    const name = text(given.file);
    const none = { url: '', bytes: 0, sha256: '' };
    if (!name || basename(name) !== name || !name.endsWith(`.${ext}`)) {
      found.push(`${where}: the file ${JSON.stringify(name)}, not a .${ext} of the folder`);
      return none;
    }
    const from = join(folder, name);
    if (!existsSync(from)) {
      found.push(`${where}: ${name} is not in the folder`);
      return none;
    }
    const bytes = readFileSync(from);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    if (ext === 'vtt') {
      if (!bytes.toString('utf8').startsWith('WEBVTT')) found.push(`${where}: ${name} is no WebVTT`);
    } else {
      if (given.sha256 !== sha256)
        found.push(`${where}: ${name} has the sha256 ${sha256}, media.json says ${String(given.sha256)}`);
      if (given.bytes !== bytes.length)
        found.push(`${where}: ${name} has ${bytes.length} bytes, media.json says ${String(given.bytes)}`);
      if (!name.includes(`.${sha256.slice(0, 8)}.`)) found.push(`${where}: ${name} does not carry its sha256`);
    }
    const to = `media/manual/${id}/${id}.${locale}.${sha256.slice(0, 8)}.${ext}`;
    copies.push({ from, to });
    return { url: `/${to}`, bytes: bytes.length, sha256 };
  };

  const films = entries
    .filter(entry => !only || only.includes(text(entry.id)))
    .map((entry): ManualFilm => {
      const id = text(entry.id);
      const languages: Partial<Record<Locale, FilmIn>> = {};
      for (const [code, value] of Object.entries(fields(entry.languages))) {
        const locale = matchLocale(code);
        const its = fields(value);
        const where = `${id} ${code}`;
        if (!locale) {
          found.push(`${where}: no language of the site`);
          continue;
        }
        const poster = fields(its.poster);
        const [width, height] = [Number(poster.width), Number(poster.height)];
        if (!positive(width) || !positive(height)) found.push(`${where}: the poster has no size`);
        else if (Math.abs(width / height - Number(its.width) / Number(its.height)) > 0.01)
          found.push(
            `${where}: a poster of ${width} × ${height} for a film of ${String(its.width)} × ${String(its.height)}`,
          );
        languages[locale] = {
          title: text(its.title),
          summary: text(its.summary),
          seconds: Number(its.seconds),
          width: Number(its.width),
          height: Number(its.height),
          uploaded: day,
          video: publish(id, locale, its.video, 'mp4', `${where} video`),
          poster: { ...publish(id, locale, its.poster, 'webp', `${where} poster`), width, height },
          captions: publish(id, locale, its.captions, 'vtt', `${where} captions`),
          steps: (Array.isArray(its.steps) ? its.steps : []).map(fields).map(step => ({
            at: Number(step.at),
            text: text(step.text),
            ...(step.button === undefined ? {} : { button: text(step.button) }),
          })),
        };
      }
      const film: ManualFilm = {
        id,
        script: text(entry.script),
        section: text(entry.section) as ManualFilm['section'],
        order: Number(entry.order),
        pro: entry.pro === true,
        ...(entry.next ? { next: text(entry.next) } : {}),
        ...(entry.undo ? { undo: text(entry.undo) } : {}),
        languages,
      };
      found.push(...filmProblems(film));
      return film;
    });
  found.push(...filmsProblems(films));
  if (found.length > 0) throw new Error(`the films of ${folder}:\n  ${found.join('\n  ')}`);
  const word = (value: unknown) => text(value) || null;
  return {
    films,
    copies,
    from: { extension: word(build.extension), companion: word(build.companion), commit: word(build.commit) },
  };
}

/** Films read from a folder, their addresses moved to the media host but for the subtitles. */
export function hostedFilms(films: readonly ManualFilm[], host: string): ManualFilm[] {
  const move = <T extends FilmFile>(file: T): T =>
    filmStaysOnSite(file.url) ? file : { ...file, url: new URL(file.url.replace(/^\/media\//, ''), host).href };
  return films.map(film => ({
    ...film,
    languages: Object.fromEntries(
      (Object.entries(film.languages) as [Locale, FilmIn][]).map(([locale, its]) => [
        locale,
        { ...its, video: move(its.video), poster: move(its.poster), ...(its.thumb ? { thumb: move(its.thumb) } : {}) },
      ]),
    ) as ManualFilm['languages'],
  }));
}

/** Every file of the films, with what it is (for the messages). */
export function filmFiles(films: readonly ManualFilm[]): { id: string; what: string; file: FilmFile }[] {
  return films.flatMap(film =>
    (Object.entries(film.languages) as [Locale, FilmIn][]).flatMap(([locale, its]) =>
      (
        [
          ['video', its.video],
          ['poster', its.poster],
          ['thumb', its.thumb],
          ['captions', its.captions],
        ] as const
      ).flatMap(([kind, file]) => (file ? [{ id: film.id, what: `${film.id} ${locale} ${kind}`, file }] : [])),
    ),
  );
}
