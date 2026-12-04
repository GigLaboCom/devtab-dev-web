/**
 * `/sitemap.xml`: every page search engines may index (`indexedPages`: the
 * pages of `src/lib/pages.ts` and the indexed ones of
 * `src/lib/serverPages.ts`) in every locale, each with its `<lastmod>` (the
 * page's `modified`, the same date its structured data gives) and its
 * alternates in all locales and `x-default` (the default locale). The
 * server's `noindex` pages, the 404 and the Markdown twins are never listed:
 * a twin points back at its page. `/llms.txt` is, once, dated by the newest
 * of its framing and the pages it lists: it repeats no page, so it is a
 * document of its own. The tool pages (src/lib/tools/pages.ts) follow, each
 * in the languages it is written in, with the date of each language and
 * alternates among those languages only. The tests check it against the
 * pages the build actually wrote and the server's pages.
 */
import type { APIRoute } from 'astro';
import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { defaultLocale, locales } from '../i18n';
import { framingModified } from '../lib/llms';
import { indexedPages } from '../lib/seo';
import { toolDefaultLocale, toolPages } from '../lib/tools/pages';

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = ({ site }) => {
  const entries = indexedPages.flatMap(({ path, modified }) => {
    const alternates = [
      ...locales.map(locale => [locale, getAbsoluteLocaleUrl(locale, path)]),
      ['x-default', getAbsoluteLocaleUrl(defaultLocale, path)],
    ]
      .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(href)}"/>`)
      .join('\n');
    return locales.map(locale =>
      [
        '  <url>',
        `    <loc>${escapeXml(getAbsoluteLocaleUrl(locale, path))}</loc>`,
        `    <lastmod>${modified}</lastmod>`,
        alternates,
        '  </url>',
      ].join('\n'),
    );
  });
  for (const page of toolPages) {
    const alternates = [
      ...page.locales.map(locale => [locale, getAbsoluteLocaleUrl(locale, page.path)]),
      ['x-default', getAbsoluteLocaleUrl(toolDefaultLocale(page), page.path)],
    ]
      .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(href)}"/>`)
      .join('\n');
    for (const locale of page.locales) {
      entries.push(
        [
          '  <url>',
          `    <loc>${escapeXml(getAbsoluteLocaleUrl(locale, page.path))}</loc>`,
          `    <lastmod>${page.modified[locale]}</lastmod>`,
          alternates,
          '  </url>',
        ].join('\n'),
      );
    }
  }
  const llmsModified = [
    framingModified,
    ...indexedPages.map(page => page.modified),
    ...toolPages.flatMap(page => Object.values(page.modified)),
  ]
    .sort()
    .at(-1);
  entries.push(
    [
      '  <url>',
      `    <loc>${new URL('/llms.txt', site)}</loc>`,
      `    <lastmod>${llmsModified}</lastmod>`,
      '  </url>',
    ].join('\n'),
  );
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
