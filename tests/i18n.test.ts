/**
 * The catalogues and the templates, from the sources (no build needed):
 * every locale has every string, and no template carries text of its own.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { defaultLocale, locales, matchLocale, resolveLocale, supportedLocales } from '../src/i18n/config.ts';
import { catalogueProblems, localeProblems } from '../src/i18n/validate.ts';
import { literalText } from './astro-text.ts';

const src = new URL('../src/', import.meta.url).pathname;
const messagesDir = join(src, 'i18n/messages');

async function loadCatalogues(): Promise<Record<string, object>> {
  const catalogues: Record<string, object> = {};
  for (const file of readdirSync(messagesDir).filter(name => name.endsWith('.ts'))) {
    const module = (await import(join(messagesDir, file))) as { default: object };
    catalogues[file.slice(0, -3)] = module.default;
  }
  return catalogues;
}

function astroFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return astroFiles(path);
    return entry.name.endsWith('.astro') ? [path] : [];
  });
}

test('every locale has a catalogue with every string of the default locale', async () => {
  assert.deepEqual(catalogueProblems(await loadCatalogues(), locales, defaultLocale), []);
});

test('the implemented locales are supported ones, each once, English first', () => {
  assert.deepEqual(localeProblems(locales, Object.keys(supportedLocales)), []);
  assert.equal(Object.keys(supportedLocales).length, 55, 'Chrome has 55 locales');
  assert.deepEqual(localeProblems(['ru', 'en', 'xx', 'en'], ['en', 'ru']), [
    'the default locale is ru, not en',
    'xx: not a supported locale (src/i18n/config.ts)',
    'en: listed twice',
  ]);
});

test('a language tag from outside finds its locale, its base language, or English', () => {
  for (const locale of locales) {
    assert.equal(matchLocale(locale), locale);
    assert.equal(matchLocale(locale.replace('-', '_').toLowerCase()), locale);
  }
  assert.equal(matchLocale('ru-RU'), 'ru');
  assert.equal(matchLocale(' RU '), 'ru');
  assert.equal(matchLocale('it'), null);
  assert.equal(matchLocale(''), null);
  assert.equal(matchLocale(undefined), null);
  assert.equal(resolveLocale('it'), defaultLocale);
  assert.equal(resolveLocale('xx', 'ru'), 'ru');
});

test('the catalogue check reports a missing, an extra, an empty and a mismatched string', () => {
  const en = { a: 'A', b: { c: 'Hello, {name}', d: 'D' } };
  const xx = { a: ' ', b: { c: 'Hallo', e: 'E' } };
  assert.deepEqual(catalogueProblems({ en, xx }, ['en', 'xx', 'yy'], 'en'), [
    'yy: no catalogue (src/i18n/messages/yy.ts)',
    'xx: empty a',
    'xx: b.c has placeholders {}, en has {name}',
    'xx: missing b.d',
    'xx: b.e is not in en',
  ]);
  assert.deepEqual(catalogueProblems({ en, zz: en }, ['en'], 'en'), [
    'zz: a catalogue for a locale not in src/i18n/config.ts',
  ]);
});

test('the catalogue check reports a name every language keeps, dropped or translated', () => {
  const en = { a: 'Pro plans', b: 'A Chrome extension', c: 'For teams', d: 'DevTab.Dev Team', e: 'Pro' };
  const xx = { a: 'Planes Pro', b: 'Une extension Kromo', c: 'Für Teams', d: 'DevTab.Dev-Team', e: 'Prof' };
  assert.deepEqual(catalogueProblems({ en, xx }, ['en', 'xx'], 'en'), [
    'xx: b drops Chrome, which every language keeps',
    'xx: e drops Pro, which every language keeps',
  ]);
});

test('the catalogue check reports a translation whose passages for Firefox are not the source’s', () => {
  const en = {
    a: 'Chrome<!-- firefox --> or Firefox<!-- /firefox -->',
    b: '<!-- firefox -->Two<!-- /firefox --> words',
  };
  const xx = { a: 'Chrome oder Firefox', b: 'Worte<!-- firefox -->, zwei<!-- /firefox -->' };
  assert.deepEqual(catalogueProblems({ en, xx }, ['en', 'xx'], 'en'), [
    'xx: a marks its passages nowhere, not as en does (src/lib/firefox.ts)',
  ]);
});

test('templates carry no user-visible text of their own', () => {
  const offenders = astroFiles(src).flatMap(file =>
    literalText(readFileSync(file, 'utf8')).map(text => `${file.slice(src.length)}: ${text}`),
  );
  assert.deepEqual(offenders, [], 'move these strings into src/i18n/messages/');
});

test('the template scan finds text between tags, in markup inside expressions and in visible attributes', () => {
  const source = [
    '---',
    "const items = ['a'];",
    '---',
    '<nav aria-label="Main">',
    '  {items.map(item => (<li title={item}>Item {item}</li>))}',
    '  {items.length > 0 && <p>{items[0]}</p>}',
    '  <img alt="Logo" src="/x.svg" />',
    '</nav>',
    '<p>Hello</p>',
    '<style>p { content: "x"; }</style>',
  ].join('\n');
  assert.deepEqual(literalText(source), ['aria-label="Main"', 'Item', 'alt="Logo"', 'Hello']);
});

test('no text counts the tools exactly: it says "40+"', () => {
  const root = new URL('../', import.meta.url).pathname;
  const files = [
    ...readdirSync(messagesDir).map(name => join(messagesDir, name)),
    ...readdirSync(join(src, 'content/docs/en')).map(name => join(src, 'content/docs/en', name)),
    join(root, 'config/plans.toml'),
    join(root, 'config/plans.stripe.example.toml'),
  ];
  const exact =
    /(?<![\d.])\d{2}(?!\d|\+)[\s-]+(?:\p{L}+[\s-]+)?(?:tools?|инструмент\p{L}*|herramientas|outils|ferramentas)/giu;
  for (const file of files) {
    assert.deepEqual(readFileSync(file, 'utf8').match(exact) ?? [], [], file);
  }
});
