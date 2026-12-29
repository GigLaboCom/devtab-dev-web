/**
 * The guide's films and their posters, put on the media host, and their
 * subtitles brought to the site, from the folder they are handed over in
 * (its `media.json`: src/lib/docs/filmMedia.ts; docs/pages.md,
 * "Documentation"). The sibling of script/tool-media-sync.ts, on the same
 * bucket and host. A build without `DEVTAB_MANUAL_MEDIA` reads what this
 * writes, and shows the films it names, no others: a wave of films is out
 * when its manifest is.
 *
 *   node script/manual-media-sync.ts --from=<folder> [--only=<id>]… [--dry-run]
 *                                    [--profile=devtab-r2] [--bucket=devtab-dev-media]
 *       checks the folder, sends what the bucket lacks (no key is ever
 *       written here), asks the host for every address, then writes the
 *       subtitles and the manifest. The films already in the manifest and not
 *       in the folder stay. `--dry-run` checks the folder and says what would
 *       happen: it reads no bucket, asks no host and writes nothing
 *   node script/manual-media-sync.ts --remove=<id>…
 *       takes films off the site; their files on the host stay
 *   node script/manual-media-sync.ts --places
 *       after a mark moved from one page of the guide to another: writes the
 *       films' pages anew
 *   node script/manual-media-sync.ts --check [--remote]
 *       the manifest against the subtitles in git and the guide's marks
 *       (pnpm test does it); with `--remote`, every address on the media host
 *       answers 200 with its type and size
 *
 * What it writes:
 *
 * - on the media host, `manual/<id>/<id>.<language>.<hash>.mp4` and `.webp`:
 *   the film, its poster, and the poster small (`.thumb.`, made here) for the
 *   list of the Video guide;
 * - `public/media/manual/<id>/<id>.<language>.<hash>.vtt`: the subtitles,
 *   served by the site (a `<track>` from another host would need CORS there);
 * - `manual-media/manifest.json`: the films, their words and steps, and the
 *   addresses, sizes and SHA-256 of their files. `uploaded` is the day a
 *   recording was first put up: the same video keeps it.
 */
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import {
  FILM_GENERATOR,
  filmFiles,
  filmPlaces,
  filmProblems,
  filmsProblems,
  filmStaysOnSite,
  hostedFilms,
  placedFilms,
  readFilmFolder,
  type FilmCopy,
} from '../src/lib/docs/filmMedia.ts';
import type { FilmIn, FilmManifest, ManualFilm } from '../src/lib/docs/films.ts';
import type { Locale } from '../src/i18n/config.ts';
import { WEBP } from '../src/lib/images.ts';
import { TOOL_MEDIA_HOST } from '../src/lib/tools/media.ts';
import { extOf, files, hostProblems, send, sha256, TYPES } from './lib/media-host.ts';

const root = resolve(import.meta.dirname, '..');
const manifestFile = join(root, 'manual-media/manifest.json');
const served = join(root, 'public/media/manual');
/** The list's pictures: at most 208 CSS pixels wide (src/components/docs/DocsFilmList.astro), at three pixels each. */
const THUMB_WIDTH = 640;

const say = (message: string) => console.log(`manual-media-sync: ${message}`);
const fail = (message: string): never => {
  console.error(`manual-media-sync: ${message}`);
  process.exit(1);
};

/** What is wrong with the manifest against the subtitles in git and the guide's marks, one line per problem. */
function problems(manifest: FilmManifest, places: ReadonlyMap<string, string>): string[] {
  const found = [...manifest.films.flatMap(filmProblems), ...filmsProblems(manifest.films)];
  if (manifest.generator !== FILM_GENERATOR) found.push(`generator ${manifest.generator}, not ${FILM_GENERATOR}`);
  if (manifest.host !== TOOL_MEDIA_HOST) found.push(`host ${manifest.host}, not ${TOOL_MEDIA_HOST}`);
  for (const film of manifest.films) {
    const page = places.get(film.id);
    if (!page) found.push(`${film.id}: no page of the guide has {{FILM:${film.id}}}`);
    else if (film.page !== page)
      found.push(`${film.id}: its mark is on ${page}, the manifest says ${film.page ?? 'none'}: run --places`);
    for (const [locale, its] of Object.entries(film.languages))
      if (!/^\d{4}-\d{2}-\d{2}$/.test(its.uploaded)) found.push(`${film.id} ${locale}: uploaded ${its.uploaded}`);
  }
  const kept = new Set<string>();
  for (const { id, what, file } of filmFiles(manifest.films)) {
    const name = file.url.split('/').pop() ?? '';
    if (!Number.isInteger(file.bytes) || file.bytes <= 0) found.push(`${what}: ${file.bytes} bytes`);
    if (!/^[0-9a-f]{64}$/.test(file.sha256)) found.push(`${what}: no sha256`);
    else if (!name.includes(`.${file.sha256.slice(0, 8)}.`)) found.push(`${what}: ${name} does not carry its hash`);
    if (!TYPES[extOf(file.url)]) found.push(`${what}: an unknown type, ${name}`);
    if (!filmStaysOnSite(file.url)) {
      if (!file.url.startsWith(`${manifest.host}manual/${id}/`))
        found.push(`${what}: ${file.url} is not on ${manifest.host}manual/${id}/`);
      continue;
    }
    if (!file.url.startsWith(`/media/manual/${id}/`)) found.push(`${what}: ${file.url} is not the site's`);
    const path = join(root, 'public', file.url);
    kept.add(relative(served, path));
    if (!existsSync(path)) found.push(`${what}: public${file.url} is missing`);
    else if (sha256(readFileSync(path)) !== file.sha256)
      found.push(`${what}: public${file.url} differs from the manifest`);
  }
  for (const stray of files(served))
    if (!kept.has(stray)) found.push(`public/media/manual/${stray}: not in the manifest`);
  return found;
}

