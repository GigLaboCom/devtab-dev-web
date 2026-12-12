/**
 * The extension's live tools — the tools' own code, built for a web page —
 * brought to the site with their checksums, as script/tool-docs-sync.ts
 * brings the tools' documentation: nothing is imported from the extension's
 * repository at build or test time, these copies are all there is,
 * refreshed by hand with this script (docs/live-tools.md).
 *
 *   node script/tool-web-sync.ts <path to a clone of the extension>
 *       runs the clone's `scripts/tool-web.mjs --out=<a temporary folder>`
 *       (it writes nowhere else) and takes what it wrote
 *   node script/tool-web-sync.ts --from=<folder>
 *       takes a bundle already written (the clone's packages/tools/web/out)
 *   node script/tool-web-sync.ts --check
 *       compares the copies with their records; exit 1 on a difference
 *
 * What it writes:
 *
 * - `public/live/`: the bundle as it was built, byte for byte — the entry
 *   (`live-<hash>.js`), the chunks of each tool and of each language of its
 *   words, the workers, the stylesheet scoped to the tool's frame, the
 *   third-party notices (`licenses/THIRD-PARTY-NPM.txt`); the comparison of
 *   Text Diff's page (`compare-<hash>.js`, its frame's chunk and the review
 *   module's wasm, `assets/review_wasm_bg-<hash>.wasm`, ~21.8 MB) and the
 *   licences of what the wasm holds (`licenses/THIRD-PARTY-RUST.txt` and
 *   others); the scratches of their page (`scratches-<hash>.js`, the
 *   extension's scratches and their words, the same frame and wasm). Every
 *   other name
 *   carries its content's hash, so the files may be cached for good. The
 *   files of the bundle before stay one sync longer: a page opened before a
 *   deploy still loads the chunks its entry names; the one before that goes;
 * - `tool-web/manifest.json`: the bundle's manifest (the contract's number,
 *   the tools it carries, its entry and stylesheet, every file's size raw and
 *   compressed, the extension's version and commit). The site reads it
 *   (src/lib/tools/live.ts); it is not served;
 * - `tool-web/previous.json`: which files of `public/live/` are the bundle
 *   before's (its manifest's `from`, `entry` and file names);
 * - `tool-web/SOURCES.sha256`: the checksums of all of the above.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  COMPARE_CONTRACT,
  compareNeedsBeyond,
  LIVE_CONTRACT,
  SCRATCHES_CONTRACT,
  scratchesNeedsBeyond,
  type LiveManifest,
} from '../src/lib/tools/live.ts';

const root = resolve(import.meta.dirname, '..');
const served = join(root, 'public/live');
const out = join(root, 'tool-web');
const record = join(out, 'SOURCES.sha256');
const GENERATOR = /^devtab tool-web v1\b/;

/** tool-web/previous.json: the bundle before, whose files stay one sync longer. */
interface Previous {
  readonly from: LiveManifest['from'];
  readonly entry: string;
  readonly files: readonly string[];
}

const sha256 = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex');
const fail = (message: string): never => {
  console.error(`tool-web-sync: ${message}`);
  process.exit(1);
};
const files = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
        entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
      )
    : [];

/** Every file the record covers, relative to the repository, sorted. */
const recorded = (): string[] =>
  [
    ...files(served),
    ...['manifest.json', 'previous.json'].map(name => join(out, name)).filter(path => existsSync(path)),
  ]
    .map(path => relative(root, path))
    .sort();

function check(): void {
  if (!existsSync(record))
    fail('tool-web/SOURCES.sha256 is missing; run node script/tool-web-sync.ts <extension clone>');
  const lines = readFileSync(record, 'utf8').trim().split('\n');
  const listed = new Map(lines.map(line => [line.slice(66), line.slice(0, 64)]));
  const problems: string[] = [];
  for (const file of recorded()) {
    const sum = listed.get(file);
    if (!sum) problems.push(`${file} is not in SOURCES.sha256`);
    else if (sum !== sha256(readFileSync(join(root, file)))) problems.push(`${file} differs from its checksum`);
  }
  for (const file of listed.keys()) if (!recorded().includes(file)) problems.push(`${file} is recorded but missing`);
  if (problems.length > 0) fail(problems.join('\n  '));
  console.log(`tool-web-sync: ${listed.size} file(s) agree with tool-web/SOURCES.sha256`);
}

