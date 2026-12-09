/**
 * Links to the documentation from the pages of every language: a page in the
 * visitor's language where it is written, otherwise the English one (the
 * guide is in English only for now). Never an address without a page.
 */
import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from '../../i18n/config.ts';
import { docsPages } from './pages.ts';

export function docsHrefIn(locale: Locale, id = 'index'): string {
  const page = docsPages.find(entry => entry.id === id);
  if (!page) throw new Error(`No documentation page ${id}`);
  return getRelativeLocaleUrl(page.locales.includes(locale) ? locale : (page.locales[0] ?? 'en'), page.path);
}
