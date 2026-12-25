/**
 * script/contract-sync against a stand-in for the extension's repository: it
 * copies from a release and never from the extension's main, the check of the
 * recorded release sees a copy edited here, and only the check of the newest
 * release sees what a later one changed. In folders of its own: nothing of
 * this repository is written, and nothing is asked of GitHub.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';

const root = new URL('..', import.meta.url).pathname;
const folder = mkdtempSync(join(tmpdir(), 'devtab-contract-sync-'));
after(() => rmSync(folder, { recursive: true, force: true }));
const site = join(folder, 'site');
const extension = join(folder, 'extension');

// Of this process's git settings none: no hook, no signature, no name of a person.
const env = {
  PATH: process.env.PATH,
  HOME: folder,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid',
  DEVTAB_EXTENSION_URL: extension,
};
const git = (...args: string[]) => execFileSync('git', ['-C', extension, ...args], { env, stdio: 'pipe' });
const sync = (...args: string[]) => {
  const { status, stdout, stderr } = spawnSync(join(site, 'script/contract-sync'), args, { env, encoding: 'utf8' });
  return { status, says: `${stdout}${stderr}` };
};
const release = (tag: string) => {
  git('add', '-A');
  git('commit', '--quiet', '--allow-empty', '-m', tag);
  git('tag', '-a', tag, '-m', tag);
};

// The site: the script and the copies as they are here.
execFileSync('git', ['init', '--quiet', site], { env });
for (const path of ['script/contract-sync', 'contract']) {
  mkdirSync(dirname(join(site, path)), { recursive: true });
  cpSync(join(root, path), join(site, path), { recursive: true });
}
// The extension: the same files in their places there, which the script names.
const script = readFileSync(join(root, 'script/contract-sync'), 'utf8');
const [licence, plans] = ['licence_v1', 'plans_v1'].map(name =>
  [...(script.split(`files_${name}=(`)[1] ?? '').split('\n)')[0].matchAll(/"([^":]+):([^"]+)"/g)].map(
    ([, source, copy]) => ({ source, copy: `contract/${name.replace('_', '-')}/${copy}` }),
  ),
);
const recorded = readFileSync(join(root, 'contract/extension-release'), 'utf8').trim();
const reader = plans.find(({ copy }) => copy.endsWith('/plansRecord.ts'))!;
execFileSync('git', ['init', '--quiet', '-b', 'main', extension], { env });
for (const { source, copy } of [...licence, ...plans]) {
  mkdirSync(dirname(join(extension, source)), { recursive: true });
  cpSync(join(root, copy), join(extension, source));
}
release(recorded);

test('the copies here are of a release, and the script names every one of them', () => {
  assert.match(recorded, /^v\d+\.\d+\.\d+$/);
  assert.equal(licence.length, 7);
  assert.equal(plans.length, 4);
  for (const args of [['--check'], ['--check-release'], ['--check-latest']]) {
    const { status, says } = sync(...args);
    assert.equal(status, 0, says);
  }
});

test("a copy edited here differs from the extension's release, its checksum brought along or not", () => {
  const copy = join(site, reader.copy);
  const before = readFileSync(copy);
  appendFileSync(copy, '// by hand\n');
  assert.equal(sync('--check').status, 1);
  const { status, says } = sync('--check-release');
  assert.equal(status, 1);
  assert.match(says, /^\+\/\/ by hand$/m);
  assert.match(says, new RegExp(`not the extension's at ${recorded}.*never edit them by hand`));
  writeFileSync(copy, before);
});

test("what is on the extension's main, or under another tag, is neither compared with nor copied", () => {
  appendFileSync(join(extension, reader.source), '// of 99.0.0\n');
  release('wasm-1234');
  assert.equal(sync('--check-latest').status, 0);
  const { status, says } = sync(extension, 'main');
  assert.equal(status, 1);
  assert.match(says, /main is not a release/);
});

test('a later release is seen by the daily check alone, which says what to run; the copying brings it', () => {
  release('v99.0.0');
  // By number, not by date or by letter.
  release('v9.0.0');
  assert.equal(sync('--check-release').status, 0);
  const daily = sync('--check-latest');
  assert.equal(daily.status, 1);
  assert.match(daily.says, /^-\/\/ of 99\.0\.0$/m);
  assert.match(
    daily.says,
    new RegExp(`the extension v99\\.0\\.0 changed .* of ${recorded}: run script/contract-sync `),
  );

  const copied = sync(extension);
  assert.equal(copied.status, 0, copied.says);
  assert.equal(readFileSync(join(site, 'contract/extension-release'), 'utf8'), 'v99.0.0\n');
  assert.match(readFileSync(join(site, reader.copy), 'utf8'), /\/\/ of 99\.0\.0\n$/);
  for (const check of ['--check', '--check-release', '--check-latest']) assert.equal(sync(check).status, 0, check);
});

test('a file the extension moved is named, and the copies stay as they were', () => {
  git('mv', reader.source, `${reader.source}.moved`);
  release('v100.0.0');
  const { status, says } = sync(extension);
  assert.equal(status, 1);
  assert.ok(says.includes(reader.source) && says.includes('if it moved, name its new place'), says);
  assert.equal(sync('--check').status, 0);
});
