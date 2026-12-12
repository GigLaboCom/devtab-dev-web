/**
 * The code font and size (src/lib/codeFont.ts): the theme's script in <head>
 * sets the kept choice on <html> before the first paint, the defaults as no
 * attribute, and lives through junk in the storage and through no storage at
 * all; the stylesheet has a face and a size for every choice; every page, in
 * every language, carries the header's menu and the phone menu's, from the
 * first paint (the header never moves), shown only with script; the cookie policy lists the key; the fonts'
 * licences are served and name every font. Read from the sources and the
 * drafts' build (`dist-drafts/`).
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { locales } from '../src/i18n/config.ts';
import {
  CODE_FONT_KEY,
  codeFonts,
  codeSizes,
  defaultCodeFont,
  defaultCodeSize,
  codeChoiceOn,
  FONT_NOTICES,
  readCodeChoice,
} from '../src/lib/codeFont.ts';
import type { LiveManifest } from '../src/lib/tools/live.ts';
import { pages } from '../src/lib/pages.ts';
import { themeScript } from '../src/lib/themeScript.ts';
import { catalogues, pathOf } from './seo.ts';

const root = new URL('../', import.meta.url).pathname;
const dist = join(root, 'dist-drafts/client');
const htmlAt = (locale: string, path: string) => readFileSync(join(dist, pathOf(locale, path), 'index.html'), 'utf8');

/** Runs the head's script with `kept` under the key (or a storage that throws), and returns <html>'s attributes. */
const onLoad = (kept: string | null | Error): Map<string, string> => {
  const attributes = new Map<string, string>();
  const read = (key: string) => {
    if (kept instanceof Error) throw kept;
    return key === CODE_FONT_KEY ? kept : null;
  };
  const storage = { getItem: read, setItem() {}, removeItem() {} };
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
    storage,
    { getItem: () => null },
    { pathname: '/' },
    () => {},
  );
  return attributes;
};

const choice = (family: unknown, size: unknown) => JSON.stringify({ family, size });

test('the head sets the kept code font and size before the first paint, the defaults as no attribute', () => {
  const chosen = onLoad(choice('fira-code', 16));
  assert.equal(chosen.get('data-code-font'), 'fira-code');
  assert.equal(chosen.get('data-code-size'), '16');
  for (const font of codeFonts)
    for (const { size } of codeSizes) {
      const attributes = onLoad(choice(font.id, size));
      assert.equal(attributes.get('data-code-font'), font.id === defaultCodeFont ? undefined : font.id, font.id);
      assert.equal(attributes.get('data-code-size'), size === defaultCodeSize ? undefined : String(size), `${size}`);
    }
  const none = onLoad(null);
  assert.ok(!none.has('data-code-font') && !none.has('data-code-size'), 'nothing kept: the defaults');
});

test('the head lives through junk in the storage and through no storage, as readCodeChoice does', () => {
  const junk = [
    '{',
    '"fira-code"',
    '[]',
    'null',
    '42',
    choice('comic-sans', 14),
    choice('hack', 15),
    choice('hack', '14'),
    choice(['hack'], null),
    JSON.stringify({ size: 18 }),
    JSON.stringify({ family: 'ibm-plex-mono' }),
  ];
  for (const raw of junk) {
    const attributes = onLoad(raw);
    const read = readCodeChoice(raw);
    assert.equal(attributes.get('data-code-font') ?? defaultCodeFont, read.family, raw);
    assert.equal(Number(attributes.get('data-code-size') ?? defaultCodeSize), read.size, raw);
  }
  assert.deepEqual(readCodeChoice(choice('comic-sans', 14)), { family: defaultCodeFont, size: 14 });
  assert.deepEqual(readCodeChoice(choice('hack', 15)), { family: 'hack', size: defaultCodeSize });
  const blocked = onLoad(new Error('SecurityError'));
  assert.ok(!blocked.has('data-code-font') && !blocked.has('data-code-size'), 'no storage: the defaults');
});

