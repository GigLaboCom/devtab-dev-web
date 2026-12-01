/**
 * The Markdown twins of the indexed pages (src/lib/twins.ts): every page of
 * `indexedPages` in every locale, at `<page>/index.md` and `<page>.md`,
 * prerendered from the catalogues. The static files are served as
 * `text/markdown` by any host; an address that is no twin is the 404.
 */
import type { APIRoute } from 'astro';
import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { defaultLocale, localePath, locales, messages, type Locale } from '../i18n';
import { gaId } from '../lib/analytics';
import { indexedPages, type IndexedPage } from '../lib/seo';
import { twin, twinPaths } from '../lib/twins';

export function getStaticPaths() {
  return locales.flatMap(locale =>
    indexedPages.flatMap(page =>
      twinPaths(locale === defaultLocale ? '' : `${localePath(locale)}/`, page.path).map(file => ({
        params: { twin: file.replace(/\.md$/, '') },
        props: { locale, page },
      })),
    ),
  );
}

export const GET: APIRoute = ({ props, site }) => {
  const { locale, page } = props as { locale: Locale; page: IndexedPage };
  const text = twin({
    locale,
    page,
    t: messages(locale),
    url: (other, path) => getAbsoluteLocaleUrl(other, path),
    languages: locales.map(other => ({ locale: other, name: messages(other).language.name })),
    pages: indexedPages,
    llms: new URL('/llms.txt', site).href,
    analytics: gaId() !== undefined,
  });
  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