/** Each film's poster small, as a file of `folder` to send, and the films with it. */
async function withThumbs(
  films: readonly ManualFilm[],
  copies: readonly FilmCopy[],
  folder: string,
): Promise<{ films: ManualFilm[]; copies: FilmCopy[] }> {
  const more: FilmCopy[] = [];
  const thumbed: ManualFilm[] = [];
  for (const film of films) {
    const languages: Partial<Record<Locale, FilmIn>> = {};
    for (const [locale, its] of Object.entries(film.languages) as [Locale, FilmIn][]) {
      const poster = copies.find(copy => `/${copy.to}` === its.poster.url);
      if (!poster) throw new Error(`${film.id} ${locale}: no poster to make small`);
      const { data, info } = await sharp(poster.from)
        .resize({ width: THUMB_WIDTH, withoutEnlargement: true, kernel: 'lanczos3' })
        .webp(WEBP)
        .toBuffer({ resolveWithObject: true });
      const hash = sha256(data);
      const to = `media/manual/${film.id}/${film.id}.${locale}.thumb.${hash.slice(0, 8)}.webp`;
      const from = join(folder, to);
      mkdirSync(dirname(from), { recursive: true });
      writeFileSync(from, data);
      more.push({ from, to });
      languages[locale] = {
        ...its,
        thumb: { url: `/${to}`, bytes: data.length, sha256: hash, width: info.width, height: info.height },
      };
    }
    thumbed.push({ ...film, languages });
  }
  return { films: thumbed, copies: [...copies, ...more] };
}

/** The films already out with those of a folder: a film's other languages stay, and a video that is out keeps its day. */
function merged(out: readonly ManualFilm[], incoming: readonly ManualFilm[]): ManualFilm[] {
  const films = new Map(out.map(film => [film.id, film]));
  for (const film of incoming) {
    const before = films.get(film.id)?.languages ?? {};
    const languages = { ...before };
    for (const [locale, its] of Object.entries(film.languages) as [Locale, FilmIn][]) {
      const old = before[locale];
      languages[locale] = old?.video.sha256 === its.video.sha256 ? { ...its, uploaded: old.uploaded } : its;
    }
    films.set(film.id, { ...film, languages });
  }
  return [...films.values()].sort((a, b) => a.order - b.order);
}

const { values } = parseArgs({
  options: {
    from: { type: 'string' },
    only: { type: 'string', multiple: true },
    'dry-run': { type: 'boolean', default: false },
    remove: { type: 'string', multiple: true },
    places: { type: 'boolean', default: false },
    check: { type: 'boolean', default: false },
    remote: { type: 'boolean', default: false },
    profile: { type: 'string', default: 'devtab-r2' },
    bucket: { type: 'string', default: 'devtab-dev-media' },
  },
});

const places = filmPlaces(root);
const current = JSON.parse(readFileSync(manifestFile, 'utf8')) as FilmManifest;
const missing = (films: readonly ManualFilm[]) => [...places.keys()].filter(id => !films.some(film => film.id === id));
const onHost = (films: readonly ManualFilm[]) => filmFiles(films).filter(({ file }) => !filmStaysOnSite(file.url));

