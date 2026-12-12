/**
 * The site's languages, as data: every language the site is built to take
 * (`supportedLocales`, Chrome's 55, as the extension has them) and those it
 * has a catalogue for (`locales`, the implemented ones). The first
 * implemented one is the default: its pages live at the root (`/`), every
 * other locale's under its own prefix (`/ru/`, `/pt-br/`). Adding one of the
 * supported languages is one code in `locales` and one catalogue in
 * `messages/` (docs/localisation.md, "Add a locale"); the routes, the language switch, the
 * alternates and the sitemap follow from the list.
 *
 * Codes are BCP 47 tags, the web's form (`pt-BR`): the same string is the
 * catalogue's file name, `<html lang>` and `hreflang`; the address prefix is
 * the tag in lower case (`localePath`), as Astro writes its links. Chrome
 * writes the same languages with an underscore (`pt_BR`); `matchLocale`
 * takes either.
 */

/**
 * Every language Chrome's extensions can be translated into, by its BCP 47
 * tag, with its English name: Chrome's 55
 * (https://developer.chrome.com/docs/extensions/reference/api/i18n#locales).
 */
export const supportedLocales = {
  am: 'Amharic',
  ar: 'Arabic',
  bg: 'Bulgarian',
  bn: 'Bengali',
  ca: 'Catalan',
  cs: 'Czech',
  da: 'Danish',
  de: 'German',
  el: 'Greek',
  en: 'English',
  'en-AU': 'English (Australia)',
  'en-GB': 'English (Great Britain)',
  'en-US': 'English (USA)',
  es: 'Spanish',
  'es-419': 'Spanish (Latin America and Caribbean)',
  et: 'Estonian',
  fa: 'Persian',
  fi: 'Finnish',
  fil: 'Filipino',
  fr: 'French',
  gu: 'Gujarati',
  he: 'Hebrew',
  hi: 'Hindi',
  hr: 'Croatian',
  hu: 'Hungarian',
  id: 'Indonesian',
  it: 'Italian',
  ja: 'Japanese',
  kn: 'Kannada',
  ko: 'Korean',
  lt: 'Lithuanian',
  lv: 'Latvian',
  ml: 'Malayalam',
  mr: 'Marathi',
  ms: 'Malay',
  nl: 'Dutch',
  no: 'Norwegian',
  pl: 'Polish',
  'pt-BR': 'Portuguese (Brazil)',
  'pt-PT': 'Portuguese (Portugal)',
  ro: 'Romanian',
  ru: 'Russian',
  sk: 'Slovak',
  sl: 'Slovenian',
  sr: 'Serbian',
  sv: 'Swedish',
  sw: 'Swahili',
  ta: 'Tamil',
  te: 'Telugu',
  th: 'Thai',
  tr: 'Turkish',
  uk: 'Ukrainian',
  vi: 'Vietnamese',
  'zh-CN': 'Chinese (China)',
  'zh-TW': 'Chinese (Taiwan)',
} as const;

export type SupportedLocale = keyof typeof supportedLocales;

/**
 * The languages the site is written in, each with a catalogue in
 * `messages/<code>.ts`: the same six as the extension. The first is the
 * default and the fallback.
 */
export const locales = ['en', 'ru', 'de', 'es', 'fr', 'pt-BR'] as const satisfies readonly SupportedLocale[];

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = locales[0];

/** The address prefix of a locale: its tag in lower case (`pt-BR` → `pt-br`). */
export function localePath(locale: Locale): string {
  return locale.toLowerCase();
}

/**
 * The implemented locale for a language tag from outside (a form, an
 * address, an account's metadata, a browser's `Accept-Language` entry), in
 * either form (`pt-BR`, `pt_BR`, any case): the same language, else its base
 * language (`de-AT` → `de`), else null.
 */
export function matchLocale(raw: string | null | undefined): Locale | null {
  if (!raw) return null;
  const wanted = raw.trim().replace(/_/g, '-').toLowerCase();
  const exact = locales.find(locale => locale.toLowerCase() === wanted);
  if (exact) return exact;
  const base = wanted.split('-')[0];
  return locales.find(locale => locale.toLowerCase() === base) ?? null;
}

/** `matchLocale`, falling back to `fallback` (English unless given) for a language the site lacks. */
export function resolveLocale(raw: string | null | undefined, fallback: Locale = defaultLocale): Locale {
  return matchLocale(raw) ?? fallback;
}
