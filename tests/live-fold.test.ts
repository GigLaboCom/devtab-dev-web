/**
 * Hide and show, Collapse (docs/live-tools.md, «Скрыть и показать»): the theme's
 * script in <head> folds a live box before the first paint only on a page
 * folded in this tab, and lives through junk in the storage; Text Diff's page
 * and the scratches page, in every language, carry «Hide» beside the heading
 * and the strip in the box, both naming the box they fold, and no other tool
 * page does; every live tool's bar over the window says «Collapse», not
 * «Close». Read from the drafts' build (`dist-drafts/`), where every tool
 * page is.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { locales, type Locale } from '../src/i18n/config.ts';
import { themeScript } from '../src/lib/themeScript.ts';
import { pages } from '../src/lib/pages.ts';
import { catalogues, pathOf } from './seo.ts';

const root = new URL('../', import.meta.url).pathname;
const dist = join(root, 'dist-drafts/client');
const htmlAt = (locale: Locale, path: string) => readFileSync(join(dist, pathOf(locale, path), 'index.html'), 'utf8');

/** Runs the theme's script against a page at `pathname` whose tab keeps `folded` (the raw sessionStorage value). */
const foldedOnLoad = (pathname: string, folded: string | null): boolean => {
  const attributes = new Map<string, string>();
  const storage = (value: string | null) => ({ getItem: () => value, setItem() {}, removeItem() {} });
  const document = {
    documentElement: {
      setAttribute: (name: string, value: string) => attributes.set(name, value),
      removeAttribute: (name: string) => attributes.delete(name),
    },
    addEventListener() {},
    querySelectorAll: () => [],
  };
  new Function('document', 'localStorage', 'sessionStorage', 'location', 'addEventListener', themeScript)(
    document,
    storage(null),
    storage(folded),
    { pathname },
    () => {},
  );
  return attributes.has('data-live-folded');
};

test('the head folds a live box only on a page folded in this tab, and lives through junk', () => {
  const list = JSON.stringify(['/scratches/', '/ru/tools/compare-code/']);
  assert.equal(foldedOnLoad('/scratches/', list), true);
  assert.equal(foldedOnLoad('/ru/tools/compare-code/', list), true);
  assert.equal(foldedOnLoad('/tools/compare-code/', list), false, 'another language is another page');
  assert.equal(foldedOnLoad('/scratches/', null), false);
  assert.equal(foldedOnLoad('/scratches/', '{'), false, 'not JSON');
  assert.equal(foldedOnLoad('/scratches/', '"/scratches/"'), false, 'not a list');
});

const foldable = [
  { path: 'tools/compare-code/', box: 'try-box' },
  { path: pages.scratches.path, box: 'scratches-box' },
];

test('Text Diff and the scratches fold, in every language: «Hide» and the strip name their box', () => {
  for (const { path, box } of foldable)
    for (const locale of locales) {
      const html = htmlAt(locale, path);
      const where = `${locale} ${path}`;
      const t = catalogues[locale].tools.live;
      assert.match(html, /<section[^>]* data-live-foldable/, `${where}: the section`);
      assert.match(html, new RegExp(`<div[^>]* id="${box}"[^>]* data-live-box`), `${where}: the box`);
      const fold = /<button[^>]* data-live-fold [^>]*>/.exec(html)?.[0] ?? '';
      assert.ok(fold.includes(`aria-controls="${box}"`) && fold.includes('aria-expanded="true"'), `${where}: «Hide»`);
      assert.ok(fold.includes(' hidden'), `${where}: «Hide» waits for the script`);
      const strip = /<button[^>]* data-live-strip [^>]*>/.exec(html)?.[0] ?? '';
      assert.ok(strip.includes(`aria-controls="${box}"`) && strip.includes('aria-expanded="false"'), `${where}: strip`);
      assert.ok(html.includes(t.fold) && html.includes(t.unfold), `${where}: the words`);
    }
});

test('no other tool page folds; every live bar says «Collapse», never «Close»', () => {
  for (const locale of locales) {
    const t = catalogues[locale].tools.live;
    const json = htmlAt(locale, 'tools/json/');
    assert.doesNotMatch(json, /data-live-foldable|data-live-fold\b|data-live-strip/, `${locale}: JSON does not fold`);
    for (const html of [json, htmlAt(locale, 'tools/compare-code/')]) {
      assert.match(html, /<button[^>]* data-live-collapse [^>]*aria-keyshortcuts="Escape"/, `${locale}: Collapse`);
      assert.ok(html.includes(t.collapse) && html.includes(t.collapseHint), `${locale}: words`);
      assert.doesNotMatch(html, /data-live-close/, `${locale}: no Close`);
    }
  }
});
