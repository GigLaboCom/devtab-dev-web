/**
 * The live tools (docs/live-tools.md), from the sources and from the drafts'
 * build (dist-drafts/): the bundle's copies agree with their checksums and
 * its manifest with this site's contract; a page whose tool the bundle
 * carries shows the live section with its worked example as text in the
 * HTML, in every language it is written in, and links the bundle's files,
 * which the build serves; a page of a tool the bundle does not carry has
 * no such section; the steps' worked examples come from the extension's
 * tours, on the page and in its twin; the stylesheet styles nothing outside
 * the tool's frame; what a tool needs of the policy is on its own pages and
 * on no other; every tool has the room it takes kept on its page; the
 * third-party notices are served where the pages link them. Text Diff's
 * page carries the comparison instead (the bundle's `compare`): a section
 * whose editor loads only on the visitor's press, its files served and
 * its wasm the one the bundle names, its policy what LIVE_NEEDS grants.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { type Locale } from '../src/i18n/config.ts';
import { type ToolExport, type ToolsIndex } from '../src/lib/tools/docs.ts';
import { locales } from '../src/i18n/config.ts';
import { codeSizes, defaultCodeSize } from '../src/lib/codeFont.ts';
import {
  COMPARE_CONTRACT,
  COMPARE_TOOL,
  compareAssets,
  compareNeedsBeyond,
  firstExample,
  LIVE_BASE,
  LIVE_CONTRACT,
  LIVE_NEEDS,
  LIVE_NOTICES,
  liveAssets,
  liveReplay,
  NEED_SOURCES,
  SCRATCHES_NEEDS,
  type LiveManifest,
} from '../src/lib/tools/live.ts';
import { pages } from '../src/lib/pages.ts';
import { toolPage } from '../src/lib/tools/page.ts';
import { toolPagesWith } from '../src/lib/tools/pages.ts';
import { toolTwin } from '../src/lib/tools/twin.ts';
import { directives, staticHeaderPolicies } from './csp.ts';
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

test('the bundle speaks this site’s contract, carries every tool but Text Diff, and the build serves every file', () => {
  assert.equal(manifest.contract, LIVE_CONTRACT);
  assert.deepEqual(
    [...manifest.tools].sort(),
    toolPages
      .map(page => page.id)
      .filter(id => id !== 'text-diff')
      .sort(),
  );
  assert.ok(manifest.files[manifest.entry] && manifest.files[manifest.css], 'the entry and the stylesheet are listed');
  for (const file of Object.keys(manifest.files)) {
    assert.ok(existsSync(join(root, 'public/live', file)), `public/live/${file}`);
    assert.ok(existsSync(join(dist, 'live', file)), `the build serves /live/${file}`);
  }
  for (const [tool, files] of Object.entries(manifest.pages))
    for (const file of files) assert.ok(manifest.files[file], `${tool}: ${file}`);
  assert.deepEqual(liveAssets(manifest, 'json'), {
    entry: `${LIVE_BASE}${manifest.entry}`,
    css: `${LIVE_BASE}${manifest.css}`,
    notices: LIVE_NOTICES,
    needs: [],
  });
  assert.deepEqual(liveAssets(manifest, 'hash')?.needs, ['wasm']);
  assert.equal(liveAssets(manifest, 'no-such-tool'), undefined);
  assert.throws(() => liveAssets({ ...manifest, contract: LIVE_CONTRACT + 1 }, 'json'), /contract/);
});

test('the third-party notices of the bundle are served where every page’s footer and every live tool link them', () => {
  assert.equal(`${LIVE_BASE}${manifest.notices}`, LIVE_NOTICES);
  const notices = readFileSync(join(dist, LIVE_NOTICES), 'utf8');
  for (const name of ['react', 'react-dom', '@radix-ui/react-select', 'hash-wasm'])
    assert.ok(
      notices.split('\n').some(line => line.startsWith(`* ${name} `)),
      name,
    );
  assert.ok(htmlOf('en', '').includes(`href="${LIVE_NOTICES}"`), 'the footer');
  assert.ok(htmlOf('ru', 'tools/json/').includes(`href="${LIVE_NOTICES}"`), 'the tool');
});

test('what a tool needs of the policy is on its own pages, in every language, and on no other page', () => {
  const policies = staticHeaderPolicies(join(root, 'dist-drafts/_headers.json'));
  const needed = new Map<string, string[]>();
  for (const page of toolPages)
    for (const locale of page.locales)
      needed.set(
        pathOf(locale, page.path),
        (LIVE_NEEDS[page.id] ?? []).map(need => `${NEED_SOURCES[need].directive} ${NEED_SOURCES[need].source}`),
      );
  // The scratches page asks for what its editor needs (SCRATCHES_NEEDS), in every language.
  for (const locale of locales)
    needed.set(
      pathOf(locale, pages.scratches.path),
      SCRATCHES_NEEDS.map(need => `${NEED_SOURCES[need].directive} ${NEED_SOURCES[need].source}`),
    );
  for (const [tool, needs] of Object.entries(LIVE_NEEDS)) {
    const page = toolPages.find(entry => entry.id === tool);
    assert.ok(page && (manifest.tools.includes(tool) || tool === COMPARE_TOOL), tool);
    assert.equal(page.locales.length, locales.length, `${tool}: in every language`);
    assert.ok(needs.length > 0);
  }
  let checked = 0;
  for (const [path, policy] of policies) {
    const found = directives(policy);
    const has = Object.values(NEED_SOURCES)
      .filter(({ directive, source }) => found.get(directive)?.includes(source))
      .map(({ directive, source }) => `${directive} ${source}`);
    assert.deepEqual(has.sort(), (needed.get(path) ?? []).sort(), path);
    if (has.length > 0) assert.ok(found.get(has[0].split(' ')[0])?.includes("'self'"), `${path}: still 'self'`);
    checked += 1;
  }
  assert.ok(checked > toolPages.length * 2, `${checked} pages`);
  const withNeeds = [...needed.values()].filter(list => list.length > 0).length;
  assert.equal(withNeeds, (Object.keys(LIVE_NEEDS).length + 1) * locales.length);
});

test('every live tool has the room it takes kept on its page, at each width and code size', () => {
  const css = readFileSync(join(root, 'src/styles/live-heights.css'), 'utf8');
  for (const tool of manifest.tools)
    for (const { size } of codeSizes) {
      const scope = size === defaultCodeSize ? '' : `\\[data-code-size='${size}'\\] `;
      const rules = [
        ...css.matchAll(
          new RegExp(
            `^ *${scope}\\[data-live-tool='${tool}'\\] \\[data-live-box\\] \\{ min-height: (\\d+)px; \\}$`,
            'gm',
          ),
        ),
      ];
      assert.equal(rules.length, 3, `${tool} at ${size}px: three widths`);
      for (const [, height] of rules) assert.ok(Number(height) > 100, `${tool} at ${size}px: ${height}px`);
    }
  assert.match(css, /^@media \(scripting: enabled\) \{/m);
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
  let examples = 0;
  for (const page of toolPages.filter(entry => manifest.tools.includes(entry.id))) {
    for (const locale of page.locales) {
      const where = `${page.id} (${locale})`;
      const html = htmlOf(locale, page.path);
      const island = new RegExp(`<section[^>]*data-live-tool="${page.id}"[^>]*>([\\s\\S]*?)</section>`).exec(html);
      assert.ok(island, `${where}: the live section`);
      assert.ok(island[0].includes(`data-live-entry="${LIVE_BASE}${manifest.entry}"`), where);
      assert.ok(island[0].includes(`data-live-css="${LIVE_BASE}${manifest.css}"`), where);
      assert.ok(island[0].includes(`data-live-locale="${locale}"`), where);
      const live = catalogues[locale].tools.live;
      assert.ok(text(island[1]).includes(live.heading), `${where}: its heading`);
      // The example as text in the HTML: what a page read without script, a search engine or an agent sees.
      const example = firstExample(modelOf(page.id, locale).blocks);
      const fallback = text(island[1]);
      for (const part of [example?.input, example?.result]) {
        if (!part) continue;
        assert.ok(fallback.includes(part.label), `${where}: ${part.label}`);
        assert.ok(
          fallback.includes(part.text.replace(/[ \t\n\r\f\v]+/g, ' ').trim()),
          `${where}: the example's ${part.label}`,
        );
      }
      // The steps that make it again in the live tool (src/scripts/live-tool.ts takes them from here).
      assert.equal(island[0].includes('data-live-steps='), Boolean(example?.live?.length), `${where}: its steps`);
      if (example) examples += 1;
      // In the table of contents, before the page's own sections.
      assert.match(html, /href="#try"/, `${where}: the table of contents names it`);
      const how = html.indexOf('id="how"');
      assert.ok(how < 0 || html.indexOf('data-live-tool') < how, `${where}: above the text`);
    }
  }
  assert.ok(examples > manifest.tools.length * 4, `${examples} pages start from an example`);
});

test('the comparison of Text Diff\u2019s page: its contract, its files served, its wasm, what it asks of the policy', () => {
  const compare = manifest.compare;
  assert.ok(compare, 'the bundle carries the comparison');
  assert.equal(compare.contract, COMPARE_CONTRACT);
  assert.ok(!manifest.tools.includes(COMPARE_TOOL), 'Text Diff is not mounted as a tool');
  assert.ok(compare.files.includes(compare.entry) && compare.files.includes(compare.wasm));
  assert.ok(compare.files.includes(compare.css), 'the Compare page\u2019s stylesheet is one of its files');
  assert.match(compare.css, /^compare-[\da-f]{10}\.css$/, 'the stylesheet has a hashed name');
  assert.match(compare.wasm, /^assets\/review_wasm_bg-[\w-]{8}\.wasm$/, 'the wasm has a hashed name');
  for (const file of [...compare.files, ...compare.notices]) {
    assert.ok(manifest.files[file], file);
    assert.ok(existsSync(join(dist, 'live', file)), `the build serves /live/${file}`);
  }
  // The build writes the wasm compressed beside itself (astro.config.mjs, precompressWasm) for the server to send.
  for (const suffix of ['.br', '.gz']) assert.ok(existsSync(join(dist, 'live', `${compare.wasm}${suffix}`)), suffix);
  assert.ok(compare.notices.includes('licenses/THIRD-PARTY-RUST.txt'));
  assert.deepEqual(compareNeedsBeyond(compare), []);
  assert.deepEqual(compareNeedsBeyond({ ...compare, needs: { scriptSrc: ["'unsafe-eval'"] } }), ["'unsafe-eval'"]);
  assert.deepEqual(compareNeedsBeyond({ ...compare, needs: { workerSrc: ['blob:'] } as never }), ['workerSrc']);
  const assets = compareAssets(manifest, COMPARE_TOOL);
  assert.ok(assets);
  assert.equal(assets.entry, `${LIVE_BASE}${compare.entry}`);
  assert.equal(assets.css, `${LIVE_BASE}${compare.css}`);
  assert.equal(assets.notices, `${LIVE_BASE}licenses/THIRD-PARTY-RUST.txt`);
  assert.ok(assets.bytes > 4_000_000 && assets.bytes < 8_000_000, `${assets.bytes} bytes with brotli`);
  assert.equal(compareAssets(manifest, 'json'), undefined);
  assert.throws(() => compareAssets({ ...manifest, compare: { ...compare, contract: 99 } }, COMPARE_TOOL), /contract/);
});

test('Text Diff\u2019s page offers the comparison in every language, and loads none of it by itself', () => {
  const page = toolPages.find(entry => entry.id === COMPARE_TOOL);
  if (!page) throw new Error('no page of Text Diff');
  const compare = manifest.compare!;
  for (const locale of page.locales) {
    const html = htmlOf(locale, page.path);
    const where: string = `${locale} ${page.path}`;
    assert.match(html, /<section id="try"[^>]* data-live-compare/, `${where}: the section`);
    assert.ok(
      html.includes(`data-live-entry="${LIVE_BASE}${compare.entry}"`),
      `${where}: the entry, for the script to load`,
    );
    const t = catalogues[locale].tools;
    for (const words of [t.live.heading, t.compare.open, t.compare.loading, t.compare.unsupported])
      assert.ok(text(html).includes(words), `${where}: ${words}`);
    assert.match(html, /href="#try"/, `${where}: the table of contents names it`);
    // Nothing of the editor is linked, preloaded or imported by the page itself: only the button's script loads it
    // (the entry and the Compare page's stylesheet, named for it).
    for (const file of compare.files)
      assert.equal(
        html.split(`/live/${file}"`).length - 1,
        file === compare.entry || file === compare.css ? 1 : 0,
        `${where}: ${file} is in the page only as what the button loads`,
      );
    assert.ok(html.includes(`data-live-css="${LIVE_BASE}${compare.css}"`), `${where}: the stylesheet, for the script`);
    assert.ok(!/modulepreload[^>]*\/live\//.test(html), `${where}: nothing preloaded`);
  }
  for (const other of toolPages.filter(entry => entry.id !== COMPARE_TOOL))
    assert.doesNotMatch(htmlOf(other.locales[0]!, other.path), /data-live-compare|compare-[\w-]+\.js/, other.path);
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
    const label = docOf('json').ui[locale]?.['panes.input'] ?? input;
    assert.deepEqual(item?.example, {
      input: { label, text: paste.text, labelled: true },
      result: { label: docOf('json').ui[locale]?.['panes.result'] ?? result, text: checked, labelled: true },
      // The live tool pastes it into the field of that name, as the tour did.
      live: [{ do: 'paste', at: { name: label }, text: paste.text }],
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
  assert.ok(example?.input && example.result);
  assert.ok(twin.includes(`   ${example.input.label}:\n\n   \`\`\`\n   ${example.input.text}\n   \`\`\``));
  assert.ok(twin.includes(`   ${example.result.text.split('\n').join('\n   ')}\n   \`\`\``));
});

test('the live tool makes an example again by the tour’s steps from its defaults, or does not start from it', () => {
  const words = {
    ui: { 'panes.input': 'Input', 'options.decode': 'Decode', 'table.match': 'Match {number}', plural: { one: 'x' } },
    kit: { 'copy.copy': 'Copy' },
    number: (value: number) => String(value),
  };
  const steps = [
    { id: 'open', do: 'hold', hold: 1000 },
    { id: 'mode', do: 'click', at: 'ui:options.decode' },
    { id: 'match', do: 'click', at: { at: 'ui:table.match', role: 'button', with: { number: 2 } } },
    { id: 'paste', do: 'paste', at: 'doc:input', text: 'YWRtaW4=' },
    { id: 'copy', do: 'click', at: { at: 'kit:copy.copy', in: 'doc:pane.result' } },
    { id: 'pick', do: 'choose', at: 'ui:options.decode' },
  ];
  // The still steps go; a press and a paste stay, with the names in the page's language.
  assert.deepEqual(liveReplay(steps, 3, words), [
    { do: 'click', at: { name: 'Decode' } },
    { do: 'click', at: { name: 'Match 2', role: 'button' } },
    { do: 'paste', at: { doc: 'input' }, text: 'YWRtaW4=' },
  ]);
  // A Copy button, a choice from a list, a place without a name: not on a page.
  assert.equal(liveReplay(steps, 4, words), undefined);
  assert.equal(liveReplay(steps, 5, words), undefined);
  assert.equal(liveReplay([{ id: 'p', do: 'click', at: 'ui:plural' }], 0, words), undefined);
  assert.equal(liveReplay([{ id: 'p', do: 'paste', at: 'ui:panes.input' }], 0, words), undefined);
});

test('the example in "Try it here" is one the live tool makes again, on every page', () => {
  for (const page of toolPages.filter(entry => manifest.tools.includes(entry.id))) {
    for (const locale of page.locales) {
      const example = firstExample(modelOf(page.id, locale).blocks);
      if (!example) continue;
      assert.ok(example.live && example.live.length > 0, `${page.id} (${locale})`);
      const last = example.live.at(-1);
      if (example.input)
        assert.equal(last?.text, example.input.text, `${page.id} (${locale}): the input is typed last`);
    }
  }
});
