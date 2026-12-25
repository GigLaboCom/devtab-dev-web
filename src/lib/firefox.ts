/**
 * What the site says of Firefox, on or off by one switch (`firefoxSince` of
 * src/lib/store.ts; docs/pages.md, "Firefox").
 *
 * A text of the catalogues (src/i18n/messages/) or of the documentation
 * (src/content/docs/) holds both of its forms side by side, in passages:
 *
 * - `<!-- firefox -->…<!-- /firefox -->`: said once Firefox Add-ons has the
 *   extension;
 * - `<!-- until-firefox -->…<!-- /until-firefox -->`: said until then.
 *
 * A passage may be a few words of a sentence, a whole string of a list (a
 * paragraph or an item then comes and goes with it) or, in Markdown, whole
 * paragraphs, each mark on a line of its own with an empty line on either
 * side. In Markdown no line begins with a mark and goes on with words: the
 * renderer takes such a line for HTML of its own. An item of a list there
 * begins its passage at the end of the item before it.
 *
 * In a catalogue `{since}` is the day of the listing in the catalogue's
 * language, for the legal texts' "Last updated"; in the documentation
 * `{{FIREFOX_LISTING}}` is "Firefox Add-ons", linked to the listing. The
 * marks never reach a page: `messages()` and the documentation's pages and
 * twins settle them first.
 *
 * Pure: the pages, the twins and the tests read it.
 */
import { storeHref } from './heroExperiment.ts';
import { FIREFOX_LISTING, firefoxSince } from './store.ts';

const PASSAGE = /<!-- (firefox|until-firefox) -->([\s\S]*?)<!-- \/\1 -->/g;

/** Whether a text has a passage for Firefox, or a mark of one. */
export const hasFirefoxPassage = (text: string): boolean => /<!-- \/?(?:until-)?firefox -->/.test(text);

/** A text with its passages settled: `since` is the day of the listing, `null` without one. */
export function firefoxText(text: string, since: string | null = firefoxSince): string {
  return text.replace(PASSAGE, (_whole, which: string, passage: string) =>
    (which === 'firefox') === (since !== null) ? passage : '',
  );
}

/** The listing as the documentation links it: by the store's name, the documentation as the link's place. */
const LISTING = { name: 'Firefox Add-ons', href: storeHref(FIREFOX_LISTING, 'docs') };

/** A documentation page's Markdown: as `firefoxText`, the listing linked, without the empty lines a passage leaves. */
export function firefoxDocs(markdown: string, since: string | null = firefoxSince): string {
  return firefoxText(markdown, since)
    .replaceAll('{{FIREFOX_LISTING}}', `[${LISTING.name}](${LISTING.href})`)
    .replace(/\n{3,}/g, '\n\n');
}

/** The same page's HTML, as Astro renders its Markdown. */
export function firefoxDocsHtml(html: string, since: string | null = firefoxSince): string {
  return firefoxText(html, since)
    .replaceAll('{{FIREFOX_LISTING}}', `<a href="${LISTING.href.replaceAll('&', '&amp;')}">${LISTING.name}</a>`)
    .replace(/\n{3,}/g, '\n\n');
}

/** The day of a page that the listing changes: the listing's, when it is the later one. */
export const datedWithFirefox = (modified: string, since: string | null = firefoxSince): string =>
  since !== null && since > modified ? since : modified;

/** A day as a legal text writes it: `26 December 2026`, `26 декабря 2026`, `26. Dezember 2026`. */
export function writtenDay(day: string, locale: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(date)
    .replace(/\s*г\.$/, '');
}

/**
 * A catalogue with every string's passages settled. A string of a list left
 * empty leaves the list: a paragraph or an item said only with the listing,
 * or only without it. The shape stays the catalogue's.
 */
export function firefoxCatalogue<T>(catalogue: T, locale: string, since: string | null = firefoxSince): T {
  const settle = (value: unknown): unknown => {
    if (typeof value === 'string') {
      const text = firefoxText(value, since);
      return since === null ? text : text.replaceAll('{since}', writtenDay(since, locale));
    }
    if (Array.isArray(value)) return value.map(settle).filter(item => item !== '');
    if (value && typeof value === 'object')
      return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, settle(inner)]));
    return value;
  };
  return settle(catalogue) as T;
}
