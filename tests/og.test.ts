/**
 * The share cards (src/lib/og/), after `pnpm build`: every built page names
 * its card for Open Graph and X with its size, type and alternative text;
 * the card is a file of the build, a PNG of 1200 × 630 under 300 KB; the
 * build draws no card that no page shows; the server sends them with a
 * day's cache. And one card of each template against its picture in
 * tests/fixtures/og/ (after a change of the drawing, look at the new
 * pictures and keep them: `UPDATE_OG_SNAPSHOTS=1 node --test tests/og.test.ts`).
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { defaultLocale, localePath, locales, type Locale } from '../src/i18n/config.ts';
import { CARD_SIZE, CARD_TYPE, cardFile, hasOwnCard, ownCardFile, SITE_CARD_FILE } from '../src/lib/og/files.ts';
import { createRenderer, type CardSpec } from '../src/lib/og/render.ts';
import { siteUrl } from '../src/lib/site.ts';
import { startBuiltServer } from './built-server.ts';
import { ldJsonBlocks, headOf } from './seo.ts';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist/client');
const origin = new URL(siteUrl).origin;
const MAX_BYTES = 300 * 1024;

/** Width and height from a PNG's IHDR chunk. */
function pngSize(data: Buffer): [number, number] {
  assert.equal(data.subarray(1, 4).toString('latin1'), 'PNG', 'a PNG signature');
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
}

/** Every page of the build: its file, its locale and its locale-neutral path. */
function builtPages(): { file: string; locale: Locale; path: string }[] {
  const prefixes = new Map(locales.filter(l => l !== defaultLocale).map(l => [localePath(l), l]));
  const found: { file: string; locale: Locale; path: string }[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const at = join(dir, name);
      if (statSync(at).isDirectory()) {
        if (!['_astro', 'live', 'media', 'og', 'licenses'].includes(name)) walk(at);
      } else if (name === 'index.html') {
        const parts = relative(dist, dir).split('/').filter(Boolean);
        const locale = prefixes.get(parts[0] ?? '') ?? defaultLocale;
        const rest = locale === defaultLocale ? parts : parts.slice(1);
        found.push({ file: at, locale, path: rest.length ? `${rest.join('/')}/` : '' });
      }
    }
  };
  walk(dist);
  return found;
}

test('a page shows its own card, else its language’s home card; a page of no language the site’s', () => {
  assert.equal(cardFile('', 'en'), 'og/home.en.png');
  assert.equal(cardFile('tools/compare-code/', 'pt-BR'), 'og/tools/compare-code.pt-br.png');
  assert.equal(cardFile('docs/companion/install/', 'en'), 'og/docs/companion/install.en.png');
  assert.equal(cardFile('tools/', 'ru'), 'og/tools.ru.png');
  assert.equal(cardFile('terms/', 'de'), 'og/home.de.png');
  assert.equal(cardFile('pro/checkout/', 'fr'), 'og/home.fr.png');
  assert.equal(cardFile(undefined, undefined), SITE_CARD_FILE);
  for (const path of ['', 'pro/', 'scratches/', 'support/', 'tools/', 'tools/json/', 'docs/', 'docs/faq/'])
    assert.ok(hasOwnCard(path), path);
  for (const path of ['terms/', 'privacy/', 'cookies/', 'sign-in/', 'pro/manage/']) assert.ok(!hasOwnCard(path), path);
});

