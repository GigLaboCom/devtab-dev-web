/**
 * The drawings every icon is rendered from, built as SVG strings from the one
 * piece of brand art, `mark.svg` (white strokes on nothing, viewBox 0 0 64 64).
 * A new look is a new mark.svg followed by `pnpm icons`.
 *
 * The mark is placed on a square of 64 user units by its ink (the paths'
 * extent plus half the stroke), so a variant says only how much of the edge
 * the mark takes:
 *
 *   tile      the mark on a rounded square of the brand gradient
 *   compact   the same, the mark larger and its stroke heavier, for 48 px and
 *             less, where the tile's proportions blur
 *   square    full bleed, no rounding: iOS and Windows mask or frame the icon
 *             themselves and composite transparency on black
 *   maskable  full bleed, the mark inside the circle Android keeps
 *   wide      the Windows wide tile, 310 × 150
 *   mono      the bare mark in black, for Safari's pinned-tab mask
 *   mark      the bare mark in white, as drawn
 *
 * Colours live here and nowhere else in the site's code: the icons are baked
 * once and cannot follow a token or the visitor's theme.
 *
 * No sharp, no Astro: the generator runs this file with Node's type
 * stripping, and the tests and the head component import it too.
 */
import { readFileSync } from 'node:fs';

/** The theme colour: the browser's chrome, splash screens, Windows tiles, the share card. */
export const BRAND_BACKGROUND = '#0B0F1A';
/** The tile's gradient, top left to bottom right (135°). */
export const GRADIENT_FROM = '#3B82F6';
export const GRADIENT_TO = '#8B5CF6';

/** Which drawing a file is rendered from. */
export type IconSource = 'tile' | 'compact' | 'square' | 'maskable' | 'wide' | 'mono' | 'mark';

/** The tile's edge, in user units. */
const EDGE = 64;
/** The rounded tile's corner radius, in user units. */
const RADIUS = 14;
/** How much of the edge the mark's ink takes on the tile, the square and the wide tile (by height there). */
export const TILE_SCALE = 0.62;
/** The same for the compact tile: larger, so that 16 px still reads as a tab with a prompt. */
export const COMPACT_SCALE = 0.78;
/** The compact tile's stroke, in the mark's units (mark.svg draws 4.5): about 1.4 px at 16 px. */
export const COMPACT_STROKE = 5.75;
/**
 * Android crops a maskable icon to the launcher's shape and keeps only the
 * circle of radius 0.4·N around the centre. At 0.58 of the edge the ink's
 * farthest corner (the window's, rounded) stays within about 0.38·N.
 */
export const MASKABLE_SCALE = 0.58;

export interface Mark {
  /** The root's presentation attributes, as written (fill, stroke, stroke-width …). */
  attributes: Record<string, string>;
  /** The drawing, without comments. */
  body: string;
  /** The ink's box in the mark's units: the paths' extent grown by half the stroke. */
  ink: { x: number; y: number; width: number; height: number };
}

const ROOT_ONLY = new Set(['xmlns', 'viewBox', 'width', 'height', 'version']);

/** The numbers a path's data passes through, as absolute points (M, L, H, V, A, z; relative too). */
function pathPoints(d: string): [number, number][] {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  const points: [number, number][] = [];
  let x = 0;
  let y = 0;
  let start: [number, number] = [0, 0];
  let command = '';
  let i = 0;
  const next = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i] ?? '')) command = tokens[i++] ?? '';
    const relative = command === command.toLowerCase();
    switch (command.toUpperCase()) {
      case 'M':
      case 'L': {
        const nx = next();
        const ny = next();
        [x, y] = relative ? [x + nx, y + ny] : [nx, ny];
        if (command.toUpperCase() === 'M') {
          start = [x, y];
          command = relative ? 'l' : 'L';
        }
        break;
      }
      case 'H':
        x = relative ? x + next() : next();
        break;
      case 'V':
        y = relative ? y + next() : next();
        break;
      case 'A': {
        i += 5;
        const nx = next();
        const ny = next();
        [x, y] = relative ? [x + nx, y + ny] : [nx, ny];
        break;
      }
      case 'Z':
        [x, y] = start;
        break;
      default:
        throw new Error(`mark.svg: path command ${command} is not supported by the ink measure`);
    }
    points.push([x, y]);
  }
  return points;
}

