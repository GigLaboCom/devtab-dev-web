/**
 * The product's pictures on the share cards (src/lib/og/), cut from the
 * store's captures in the developer documents and committed under
 * `src/assets/og/`, one pair per locale:
 *
 *   product.<locale>.jpg  the site's hero picture (`store/assets/<lang>/site/hero-1600x1000.png`): the Projects
 *                         window (a diff, the Commit panel) and the terminal over it, cut to the two windows
 *   review.<locale>.jpg   the store's second capture (`store/assets/<lang>/store/02-projects-review-1280x800.png`):
 *                         the window with the Commit panel and the side-by-side diff, cut to the window
 *
 * The cards place them with `PRODUCT` and `REVIEW` of src/lib/og/render.ts,
 * which know these cuts: change both together. Run it when the captures
 * change:
 *
 *   node script/og-pictures.ts --from <developer documents>/store/assets
 */
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { locales } from '../src/i18n/config.ts';
import { PRODUCT, REVIEW } from '../src/lib/og/render.ts';

const args = process.argv.slice(2).filter(arg => arg !== '--');
const { values } = parseArgs({ args, options: { from: { type: 'string' } } });
if (!values.from) throw new Error('--from <developer documents>/store/assets is required');
const from = resolve(process.env.INIT_CWD ?? process.cwd(), values.from);
const out = new URL('../src/assets/og/', import.meta.url).pathname;
await mkdir(out, { recursive: true });

for (const locale of locales) {
  const folder = locale.replace('-', '_');
  const cuts = [
    { name: 'product', file: join(from, folder, 'site', 'hero-1600x1000.png'), cut: PRODUCT },
    { name: 'review', file: join(from, folder, 'store', '02-projects-review-1280x800.png'), cut: REVIEW },
  ];
  for (const { name, file, cut } of cuts) {
    const to = join(out, `${name}.${locale}.jpg`);
    await sharp(file)
      .extract({ left: cut.source.left, top: cut.source.top, width: cut.source.width, height: cut.source.height })
      .resize({ width: cut.width, height: cut.height })
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(to);
    console.log(`  ${to}`);
  }
}
