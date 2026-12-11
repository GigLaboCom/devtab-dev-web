/**
 * A film's poster as the site serves it: one WebP file, named after its
 * content's hash as the films are (src/lib/promoVideo.ts). A `poster`
 * attribute names a single file (no `srcset`), so it is made once at twice
 * the widest box it is shown in: the home page's film is at most 1024 CSS
 * pixels wide, hence 2048 (never wider than the source).
 *
 *   node script/poster.ts <source picture> <name> [--width 2048] [--out public/media/promo]
 *
 * writes `<out>/<name>.<hash>.webp` (`promo.en` gives `promo.en.3f…c1.webp`)
 * and prints its path, size and bytes. The other languages' posters live on
 * the file host (PROMO_HOST): make them with `--out` somewhere else and upload
 * them there under the printed names.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { WEBP } from '../src/lib/images.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { width: { type: 'string', default: '2048' }, out: { type: 'string', default: 'public/media/promo' } },
});
const [source, name] = positionals;
if (!source || !name) {
  console.error('usage: node script/poster.ts <source picture> <name> [--width 2048] [--out <dir>]');
  process.exit(2);
}
const { data, info } = await sharp(source)
  .resize({ width: Number(values.width), withoutEnlargement: true, kernel: 'lanczos3' })
  .webp(WEBP)
  .toBuffer({ resolveWithObject: true });
const hash = createHash('sha256').update(data).digest('hex').slice(0, 10);
mkdirSync(values.out, { recursive: true });
const path = join(values.out, `${name}.${hash}.webp`);
writeFileSync(path, data);
console.log(`${path} ${info.width}x${info.height} ${data.length} bytes`);
