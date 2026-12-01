/**
 * The icon set, from the sources and public/ (no build, no sharp): it is
 * generated ahead of time and committed, so a reference can outlive the file
 * it names, and a broken favicon never fails a build. Every file
 * src/brand/icons.ts lists is in public/ with the right size, the vector
 * files and the generated text are what the sources give today, and the
 * head, the manifest and browserconfig.xml name only files that exist.
 * When this fails: `pnpm icons`.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import {
  aliases,
  BROWSERCONFIG,
  browserconfigXml,
  FAVICON_ICO,
  ICO_SIZES,
  iconLinks,
  MANIFEST,
  OG_IMAGE,
  pageCards,
  rasterIcons,
  SAFARI_PINNED_TAB,
  shareCard,
  vectorIcons,
  webManifest,
} from '../src/brand/icons.ts';
import { iconSvg, loadBrand, parseDrawing, signOf } from '../src/brand/tile.ts';
import { defaultLocale, locales } from '../src/i18n/config.ts';
import { literalText } from './astro-text.ts';

const publicFile = (path: string) => new URL(`../public/${path.replace(/^\//, '')}`, import.meta.url);
const headIcons = readFileSync(new URL('../src/components/HeadIcons.astro', import.meta.url), 'utf8');

/** Width and height from a PNG's IHDR chunk. */
function pngSize(data: Buffer): [number, number] {
  assert.equal(data.subarray(1, 4).toString('latin1'), 'PNG', 'a PNG signature');
  assert.equal(data.subarray(12, 16).toString('latin1'), 'IHDR', 'IHDR first');
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
}

test('every raster icon is in public/ at its size', () => {
  for (const icon of [...rasterIcons, { file: OG_IMAGE.file, width: OG_IMAGE.width, height: OG_IMAGE.height }]) {
    assert.ok(existsSync(publicFile(icon.file)), `public/${icon.file} is missing`);
    assert.deepEqual(pngSize(readFileSync(publicFile(icon.file))), [icon.width, icon.height], icon.file);
  }
});

test("every page's own share card is in public/ at the card's size, in every locale it has", () => {
  for (const [page, card] of Object.entries(pageCards) as [keyof typeof pageCards, { localised: boolean }][]) {
    for (const locale of card.localised ? locales : [defaultLocale]) {
      const { file, width, height } = shareCard(page, locale);
      assert.ok(existsSync(publicFile(file)), `public/${file} is missing`);
      assert.deepEqual(pngSize(readFileSync(publicFile(file))), [width, height], file);
    }
  }
  assert.deepEqual(shareCard(undefined, defaultLocale), OG_IMAGE, 'the 404 shows the site card');
});

test('an alias is a byte copy of its original', () => {
  for (const [from, to] of aliases) {
    assert.ok(readFileSync(publicFile(to)).equals(readFileSync(publicFile(from))), `${to} differs from ${from}`);
  }
});

test('the vector icons and the generated text files are what the sources give', () => {
  const brand = loadBrand();
  for (const icon of vectorIcons) {
    assert.equal(readFileSync(publicFile(icon.file), 'utf8'), iconSvg(brand, icon.source), icon.file);
  }
  assert.equal(readFileSync(publicFile(MANIFEST), 'utf8'), webManifest(), MANIFEST);
  assert.equal(readFileSync(publicFile(BROWSERCONFIG), 'utf8'), browserconfigXml(), BROWSERCONFIG);
});

test('favicon.ico holds the PNGs of every ICO size, smallest first', () => {
  const ico = readFileSync(publicFile(FAVICON_ICO));
  assert.equal(ico.readUInt16LE(2), 1, 'an icon');
  assert.equal(ico.readUInt16LE(4), ICO_SIZES.length, 'the number of images');
  ICO_SIZES.forEach((size, i) => {
    const entry = 6 + 16 * i;
    assert.equal(ico.readUInt8(entry), size, `entry ${i}: width`);
    assert.equal(ico.readUInt8(entry + 1), size, `entry ${i}: height`);
    const length = ico.readUInt32LE(entry + 8);
    const offset = ico.readUInt32LE(entry + 12);
    assert.deepEqual(pngSize(ico.subarray(offset, offset + length)), [size, size], `entry ${i}: the PNG`);
  });
});

