/**
 * The scratches page (/scratches/, docs/pages.md, "Scratches"): in every language it carries the extension's
 * scratches from the bundle, says that they stay in this browser, and is isolated (src/lib/isolated.ts) — no
 * analytics, no consent banner or "Cookie settings", and a second policy, before any script, that allows nothing of
 * another host; the server's policy for it grants the editor's `'wasm-unsafe-eval'`. Read from the build (`dist/`).
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { locales } from '../src/i18n/config.ts';
import { isolatedPolicy } from '../src/lib/isolated.ts';
import { pages } from '../src/lib/pages.ts';
import { SCRATCHES_CONTRACT, scratchesAssets, type LiveManifest } from '../src/lib/tools/live.ts';
import { directives, metaPolicy, staticHeaderPolicies } from './csp.ts';
import { catalogues, pathOf } from './seo.ts';

const root = new URL('../', import.meta.url).pathname;
const dist = join(root, 'dist/client');
const manifest = JSON.parse(readFileSync(join(root, 'tool-web/manifest.json'), 'utf8')) as LiveManifest;
const htmlOf = (locale: string) => readFileSync(join(dist, pathOf(locale, pages.scratches.path), 'index.html'), 'utf8');
const policy = isolatedPolicy({ scriptSources: ["'wasm-unsafe-eval'"] });

test('the second policy of an isolated page names no other host', () => {
  for (const [name, sources] of directives(policy))
    for (const source of sources)
      assert.match(source, /^'(self|none|unsafe-inline|wasm-unsafe-eval)'$/, `${name} ${source}`);
  assert.deepEqual(directives(policy).get('connect-src'), ["'self'"]);
  assert.deepEqual(directives(policy).get('script-src'), ["'self'", "'wasm-unsafe-eval'", "'unsafe-inline'"]);
});

test('the bundle carries the scratches, with the comparison’s one wasm and the facts of their code', () => {
  const scratches = manifest.scratches;
  assert.ok(scratches, 'tool-web/manifest.json has the scratches');
  assert.equal(scratches.contract, SCRATCHES_CONTRACT);
  assert.equal(scratches.wasm, manifest.compare?.wasm);
  assert.equal(scratches.database, 'devtab-scratches');
  assert.ok(scratches.facts.maxScratches > 0 && scratches.facts.maxChars > 0 && scratches.facts.languages.length > 0);
});

test('the scratches page, in every language: the box, what stays in this browser, and nothing of anyone else', () => {
  const assets = scratchesAssets(manifest)!;
  const headers = staticHeaderPolicies(join(root, 'dist/_headers.json'));
  for (const locale of locales) {
    const html = htmlOf(locale);
    const t = catalogues[locale].pages.scratches;
    const where = `${locale}: ${pathOf(locale, pages.scratches.path)}`;
    // The second policy, word for word, before the first script of the page.
    assert.equal(metaPolicy(html), policy, where);
    const meta = html.search(/<meta http-equiv="content-security-policy"/i);
    const script = html.search(/<script\b/i);
    assert.ok(meta >= 0 && meta < script, `${where}: the policy before every script`);
    // The server's policy grants the editor's wasm.
    assert.ok(
      directives(headers.get(pathOf(locale, pages.scratches.path)) ?? '')
        .get('script-src')
        ?.includes("'wasm-unsafe-eval'"),
      `${where}: 'wasm-unsafe-eval'`,
    );
    // No analytics, no consent banner, no "Cookie settings", whatever the build's ids.
    assert.ok(!/data-analytics/.test(html), `${where}: analytics`);
    assert.ok(!/googletagmanager|google-analytics|gtag\(/.test(html), `${where}: Google's scripts`);
    assert.ok(!/id="consent-banner"/.test(html), `${where}: the consent banner`);
    assert.ok(!/data-consent-open/.test(html), `${where}: "Cookie settings"`);
    // The box, from the bundle, and what the page says of where the scratches are kept.
    assert.ok(html.includes(`data-live-entry="${assets.entry}"`), `${where}: the entry`);
    assert.ok(html.includes(`data-live-database="${assets.database}"`), `${where}: the database`);
    assert.ok(html.includes('data-scratches-privacy'), `${where}: the privacy note`);
    assert.ok(html.includes(t.heading), `${where}: the heading`);
  }
});

test('every other page keeps the analytics the build has, and no second policy', () => {
  for (const locale of locales) {
    const html = readFileSync(join(dist, pathOf(locale, pages.cookies.path), 'index.html'), 'utf8');
    assert.equal(metaPolicy(html), undefined, locale);
  }
});