test('every built page names its card for Open Graph and X, a PNG of the build at 1200 × 630 under 300 KB', () => {
  const pages = builtPages();
  assert.ok(pages.length > 300, `${pages.length} pages`);
  const shown = new Set<string>();
  for (const page of pages) {
    const html = readFileSync(page.file, 'utf8');
    const head = headOf(html);
    const where = relative(dist, page.file);
    const expected = `${origin}/${cardFile(page.path, page.locale)}`;
    assert.equal(head.ogImage, expected, `${where}: og:image`);
    assert.equal(head.twitterImage, expected, `${where}: twitter:image`);
    assert.equal(head.twitterCard, 'summary_large_image', `${where}: twitter:card`);
    assert.equal(head.ogImageType, CARD_TYPE, `${where}: og:image:type`);
    assert.deepEqual(
      [head.ogImageWidth, head.ogImageHeight],
      [String(CARD_SIZE.width), String(CARD_SIZE.height)],
      `${where}: og:image's size`,
    );
    assert.ok(head.ogImageAlt && head.ogImageAlt.length > 10, `${where}: og:image:alt`);
    assert.equal(head.twitterImageAlt, head.ogImageAlt, `${where}: twitter:image:alt`);
    const ld = JSON.stringify(ldJsonBlocks(html));
    if (ld !== '[]') assert.ok(ld.includes(`"${expected}"`), `${where}: the structured data names the same image`);
    shown.add(cardFile(page.path, page.locale));
  }
  // The server's pages: Pro has a card of its own in every language; the 404 shows the site's.
  for (const locale of locales) shown.add(ownCardFile('pro/', locale));
  shown.add(SITE_CARD_FILE);

  const drawn = new Set<string>();
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const at = join(dir, name);
      if (statSync(at).isDirectory()) walk(at);
      else drawn.add(relative(dist, at));
    }
  };
  walk(join(dist, 'og'));
  drawn.add(SITE_CARD_FILE);
  assert.deepEqual([...drawn].sort(), [...shown].sort(), 'the build draws the cards the pages show, no more');
  for (const file of drawn) {
    const data = readFileSync(join(dist, file));
    assert.deepEqual(pngSize(data), [CARD_SIZE.width, CARD_SIZE.height], file);
    assert.ok(data.length < MAX_BYTES, `${file}: ${data.length} bytes`);
  }
});

test('the server sends the cards with their type and a day’s cache; the 404 shows the site’s card', async () => {
  const base = await startBuiltServer();
  for (const path of ['/og.png', '/og/home.en.png', '/og/tools/compare-code.ru.png']) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('content-type'), CARD_TYPE, path);
    assert.equal(response.headers.get('cache-control'), 'public, max-age=86400, stale-while-revalidate=604800', path);
    await response.arrayBuffer();
  }
  const missing = await fetch(`${base}/no-such-page/`);
  assert.equal(headOf(await missing.text()).ogImage, `${origin}/${SITE_CARD_FILE}`);
  const pro = await fetch(`${base}/ru/pro/`);
  const head = headOf(await pro.text());
  assert.equal(head.ogImage, `${origin}/og/pro.ru.png`, 'Pro, rendered by the server, shows its own card');
  assert.ok(existsSync(join(dist, 'og/pro.ru.png')));
});

/** One card of each template, in a language with letters of its own where it matters. */
const samples: Record<string, CardSpec> = {
  'home.en': {
    template: 'home',
    locale: 'en',
    lines: ['Your local projects,', 'git and a terminal —', 'in your browser.'],
    chip: 'Chrome extension',
  },
  'feature.en': {
    template: 'feature',
    locale: 'en',
    chip: 'Text Diff',
    title: 'Diff checker: compare two texts or code side by side',
    address: 'devtab.dev/tools/compare-code/',
  },
  'page.ru': {
    template: 'page',
    locale: 'ru',
    chip: 'Сеть и безопасность',
    title: 'Сертификат X.509',
    text: 'Читает сертификат PEM или DER: имена, даты, ключ, расширения, отпечатки.',
    address: 'devtab.dev/ru/tools/x509/',
    badge: 'Расширение Chrome',
  },
};

test('one card of each template draws as its picture in tests/fixtures/og/', async () => {
  const renderer = createRenderer(root);
  const folder = join(root, 'tests/fixtures/og');
  mkdirSync(folder, { recursive: true });
  for (const [name, spec] of Object.entries(samples)) {
    const png = await renderer.render(spec);
    const kept = join(folder, `${name}.png`);
    if (process.env.UPDATE_OG_SNAPSHOTS === '1') {
      writeFileSync(kept, png);
      continue;
    }
    assert.ok(existsSync(kept), `tests/fixtures/og/${name}.png is missing: UPDATE_OG_SNAPSHOTS=1`);
    const [now, then] = await Promise.all(
      [png, readFileSync(kept)].map(data => sharp(data).removeAlpha().raw().toBuffer()),
    );
    assert.equal(now.length, then.length, `${name}: the same size`);
    let difference = 0;
    for (let i = 0; i < now.length; i++) difference += Math.abs(now[i] - then[i]);
    // Antialiasing may differ a little between machines; a moved or missing line, a lost glyph does not pass.
    const mean = difference / now.length;
    assert.ok(mean < 1, `${name}: ${mean.toFixed(2)} of 255 on average from tests/fixtures/og/${name}.png`);
  }
});