function take(from: string): void {
  const manifestPath = join(from, 'manifest.json');
  if (!existsSync(manifestPath)) fail(`no manifest.json in ${from}`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as LiveManifest;
  if (!GENERATOR.test(manifest.generator ?? '') || manifest.version !== 1)
    fail(`${manifestPath} is not a bundle of scripts/tool-web.mjs, version 1 (generator: ${manifest.generator})`);
  if (manifest.contract !== LIVE_CONTRACT)
    fail(`the bundle's contract is ${manifest.contract}; this site speaks ${LIVE_CONTRACT} (src/lib/tools/live.ts)`);
  for (const file of Object.keys(manifest.files)) {
    if (!existsSync(join(from, file))) fail(`${file} is in the manifest but not in ${from}`);
  }
  if (!manifest.files[manifest.entry] || !manifest.files[manifest.css])
    fail('the manifest lists no entry or stylesheet');
  if (manifest.compare) {
    const { compare } = manifest;
    if (compare.contract !== COMPARE_CONTRACT)
      fail(
        `the comparison's contract is ${compare.contract}; this site speaks ${COMPARE_CONTRACT} (src/lib/tools/live.ts)`,
      );
    for (const file of [compare.entry, compare.css, compare.wasm, ...compare.files, ...compare.notices])
      if (!manifest.files[file]) fail(`the comparison's ${file} is not among the bundle's files`);
    const beyond = compareNeedsBeyond(compare);
    if (beyond.length > 0)
      fail(`the comparison needs ${beyond.join(', ')} of the policy, which LIVE_NEEDS does not grant Text Diff's page`);
  }
  if (manifest.scratches) {
    const { scratches } = manifest;
    if (scratches.contract !== SCRATCHES_CONTRACT)
      fail(
        `the scratches' contract is ${scratches.contract}; this site speaks ${SCRATCHES_CONTRACT} (src/lib/tools/live.ts)`,
      );
    for (const file of [scratches.entry, scratches.css, scratches.wasm, ...scratches.files, ...scratches.notices])
      if (!manifest.files[file]) fail(`the scratches' ${file} is not among the bundle's files`);
    if (manifest.compare && scratches.wasm !== manifest.compare.wasm)
      fail(
        `the scratches load ${scratches.wasm}, not the comparison's ${manifest.compare.wasm}: two caches of one editor`,
      );
    if (!/^[a-z][a-z0-9-]*$/.test(scratches.database)) fail(`the scratches' database is named "${scratches.database}"`);
    const beyond = scratchesNeedsBeyond(scratches);
    if (beyond.length > 0)
      fail(`the scratches need ${beyond.join(', ')} of the policy, which SCRATCHES_NEEDS does not grant their page`);
  }

  // The bundle before stays with the new one; anything older goes. It is the manifest now in tool-web/, unless that is
  // the same bundle again (the same entry): then the one before stays the one in tool-web/previous.json.
  const read = <T>(path: string): T | undefined =>
    existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T) : undefined;
  const current = read<LiveManifest>(join(out, 'manifest.json'));
  const previous: Previous | undefined =
    current && current.entry !== manifest.entry
      ? { from: current.from, entry: current.entry, files: Object.keys(current.files).sort() }
      : read<Previous>(join(out, 'previous.json'));
  const keep = new Set([...Object.keys(manifest.files), ...(previous?.files ?? [])]);
  for (const path of files(served)) if (!keep.has(relative(served, path))) rmSync(path);
  for (const file of Object.keys(manifest.files)) {
    mkdirSync(dirname(join(served, file)), { recursive: true });
    cpSync(join(from, file), join(served, file));
  }
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'manifest.json'), readFileSync(manifestPath));
  if (previous) writeFileSync(join(out, 'previous.json'), `${JSON.stringify(previous, null, 2)}\n`);
  writeFileSync(
    record,
    recorded()
      .map(file => `${sha256(readFileSync(join(root, file)))}  ${file}\n`)
      .join(''),
  );
  const gzip = Object.values(manifest.files).reduce((sum, file) => sum + file.gzip, 0);
  console.log(
    `tool-web-sync: ${manifest.tools.join(', ')} → public/live/ (${Object.keys(manifest.files).length} files, ${gzip} bytes gzip), from ${manifest.from.version} ${manifest.from.commit ?? ''}${manifest.from.dirty ? ' (dirty)' : ''}`,
  );
}

const { values, positionals } = parseArgs({
  options: { from: { type: 'string' }, check: { type: 'boolean' } },
  allowPositionals: true,
});

if (values.check) check();
else if (values.from) take(resolve(values.from));
else {
  const clone = positionals[0] ?? process.env.DEVTAB_EXTENSION_DIR;
  if (!clone) fail('give the path to a clone of the extension, or --from=<bundle folder>, or --check');
  const temporary = mkdtempSync(join(tmpdir(), 'tool-web-sync-'));
  try {
    execFileSync(process.execPath, ['scripts/tool-web.mjs', `--out=${temporary}`], {
      cwd: resolve(clone as string),
      stdio: 'inherit',
    });
    take(temporary);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
