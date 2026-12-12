/**
 * The tool pages' videos, posters, subtitles and pictures of steps. They are
 * not in git (decision D74: they are made again from the tours, and the
 * extension keeps their hashes in `media.json`); a build is told where they
 * are with `DEVTAB_TOOL_MEDIA=<folder>` and publishes those it finds under
 * `/media/tools/<id>/`, each named after its content's hash so that a
 * published file never changes under a cache. A page whose file is missing
 * shows a placeholder in its place; a build without the variable shows only
 * placeholders.
 *
 * Names the folder may hold, by tool, either in `<folder>/<id>/` or as
 * `<folder>/<id>.<name>`; `<locale>` is a site locale (`en`, `pt-BR`, or the
 * extension's `pt_BR`); a `.<hash>` of hexadecimal digits may follow it:
 *
 *   <tour>.<locale>[.<hash>].mp4                   a tour's video (H.264, no sound)
 *   <tour>.<locale>[.<hash>].vtt                   its subtitles, the steps' captions
 *   <tour>.<locale>[.<hash>].poster[.<hash>].<img> its poster (webp, png or jpg)
 *   <shot>.<locale>[.light|.dark][.<hash>].<img>   the picture of a step's shot
 *
 * `<tour>.` may be left out of the first three: the file is then the page's
 * demo, whichever tour that is. When the folder has a `media.json`, every
 * entry of it that names a file and its `sha256` is checked against the file,
 * and a file that differs stops the build.
 *
 * Pure Node (no Astro import): `astro.config.mjs` reads the folder when the
 * site is built and the tests run it too. Only the public half
 * (`MediaManifest`: addresses, sizes) reaches the pages; where the files came
 * from stays in the build's configuration.
 *
 * Without the folder a build takes the media from the media host: the videos
 * and posters are on `TOOL_MEDIA_HOST` (the R2 bucket `devtab-dev-media`
 * behind media.devtab.dev, as the promo films), the subtitles in git under
 * `public/media/tools/`, and `tool-media/manifest.json` lists them, all
 * written by `script/tool-media-sync.ts` from the same folder
 * (`hostedManifest`). A `<track>` from another host would need `crossorigin`
 * on the video, and then the video too would need CORS on the host: the
 * subtitles (about 100 KB in all) stay on the site, as the promo film's do.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { matchLocale } from '../../i18n/config.ts';

/** A published file: its address (on the site, or on the media host) and its size in bytes. */
export interface MediaFile {
  readonly url: string;
  readonly bytes: number;
  /** Its content's SHA-256, hexadecimal: the published name carries its first ten digits. */
  readonly sha256?: string;
}

export interface ToolVideo {
  readonly mp4: MediaFile;
  /** Its length, when the folder's `media.json` gives it (`seconds` next to the video's entry). */
  readonly seconds?: number;
  readonly vtt?: MediaFile;
  readonly poster?: MediaFile;
}

/** One tool's published media: videos by tour (`''`: the demo, whichever tour) and locale, shots by name and locale. */
export interface ToolMedia {
  readonly videos: Readonly<Record<string, Readonly<Record<string, ToolVideo>>>>;
  readonly shots: Readonly<Record<string, Readonly<Record<string, MediaFile>>>>;
}

export type MediaManifest = Readonly<Record<string, ToolMedia>>;

/** A file to publish: where it is, and its path under the build's output (`media/tools/<id>/<name>`). */
export interface MediaCopy {
  readonly from: string;
  readonly to: string;
}

const IMAGE = new Set(['webp', 'png', 'jpg', 'jpeg']);
const HASH = /^[0-9a-f]{6,64}$/;
const THEME = new Set(['light', 'dark']);

interface Found {
  tool: string;
  kind: 'mp4' | 'vtt' | 'poster' | 'shot';
  /** The tour (`''`: the demo) or the shot. */
  name: string;
  locale: string;
  theme: string;
  ext: string;
  path: string;
}

