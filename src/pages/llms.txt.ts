/**
 * `/llms.txt`: the map of the site for AI agents (src/lib/llms.ts), in
 * English, listing every indexed page in every locale from the catalogues.
 * The server answers it, not a static file, for its headers: CORS open (an
 * agent in a browser reads it from another origin) and caching, which the
 * Node adapter's static files cannot carry. Plain text, never `noindex`: an
 * agent that honours `noindex` would refuse it.
 */
import type { APIRoute } from 'astro';
import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { locales, messages } from '../i18n';
import { supportedLocales } from '../i18n/config';
import { llmsHeaders, llmsTxt } from '../lib/llms';
import { indexedPages } from '../lib/seo';
import { toolModel } from '../lib/tools/data';
import { toolIndex, toolPages } from '../lib/tools/pages';
import { docsDocument } from '../lib/docs/content';
import { docsPages } from '../lib/docs/pages';
import { twinUrl } from '../lib/twins';

export const prerender = false;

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
      tools: [
        ...toolPages.map(page => ({
          path: page.path,
          locales: page.locales,
          modified: page.modified,
          text: (locale: string) => toolModel(page, locale as (typeof locales)[number]),
        })),
        // The list of tools by category, after the pages it lists.
        ...(toolIndex
          ? [
              {
                path: toolIndex.path,
                locales: toolIndex.locales,
                modified: toolIndex.modified,
                text: (locale: string) => messages(locale as (typeof locales)[number]).tools.index,
              },
            ]
          : []),
      ],
      docs: docsPages.map(page => ({
        path: page.path,
        locales: page.locales,
        modified: page.modified,
        text: (locale: string) => docsDocument(page, locale as (typeof locales)[number]).frontmatter,
      })),
    }),
    { headers: llmsHeaders },
  );