test('the manifest and browserconfig.xml name only files in public/', () => {
  const manifest = JSON.parse(webManifest()) as { icons: { src: string; sizes: string; purpose: string }[] };
  assert.ok(
    manifest.icons.some(icon => icon.purpose === 'maskable'),
    'a maskable icon',
  );
  for (const icon of manifest.icons) {
    assert.ok(existsSync(publicFile(icon.src)), `${MANIFEST}: ${icon.src} is missing`);
    const [width, height] = icon.sizes.split('x').map(Number);
    assert.deepEqual(pngSize(readFileSync(publicFile(icon.src))), [width, height], `${MANIFEST}: ${icon.src}`);
  }
  const tiles = [...browserconfigXml().matchAll(/src="([^"]+)"/g)].map(([, src = '']) => src);
  assert.equal(tiles.length, 4, 'four Windows tiles');
  for (const src of tiles) assert.ok(existsSync(publicFile(src)), `${BROWSERCONFIG}: ${src} is missing`);
});

test('the head names only files in public/, the SVG favicon first', () => {
  assert.deepEqual(iconLinks[0], { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' });
  for (const link of iconLinks) assert.ok(existsSync(publicFile(link.href)), `${link.href} is missing`);
  for (const file of [MANIFEST, BROWSERCONFIG, SAFARI_PINNED_TAB, OG_IMAGE.file]) {
    assert.ok(existsSync(publicFile(file)), `${file} is missing`);
  }
  // Any path the component writes out itself, rather than taking from icons.ts.
  for (const [, path = ''] of headIcons.matchAll(/["'`](\/[\w./-]+\.(?:png|svg|ico|xml|webmanifest))["'`]/g)) {
    assert.ok(existsSync(publicFile(path)), `HeadIcons.astro: ${path} is missing`);
  }
  assert.deepEqual(literalText(headIcons), [], 'no text of its own');
});

test("the drawings are the extension's, the small mark sits on its grid, and the sign is three shapes", () => {
  const brand = loadBrand();
  assert.equal(brand.compact.viewBox, '0 0 16 16');
  assert.equal(brand.small.viewBox, '0 0 128 128');
  assert.equal(brand.master.viewBox, '0 0 128 128');
  assert.ok(
    !brand.small.body.includes('micro-accents') && !brand.small.body.includes('filter='),
    'icon-48: no accents, no glow',
  );
  // Every horizontal edge of the small mark's sign on a whole pixel (the border's half pixel is its stroke's centre).
  const sign16 = brand.compact.body.replace(/<rect x="0\.5"[^>]*\/>/, '');
  for (const [, y = ''] of sign16.matchAll(/\by="([\d.]+)"/g))
    assert.ok(Number.isInteger(Number(y)), `icon-16: y=${y}`);
  for (const [, x = ''] of sign16.matchAll(/<rect[^>]*\bx="([\d.]+)"/g))
    assert.ok(Number.isInteger(Number(x)), `icon-16: x=${x}`);
  assert.equal((brand.sign.match(/<(path|polygon|rect)\b/g) ?? []).length, 3);
  assert.ok(!brand.sign.includes('fill='), 'the sign takes its colour from its group');
  assert.throws(() => parseDrawing('<svg><path d="M1 1h2"/></svg>', 'x.svg'), /viewBox/);
  assert.throws(() => signOf(parseDrawing('<svg viewBox="0 0 128 128"><rect/></svg>', 'x.svg')), /sign/);
  // The same files as the extension's icons-src (see tile.ts): no copy drifts in what it draws.
  for (const file of ['icon-16.svg', 'icon-48.svg', 'icon-128.svg']) {
    assert.ok(
      !readFileSync(new URL(`../src/brand/${file}`, import.meta.url), 'utf8').includes('\n\n'),
      `${file}: no blank lines`,
    );
  }
});
