/**
 * The live tools (docs/live-tools.md), from the sources and from the drafts'
 * build (dist-drafts/): the bundle's copies agree with their checksums and
 * its manifest with this site's contract; a page whose tool the bundle
 * carries shows the live section with its worked example as text in the
 * HTML, in every language it is written in, and links the bundle's files,
 * which the build serves; a page of a tool the bundle does not carry has
 * no such section; the steps' worked examples come from the extension's
 * tours, on the page and in its twin; the stylesheet styles nothing outside
 * the tool's frame.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { type Locale } from '../src/i18n/config.ts';
import { type ToolExport, type ToolsIndex } from '../src/lib/tools/docs.ts';
import { firstExample, LIVE_BASE, LIVE_CONTRACT, liveAssets, type LiveManifest } from '../src/lib/tools/live.ts';
import { toolPage } from '../src/lib/tools/page.ts';
import { toolPagesWith } from '../src/lib/tools/pages.ts';
import { toolTwin } from '../src/lib/tools/twin.ts';
import { text } from './html.ts';
import { catalogues, pathOf } from './seo.ts';

const root = new URL('../', import.meta.url).pathname;
const dist = join(root, 'dist-drafts/client');
const manifest = JSON.parse(readFileSync(join(root, 'tool-web/manifest.json'), 'utf8')) as LiveManifest;
const toolPages = toolPagesWith(true);
const docOf = (id: string) => JSON.parse(readFileSync(join(root, 'tool-docs/v1', `${id}.json`), 'utf8')) as ToolExport;
const index = JSON.parse(readFileSync(join(root, 'tool-docs/v1/tools.json'), 'utf8')) as ToolsIndex;
const modelOf = (id: string, locale: Locale) =>
  toolPage({ doc: docOf(id), locale, index, words: catalogues[locale].tools, pageOf: () => undefined });
const htmlOf = (locale: Locale, path: string) => readFileSync(join(dist, pathOf(locale, path), 'index.html'), 'utf8');

test('the copies of the live tools agree with tool-web/SOURCES.sha256', () => {
  const out = execFileSync(process.execPath, [join(root, 'script/tool-web-sync.ts'), '--check'], { encoding: 'utf8' });
  assert.match(out, /agree with tool-web\/SOURCES\.sha256/);
});

test('the bundle speaks this site’s contract, carries JSON, and every file it lists is served by the build', () => {
  assert.equal(manifest.contract, LIVE_CONTRACT);
  assert.ok(manifest.tools.includes('json'));
  assert.ok(manifest.files[manifest.entry] && manifest.files[manifest.css], 'the entry and the stylesheet are listed');
  for (const file of Object.keys(manifest.files)) {
    assert.ok(existsSync(join(root, 'public/live', file)), `public/live/${file}`);
    assert.ok(existsSync(join(dist, 'live', file)), `the build serves /live/${file}`);
  }
  assert.deepEqual(liveAssets(manifest, 'json'), {
    entry: `${LIVE_BASE}${manifest.entry}`,
    css: `${LIVE_BASE}${manifest.css}`,
  });
  assert.equal(liveAssets(manifest, 'no-such-tool'), undefined);
  assert.throws(() => liveAssets({ ...manifest, contract: LIVE_CONTRACT + 1 }, 'json'), /contract/);
});

/** A selector list split at its own commas: not inside parentheses, not escaped (`.max-h-\\[min\\(a\\,b\\)\\]`). */
function selectorList(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (c === '\\') i++;
    else if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ',' && depth === 0) {
      parts.push(list.slice(start, i));
      start = i + 1;
    }
  }
  return [...parts, list.slice(start)];
}

