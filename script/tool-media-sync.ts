/**
 * The tool pages' videos, posters and pictures, put on the media host, and
 * their subtitles brought to the site, from the folder the extension's films
 * are rendered into (its `scripts/tool-docs/media/render.mjs`, with its
 * `media.json`; docs/pages.md, "Tool pages"). A build without
 * `DEVTAB_TOOL_MEDIA` reads what this writes (src/lib/tools/media.ts).
 *
 *   node script/tool-media-sync.ts --from=<folder of the films> [--profile=devtab-r2] [--bucket=devtab-dev-media]
 *       checks every file against `media.json`, uploads to the bucket those
 *       it does not hold yet (`aws s3 cp`, the endpoint in the AWS profile;
 *       no key is ever written here), asks the host for every address, then
 *       writes the subtitles and the manifest
 *   node script/tool-media-sync.ts --check
 *       the manifest against the subtitles in git and the tool pages: every
 *       page that shows a video has one in its language (pnpm test does it)
 *   node script/tool-media-sync.ts --check --remote
 *       and every address on the media host answers 200 with its type and size
 *
 * What it writes:
 *
 * - on the media host, `tools/<id>/<name>`: every video, poster and picture
 *   of a step under the name the folder's reading gives it (its content's
 *   hash in it), sent once with its type and `Cache-Control: public,
 *   max-age=31536000, immutable`. Nothing there is replaced or deleted: an
 *   older file stays for a page cached before a deploy;
 * - `public/media/tools/<id>/<name>.vtt`: the subtitles, served by the site
 *   (a `<track>` from another host would need CORS there); those no longer
 *   listed are removed;
 * - `tool-media/manifest.json`: the addresses, sizes and SHA-256 of all of
 *   them by tool, tour and language, and the films' build.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { exportCode, type ToolExport } from '../src/lib/tools/docs.ts';
import {
  HOSTED_GENERATOR,
  hostedManifest,
  readToolMedia,
  staysOnSite,
  TOOL_MEDIA_HOST,
  videoOf,
  type HostedMedia,
  type MediaFile,
  type MediaManifest,
} from '../src/lib/tools/media.ts';
import { toolPagesWith } from '../src/lib/tools/pages.ts';
import { extOf, files, hostProblems, send, sha256, TYPES } from './lib/media-host.ts';

const root = resolve(import.meta.dirname, '..');
const manifestFile = join(root, 'tool-media/manifest.json');
const served = join(root, 'public/media/tools');

const fail = (message: string): never => {
  console.error(`tool-media-sync: ${message}`);
  process.exit(1);
};

/** Every file of a manifest, with its tool and what it is (for the messages). */
function listed(tools: MediaManifest): { tool: string; what: string; file: MediaFile }[] {
  return Object.entries(tools).flatMap(([tool, media]) => [
    ...Object.entries(media.videos).flatMap(([tour, byLocale]) =>
      Object.entries(byLocale).flatMap(([locale, video]) =>
        [
          ['mp4', video.mp4],
          ['vtt', video.vtt],
          ['poster', video.poster],
        ].flatMap(([kind, file]) =>
          file ? [{ tool, what: `${tool} ${tour || 'demo'} ${locale} ${kind}`, file: file as MediaFile }] : [],
        ),
      ),
    ),
    ...Object.entries(media.shots).flatMap(([shot, byLocale]) =>
      Object.entries(byLocale).map(([locale, file]) => ({ tool, what: `${tool} shot ${shot} ${locale}`, file })),
    ),
  ]);
}

/** The tool pages that show a video, by tool and language: the tour each one shows. */
function pagesWithVideo(): { tool: string; locale: string; tour: string }[] {
  return toolPagesWith(true).flatMap(page => {
    const doc = JSON.parse(readFileSync(join(root, 'tool-docs/v1', `${page.id}.json`), 'utf8')) as ToolExport;
    return page.locales.flatMap(locale => {
      const own = doc.docs?.pages[exportCode(locale)];
      const demo = own?.front.params.demo;
      return demo && own.body.includes('{{media.demo}}') ? [{ tool: page.id, locale, tour: demo.tour }] : [];
    });
  });
}

