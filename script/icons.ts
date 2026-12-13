/**
 * Renders the favicon and app-icon set from the brand art
 * (`src/brand/icon-16.svg`, `icon-48.svg`, `icon-128.svg`) into `public/`. The output is committed, so neither
 * the build nor CI needs sharp: run it after the art or the list changes.
 *
 *   pnpm icons                # into public/
 *   pnpm icons --out <dir>    # somewhere else, to preview a change
 *
 * What goes where is `src/brand/icons.ts`; the drawings (compact, small,
 * tile, square, maskable, wide, mono, mark) are `src/brand/tile.ts`. The
 * share cards are drawn by the site's build instead (src/lib/og/).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import {
  aliases,
  BROWSERCONFIG,
  browserconfigXml,
  FAVICON_ICO,
  ICO_SIZES,
  icoSource,
  MANIFEST,
  rasterIcons,
  vectorIcons,
  webManifest,
} from '../src/brand/icons.ts';
import { type IconSource, iconSvg, loadBrand } from '../src/brand/tile.ts';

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

for (const [file, data] of written) {
  const path = join(outDir, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
}

console.log(`Wrote ${written.size} files to ${relative(cwd, outDir) || '.'}:`);
console.log([...written.keys()].map(file => `  ${file}`).join('\n'));