/** What a file's name says, or null for a name this module does not know. */
export function parseMediaName(tool: string, name: string, path = name): Found | null {
  const tokens = name.split('.');
  const ext = tokens.pop()?.toLowerCase() ?? '';
  const words = tokens.filter(token => !HASH.test(token));
  const poster = words.at(-1) === 'poster';
  if (poster) words.pop();
  const theme = THEME.has(words.at(-1) ?? '') ? (words.pop() as string) : 'light';
  const localeAt = words.findIndex(word => matchLocale(word) !== null && /^[a-z]{2}(?:[-_][A-Za-z]{2,3})?$/.test(word));
  if (localeAt < 0 || localeAt !== words.length - 1 || localeAt > 1) return null;
  const locale = matchLocale(words[localeAt]) as string;
  const subject = localeAt === 1 ? words[0] : '';
  const base = { tool, name: subject, locale, theme, ext, path };
  if (ext === 'mp4' && !poster) return { ...base, kind: 'mp4' };
  if (ext === 'vtt' && !poster) return { ...base, kind: 'vtt' };
  if (IMAGE.has(ext) && poster) return { ...base, kind: 'poster' };
  if (IMAGE.has(ext) && subject !== '') return { ...base, kind: 'shot' };
  return null;
}

/** Every file under a folder, relative to it, with `/` between its parts. */
function filesUnder(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return filesUnder(path).map(inner => `${entry.name}/${inner}`);
    return entry.isFile() ? [entry.name] : [];
  });
}