/** What is wrong with the manifest against the subtitles in git and the tool pages, one line per problem. */
function problems(hosted: HostedMedia): string[] {
  const found: string[] = [];
  if (hosted.generator !== HOSTED_GENERATOR) found.push(`generator ${hosted.generator}, not ${HOSTED_GENERATOR}`);
  if (hosted.host !== TOOL_MEDIA_HOST) found.push(`host ${hosted.host}, not ${TOOL_MEDIA_HOST}`);
  const ids = new Set(toolPagesWith(true).map(page => page.id));
  for (const tool of Object.keys(hosted.tools)) if (!ids.has(tool)) found.push(`${tool}: no such tool page`);
  const kept = new Set<string>();
  for (const { tool, what, file } of listed(hosted.tools)) {
    const ext = extOf(file.url);
    const name = file.url.split('/').pop() ?? '';
    if (!Number.isInteger(file.bytes) || file.bytes <= 0) found.push(`${what}: ${file.bytes} bytes`);
    if (!/^[0-9a-f]{64}$/.test(file.sha256 ?? '')) found.push(`${what}: no sha256`);
    else if (!name.includes(`.${file.sha256?.slice(0, 10)}.`)) found.push(`${what}: ${name} does not carry its hash`);
    if (!TYPES[ext]) found.push(`${what}: an unknown type .${ext}`);
    if (staysOnSite(file.url)) {
      if (!file.url.startsWith(`/media/tools/${tool}/`)) found.push(`${what}: ${file.url} is not the site's`);
      const path = join(root, 'public', file.url);
      kept.add(relative(served, path));
      if (!existsSync(path)) found.push(`${what}: public${file.url} is missing`);
      else {
        const bytes = readFileSync(path);
        if (bytes.length !== file.bytes || sha256(bytes) !== file.sha256)
          found.push(`${what}: public${file.url} differs from the manifest`);
      }
    } else if (!file.url.startsWith(`${hosted.host}tools/${tool}/`)) {
      found.push(`${what}: ${file.url} is not on ${hosted.host}tools/${tool}/`);
    }
  }
  for (const stray of files(served))
    if (!kept.has(stray)) found.push(`public/media/tools/${stray}: not in the manifest`);
  for (const { tool, locale, tour } of pagesWithVideo()) {
    const video = videoOf(hosted.tools[tool], tour, locale, tour);
    if (!video) found.push(`${tool} ${locale}: the page shows the tour ${tour}, the manifest has no video of it`);
    else if (!video.vtt || !video.poster) found.push(`${tool} ${locale}: the video has no subtitles or no poster`);
  }
  return found;
}

/** What the media host answers for each of its files that is not as listed. */
async function remoteProblems(hosted: HostedMedia): Promise<{ checked: number; found: string[] }> {
  const remote = listed(hosted.tools).filter(({ file }) => !staysOnSite(file.url));
  return { checked: remote.length, found: await hostProblems(remote) };
}

const { values } = parseArgs({
  options: {
    from: { type: 'string' },
    check: { type: 'boolean', default: false },
    remote: { type: 'boolean', default: false },
    profile: { type: 'string', default: 'devtab-r2' },
    bucket: { type: 'string', default: 'devtab-dev-media' },
  },
});

if (values.check) {
  if (!existsSync(manifestFile)) fail('no tool-media/manifest.json');
  const hosted = JSON.parse(readFileSync(manifestFile, 'utf8')) as HostedMedia;
  const found = problems(hosted);
  let checked = 0;
  if (values.remote) {
    const remote = await remoteProblems(hosted);
    checked = remote.checked;
    found.push(...remote.found);
  }
  if (found.length > 0) fail(`\n  ${found.join('\n  ')}`);
  const count = listed(hosted.tools).length;
  console.log(
    `tool-media/manifest.json: ${count} files of ${Object.keys(hosted.tools).length} tools agree with the subtitles in git and cover every tool page with a video` +
      (values.remote ? `; the media host answers for all ${checked} of its files` : ''),
  );
  process.exit(0);
}

if (!values.from) fail('give --from=<folder of the films>, or --check');
const folder = resolve(values.from as string);
if (!existsSync(join(folder, 'media.json'))) fail(`${folder} has no media.json`);
const list = JSON.parse(readFileSync(join(folder, 'media.json'), 'utf8')) as {
  build?: { version?: string; commit?: string };
};
// Every file of the folder, checked against media.json (a file that differs stops here), and where it goes.
const { manifest, copies } = readToolMedia(
  folder,
  toolPagesWith(true).map(page => page.id),
);
const hosted: HostedMedia = {
  generator: HOSTED_GENERATOR,
  host: TOOL_MEDIA_HOST,
  from: { version: list.build?.version ?? null, commit: list.build?.commit ?? null },
  tools: hostedManifest(manifest),
};

const { sent, bytes: sentBytes } = send(
  copies.filter(copy => !staysOnSite(copy.to)).map(copy => ({ from: copy.from, key: copy.to.replace(/^media\//, '') })),
  { profile: values.profile as string, bucket: values.bucket as string, prefix: 'tools/' },
  message => console.log(`tool-media-sync: ${message}`),
);

// Every address answers as listed before the site relies on it.
const remote = await remoteProblems(hosted);
if (remote.found.length > 0) fail(`the media host:\n  ${remote.found.join('\n  ')}`);

// The subtitles, the site's own; those of an earlier sync go.
rmSync(served, { recursive: true, force: true });
for (const copy of copies.filter(copy => staysOnSite(copy.to))) {
  const to = join(root, 'public', copy.to);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(copy.from, to);
}
mkdirSync(dirname(manifestFile), { recursive: true });
writeFileSync(manifestFile, `${JSON.stringify(hosted, null, 2)}\n`);

const left = problems(hosted);
console.log(
  `tool-media-sync: ${sent} file(s) sent (${(sentBytes / 1024 / 1024).toFixed(1)} MiB), ${remote.checked} on the host checked, ` +
    `${copies.filter(copy => staysOnSite(copy.to)).length} subtitles in public/media/tools/, tool-media/manifest.json written` +
    (left.length ? `\n  not covered yet:\n  ${left.join('\n  ')}` : ''),
);
