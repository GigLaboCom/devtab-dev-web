/**
 * The media host as the sync scripts use it (script/tool-media-sync.ts,
 * script/manual-media-sync.ts): what it answers for a file, and sending it
 * the files it does not hold. A file's name carries its content's hash, so
 * it is sent once, with its type and a year of caching, and never replaced or
 * deleted: an older one stays for a page cached before a deploy.
 *
 * The bucket's keys are in the AWS profile a script is given, never here.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

export const TYPES: Readonly<Record<string, string>> = {
  mp4: 'video/mp4',
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  vtt: 'text/vtt',
};
export const CACHE = 'public, max-age=31536000, immutable';

export const sha256 = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');
export const extOf = (url: string): string => url.split('.').pop()?.toLowerCase() ?? '';

/** Every file under a folder, by its path in it. */
export const files = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
        entry.isDirectory()
          ? files(join(dir, entry.name)).map(inner => `${entry.name}/${inner}`)
          : entry.isFile()
            ? [entry.name]
            : [],
      )
    : [];

/** A file the host is to have: what it is (for the messages), its address and its size. */
export interface HostFile {
  readonly what: string;
  readonly file: { readonly url: string; readonly bytes: number };
}

/** What the host answers for each file that is not as listed; `ask` limits how many at once. */
export async function hostProblems(wanted: readonly HostFile[], ask = 8): Promise<string[]> {
  const found: string[] = [];
  let next = 0;
  const worker = async () => {
    while (next < wanted.length) {
      const { what, file } = wanted[next++];
      const response = await fetch(file.url, { method: 'HEAD' });
      const type = response.headers.get('content-type');
      const length = Number(response.headers.get('content-length'));
      if (response.status !== 200) found.push(`${what}: ${file.url} answers ${response.status}`);
      else if (type !== TYPES[extOf(file.url)]) found.push(`${what}: ${file.url} is ${type}`);
      else if (length !== file.bytes) found.push(`${what}: ${file.url} has ${length} bytes, not ${file.bytes}`);
      else if (response.headers.get('cache-control') !== CACHE)
        found.push(`${what}: ${file.url} is cached as ${response.headers.get('cache-control')}`);
    }
  };
  await Promise.all(Array.from({ length: ask }, worker));
  return found;
}

/** A file to send: where it is, and its key in the bucket. */
export interface Upload {
  readonly from: string;
  readonly key: string;
}

/**
 * Sends the files the bucket does not hold yet under `prefix` (`tools/`).
 * One it holds with another size stops everything: a name with a hash cannot
 * change its content.
 */
export function send(
  uploads: readonly Upload[],
  target: { profile: string; bucket: string; prefix: string },
  say: (message: string) => void,
): { sent: number; bytes: number } {
  const aws = (...args: string[]) =>
    execFileSync('aws', ['--profile', target.profile, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const listing = aws(
    's3api',
    'list-objects-v2',
    '--bucket',
    target.bucket,
    '--prefix',
    target.prefix,
    '--query',
    'Contents[].[Key,Size]',
    '--output',
    'json',
  );
  const held = new Map((JSON.parse(listing.trim() || 'null') as [string, number][] | null) ?? []);
  const stage = mkdtempSync(join(tmpdir(), 'media-host-'));
  let sent = 0;
  let bytes = 0;
  try {
    const types = new Set<string>();
    for (const { from, key } of uploads) {
      const { size } = statSync(from);
      if (held.has(key)) {
        if (held.get(key) !== size) throw new Error(`${key}: the bucket holds ${held.get(key)} bytes, not ${size}`);
        continue;
      }
      mkdirSync(dirname(join(stage, key)), { recursive: true });
      symlinkSync(resolve(from), join(stage, key));
      types.add(extOf(key));
      sent++;
      bytes += size;
    }
    for (const ext of types) {
      const type = TYPES[ext];
      if (!type) throw new Error(`no type for .${ext}`);
      say(`sending the .${ext} files (${type})`);
      aws(
        's3',
        'cp',
        join(stage, target.prefix),
        `s3://${target.bucket}/${target.prefix}`,
        '--recursive',
        '--only-show-errors',
        '--exclude',
        '*',
        '--include',
        `*.${ext}`,
        '--content-type',
        type,
        '--cache-control',
        CACHE,
      );
    }
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  return { sent, bytes };
}