/** Every `{ file | path | name, sha256 }` pair anywhere in a parsed `media.json`. */
function hashesIn(value: unknown, found = new Map<string, string>()): Map<string, string> {
  if (Array.isArray(value)) for (const item of value) hashesIn(item, found);
  else if (value && typeof value === 'object') {
    const entry = value as Record<string, unknown>;
    const file = [entry.file, entry.path, entry.name].find(candidate => typeof candidate === 'string');
    if (typeof file === 'string' && typeof entry.sha256 === 'string')
      found.set(file.replace(/^\.\//, ''), entry.sha256);
    for (const inner of Object.values(entry)) hashesIn(inner, found);
  }
  return found;
}

/** Every video's length in a parsed `media.json`: an entry with `seconds` and an `mp4` that names its file. */
function secondsIn(value: unknown, found = new Map<string, number>()): Map<string, number> {
  if (Array.isArray(value)) for (const item of value) secondsIn(item, found);
  else if (value && typeof value === 'object') {
    const entry = value as Record<string, unknown>;
    const mp4 = entry.mp4 as Record<string, unknown> | undefined;
    if (typeof entry.seconds === 'number' && typeof mp4?.file === 'string') found.set(mp4.file, entry.seconds);
    for (const inner of Object.values(entry)) secondsIn(inner, found);
  }
  return found;
}

/**
 * The media of the given tools in `folder` (none when the folder is not
 * given or does not exist): the manifest the pages read, and the files to
 * copy into the build. Throws when `media.json` gives a file another hash.
 */
export function readToolMedia(
  folder: string | undefined,
  tools: readonly string[],
): { manifest: MediaManifest; copies: MediaCopy[] } {
  if (!folder || !existsSync(folder)) return { manifest: {}, copies: [] };
  const list: unknown = existsSync(join(folder, 'media.json'))
    ? JSON.parse(readFileSync(join(folder, 'media.json'), 'utf8'))
    : null;
  const listed = hashesIn(list);
  const lengths = secondsIn(list);
  const found: Found[] = [];
  for (const path of filesUnder(folder).sort()) {
    const [first, ...rest] = path.split('/');
    if (rest.length === 1 && tools.includes(first)) {
      const parsed = parseMediaName(first, rest[0], path);
      if (parsed) found.push(parsed);
    } else if (rest.length === 0) {
      const tool = tools.find(id => first.startsWith(`${id}.`));
      const parsed = tool ? parseMediaName(tool, first.slice(tool.length + 1), path) : null;
      if (parsed) found.push(parsed);
    }
  }

  const copies: MediaCopy[] = [];
  const publish = (file: Found, stem: string): MediaFile => {
    const from = join(folder, ...file.path.split('/'));
    const bytes = readFileSync(from);
    const sha = createHash('sha256').update(bytes).digest('hex');
    const expected = listed.get(file.path) ?? listed.get(relative(folder, from).split(sep).join('/'));
    if (expected && expected !== sha) {
      throw new Error(`${file.path}: its sha256 is ${sha}, media.json says ${expected}`);
    }
    const to = `media/tools/${file.tool}/${stem}.${sha.slice(0, 10)}.${file.ext}`;
    copies.push({ from, to });
    return { url: `/${to}`, bytes: statSync(from).size, sha256: sha };
  };

  const manifest: Record<
    string,
    { videos: Record<string, Record<string, ToolVideo>>; shots: Record<string, Record<string, MediaFile>> }
  > = {};
  const of = (tool: string) => (manifest[tool] ??= { videos: {}, shots: {} });
  // A video first, then its subtitles and poster: neither is published without the video.
  for (const file of found.filter(f => f.kind === 'mp4')) {
    const videos = (of(file.tool).videos[file.name] ??= {});
    const stem = `${file.name || 'demo'}.${file.locale}`;
    const vtt = found.find(
      f => f.kind === 'vtt' && f.tool === file.tool && f.name === file.name && f.locale === file.locale,
    );
    const poster = found.find(
      f => f.kind === 'poster' && f.tool === file.tool && f.name === file.name && f.locale === file.locale,
    );
    const seconds = lengths.get(file.path);
    videos[file.locale] = {
      mp4: publish(file, stem),
      ...(seconds !== undefined ? { seconds } : {}),
      ...(vtt ? { vtt: publish(vtt, stem) } : {}),
      ...(poster ? { poster: publish(poster, `${stem}.poster`) } : {}),
    };
  }
  for (const file of found.filter(f => f.kind === 'shot' && f.theme === 'light')) {
    (of(file.tool).shots[file.name] ??= {})[file.locale] = publish(file, `${file.name}.${file.locale}`);
  }
  return { manifest, copies };
}

/** A tool's video of a tour in a locale: the tour's own, else the demo's when the tour is the page's demo. */
export function videoOf(
  media: ToolMedia | undefined,
  tour: string,
  locale: string,
  demo: string | undefined,
): ToolVideo | undefined {
  return media?.videos[tour]?.[locale] ?? (tour === demo ? media?.videos['']?.[locale] : undefined);
}

/**
 * The media host of the tool pages' videos, posters and pictures: the R2
 * bucket `devtab-dev-media` behind its custom domain, the promo films' host
 * too (src/lib/promoVideo.ts). A file published at `/media/tools/<id>/<name>`
 * lives there at `tools/<id>/<name>`; nothing is ever replaced under a name.
 */
export const TOOL_MEDIA_HOST = 'https://media.devtab.dev/';

/** `tool-media/manifest.json`: what the media host and the site hold of the tool pages' media. */
export interface HostedMedia {
  readonly generator: string;
  /** The media host the addresses point at (`TOOL_MEDIA_HOST`). */
  readonly host: string;
  /** The films' build, as the folder's `media.json` gives it. */
  readonly from: { readonly version: string | null; readonly commit: string | null };
  readonly tools: MediaManifest;
}

export const HOSTED_GENERATOR = 'devtab tool-media v1 (script/tool-media-sync.ts)';

/** Whether a published file stays on the site rather than going to the media host: the subtitles. */
export const staysOnSite = (url: string): boolean => url.endsWith('.vtt');

/** A manifest read from a folder, its addresses moved to the media host but for those that stay on the site. */
export function hostedManifest(manifest: MediaManifest, host: string = TOOL_MEDIA_HOST): MediaManifest {
  const move = (file: MediaFile): MediaFile =>
    staysOnSite(file.url) ? file : { ...file, url: new URL(file.url.replace(/^\/media\//, ''), host).href };
  const moveVideo = (video: ToolVideo): ToolVideo => ({
    ...video,
    mp4: move(video.mp4),
    ...(video.vtt ? { vtt: move(video.vtt) } : {}),
    ...(video.poster ? { poster: move(video.poster) } : {}),
  });
  const map = <T, U>(record: Readonly<Record<string, T>>, f: (value: T) => U): Record<string, U> =>
    Object.fromEntries(Object.entries(record).map(([key, value]) => [key, f(value)]));
  return map(manifest, media => ({
    videos: map(media.videos, byLocale => map(byLocale, moveVideo)),
    shots: map(media.shots, byLocale => map(byLocale, move)),
  }));
}

/** The committed manifest's media of the given tools (none when there is no manifest). */
export function readHostedMedia(file: string, tools: readonly string[]): MediaManifest {
  if (!existsSync(file)) return {};
  const hosted = JSON.parse(readFileSync(file, 'utf8')) as HostedMedia;
  return Object.fromEntries(Object.entries(hosted.tools).filter(([id]) => tools.includes(id)));
}
