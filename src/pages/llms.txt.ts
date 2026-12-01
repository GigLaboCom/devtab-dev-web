/**
 * `/llms.txt`: the map of the site for AI agents (src/lib/llms.ts), in
 * English, listing every indexed page in every locale from the catalogues.
 * Prerendered like the pages, plain text, never `noindex`: an agent that
 * honours `noindex` would refuse it.
 */
import type { APIRoute } from 'astro';
import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { locales, messages } from '../i18n';
import { supportedLocales } from '../i18n/config';
import { llmsTxt } from '../lib/llms';
import { indexedPages } from '../lib/seo';
import { twinUrl } from '../lib/twins';

export const GET: APIRoute = ({ site }) =>
  new Response(
    llmsTxt({
      siteUrl: new URL('/', site).href,
      siteName: messages(locales[0]).site.name,
      locales,
      languageNames: Object.fromEntries(
        locales.map(locale => [locale, { own: messages(locale).language.name, english: supportedLocales[locale] }]),
      ),
      pages: indexedPages,
      text: (locale, id) => messages(locale as (typeof locales)[number]).pages[id],
      url: (locale, path) => getAbsoluteLocaleUrl(locale, path),
      twin: (locale, path) => twinUrl(getAbsoluteLocaleUrl(locale, path)),
    }),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