/** Writes the manifest, takes away the subtitles it no longer names, and says what is still wrong. */
function write(manifest: FilmManifest): void {
  writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
  const kept = new Set(filmFiles(manifest.films).map(({ file }) => file.url));
  for (const file of files(served)) if (!kept.has(`/media/manual/${file}`)) rmSync(join(served, file));
  const left = problems(manifest, places);
  if (left.length > 0) fail(`written, but:\n  ${left.join('\n  ')}`);
}

if (values.check) {
  const found = problems(current, places);
  const remote = onHost(current.films);
  if (values.remote) found.push(...(await hostProblems(remote)));
  if (found.length > 0) fail(`\n  ${found.join('\n  ')}`);
  const waiting = missing(current.films);
  console.log(
    `manual-media/manifest.json: ${current.films.length} films agree with the subtitles in git and the guide's marks` +
      (values.remote ? `; the media host answers for all ${remote.length} of their files` : '') +
      (waiting.length > 0 ? `\n  marks still waiting for their film: ${waiting.join(', ')}` : ''),
  );
  process.exit(0);
}

if (values.remove?.length || values.places) {
  for (const id of values.remove ?? [])
    if (!current.films.some(film => film.id === id)) fail(`${id}: no such film in the manifest`);
  const films = placedFilms(
    current.films.filter(film => !values.remove?.includes(film.id)),
    places,
  );
  write({ ...current, films });
  say(`${films.length} films in manual-media/manifest.json`);
  process.exit(0);
}

if (!values.from) fail('give --from=<folder of the films>, --remove=<id>, --places or --check');
const stage = mkdtempSync(join(tmpdir(), 'manual-media-'));
try {
  const folder = readFilmFolder(resolve(values.from as string), new Date().toISOString().slice(0, 10), values.only);
  const homeless = folder.films.filter(film => !places.has(film.id)).map(film => film.id);
  if (homeless.length > 0)
    throw new Error(`no page of the guide has a mark for ${homeless.join(', ')}: {{FILM:<id>}} under its heading`);
  const { films, copies } = await withThumbs(folder.films, folder.copies, stage);
  const manifest: FilmManifest = {
    generator: FILM_GENERATOR,
    host: TOOL_MEDIA_HOST,
    from: folder.from,
    films: placedFilms(merged(current.films, hostedFilms(films, TOOL_MEDIA_HOST)), places),
  };
  const wrong = filmsProblems(manifest.films);
  if (wrong.length > 0) throw new Error(`with the films already out:\n  ${wrong.join('\n  ')}`);

  for (const film of films) {
    const before = current.films.find(entry => entry.id === film.id);
    const same = Object.entries(film.languages).every(
      ([locale, its]) => before?.languages[locale as Locale]?.video.sha256 === its.video.sha256,
    );
    say(
      `${film.script} ${film.id} (${Object.keys(film.languages).join(', ')}) on ${places.get(film.id)}: ` +
        (before ? (same ? 'the same video' : 'a new recording') : 'new'),
    );
    for (const other of [film.next, film.undo])
      if (other && !manifest.films.some(entry => entry.id === other))
        say(`  leads to ${other}, not out yet: no link until it is`);
  }
  const waiting = missing(manifest.films);
  if (waiting.length > 0) say(`marks still waiting for their film: ${waiting.join(', ')}`);

  const uploads = copies
    .filter(copy => !filmStaysOnSite(copy.to))
    .map(copy => ({ from: copy.from, key: copy.to.replace(/^media\//, '') }));
  if (values['dry-run']) {
    const bytes = onHost(films).reduce((sum, { file }) => sum + file.bytes, 0);
    say(
      `${uploads.length} files for the media host (${(bytes / 1024 / 1024).toFixed(1)} MiB); nothing sent or written`,
    );
    for (const { key } of uploads) console.log(`  ${key}`);
  } else {
    const { sent, bytes } = send(
      uploads,
      { profile: values.profile as string, bucket: values.bucket as string, prefix: 'manual/' },
      say,
    );
    // Every address answers as listed before the site relies on it.
    const remote = await hostProblems(onHost(manifest.films));
    if (remote.length > 0) throw new Error(`the media host:\n  ${remote.join('\n  ')}`);
    for (const copy of copies.filter(copy => filmStaysOnSite(copy.to))) {
      const to = join(root, 'public', copy.to);
      mkdirSync(dirname(to), { recursive: true });
      copyFileSync(copy.from, to);
    }
    write(manifest);
    say(`${sent} files sent (${(bytes / 1024 / 1024).toFixed(1)} MiB); ${manifest.films.length} films in the manifest`);
  }
} catch (error) {
  rmSync(stage, { recursive: true, force: true });
  fail(error instanceof Error ? error.message : String(error));
}
rmSync(stage, { recursive: true, force: true });
