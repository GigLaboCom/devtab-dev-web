/**
 * The drawings every icon is rendered from, built as SVG strings from the
 * owner's three drawings of the DevTab.Dev mark, the same files as the
 * extension's `extension/icons-src/` (keep them byte for byte the same):
 *
 *   icon-16.svg   the small mark: no glow, no small accents, its edges on the
 *                 16 px grid; 16 and 32 px, and the SVG favicon
 *   icon-48.svg   the master without its small accents and its glow; 48 px,
 *                 the header's logo
 *   icon-128.svg  the master: a dark tile with a gradient border, an arrow, a
 *                 slash and a bar with a glow, and small accents; 96 px and up
 *
 * From them:
 *
 *   compact   icon-16 as drawn
 *   small     icon-48 as drawn
 *   tile      icon-128 as drawn (its corners transparent)
 *   square    full bleed: the master on its own dark ground, for iOS and
 *             Windows, which mask or frame the icon themselves and composite
 *             transparency on black
 *   maskable  full bleed, the master inside the circle Android keeps
 *   wide      the Windows wide tile, 310 × 150
 *   mono      the sign alone (arrow, slash, bar) in black, Safari's pinned-tab mask
 *   mark      the sign alone in white, on nothing: the white icon
 *
 * A new look is new drawings followed by `pnpm icons`. Colours live in the
 * drawings and here, nowhere else in the site's code: the icons are baked
 * once and cannot follow a token or the visitor's theme.
 *
 * No sharp, no Astro: the generator runs this file with Node's type
 * stripping, and the tests and the head component import it too.
 */
import { readFileSync } from 'node:fs';

/** The theme colour (the dark theme's ground, the mark's own): the browser's chrome, splash screens, Windows tiles, the share card. */
export const BRAND_BACKGROUND = '#0B0F15';
/** The mark's own ground, the master's darker end: what the full-bleed drawings stand on. */
export const MARK_GROUND = '#0B0F15';
/** The mark's border gradient, its two ends: the share card's light, and the pinned-tab tint. */
export const GRADIENT_FROM = '#00E5FF';
export const GRADIENT_TO = '#B4FF39';

/** Which drawing a file is rendered from. */
export type IconSource = 'compact' | 'small' | 'tile' | 'square' | 'maskable' | 'wide' | 'mono' | 'mark';

/** The master's canvas, in user units. */
const EDGE = 128;
/** How much of the edge the master takes on the full-bleed square and the wide tile (by height there). */
export const SQUARE_SCALE = 0.84;
/**
 * Android crops a maskable icon to the launcher's shape and keeps only the
 * circle of radius 0.4·N around the centre. The master's tile is rounded
 * (28 of 128); at 0.64 of the edge its corners stay within about 0.395·N.
 */
export const MASKABLE_SCALE = 0.64;
/** The sign's box in the master (the arrow, the slash and the bar), squared: what the bare sign shows. */
const SIGN_BOX = { x: 20, y: 22, size: 84 };

export interface Drawing {
  /** The root's viewBox and the inner markup, without comments. */
  viewBox: string;
  body: string;
}

export interface Brand {
  compact: Drawing;
  small: Drawing;
  master: Drawing;
  /** The master's sign: its three shapes, without their gradients and glow. */
  sign: string;
}

/** A drawing's root viewBox and inner markup, without comments, blank lines or the XML prolog. */
export function parseDrawing(source: string, name: string): Drawing {
  const cleaned = source
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
  const root = /^<svg\b([^>]*)>([\s\S]*)<\/svg>$/.exec(cleaned);
  if (!root) throw new Error(`${name}: expected a single <svg> root element`);
  const viewBox = /\bviewBox="([^"]*)"/.exec(root[1] ?? '')?.[1];
  if (!viewBox) throw new Error(`${name}: expected a viewBox`);
  return { viewBox, body: (root[2] ?? '').trim().replace(/>\s+</g, '><') };
}

/** The master's three shapes, from its glowing group, each filled with one colour. */
export function signOf(master: Drawing): string {
  const group = /<g filter="url\(#neonGlow\)">([\s\S]*?)<\/g>/.exec(master.body)?.[1];
  if (!group) throw new Error('icon-128.svg: expected the sign in <g filter="url(#neonGlow)">');
  const shapes = group.match(/<(path|polygon|rect)\b[^>]*\/>/g) ?? [];
  if (shapes.length !== 3) throw new Error(`icon-128.svg: expected the sign's three shapes, found ${shapes.length}`);
  return shapes.map(shape => shape.replace(/\sfill="[^"]*"/, '')).join('');
}

const read = (file: string) => readFileSync(new URL(`./${file}`, import.meta.url), 'utf8');

/** The three drawings, parsed. */
export function loadBrand(): Brand {
  const master = parseDrawing(read('icon-128.svg'), 'icon-128.svg');
  return {
    compact: parseDrawing(read('icon-16.svg'), 'icon-16.svg'),
    small: parseDrawing(read('icon-48.svg'), 'icon-48.svg'),
    master,
    sign: signOf(master),
  };
}

const round = (value: number) => Number(value.toFixed(3));

/** A drawing nested at (x, y), `size` user units across. */
const nested = (drawing: Drawing, x: number, y: number, size: number) =>
  `<svg x="${round(x)}" y="${round(y)}" width="${round(size)}" height="${round(size)}" viewBox="${drawing.viewBox}">${drawing.body}</svg>`;

interface Built {
  viewBox: string;
  content: string;
}

const centred = (brand: Brand, width: number, height: number, size: number): Built => ({
  viewBox: `0 0 ${round(width)} ${round(height)}`,
  content: `<rect width="${round(width)}" height="${round(height)}" fill="${MARK_GROUND}"/>${nested(
    brand.master,
    (width - size) / 2,
    (height - size) / 2,
    size,
  )}`,
});

const signBox = `${SIGN_BOX.x} ${SIGN_BOX.y} ${SIGN_BOX.size} ${SIGN_BOX.size}`;

const drawings: Record<IconSource, (brand: Brand) => Built> = {
  compact: brand => ({ viewBox: brand.compact.viewBox, content: brand.compact.body }),
  small: brand => ({ viewBox: brand.small.viewBox, content: brand.small.body }),
  tile: brand => ({ viewBox: brand.master.viewBox, content: brand.master.body }),
  square: brand => centred(brand, EDGE, EDGE, EDGE * SQUARE_SCALE),
  maskable: brand => centred(brand, EDGE, EDGE, EDGE * MASKABLE_SCALE),
  // 310 × 150 at 128 units high: the master as tall as on the square tile.
  wide: brand => centred(brand, (EDGE * 310) / 150, EDGE, EDGE * SQUARE_SCALE),
  mono: brand => ({ viewBox: signBox, content: `<g fill="#000">${brand.sign}</g>` }),
  mark: brand => ({ viewBox: signBox, content: `<g fill="#fff">${brand.sign}</g>` }),
};

/**
 * The SVG document for one source. `px` fixes the rendered size in pixels
 * (for rasterising at the target size, not scaling a big render down).
 */
export function iconSvg(brand: Brand, source: IconSource, px?: { width: number; height: number }): string {
  const { viewBox, content } = drawings[source](brand);
  const size = px ? ` width="${px.width}" height="${px.height}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${size} fill="none">${content}</svg>\n`;
}