test('the stylesheet styles nothing outside the tool’s frame and names no face', () => {
  const css = readFileSync(join(root, 'public/live', manifest.css), 'utf8');
  const selectors = [...css.replace(/@property[^{]+\{[^}]*\}/g, '').matchAll(/(?:^|[{};])([^{};@]+)\{/g)]
    .flatMap(([, list]) => selectorList(list))
    .map(selector => selector.trim())
    .filter(selector => selector && !/^(?:from|to|\d+%)$/.test(selector));
  assert.ok(selectors.length > 100);
  for (const selector of selectors) assert.match(selector, /^\.dt-live(?:[\s[]|$)/, selector);
  assert.doesNotMatch(css, /@font-face|--font-sans:|--font-mono:/);
});

test('a page whose tool the bundle carries shows it live, starting from its worked example, in every language', () => {
  const page = toolPages.find(entry => entry.id === 'json');
  assert.ok(page);
  for (const locale of page.locales) {
    const html = htmlOf(locale, page.path);
    const island = /<section[^>]*data-live-tool="json"[^>]*>([\s\S]*?)<\/section>/.exec(html);
    assert.ok(island, `${locale}: the live section`);
    assert.match(island[0], new RegExp(`data-live-entry="${LIVE_BASE}${manifest.entry}"`));
    assert.match(island[0], new RegExp(`data-live-css="${LIVE_BASE}${manifest.css}"`));
    assert.match(island[0], new RegExp(`data-live-locale="${locale}"`));
    const live = catalogues[locale].tools.live;
    assert.ok(text(island[1]).includes(live.heading), `${locale}: its heading`);
    const example = firstExample(modelOf('json', locale).blocks);
    assert.ok(example, `${locale}: a worked example`);
    // The example as text in the HTML: what a page read without script, a search engine or an agent sees.
    const fallback = text(island[1]);
    for (const part of [example.input, example.result]) {
      assert.ok(fallback.includes(part.label), `${locale}: ${part.label}`);
      assert.ok(fallback.includes(text(part.text)), `${locale}: the example's ${part.label}`);
    }
    // In the table of contents, before the page's own sections.
    assert.match(html, /href="#try"/, `${locale}: the table of contents names it`);
    assert.ok(html.indexOf('data-live-tool') < html.indexOf('id="how"'), `${locale}: above the text`);
  }
});

test('a page of a tool the bundle does not carry has no live section', () => {
  const page = toolPages.find(entry => !manifest.tools.includes(entry.id));
  assert.ok(page, 'a page of another tool');
  for (const locale of page.locales) assert.doesNotMatch(htmlOf(locale, page.path), /data-live-tool/);
});

test('a step’s worked example is the extension’s tour: what it pastes, and the result its run checks', () => {
  const tour = docOf('json').docs?.tour?.tours.find(t => t.id === 'main');
  const paste = tour?.steps.find(step => step.id === 'paste');
  assert.ok(paste?.text);
  const checked = paste.expect?.find(entry => entry.at === 'ui:panes.result')?.value;
  for (const [locale, input, result] of [
    ['en', 'Input', 'Result'],
    ['ru', 'Ввод', 'Результат'],
  ] as const) {
    const model = modelOf('json', locale);
    const item = model.blocks
      .flatMap(block => (block.t === 'list' ? block.items : []))
      .find(i => i.id === 'step-main-paste');
    assert.deepEqual(item?.example, {
      input: { label: docOf('json').ui[locale]?.['panes.input'] ?? input, text: paste.text, labelled: true },
      result: { label: docOf('json').ui[locale]?.['panes.result'] ?? result, text: checked, labelled: true },
    });
    // A step that only clicks shows its result alone.
    const sort = model.blocks
      .flatMap(block => (block.t === 'list' ? block.items : []))
      .find(i => i.id === 'step-main-sort');
    assert.equal(sort?.example?.input, undefined);
    assert.ok(sort?.example?.result?.text.includes('"ok": true'));
  }
});

test('the worked examples are on the page and in its twin, as code', () => {
  const page = toolPages.find(entry => entry.id === 'json');
  assert.ok(page);
  const html = htmlOf('en', page.path);
  assert.match(html, /<li id="step-main-paste">[\s\S]*?data-example[\s\S]*?<pre/);
  const model = modelOf('json', 'en');
  const twin = toolTwin({
    model,
    words: catalogues.en.tools,
    pageUrl: 'https://devtab.dev/tools/json/',
    origin: 'https://devtab.dev/',
    modified: '2026-12-12',
    others: [],
    llms: 'https://devtab.dev/llms.txt',
  });
  const example = firstExample(model.blocks);
  assert.ok(example);
  assert.ok(twin.includes(`   ${example.input.label}:\n\n   \`\`\`\n   ${example.input.text}\n   \`\`\``));
  assert.ok(twin.includes(`   ${example.result.text.split('\n').join('\n   ')}\n   \`\`\``));
});