/** Parses mark.svg: the root's attributes, the drawing, and where its ink lies. */
export function parseMark(source: string): Mark {
  const cleaned = source
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
  const root = /^<svg\b([^>]*)>([\s\S]*)<\/svg>$/.exec(cleaned);
  if (!root) throw new Error('mark.svg: expected a single <svg> root element');
  const [, rootAttributes = '', inner = ''] = root;

  const attributes: Record<string, string> = {};
  for (const [, name = '', value = ''] of rootAttributes.matchAll(/([\w:-]+)="([^"]*)"/g)) {
    attributes[name] = value;
  }
  if (attributes.viewBox?.trim() !== `0 0 ${EDGE} ${EDGE}`) {
    throw new Error(`mark.svg: expected viewBox="0 0 ${EDGE} ${EDGE}"`);
  }
  for (const name of ROOT_ONLY) delete attributes[name];

  const body = inner.trim().replace(/>\s+</g, '><');
  const points = [...body.matchAll(/\bd="([^"]*)"/g)].flatMap(([, d = '']) => pathPoints(d));
  if (points.length === 0) throw new Error('mark.svg: expected <path d="…"> elements');
  const half = Number(attributes['stroke-width'] ?? 0) / 2;
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const x = Math.min(...xs) - half;
  const y = Math.min(...ys) - half;
  return {
    attributes,
    body,
    ink: { x, y, width: Math.max(...xs) + half - x, height: Math.max(...ys) + half - y },
  };
}

/** The brand art, parsed. */
export function loadMark(): Mark {
  return parseMark(readFileSync(new URL('./mark.svg', import.meta.url), 'utf8'));
}

const round = (value: number) => Number(value.toFixed(3));
const attributeText = (attributes: Record<string, string>) =>
  Object.entries(attributes)
    .map(([name, value]) => ` ${name}="${value}"`)
    .join('');

/**
 * The mark centred at (cx, cy), its ink `extent` user units across its larger
 * side, with some of its attributes replaced.
 */
function placedMark(mark: Mark, cx: number, cy: number, extent: number, overrides: Record<string, string> = {}) {
  const scale = extent / Math.max(mark.ink.width, mark.ink.height);
  const ox = round(cx - (mark.ink.x + mark.ink.width / 2) * scale);
  const oy = round(cy - (mark.ink.y + mark.ink.height / 2) * scale);
  const attributes = { ...mark.attributes, ...overrides };
  return `<g transform="translate(${ox} ${oy}) scale(${round(scale)})"${attributeText(attributes)}>${mark.body}</g>`;
}

const gradient =
  `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
  `<stop offset="0" stop-color="${GRADIENT_FROM}"/><stop offset="1" stop-color="${GRADIENT_TO}"/>` +
  `</linearGradient></defs>`;

interface Drawing {
  width: number;
  height: number;
  content: string;
}

const centre = EDGE / 2;

const drawings: Record<IconSource, (mark: Mark) => Drawing> = {
  tile: mark => ({
    width: EDGE,
    height: EDGE,
    content: `${gradient}<rect width="${EDGE}" height="${EDGE}" rx="${RADIUS}" fill="url(#g)"/>${placedMark(mark, centre, centre, EDGE * TILE_SCALE)}`,
  }),
  compact: mark => ({
    width: EDGE,
    height: EDGE,
    content: `${gradient}<rect width="${EDGE}" height="${EDGE}" rx="${RADIUS}" fill="url(#g)"/>${placedMark(
      mark,
      centre,
      centre,
      EDGE * COMPACT_SCALE,
      { 'stroke-width': String(COMPACT_STROKE) },
    )}`,
  }),
  square: mark => ({
    width: EDGE,
    height: EDGE,
    content: `${gradient}<rect width="${EDGE}" height="${EDGE}" fill="url(#g)"/>${placedMark(mark, centre, centre, EDGE * TILE_SCALE)}`,
  }),
  maskable: mark => ({
    width: EDGE,
    height: EDGE,
    content: `${gradient}<rect width="${EDGE}" height="${EDGE}" fill="url(#g)"/>${placedMark(mark, centre, centre, EDGE * MASKABLE_SCALE)}`,
  }),
  // 310 × 150 at 64 units high: the mark as tall as on the square tile.
  wide: mark => {
    const width = round((EDGE * 310) / 150);
    const height = EDGE;
    return {
      width,
      height,
      content: `${gradient}<rect width="${width}" height="${height}" fill="url(#g)"/>${placedMark(mark, width / 2, centre, EDGE * TILE_SCALE)}`,
    };
  },
  mono: mark => ({
    width: EDGE,
    height: EDGE,
    content: `<g${attributeText({ ...mark.attributes, stroke: '#000' })}>${mark.body}</g>`,
  }),
  mark: mark => ({ width: EDGE, height: EDGE, content: `<g${attributeText(mark.attributes)}>${mark.body}</g>` }),
};

/**
 * The SVG document for one source. `px` fixes the rendered size in pixels
 * (for rasterising at the target size, not scaling a big render down).
 */
export function iconSvg(mark: Mark, source: IconSource, px?: { width: number; height: number }): string {
  const { width, height, content } = drawings[source](mark);
  const size = px ? ` width="${px.width}" height="${px.height}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"${size}>${content}</svg>\n`;
}