test('the stylesheet has a face for every font and a size and line for every step', () => {
  const css = readFileSync(join(root, 'src/styles/global.css'), 'utf8');
  for (const font of codeFonts.filter(font => font.id !== defaultCodeFont))
    assert.match(
      css,
      new RegExp(
        `:root\\[data-code-font='${font.id}'\\] \\{\\s*--code-font: '${font.family}', var\\(--code-fallback\\);`,
      ),
      font.id,
    );
  for (const { size, leading } of codeSizes.filter(step => step.size !== defaultCodeSize))
    assert.match(
      css,
      new RegExp(
        `:root\\[data-code-size='${size}'\\] \\{\\s*--code-size: ${size / 16}rem;\\s*--code-leading: ${leading / 16}rem;`,
      ),
      `${size}`,
    );
  assert.match(css, /@media \(scripting: none\) \{\s*#theme-switch,\s*\[data-code-font-menu\] \{\s*display: none;/);
  const base = codeSizes.find(step => step.size === defaultCodeSize);
  assert.match(
    css,
    new RegExp(`--code-size: ${defaultCodeSize / 16}rem;\\s*--code-leading: ${(base?.leading ?? 0) / 16}rem;`),
  );
});

test('every page, in every language, carries the code font menus, shown only with script', () => {
  for (const locale of locales)
    for (const path of ['', pages.scratches.path, 'tools/json/']) {
      const html = htmlAt(locale, path);
      const where = `${locale} /${path}`;
      const t = catalogues[locale].site.codeFont;
      const bar = /<details[^>]* data-code-font-menu[^>]*>/.exec(html)?.[0] ?? '';
      assert.ok(bar && !bar.includes(' hidden'), `${where}: the header's menu, there from the first paint`);
      assert.ok(html.includes(`aria-label="${t.label}"`), `${where}: «${t.label}»`);
      for (const font of codeFonts) {
        assert.ok(html.includes(`data-code-family="${font.id}"`), `${where}: ${font.id}`);
        assert.ok(html.includes(`<option value="${font.id}"`), `${where}: ${font.id} in the phone menu`);
      }
      assert.equal(html.match(/data-code-size-step="1"/g)?.length, 2, `${where}: larger, in both menus`);
      assert.equal(html.match(/<div data-code-font-menu/g)?.length, 1, `${where}: the phone menu's`);
      assert.ok(html.includes(t.reset), `${where}: «${t.reset}»`);
    }
});

test('the cookie policy lists the key, in every language', () => {
  for (const locale of locales) {
    assert.equal(catalogues[locale].pages.cookies.items.codeFont.name, CODE_FONT_KEY);
    assert.ok(htmlAt(locale, pages.cookies.path).includes(CODE_FONT_KEY), locale);
  }
});

test('the fonts’ licences are served and name every font; the footer links them', () => {
  const notices = readFileSync(join(dist, FONT_NOTICES), 'utf8');
  for (const font of codeFonts) assert.ok(notices.includes(`\n${font.name} (`), font.name);
  assert.match(notices, /SIL OPEN FONT LICENSE Version 1\.1/);
  assert.match(notices, /BITSTREAM VERA LICENSE/);
  for (const locale of locales) assert.ok(htmlAt(locale, '').includes(`href="${FONT_NOTICES}"`), locale);
});

test('the editors are handed the choice on <html>, none with the defaults; the bundle carries every font', () => {
  const on = (attributes: Record<string, string>) => codeChoiceOn({ getAttribute: name => attributes[name] ?? null });
  assert.equal(on({}), null);
  assert.equal(on({ 'data-code-font': 'comic-sans', 'data-code-size': '15' }), null, 'junk: the defaults');
  assert.deepEqual(on({ 'data-code-font': 'hack' }), { family: 'hack', size: defaultCodeSize });
  assert.deepEqual(on({ 'data-code-size': '18' }), { family: defaultCodeFont, size: 18 });
  const manifest = JSON.parse(readFileSync(join(root, 'tool-web/manifest.json'), 'utf8')) as LiveManifest;
  const bundle = manifest.codeFonts;
  assert.ok(bundle, 'the bundle names its code fonts');
  assert.deepEqual(
    bundle.fonts.map(font => font.id),
    codeFonts.map(font => font.id),
    'the same fonts, in the same order',
  );
  for (const { size } of codeSizes) assert.ok(size >= bundle.size.min && size <= bundle.size.max, `${size}`);
  for (const font of bundle.fonts)
    assert.ok(readFileSync(join(root, 'public/live', font.file)).length > 50_000, font.file);
});
