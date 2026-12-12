/**
 * The code font and code size a visitor chooses in the header (src/components/CodeFontSwitch.astro; docs/pages.md,
 * "Code font"): the font of the code on every page — code blocks, the live tools, Text Diff and the scratches — and
 * its size in steps. Free, kept in this browser only (`localStorage['devtab-code-font']`, `{"family":"fira-code",
 * "size":14}`; no key with the defaults), never sent anywhere, analytics included.
 *
 * The theme's script in <head> (src/lib/themeScript.ts) reads the key before the first paint and sets `data-code-font`
 * and `data-code-size` on <html> (none with the defaults); src/styles/global.css turns them into `--code-font`,
 * `--code-size` and `--code-leading`. Sizes come in steps, not any number, so that the room each live tool takes is
 * measured for every step in advance (script/live-heights.ts) and nothing moves when the tool comes.
 *
 * Every font is self-hosted (@fontsource and hack-font, BaseLayout.astro), under an open licence, with Cyrillic; the
 * browser downloads only the one in use. Their licences: public/licenses/fonts.txt, linked from the footer.
 *
 * Pure, no Astro import: the head script, the sync and the tests read it too.
 */

/** The licences of the site's fonts, the code fonts among them (the footer links it). */
export const FONT_NOTICES = '/licenses/fonts.txt';

/** The key in localStorage. */
export const CODE_FONT_KEY = 'devtab-code-font';

export interface CodeFont {
  /** The value of `data-code-font` and in storage. */
  readonly id: string;
  /** Its own name, as the menu shows it (a name, never translated). */
  readonly name: string;
  /** The CSS family the face is declared under (its @font-face). */
  readonly family: string;
}

/** The fonts on offer, the default first. */
export const codeFonts: readonly CodeFont[] = [
  { id: 'jetbrains-mono', name: 'JetBrains Mono', family: 'JetBrains Mono Variable' },
  { id: 'ibm-plex-mono', name: 'IBM Plex Mono', family: 'IBM Plex Mono' },
  { id: 'fira-code', name: 'Fira Code', family: 'Fira Code Variable' },
  { id: 'source-code-pro', name: 'Source Code Pro', family: 'Source Code Pro Variable' },
  { id: 'cascadia-code', name: 'Cascadia Code', family: 'Cascadia Code Variable' },
  { id: 'hack', name: 'Hack', family: 'Hack' },
];

export const defaultCodeFont = 'jetbrains-mono';

/** The code sizes in CSS pixels, each with its line height. */
export const codeSizes = [
  { size: 12, leading: 18 },
  { size: 13, leading: 20 },
  { size: 14, leading: 22 },
  { size: 16, leading: 24 },
  { size: 18, leading: 28 },
] as const;

export const defaultCodeSize = 13;

/** What a visitor chose: a font of `codeFonts` and a size of `codeSizes`. */
export interface CodeChoice {
  readonly family: string;
  readonly size: number;
}

/** The choice kept under CODE_FONT_KEY, the defaults for whatever is missing, unknown or not JSON. */
export function readCodeChoice(raw: string | null): CodeChoice {
  let family = defaultCodeFont;
  let size: number = defaultCodeSize;
  try {
    const kept = JSON.parse(raw ?? 'null') as unknown;
    if (kept && typeof kept === 'object') {
      const { family: f, size: s } = kept as Record<string, unknown>;
      if (codeFonts.some(font => font.id === f)) family = f as string;
      if (codeSizes.some(step => step.size === s)) size = s as number;
    }
  } catch {
    // Not JSON: the defaults.
  }
  return { family, size };
}
