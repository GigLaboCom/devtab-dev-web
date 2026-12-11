/**
 * A picture that opens large (src/components/ZoomDialog.astro): on the page,
 * WebP files no wider than its box needs, at one and two device pixels per
 * CSS pixel (`srcset` by width, `sizes` from the page's layout); behind a
 * link to the whole picture, also WebP, which the dialog loads only when it
 * opens and a browser without script opens as a file.
 *
 * The pictures are files of src/assets/ that Astro resizes when the site is
 * built (astro.config.mjs, `image`). Only prerendered pages may call this:
 * a page the server renders would ask for the image service at run time.
 *
 * The markup is a string so that the documentation's Markdown, which reaches
 * its page as HTML, gets the same as a page's own pictures.
 */
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

export interface ZoomPicture {
  src: ImageMetadata;
  alt: string;
  /** The widths to make for the page, in pixels: the box's widths at one and two pixels per CSS pixel. */
  widths: readonly number[];
  /** The box's width at each window width, as the layout gives it. */
  sizes: string;
  /** The words that say the picture opens large (`site.zoom.open`), for screen readers. */
  openLabel: string;
  /** Above the fold: load at once and first. */
  eager?: boolean;
  /** Classes of the link (the box) and of the picture. */
  linkClass?: string;
  imgClass?: string;
}

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const attributes = (values: Record<string, string | number | undefined>) =>
  Object.entries(values)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([key, value]) => `${key}="${escape(String(value))}"`)
    .join(' ');

/** The picture as the page shows it: WebP at the given widths, the widest as `src`. */
export async function pagePicture(src: ImageMetadata, widths: readonly number[], sizes: string) {
  const usable = [...new Set(widths.map(width => Math.min(width, src.width)))].sort((a, b) => a - b);
  const widest = usable.at(-1) ?? src.width;
  const image = await getImage({ src, width: widest, widths: usable, sizes, format: 'webp' });
  return {
    src: image.src,
    srcset: image.srcSet.attribute,
    width: Number(image.attributes.width),
    height: Number(image.attributes.height),
  };
}

/** The whole picture, as WebP: what the dialog shows. */
export async function fullPicture(src: ImageMetadata) {
  return (await getImage({ src, width: src.width, format: 'webp' })).src;
}

/** The link and picture of a picture that opens large. */
export async function zoomPictureHtml(picture: ZoomPicture): Promise<string> {
  const [page, full] = await Promise.all([
    pagePicture(picture.src, picture.widths, picture.sizes),
    fullPicture(picture.src),
  ]);
  const link = attributes({
    href: full,
    class: `zoom-link ${picture.linkClass ?? ''}`.trim(),
    'data-zoom': 'image',
    'data-zoom-width': picture.src.width,
    'data-zoom-height': picture.src.height,
  });
  const img = attributes({
    src: page.src,
    srcset: page.srcset,
    sizes: picture.sizes,
    width: page.width,
    height: page.height,
    alt: picture.alt,
    loading: picture.eager ? 'eager' : 'lazy',
    decoding: picture.eager ? undefined : 'async',
    fetchpriority: picture.eager ? 'high' : undefined,
    class: picture.imgClass,
  });
  return `<a ${link}><img ${img}><span class="sr-only">${escape(picture.openLabel)}</span>${ZOOM_BADGE}</a>`;
}

/** The magnifier in the picture's corner, shown on hover and focus. */
export const ZOOM_BADGE =
  '<span class="zoom-badge" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4M11 8.5v5M8.5 11h5"/></svg></span>';
