/**
 * The documentation's pictures. The Markdown names a picture by its place
 * under `/images/docs/` (`![…](/images/docs/windows/unblock.png)`), and the
 * file is `src/assets/docs/` at the same place: the page shows it as WebP
 * sized for the text's column (src/lib/zoom.ts), and a picture wider than
 * the column ever is opens large behind a link to the whole picture. A name
 * with no file stops the build.
 *
 * The column is the page's text beside the sidebar and the table of contents
 * from 1024 px (552 CSS px at most, from 1200 px), and the window's width
 * below it (975 px at most, at 1023 px).
 */
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { zoomPictureHtml } from '../zoom';

export const DOCS_PICTURE_PREFIX = '/images/docs/';

const files = import.meta.glob<ImageMetadata>('../../assets/docs/**/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
});

const SIZES =
  '(min-width: 1200px) 552px, (min-width: 1024px) calc(100vw - 600px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)';
/**
 * The column's widths: 560 for its widest at one pixel per CSS pixel, and
 * the picture's own width for the rest. The pictures are PNG screenshots, and
 * at their own size they are lossless WebP (src/lib/imageService.ts), which
 * is smaller than any lossy one wider than 800 px of the same picture.
 */
const NARROW = 560;
/** A picture wider than this is never shown at its own size: it opens large. */
const COLUMN = 975;

/** A picture's file, by the name the Markdown gives it. */
export function docsPicture(name: string): ImageMetadata {
  const file = files[`../../assets/docs/${name.slice(DOCS_PICTURE_PREFIX.length)}`];
  if (!file) throw new Error(`No picture src/assets/docs/${name.slice(DOCS_PICTURE_PREFIX.length)} for ${name}`);
  return file;
}

const decode = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** A page's rendered Markdown with its pictures as the page shows them. */
export async function docsPictures(html: string, openLabel: string): Promise<string> {
  const found = [...html.matchAll(/<img src="(\/images\/docs\/[^"]+)" alt="([^"]*)"\s*\/?>/g)];
  const shown = await Promise.all(
    found.map(async ([, name = '', alt = '']) => {
      const src = docsPicture(name);
      const text = decode(alt);
      if (src.width > COLUMN)
        return zoomPictureHtml({ src, alt: text, widths: [NARROW, src.width], sizes: SIZES, openLabel });
      // A narrow picture is shown at its own size or smaller: one WebP of it, lossless.
      const image = await getImage({ src, format: 'webp' });
      return `<img src="${escape(image.src)}" width="${src.width}" height="${src.height}" alt="${escape(text)}" loading="lazy" decoding="async" class="docs-own-size">`;
    }),
  );
  let at = 0;
  return html.replace(/<img src="(\/images\/docs\/[^"]+)" alt="([^"]*)"\s*\/?>/g, () => shown[at++] ?? '');
}
