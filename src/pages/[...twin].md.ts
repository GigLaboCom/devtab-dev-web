/**
 * The Markdown twins of the indexed pages (src/lib/twins.ts): every page of
 * `indexedPages` in every locale, at `<page>/index.md` and `<page>.md`. The
 * server answers them, not a static file, for their headers
 * (`twinHeaders`: `text/markdown`, `Link` to the page and to /llms.txt,
 * CORS, caching), which the Node adapter's static files cannot carry. An
 * address that ends with `.md` but is no twin answers a plain 404.
 *
 * A twin says what its page says: the catalogues are the pages' own, and
 * the values a page reads when the site is built (who provides the site,
 * whether the build has analytics, the site's address) come from the build
 * here too, inlined by Vite, never from the server's environment. The plans
 * page's twin reads the plans from the API on each request, as the page
 * does, and answers as the page: cached for five minutes, or 503 with
 * `no-store` when the API cannot give them.
 */
import type { APIRoute } from 'astro';
import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { defaultLocale, localePath, locales, messages, type Locale } from '../i18n';
import { gaId } from '../lib/analytics';
import { plans } from '../lib/api/client';
import { operator } from '../lib/operator';
import { indexedPages, type IndexedPage } from '../lib/seo';
import { liveTwinCache, twin, twinHeaders, twinNotFound, twinPaths } from '../lib/twins';

export const prerender = false;

/** Every twin's site path (`ru/cookies.md`, `.md`), to its locale and page. */
const twins = new Map<string, { locale: Locale; page: IndexedPage }>(
  locales.flatMap(locale =>
    indexedPages.flatMap(page =>
      twinPaths(locale === defaultLocale ? '' : `${localePath(locale)}/`, page.path).map(
        path => [path, { locale, page }] as const,
      ),
    ),
  ),
);

/** The build's values: Vite replaces each `PUBLIC_` name of `import.meta.env` when the site is built, as the pages read them from `process.env` then. */
const build = {
  operator: operator({
    PUBLIC_LEGAL_NAME: import.meta.env.PUBLIC_LEGAL_NAME,
    PUBLIC_LEGAL_ADDRESS: import.meta.env.PUBLIC_LEGAL_ADDRESS,
    PUBLIC_LEGAL_REPRESENTATIVE: import.meta.env.PUBLIC_LEGAL_REPRESENTATIVE,
    PUBLIC_LEGAL_EMAIL: import.meta.env.PUBLIC_LEGAL_EMAIL,
  }),
  analytics: gaId(import.meta.env.PUBLIC_GA_ID) !== undefined,
};

export const GET: APIRoute = async ({ params, site }) => {
  const found = twins.get(`${params.twin ?? ''}.md`);
  if (!found || !site) return twinNotFound();
  const { locale, page } = found;
  const pageUrl = getAbsoluteLocaleUrl(locale, page.path);
  const llms = new URL('/llms.txt', site).href;
  // The one live page: its plans, from the API, in its language (null: the API could not give them).
  const catalogue = page.id === 'pro' ? await plans(locale) : undefined;
  const text = twin({
    locale,
    page,
    t: messages(locale),
    url: (other, path) => getAbsoluteLocaleUrl(other, path),
    languages: locales.map(other => ({ locale: other, name: messages(other).language.name })),
    pages: indexedPages,
    llms,
    analytics: build.analytics,
    // The site's host as the build knew it (the `site` of astro.config.mjs), not the server's SITE_URL.
    operator: { ...build.operator, site: site.host },
    plans: catalogue,
  });
  if (catalogue === undefined) return new Response(text, { headers: twinHeaders(locale, pageUrl, llms) });
  return new Response(text, {
    status: catalogue ? 200 : 503,
    headers: twinHeaders(locale, pageUrl, llms, catalogue ? liveTwinCache : 'no-store'),
  });
};
