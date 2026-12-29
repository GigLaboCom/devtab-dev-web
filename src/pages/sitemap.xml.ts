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
 * alternates among those languages only. A tool page whose film this
 * build publishes, with its poster, carries it as a video entry (Google's
 * video sitemap extension): the same title, steps, poster, file, length and
 * date as the page's VideoObject (src/lib/tools/ld.ts), a W3C date and time
 * with its zone (`isoDateTime`, src/lib/ldjson.ts). The home page carries
 * the promo film the same way (src/lib/promoVideo.ts), and a page of the
 * guide each film that stands on it (src/lib/docs/films.ts). The tests check it
 * against the pages the build actually wrote and the server's pages.
 */
import type { APIRoute } from 'astro';
import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { defaultLocale, locales, messages } from '../i18n';
import { docsFilms } from '../lib/docs/content';
import { filmLd } from '../lib/docs/films';
import { docsDefaultLocale, docsPages } from '../lib/docs/pages';
import { framingModified } from '../lib/llms';
import { promoLd, type FilmLd } from '../lib/promoVideo';
import { indexedPages } from '../lib/seo';
import { toolModel } from '../lib/tools/data';
import { toolLd } from '../lib/tools/ld';
import { toolDefaultLocale, toolIndex, toolPages } from '../lib/tools/pages';

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A film's entry on its page (Google's video sitemap extension), within the extension's limits. */
const videoEntry = (
  film: Pick<FilmLd, 'name' | 'description' | 'thumbnailUrl' | 'contentUrl' | 'embedUrl' | 'seconds' | 'uploadDate'>,
): string[] => [
  '    <video:video>',
  `      <video:thumbnail_loc>${escapeXml(film.thumbnailUrl)}</video:thumbnail_loc>`,
  `      <video:title>${escapeXml(film.name)}</video:title>`,
  `      <video:description>${escapeXml(film.description.slice(0, 2048))}</video:description>`,
  film.contentUrl
    ? `      <video:content_loc>${escapeXml(film.contentUrl)}</video:content_loc>`
    : `      <video:player_loc>${escapeXml(film.embedUrl ?? '')}</video:player_loc>`,
  `      <video:duration>${Math.min(28800, Math.max(1, film.seconds))}</video:duration>`,
  `      <video:publication_date>${film.uploadDate}</video:publication_date>`,
  '    </video:video>',
];

export const GET: APIRoute = ({ site }) => {
  // The home page's promo film, as its VideoObject gives it: our file, or YouTube's frame when the film is there.
  const homeVideo = videoEntry(promoLd(new URL('/', site).href));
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
        // The home page's promo film (src/lib/promoVideo.ts), as its VideoObject gives it.
        ...(path === '' ? homeVideo : []),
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
      const video = toolLd({
        model: toolModel(page, locale),
        origin: new URL('/', site).href,
        modified: page.modified[locale] ?? '',
      }).video;
      entries.push(
        [
          '  <url>',
          `    <loc>${escapeXml(getAbsoluteLocaleUrl(locale, page.path))}</loc>`,
          `    <lastmod>${page.modified[locale]}</lastmod>`,
          alternates,
          ...(video ? videoEntry(video) : []),
          '  </url>',
        ].join('\n'),
      );
    }
  }
  // The list of tools by category, in its languages, after the pages it lists.
  if (toolIndex) {
    const index = toolIndex;
    const xDefault = index.locales.includes(defaultLocale) ? defaultLocale : index.locales[0];
    const alternates = [
      ...index.locales.map(locale => [locale, getAbsoluteLocaleUrl(locale, index.path)]),
      ['x-default', getAbsoluteLocaleUrl(xDefault, index.path)],
    ]
      .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(href)}"/>`)
      .join('\n');
    for (const locale of index.locales) {
      entries.push(
        [
          '  <url>',
          `    <loc>${escapeXml(getAbsoluteLocaleUrl(locale, index.path))}</loc>`,
          `    <lastmod>${index.modified[locale]}</lastmod>`,
          alternates,
          '  </url>',
        ].join('\n'),
      );
    }
  }
  // The documentation, each page in the languages it is written in, with alternates among those only.
  for (const page of docsPages) {
    const alternates = [
      ...page.locales.map(locale => [locale, getAbsoluteLocaleUrl(locale, page.path)]),
      ['x-default', getAbsoluteLocaleUrl(docsDefaultLocale(page), page.path)],
    ]
      .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(href)}"/>`)
      .join('\n');
    for (const locale of page.locales) {
      const input = {
        origin: new URL('/', site).href,
        pageUrl: getAbsoluteLocaleUrl(locale, page.path),
        siteName: messages(locale).site.name,
        locale,
      };
      // The films that stand on this page, as its VideoObjects give them; the Video guide only links them.
      const films = docsFilms(locale).flatMap(view => (view.page.id === page.id ? (filmLd(view, input) ?? []) : []));
      entries.push(
        [
          '  <url>',
          `    <loc>${escapeXml(getAbsoluteLocaleUrl(locale, page.path))}</loc>`,
          `    <lastmod>${page.modified[locale]}</lastmod>`,
          alternates,
          ...films.flatMap(videoEntry),
          '  </url>',
        ].join('\n'),
      );
    }
  }
  const llmsModified = [
    framingModified,
    ...indexedPages.map(page => page.modified),
    ...toolPages.flatMap(page => Object.values(page.modified)),
    ...Object.values(toolIndex?.modified ?? {}),
    ...docsPages.flatMap(page => Object.values(page.modified)),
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
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
