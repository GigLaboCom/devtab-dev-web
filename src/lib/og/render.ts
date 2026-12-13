/**
 * The share cards' drawing (Open Graph, X; 1200 × 630): a card's words and
 * template in, its PNG out. Satori lays the card out and turns its text into
 * shapes in the site's own fonts (Inter, JetBrains Mono, from the build's
 * packages), and sharp rasterises the SVG, so a card looks the same on every
 * machine that builds it. Nothing is fetched: the fonts, the brand's tile
 * and the product's pictures are files of the repository.
 *
 * Three templates, one look (the dark theme's ground, the mark's cyan and
 * lime glow, the tile and the wordmark):
 *
 *   home     the positioning line, three lines as the hero's, beside the
 *            product: the Projects window with a diff and the Commit panel,
 *            the terminal over it (`product.<locale>.jpg`)
 *   feature  a chip, a headline and a cut of the product beside them: Text
 *            Diff's page, the side-by-side diff (`review.<locale>.jpg`)
 *   page     a chip, the title, a line of text and the page's address: a
 *            tool page, the list of tools, the guide, Pro, the scratches
 *
 * No Astro, relative imports with their extension: the build's endpoint
 * (src/pages/og/) and the tests (tests/og.test.ts) both run it; the files it
 * reads are under `root`, the repository.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { BRAND_BACKGROUND } from '../../brand/tile.ts';
import { wordmark } from '../../i18n/wordmark.ts';
import { CARD_SIZE } from './files.ts';

const { width: CARD_WIDTH, height: CARD_HEIGHT } = CARD_SIZE;

/** A cut of a capture: where it is in the source, and the size it is kept at in `src/assets/og/`. */
interface Cut {
  readonly source: { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
  readonly width: number;
  readonly height: number;
}

/**
 * The site's hero picture, 1600 × 1000, cut to its two windows and kept at
 * three quarters: the Projects window at the top left, the terminal's window
 * from (480, 340) of the cut to its right and bottom edges.
 */
export const PRODUCT: Cut = { source: { left: 80, top: 80, width: 1441, height: 920 }, width: 1081, height: 690 };
const PRODUCT_WINDOWS = {
  projects: { left: 0, top: 0, width: 1101, height: 689 },
  terminal: { left: 480, top: 340, width: 961, height: 580 },
} as const;

/** The store's review capture, 1280 × 800, cut to its window, kept as is; its diff from (490, 72) of the cut. */
export const REVIEW: Cut = { source: { left: 64, top: 213, width: 1153, height: 587 }, width: 1153, height: 587 };
const REVIEW_DIFF = { left: 490, top: 72, width: 653, height: 515 } as const;

export interface HomeCard {
  readonly template: 'home';
  readonly locale: string;
  /** The positioning line, as the hero sets it: its lines (two or three), the second in the gradient. */
  readonly lines: readonly string[];
  /** A chip under the line: what the product is. */
  readonly chip: string;
}

export interface FeatureCard {
  readonly template: 'feature';
  readonly locale: string;
  readonly chip: string;
  readonly title: string;
  /** The page's address as it reads, without the scheme. */
  readonly address: string;
}

export interface PageCard {
  readonly template: 'page';
  readonly locale: string;
  /** A word over the title (a tool's category, the guide's name); none for a page that needs none. */
  readonly chip?: string | undefined;
  readonly title: string;
  readonly text: string;
  readonly address: string;
  /** A word at the bottom right (the product's kind). */
  readonly badge?: string | undefined;
}

export type CardSpec = HomeCard | FeatureCard | PageCard;

// The site's dark theme (src/styles/tokens.css) and the mark's hues.
const FOREGROUND = '#E6EDF0';
const MUTED = '#8A97A8';
const CYAN = '#00E5FF';
const GREEN = '#2AF598';
const LIME = '#B4FF39';
const GRADIENT = `linear-gradient(100deg, ${CYAN} 0%, ${GREEN} 55%, ${LIME} 100%)`;
const PADDING_X = 64;

interface Element {
  type: string;
  props: { style?: Record<string, unknown>; children?: Child | Child[]; [key: string]: unknown };
}
type Child = Element | string;

const el = (type: string, style: Record<string, unknown>, children?: Child | Child[], extra = {}): Element => ({
  type,
  props: { style, ...(children === undefined ? {} : { children }), ...extra },
});
const div = (style: Record<string, unknown>, children?: Child | Child[]) =>
  el('div', { display: 'flex', ...style }, children);

export interface Renderer {
  render(card: CardSpec): Promise<Buffer>;
}

/** The fonts, the tile and the pictures, read once from the repository at `root`. */
export function createRenderer(root: string): Renderer {
  const file = (...path: string[]) => readFileSync(join(root, ...path));
  const inter = (weight: number) =>
    // One family per subset: Satori keeps one font per name and weight, and falls back to the others for a glyph
    // the first one lacks (Cyrillic, the accents of latin-ext).
    ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'].map(subset => ({
      name: subset === 'latin' ? 'Inter' : `Inter ${subset}`,
      data: file('node_modules/@fontsource/inter/files', `inter-${subset}-${weight}-normal.woff`),
      weight: weight as 500 | 700 | 800,
      style: 'normal' as const,
    }));
  const fonts = [
    ...inter(500),
    ...inter(700),
    ...inter(800),
    {
      name: 'JetBrains Mono',
      data: file('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff'),
      weight: 500 as const,
      style: 'normal' as const,
    },
  ];
  const dataUrl = (type: string, data: Buffer) => `data:${type};base64,${data.toString('base64')}`;
  // The master tile as the site's icons draw it (public/, `pnpm icons`).
  const tile = dataUrl('image/png', file('public/favicon-256x256.png'));
  const pictures = new Map<string, string>();
  const picture = (name: string, locale: string) => {
    const key = `${name}.${locale}`;
    let url = pictures.get(key);
    if (!url) {
      url = dataUrl('image/jpeg', file('src/assets/og', `${key}.jpg`));
      pictures.set(key, url);
    }
    return url;
  };

  /**
   * How wide a line of text is at 100 px in a weight of Inter: drawn alone by Satori, on one line, and read off its
   * outline (the largest x of its path's points).
   */
  const widths = new Map<string, number>();
  const measure = async (text: string, weight: number): Promise<number> => {
    const key = `${weight}:${text}`;
    const known = widths.get(key);
    if (known !== undefined) return known;
    const svg = await satori(
      div({ fontFamily: 'Inter', fontSize: 100, fontWeight: weight, whiteSpace: 'nowrap' }, text) as never,
      { width: 8000, height: 200, fonts },
    );
    let width = 0;
    for (const [, d] of svg.matchAll(/ d="([^"]*)"/g)) {
      const numbers = d.match(/-?\d+(?:\.\d+)?/g) ?? [];
      for (let i = 0; i < numbers.length; i += 2) width = Math.max(width, Number(numbers[i]));
    }
    widths.set(key, width);
    return width;
  };
  /** The largest size, from `max` down to `min`, at which each line fits `width` on one line. */
  const fit = async (lines: readonly string[], width: number, max: number, min: number, weight = 800) => {
    const widest = Math.max(...(await Promise.all(lines.map(line => measure(line, weight)))));
    return Math.max(min, Math.min(max, Math.floor((width * 100) / Math.max(widest, 1))));
  };

  const brand = (size: number) =>
    div({ alignItems: 'center', gap: Math.round(size * 0.32) }, [
      el('img', { width: size, height: size }, undefined, { src: tile, width: size, height: size }),
      div({ fontSize: Math.round(size * 0.6), fontWeight: 700, color: FOREGROUND, letterSpacing: -0.5 }, wordmark),
    ]);

  const chip = (text: string) =>
    div(
      {
        alignSelf: 'flex-start',
        fontSize: 24,
        fontWeight: 700,
        color: CYAN,
        padding: '8px 18px',
        borderRadius: 999,
        border: '1.5px solid rgba(0, 229, 255, 0.45)',
        backgroundColor: 'rgba(0, 229, 255, 0.08)',
      },
      text,
    );

  const address = (text: string) =>
    div({ fontFamily: 'JetBrains Mono', fontSize: 24, fontWeight: 500, color: MUTED }, text);

  /** A window of a capture: `area` of the picture (in the source's pixels), shown `scale` times its size. */
  const shot = (
    url: string,
    cut: Cut,
    area: { left: number; top: number; width: number; height: number },
    scale: number,
    at: { left: number; top: number },
  ) => {
    return div(
      {
        position: 'absolute',
        left: at.left,
        top: at.top,
        width: Math.round(area.width * scale),
        height: Math.round(area.height * scale),
        overflow: 'hidden',
        borderRadius: 14,
        border: '1.5px solid rgba(255, 255, 255, 0.16)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)',
        backgroundColor: '#0E131A',
      },
      el(
        'img',
        {
          position: 'absolute',
          left: -Math.round(area.left * scale),
          top: -Math.round(area.top * scale),
          width: Math.round(cut.source.width * scale),
          height: Math.round(cut.source.height * scale),
        },
        undefined,
        {
          src: url,
          width: Math.round(cut.source.width * scale),
          height: Math.round(cut.source.height * scale),
        },
      ),
    );
  };

  const ground = (children: Child[]) =>
    div(
      {
        position: 'relative',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        flexDirection: 'column',
        backgroundColor: BRAND_BACKGROUND,
        backgroundImage: [
          'radial-gradient(circle at 12% 18%, rgba(0, 229, 255, 0.20) 0%, rgba(0, 229, 255, 0) 45%)',
          'radial-gradient(circle at 92% 96%, rgba(180, 255, 57, 0.10) 0%, rgba(180, 255, 57, 0) 50%)',
        ].join(', '),
        fontFamily: 'Inter',
        color: FOREGROUND,
        overflow: 'hidden',
      },
      [
        div({ position: 'absolute', left: 0, top: 0, width: CARD_WIDTH, height: 6, backgroundImage: GRADIENT }),
        ...children,
      ],
    );

  const gradientText = (text: string) =>
    div({ backgroundImage: GRADIENT, backgroundClip: 'text', color: 'transparent', paddingBottom: 6 }, text);

  const templates = {
    async home(card: HomeCard): Promise<Element> {
      const column = 510;
      const size = await fit(card.lines, column, 60, 36);
      const scale = 0.64;
      const projectsAt = { left: 600, top: 96 };
      const product = picture('product', card.locale);
      // The line and the chip, centred in the height under the wordmark.
      const block = card.lines.length * size * 1.12 + 40 + 48;
      return ground([
        div({ position: 'absolute', left: PADDING_X, top: 64 }, brand(56)),
        div(
          {
            position: 'absolute',
            left: PADDING_X,
            top: Math.round(150 + (CARD_HEIGHT - 150 - 40 - block) / 2),
            width: column,
            flexDirection: 'column',
            gap: 40,
          },
          [
            div({ flexDirection: 'column', fontSize: size, fontWeight: 800, lineHeight: 1.12, letterSpacing: -1 }, [
              ...card.lines.map((line, i) => (i === 1 ? gradientText(line) : div({}, line))),
            ]),
            chip(card.chip),
          ],
        ),
        shot(product, PRODUCT, PRODUCT_WINDOWS.projects, scale, projectsAt),
        shot(product, PRODUCT, PRODUCT_WINDOWS.terminal, scale, {
          left: projectsAt.left + Math.round(PRODUCT_WINDOWS.terminal.left * scale),
          top: projectsAt.top + Math.round(PRODUCT_WINDOWS.terminal.top * scale),
        }),
      ]);
    },

    async feature(card: FeatureCard): Promise<Element> {
      const column = 470;
      // Three lines of the column at most: the longest word fits a line, the whole title three of them (with a
      // margin for where the lines break).
      const size = Math.min(
        await fit(card.title.split(/\s+/), column, 60, 32),
        await fit([card.title], column * 2.6, 60, 32),
      );
      return ground([
        div({ position: 'absolute', left: PADDING_X, top: 64 }, brand(48)),
        div({ position: 'absolute', left: PADDING_X, top: 168, width: column, flexDirection: 'column', gap: 28 }, [
          chip(card.chip),
          div({ fontSize: size, fontWeight: 800, lineHeight: 1.12, letterSpacing: -1 }, card.title),
        ]),
        div({ position: 'absolute', left: PADDING_X, bottom: 56 }, address(card.address)),
        shot(picture('review', card.locale), REVIEW, REVIEW_DIFF, 1, { left: 580, top: 96 }),
      ]);
    },

    async page(card: PageCard): Promise<Element> {
      const width = CARD_WIDTH - 2 * PADDING_X;
      // The title on one line when it fits there large enough, else on two at the size it fills about 1.8 of them;
      // the line under it a little smaller under two.
      const single = await fit([card.title], width, 92, 0);
      const twoLines = single < 64;
      const size = twoLines ? await fit([card.title], width * 1.8, 68, 44) : single;
      return ground([
        div(
          {
            position: 'absolute',
            left: PADDING_X,
            top: 64,
            right: PADDING_X,
            justifyContent: 'space-between',
            alignItems: 'center',
          },
          [brand(48), ...(card.chip ? [chip(card.chip)] : [])],
        ),
        // Between the wordmark and the address, centred in the height.
        div(
          {
            position: 'absolute',
            left: PADDING_X,
            top: 136,
            width,
            height: 400,
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 24,
          },
          [
            div({ fontSize: size, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1, lineClamp: 2 }, card.title),
            div(
              {
                fontSize: twoLines ? 30 : 34,
                fontWeight: 500,
                lineHeight: 1.35,
                color: '#B5C0CC',
                lineClamp: 3,
              },
              card.text,
            ),
          ],
        ),
        div(
          {
            position: 'absolute',
            left: PADDING_X,
            right: PADDING_X,
            bottom: 52,
            justifyContent: 'space-between',
            alignItems: 'center',
          },
          [
            address(card.address),
            ...(card.badge ? [div({ fontSize: 24, fontWeight: 700, color: MUTED }, card.badge)] : []),
          ],
        ),
      ]);
    },
  };

  return {
    async render(card) {
      const tree =
        card.template === 'home'
          ? await templates.home(card)
          : card.template === 'feature'
            ? await templates.feature(card)
            : await templates.page(card);
      const svg = await satori(tree as Parameters<typeof satori>[0], {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        fonts,
      });
      return sharp(Buffer.from(svg)).png({ compressionLevel: 9, effort: 10 }).toBuffer();
    },
  };
}
