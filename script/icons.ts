/**
 * Renders the favicon, app-icon and share-card set from the brand art
 * (`src/brand/icon-16.svg`, `icon-48.svg`, `icon-128.svg`) into `public/`. The output is committed, so neither
 * the build nor CI needs sharp: run it after the art or the list changes.
 *
 *   pnpm icons                # into public/
 *   pnpm icons --out <dir>    # somewhere else, to preview a change
 *
 * What goes where is `src/brand/icons.ts`; the drawings (compact, small,
 * tile, square, maskable, wide, mono, mark) are `src/brand/tile.ts`. The share card's
 * wordmark is set in the fonts of the machine that runs this, which is one
 * more reason the output is committed rather than generated in CI. A page
 * with a card of its own (`pageCards` in `src/brand/icons.ts`) gets the same
 * card with its title from its catalogue under the wordmark, in
 * `public/og/`: one, in English, or one per locale.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { defaultLocale, locales } from '../src/i18n/config.ts';
import type { Messages } from '../src/i18n/messages/en.ts';
import { wordmark } from '../src/i18n/wordmark.ts';
import {
  aliases,
  BROWSERCONFIG,
  browserconfigXml,
  FAVICON_ICO,
  ICO_SIZES,
  icoSource,
  MANIFEST,
  OG_IMAGE,
  pageCards,
  rasterIcons,
  shareCard,
  vectorIcons,
  webManifest,
} from '../src/brand/icons.ts';
import {
  BRAND_BACKGROUND,
  GRADIENT_FROM,
  GRADIENT_TO,
  type IconSource,
  iconSvg,
  loadBrand,
} from '../src/brand/tile.ts';

// pnpm forwards a stray `--`; it is not an option.
const args = process.argv.slice(2).filter(arg => arg !== '--');
const { values } = parseArgs({ args, options: { out: { type: 'string' } } });
const cwd = process.env.INIT_CWD ?? process.cwd();
const outDir = resolve(cwd, values.out ?? new URL('../public', import.meta.url).pathname);

const brand = loadBrand();

/** Rasterises at the target size (not a big render scaled down), so small sizes stay crisp. */
const renderPng = (source: IconSource, width: number, height = width) =>
  sharp(Buffer.from(iconSvg(brand, source, { width, height })))
    .png({ compressionLevel: 9 })
    .toBuffer();

/** PNG-in-ICO: every browser in support reads it, and it is far smaller than BMP entries. */
function encodeIco(pngs: { size: number; data: Buffer }[]): Buffer {
  const HEADER = 6;
  const ENTRY = 16;
  const header = Buffer.alloc(HEADER);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // 1: an icon
  header.writeUInt16LE(pngs.length, 4);

  let offset = HEADER + ENTRY * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const entry = Buffer.alloc(ENTRY);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // 0 means 256
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // palette size
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...pngs.map(png => png.data)]);
}

/** A line of text alone, white, trimmed to its ink, so that it centres on what the fonts drew. */
const inkText = (text: string, fontSize: number, weight: number, opacity = 1) => {
  const { width, height } = OG_IMAGE;
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height}">
  <text x="0" y="${height / 2}" font-family="Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif"
        font-size="${fontSize}" font-weight="${weight}" letter-spacing="-2" fill="#FFFFFF" fill-opacity="${opacity}">${escaped}</text>
</svg>`),
  )
    .trim()
    .png()
    .toBuffer({ resolveWithObject: true });
};

/**
 * The share card: the theme colour with a soft blue and violet glow, the tile
 * on the left and the wordmark beside it, the two centred together. Its
 * colours are fixed like the icons': the card is baked once and cannot follow
 * the reader's theme. A page's own card (`headline`, its title) draws the
 * pair smaller and higher, and the title centred under it.
 */
async function renderOg(headline?: string): Promise<Buffer> {
  const { width, height } = OG_IMAGE;
  const tileSize = headline ? 168 : 232;
  const gap = headline ? 48 : 64;
  const fontSize = headline ? 92 : 124;

  const glow = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <radialGradient id="blue" cx="0.26" cy="0.42" r="0.55">
      <stop offset="0" stop-color="${GRADIENT_FROM}" stop-opacity="0.42"/>
      <stop offset="1" stop-color="${GRADIENT_FROM}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="violet" cx="0.74" cy="0.62" r="0.6">
      <stop offset="0" stop-color="${GRADIENT_TO}" stop-opacity="0.34"/>
      <stop offset="1" stop-color="${GRADIENT_TO}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="${BRAND_BACKGROUND}"/>
  <rect width="${width}" height="${height}" fill="url(#violet)"/>
  <rect width="${width}" height="${height}" fill="url(#blue)"/>
</svg>`;

  const text = await inkText(wordmark, fontSize, 700);
  const total = tileSize + gap + text.info.width;
  if (total > width - 96) throw new Error(`og.png: the tile and the wordmark take ${total}px of ${width}`);
  const left = Math.round((width - total) / 2);
  const tile = await renderPng('tile', tileSize);
  const middle = headline ? Math.round(height * 0.36) : Math.round(height / 2);
  const layers = [
    { input: tile, left, top: Math.round(middle - tileSize / 2) },
    { input: text.data, left: left + tileSize + gap, top: Math.round(middle - text.info.height / 2) },
  ];
  if (headline) {
    const line = await inkText(headline, 72, 600, 0.86);
    if (line.info.width > width - 96)
      throw new Error(`a card's title takes ${line.info.width}px of ${width}: ${headline}`);
    layers.push({
      input: line.data,
      left: Math.round((width - line.info.width) / 2),
      top: Math.round(height * 0.72 - line.info.height / 2),
    });
  }

  return sharp(Buffer.from(glow)).composite(layers).png({ compressionLevel: 9 }).toBuffer();
}

const written = new Map<string, Buffer | string>();

for (const icon of rasterIcons) {
  written.set(icon.file, await renderPng(icon.source, icon.width, icon.height));
}
for (const [from, to] of aliases) {
  const data = written.get(from);
  if (!data) throw new Error(`alias ${to}: ${from} is not generated`);
  written.set(to, data);
}
for (const icon of vectorIcons) {
  written.set(icon.file, iconSvg(brand, icon.source));
}
const icoImages = await Promise.all(
  ICO_SIZES.map(async size => ({ size, data: await renderPng(icoSource(size), size) })),
);
written.set(FAVICON_ICO, encodeIco(icoImages));
written.set(MANIFEST, webManifest());
written.set(BROWSERCONFIG, browserconfigXml());
written.set(OG_IMAGE.file, await renderOg());

// The pages' own cards, each with its title from its catalogue.
const catalogues = Object.fromEntries(
  await Promise.all(
    locales.map(async locale => [
      locale,
      ((await import(`../src/i18n/messages/${locale}.ts`)) as { default: Messages }).default,
    ]),
  ),
) as Record<(typeof locales)[number], Messages>;
for (const [page, card] of Object.entries(pageCards) as [keyof Messages['pages'], { localised: boolean }][]) {
  for (const locale of card.localised ? locales : [defaultLocale]) {
    written.set(shareCard(page, locale).file, await renderOg(catalogues[locale].pages[page].title));
  }
}

for (const [file, data] of written) {
  const path = join(outDir, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
}

console.log(`Wrote ${written.size} files to ${relative(cwd, outDir) || '.'}:`);
console.log([...written.keys()].map(file => `  ${file}`).join('\n'));
