/**
 * Every icon the site serves, in one place: which file, from which drawing
 * (`tile.ts`), at which size, and which of them the head
 * (`src/components/HeadIcons.astro`), the manifest and browserconfig.xml point
 * at. `script/icons.ts` writes the files into `public/`; `tests/icons.test.ts`
 * fails when a file listed here is missing or has the wrong size, so a new
 * entry needs `pnpm icons`.
 *
 * Relative imports with their extension only: the generator runs this file
 * with Node's type stripping, and the head component imports it too.
 */
import type { Locale } from '../i18n/config.ts';
import { wordmark } from '../i18n/wordmark.ts';
import type { PageId } from '../lib/pages.ts';
import type { ServerPageId } from '../lib/serverPages.ts';
import { BRAND_BACKGROUND, GRADIENT_FROM, type IconSource } from './tile.ts';

export interface RasterIcon {
  file: string;
  width: number;
  height: number;
  source: IconSource;
}

const squares = (prefix: string, source: IconSource, sizes: readonly number[]): RasterIcon[] =>
  sizes.map(size => ({ file: `${prefix}-${size}x${size}.png`, width: size, height: size, source }));

/**
 * Classic favicons: tabs, bookmarks, history, browsers without SVG favicons.
 * 16 and 32 px from the small mark (its edges on the 16 px grid), 48 from
 * the master without its accents and glow, the rest from the master.
 */
const COMPACT_FAVICON_SIZES = [16, 32] as const;
const SMALL_FAVICON_SIZES = [48] as const;
const FAVICON_SIZES = [96, 192, 256, 512] as const;
/** Android and Chrome's home screen, through the manifest. */
const ANDROID_SIZES = [192, 512] as const;
/** Android's adaptive icons (`purpose: "maskable"`). */
const MASKABLE_SIZES = [512] as const;
/** iOS and iPadOS home screens: 180 for iPhones, 167 and 152 for iPads. */
const APPLE_SIZES = [152, 167, 180] as const;
/** Windows' pinned tiles (browserconfig.xml). */
const MSTILE_SIZES = [70, 150, 310] as const;
const MSTILE_WIDE: RasterIcon = { file: 'mstile-310x150.png', width: 310, height: 150, source: 'wide' };
/** Sizes packed into favicon.ico, smallest first, each from its drawing. */
export const ICO_SIZES = [16, 32, 48] as const;
export const icoSource = (size: number): IconSource => (size <= 32 ? 'compact' : 'small');

export const rasterIcons: readonly RasterIcon[] = [
  ...squares('favicon', 'compact', COMPACT_FAVICON_SIZES),
  ...squares('favicon', 'small', SMALL_FAVICON_SIZES),
  ...squares('favicon', 'tile', FAVICON_SIZES),
  ...squares('android-chrome', 'tile', ANDROID_SIZES),
  ...squares('maskable-icon', 'maskable', MASKABLE_SIZES),
  ...squares('apple-touch-icon', 'square', APPLE_SIZES),
  ...squares('mstile', 'square', MSTILE_SIZES),
  MSTILE_WIDE,
];

export const vectorIcons: readonly { file: string; source: IconSource }[] = [
  { file: 'favicon.svg', source: 'compact' },
  { file: 'safari-pinned-tab.svg', source: 'mono' },
  { file: 'logo-white.svg', source: 'mark' },
  // The header's and the footer's logo (BrandMark.astro).
  { file: 'logo.svg', source: 'small' },
];

/** `apple-touch-icon.png` without a size is what iOS asks for when no tag answers. */
export const aliases: readonly (readonly [from: string, to: string])[] = [
  ['apple-touch-icon-180x180.png', 'apple-touch-icon.png'],
];

export const FAVICON_ICO = 'favicon.ico';
export const MANIFEST = 'site.webmanifest';
export const BROWSERCONFIG = 'browserconfig.xml';
export const SAFARI_PINNED_TAB = 'safari-pinned-tab.svg';
/** The site's share card (Open Graph, X): one image for every locale, its only text the wordmark. */
export const OG_IMAGE = { file: 'og.png', width: 1200, height: 630 } as const;

export interface ShareCard {
  readonly file: string;
  readonly width: number;
  readonly height: number;
}

/**
 * The pages that have a share card of their own, by id: the site's card
 * with the page's title from its catalogue under the wordmark, drawn by
 * `pnpm icons` into `public/og/<name>.png`, or with `localised` one per
 * locale, `public/og/<name>.<locale>.png`, each in its own language. Every
 * other page shows `OG_IMAGE`. None yet: the pages' texts await the owner,
 * and a card is not drawn from placeholder copy.
 */
export const pageCards: Partial<Record<PageId | ServerPageId, { readonly name: string; readonly localised: boolean }>> =
  {};

/** The share card a page shows in a locale: its own (`pageCards`), or the site's. */
export function shareCard(page: PageId | ServerPageId | undefined, locale: Locale): ShareCard {
  const own = page === undefined ? undefined : pageCards[page];
  if (!own) return OG_IMAGE;
  const file = own.localised ? `og/${own.name}.${locale}.png` : `og/${own.name}.png`;
  return { file, width: OG_IMAGE.width, height: OG_IMAGE.height };
}

/** The publisher's logo in the structured data (`src/lib/ldjson.ts`): the tile at 512 px, one of `rasterIcons`. */
export const LOGO = { file: 'favicon-512x512.png', width: 512, height: 512 } as const;

/** The colour Safari tints the pinned-tab mask with: the gradient's violet end. */
export const MASK_ICON_COLOR = GRADIENT_FROM;
export const THEME_COLOR = BRAND_BACKGROUND;

export interface IconLink {
  rel: 'icon' | 'apple-touch-icon';
  href: string;
  type?: string;
  sizes?: string;
}

/** `<link rel="icon">` and `<link rel="apple-touch-icon">`, in order: SVG first, so browsers that read it stop there. */
export const iconLinks: readonly IconLink[] = [
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'icon', href: `/${FAVICON_ICO}`, sizes: ICO_SIZES.map(size => `${size}x${size}`).join(' ') },
  { rel: 'icon', href: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
  { rel: 'icon', href: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
];

/** The web app manifest, as served. */
export function webManifest(): string {
  const icons = [
    ...ANDROID_SIZES.map(size => ({
      src: `/android-chrome-${size}x${size}.png`,
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose: 'any',
    })),
    ...MASKABLE_SIZES.map(size => ({
      src: `/maskable-icon-${size}x${size}.png`,
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose: 'maskable',
    })),
  ];
  const manifest = {
    name: wordmark,
    short_name: wordmark,
    icons,
    theme_color: THEME_COLOR,
    background_color: BRAND_BACKGROUND,
    display: 'browser',
    start_url: '/',
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/** Windows' tile configuration, as served. */
export function browserconfigXml(): string {
  const [small, medium, large] = MSTILE_SIZES.map(size => `/mstile-${size}x${size}.png`);
  return `<?xml version="1.0" encoding="utf-8"?>
<browserconfig>
  <msapplication>
    <tile>
      <square70x70logo src="${small}"/>
      <square150x150logo src="${medium}"/>
      <wide310x150logo src="/${MSTILE_WIDE.file}"/>
      <square310x310logo src="${large}"/>
      <TileColor>${BRAND_BACKGROUND}</TileColor>
    </tile>
  </msapplication>
</browserconfig>
`;
}
