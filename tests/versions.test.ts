/**
 * The versions, each written in one place (docs/server.md, "The versions"):
 * the companion's release in config/versions.json, which the site's download
 * links and the API's letters read; the releases of the site and of the API
 * are their tags and stand in no file. A number written a second time falls
 * behind the first one unseen: these tests find it.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { companionVersion } from '../src/lib/companion.ts';

const root = new URL('..', import.meta.url).pathname;
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const versions = JSON.parse(read('config/versions.json')) as Record<string, string>;

/** The files under `path`, itself when it is one, as paths from the root. */
const filesOf = (path: string): string[] =>
  statSync(join(root, path)).isDirectory()
    ? readdirSync(join(root, path), { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile())
        .map(entry => relative(root, join(entry.parentPath, entry.name)))
    : [path];

/**
 * A documentation page or a text of the site may say since which version something is there: that stays true when a
 * newer one comes out, so the number is written, after one of these words or before "or later" (in any of the site's
 * languages). Anything else about a version is about the current one.
 */
const SINCE =
  /\b(?:from|since|needs|before|with)(?: companion| version)? \d+\.\d+\.\d+|\d+\.\d+\.\d+ (?:or|oder|o|ou|или) /gi;
const MAY_SAY_SINCE = ['src/content/docs/', 'src/i18n/messages/'];

/** The places in `text` where `version` stands as a number of its own. */
const places = (text: string, version: string) =>
  text.match(new RegExp(`(?<![\\d.])${version.replaceAll('.', '\\.')}(?!\\.?\\d)`, 'g')) ?? [];

test('the shared versions: the companion, as three numbers, and the links take it from there', () => {
  assert.deepEqual(Object.keys(versions), ['$comment', 'companion']);
  assert.match(versions.companion ?? '', /^\d+\.\d+\.\d+$/);
  assert.equal(companionVersion, versions.companion);
});

test("the companion's version is written nowhere else", () => {
  const written = ['src', 'api/src', 'mail', 'supabase/templates', 'config', 'README.md']
    .flatMap(filesOf)
    .filter(path => path !== 'config/versions.json' && /\.(?:astro|html|json|md|rs|toml|ts)$/.test(path))
    .filter(path => {
      const text = read(path);
      const facts = MAY_SAY_SINCE.some(folder => path.startsWith(folder));
      return places(facts ? text.replace(SINCE, '') : text, companionVersion).length > 0;
    });
  assert.deepEqual(written, [], 'read config/versions.json, or name it by its placeholder, instead');
  // What the rule lets through, and what it does not.
  const left = (text: string) => places(text.replace(SINCE, ''), '1.2.3').length;
  assert.equal(
    left('Needs companion 1.2.3. From version 1.2.3 it does; not since companion 1.2.3; with 1.2.3 too.'),
    0,
  );
  assert.equal(left('It must be version 1.2.3 or later. Нужна версия 1.2.3 или новее. Ab 1.2.3 oder neuer.'), 0);
  assert.equal(left('The latest is 1.2.3: devtab-1.2.3-macos-arm64.tar.gz.'), 2);
  assert.equal(left('11.2.3, 1.2.34 and 1.2.3.4 are other numbers.'), 0);
});

test('a letter writes no version by hand', () => {
  const letters = [...filesOf('mail/listmonk'), ...filesOf('supabase/templates')];
  assert.ok(letters.length > 60, `${letters.length} letters`);
  for (const path of letters) assert.deepEqual(read(path).match(/\bv?\d+\.\d+\.\d+\b/g), null, path);
});

test("the releases of the site and of the API are their tags: the manifests name none, and the API's image is told", () => {
  assert.equal((JSON.parse(read('package.json')) as { version: string }).version, '0.0.0');
  assert.match(read('api/Cargo.toml'), /^version = "0\.0\.0"$/m);
  // Without these the binary, its letters and their headers would say `dev`.
  const workflow = read('.github/workflows/api-image.yml');
  assert.match(workflow, /^ +DEVTAB_BUILD_VERSION=\$\{\{ steps\.version\.outputs\.version \}\}$/m);
  assert.match(workflow, /^ +DEVTAB_BUILD_SHA=\$\{\{ github\.sha \}\}$/m);
  // The API's image is built from the folders its Dockerfile names: the shared file is in one of them.
  assert.match(read('api/Dockerfile'), /^COPY config \.\/config$/m);
  for (const name of ['DEVTAB_BUILD_VERSION', 'DEVTAB_BUILD_SHA']) {
    assert.match(read('api/Dockerfile'), new RegExp(`^ARG ${name}=dev$`, 'm'));
    assert.ok(read('api/src/versions.rs').includes(`option_env!("${name}")`));
  }
});
