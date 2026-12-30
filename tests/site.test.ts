/**
 * The built site's static part (dist/client/, after `pnpm build`): every page
 * in every locale with the right language, canonical URL and alternates, a
 * sitemap of exactly those pages and the server's indexed ones, internal
 * links that reach a file or a page of the server, nothing loaded from
 * another host, and the content security policy on every page. The server's
 * pages themselves are tested on the running server, in server.test.ts.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { defaultLocale, locales } from '../src/i18n/config.ts';
import { analytics, analyticsSrc } from '../src/lib/analytics.ts';
import { pages } from '../src/lib/pages.ts';
import { framingModified } from '../src/lib/llms.ts';
import { indexedPages } from '../src/lib/seo.ts';
import { serverPages } from '../src/lib/serverPages.ts';
import { siteUrl } from '../src/lib/site.ts';
import { storeUrl } from '../src/lib/store.ts';
import { stores } from '../src/lib/storeLinks.ts';
import { NO_VARIANT, STORE_SOURCE, storeHref, storePlaces, type StorePlace } from '../src/lib/heroExperiment.ts';
import { sections } from '../src/lib/events.ts';
import { docsDefaultLocale, docsPages } from '../src/lib/docs/pages.ts';
import { toolDefaultLocale, toolIndex, toolPages } from '../src/lib/tools/pages.ts';
import { twinPaths } from '../src/lib/twins.ts';
import { startBuiltServer } from './built-server.ts';
import { cspProblems, metaPolicy, staticHeaderPolicies } from './csp.ts';
import { PROMO_HOST } from '../src/lib/promoVideo.ts';
import { TOOL_MEDIA_HOST } from '../src/lib/tools/media.ts';
import { decode, tags } from './html.ts';

const dist = new URL('../dist/client/', import.meta.url).pathname;
const origin = new URL(siteUrl).origin;

/** The locale-neutral paths of the prerendered pages. */
const pagePaths = Object.values(pages).map(page => page.path);

/** The address a page is served at: the default locale at the root, the others under their prefix. */
const pathOf = (locale: string, path: string) =>
  `${locale === defaultLocale ? '' : `/${locale.toLowerCase()}`}/${path}`.replace(/\/?$/, '/');
const urlOf = (locale: string, path: string) => new URL(pathOf(locale, path), origin).href;
const fileOf = (locale: string, path: string) => join(dist, pathOf(locale, path), 'index.html');

function files(directory: string, extension: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return files(path, extension);
    return entry.name.endsWith(extension) ? [path] : [];
  });
}

/** The paths of the server's pages, in every locale. */
/**
 * What the server answers rather than a file: its pages, /llms.txt and the
 * Markdown twins (llms.test.ts and twins.test.ts prove they answer).
 */
const serverPaths = new Set([
  ...Object.values(serverPages).flatMap(page => locales.map(locale => pathOf(locale, page.path))),
  '/llms.txt',
  ...locales.flatMap(locale =>
    indexedPages.flatMap(page =>
      twinPaths(locale === defaultLocale ? '' : `${locale.toLowerCase()}/`, page.path).map(path => `/${path}`),
    ),
  ),
  ...[...toolPages, ...(toolIndex ? [toolIndex] : []), ...docsPages].flatMap(page =>
    page.locales.flatMap(locale =>
      twinPaths(locale === defaultLocale ? '' : `${locale.toLowerCase()}/`, page.path).map(path => `/${path}`),
    ),
  ),
]);

/** The file a site path is served from, if the build has one, or what the server answers at that path. */
function served(path: string): string | undefined {
  const clean = decodeURIComponent(path.replace(/[?#].*$/, ''));
  if (serverPaths.has(clean)) return clean;
  return [join(dist, clean), join(dist, clean, 'index.html')].find(file => existsSync(file) && statSync(file).isFile());
}

test('the build exists', () => {
  assert.ok(existsSync(join(dist, 'index.html')), 'run pnpm build first');
});

test('every page exists in every locale, with its language, canonical URL and alternates', () => {
  for (const path of pagePaths) {
    for (const locale of locales) {
      const file = fileOf(locale, path);
      assert.ok(existsSync(file), `${relative(dist, file)} is missing`);
      const html = readFileSync(file, 'utf8');
      const where = relative(dist, file);

      assert.equal(tags(html, 'html')[0]?.get('lang'), locale, `${where}: <html lang>`);
      assert.match(html, /<title>[^<]+<\/title>/, `${where}: title`);
      assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${where}: one h1`);

      const links = tags(html, 'link');
      const canonical = links.filter(link => link.get('rel') === 'canonical').map(link => link.get('href'));
      assert.deepEqual(canonical, [urlOf(locale, path)], `${where}: canonical`);
      const alternates = links
        .filter(link => link.get('rel') === 'alternate' && link.has('hreflang'))
        .map(link => [link.get('hreflang'), link.get('href')]);
      assert.deepEqual(
        alternates,
        [...locales.map(other => [other, urlOf(other, path)]), ['x-default', urlOf(defaultLocale, path)]],
        `${where}: hreflang alternates`,
      );
    }
  }
});

test('the language switch links the same page in every locale and marks the current one', () => {
  for (const path of pagePaths) {
    for (const locale of locales) {
      const html = readFileSync(fileOf(locale, path), 'utf8');
      const links = tags(html, 'a').filter(link => link.has('hreflang'));
      assert.deepEqual(
        links.map(link => [link.get('hreflang'), link.get('href'), link.get('aria-current')]),
        locales.map(other => [other, pathOf(other, path), other === locale ? 'page' : undefined]),
        `${relative(dist, fileOf(locale, path))}: language switch`,
      );
    }
  }
});

test('every built page is a listed page', () => {
  const expected = new Set([
    ...pagePaths.flatMap(path => locales.map(locale => fileOf(locale, path))),
    // A tool page, in the languages it is written in (src/lib/tools/pages.ts, from tool-docs/pages.json).
    ...toolPages.flatMap(page => page.locales.map(locale => fileOf(locale, page.path))),
    // The list of tools, in the languages that have a tool page.
    ...(toolIndex?.locales ?? []).map(locale => fileOf(locale, 'tools/')),
    // The documentation, in the languages each page is written in (src/lib/docs/pages.ts).
    ...docsPages.flatMap(page => page.locales.map(locale => fileOf(locale, page.path))),
  ]);
  const unlisted = files(dist, '.html').filter(file => !expected.has(file));
  assert.deepEqual(
    unlisted.map(file => relative(dist, file)),
    [],
    'add these pages to src/lib/pages.ts',
  );
});

test('the content of every page but the home page sits in the container of the header and the footer', () => {
  const container = (classes: string | undefined) =>
    ['mx-auto', 'max-w-6xl', 'px-4', 'sm:px-6'].every(name => (classes ?? '').split(/\s+/).includes(name));
  for (const file of files(dist, '.html')) {
    const html = readFileSync(file, 'utf8');
    const where = relative(dist, file);
    const header = /<header\b[\s\S]*?<div class="([^"]*)"/.exec(html)?.[1];
    const footer = /<footer\b[\s\S]*?<div class="([^"]*)"/.exec(html)?.[1];
    assert.ok(container(header) && container(footer), `${where}: the header's and the footer's container`);
    const main = tags(html, 'main')[0]?.get('class') ?? '';
    // The home page lays out its own full-width sections, each in the same container.
    if (main.includes('flex-1') && !main.includes('max-w-')) continue;
    assert.ok(container(main), `${where}: <main> is in the same container (${main})`);
    assert.ok(main.split(/\s+/).includes('measure'), `${where}: its text keeps the reading measure`);
  }
});

test('the sitemap lists every indexed URL once, with its date and all its alternates, and /llms.txt', () => {
  const xml = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, body]) => ({
    loc: decode(body.match(/<loc>([^<]*)<\/loc>/)?.[1] ?? ''),
    lastmod: body.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1],
    alternates: [...body.matchAll(/hreflang="([^"]*)" href="([^"]*)"/g)].map(([, lang, href]) => [lang, decode(href)]),
  }));
  const indexed = Object.values(serverPages)
    .filter(page => page.index)
    .map(page => page.path);
  assert.deepEqual(
    indexedPages.map(page => page.path),
    [...pagePaths, ...indexed],
    'the indexed pages are the prerendered ones and the indexed server pages',
  );
  const expected = indexedPages.flatMap(({ path, modified }) =>
    locales.map(locale => ({
      loc: urlOf(locale, path),
      lastmod: modified,
      alternates: [...locales.map(other => [other, urlOf(other, path)]), ['x-default', urlOf(defaultLocale, path)]],
    })),
  );
  // The tool pages follow, each in its own languages, with alternates among those only.
  const tools = toolPages.flatMap(page =>
    page.locales.map(locale => ({
      loc: urlOf(locale, page.path),
      lastmod: page.modified[locale],
      alternates: [
        ...page.locales.map(other => [other, urlOf(other, page.path)]),
        ['x-default', urlOf(toolDefaultLocale(page), page.path)],
      ],
    })),
  );
  const index = (toolIndex?.locales ?? []).map(locale => ({
    loc: urlOf(locale, 'tools/'),
    lastmod: toolIndex?.modified[locale],
    alternates: [
      ...(toolIndex?.locales ?? []).map(other => [other, urlOf(other, 'tools/')]),
      [
        'x-default',
        urlOf(
          toolIndex?.locales.includes(defaultLocale) ? defaultLocale : (toolIndex?.locales[0] ?? defaultLocale),
          'tools/',
        ),
      ],
    ],
  }));
  const docs = docsPages.flatMap(page =>
    page.locales.map(locale => ({
      loc: urlOf(locale, page.path),
      lastmod: page.modified[locale],
      alternates: [
        ...page.locales.map(other => [other, urlOf(other, page.path)]),
        ['x-default', urlOf(docsDefaultLocale(page), page.path)],
      ],
    })),
  );
  const llms = { loc: `${origin}/llms.txt`, lastmod: undefined as string | undefined, alternates: [] };
  llms.lastmod = [
    framingModified,
    ...indexedPages.map(page => page.modified),
    ...toolPages.flatMap(page => Object.values(page.modified)),
    ...Object.values(toolIndex?.modified ?? {}),
    ...docsPages.flatMap(page => Object.values(page.modified)),
  ]
    .sort()
    .at(-1);
  assert.deepEqual(
    entries,
    [...expected, ...tools, ...index, ...docs, llms],
    'the pages, the tool pages, the documentation, then /llms.txt, dated by its newest page or framing',
  );
});

test("every page's date is a real day, not in the future", () => {
  const today = new Date().toISOString().slice(0, 10);
  const dated = [
    ...Object.entries(pages).map(([id, page]) => [id, page.modified]),
    ...Object.entries(serverPages).map(([id, page]) => [id, page.modified]),
    ...toolPages.flatMap(page => Object.entries(page.modified).map(([locale, day]) => [`${page.id} (${locale})`, day])),
  ];
  for (const [id, modified] of dated) {
    assert.match(modified, /^\d{4}-\d{2}-\d{2}$/, `${id}: modified is YYYY-MM-DD`);
    assert.equal(new Date(`${modified}T00:00:00Z`).toISOString().slice(0, 10), modified, `${id}: a real day`);
    assert.ok(modified <= today, `${id}: modified ${modified} is in the future`);
  }
});

test('robots.txt allows everything and points at the sitemap and /llms.txt', () => {
  const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
  assert.match(robots, new RegExp(`^Sitemap: ${origin}/sitemap\\.xml$`, 'm'));
  assert.match(robots, new RegExp(`^# .*${origin}/llms\\.txt$`, 'm'));
  assert.doesNotMatch(robots, /^Disallow:/m, 'a page blocked here could never show its noindex');
});

test("the 404 answers 404 in the language of the address's prefix, English elsewhere, and is not indexed", async () => {
  const base = await startBuiltServer();
  const cases: [string, string][] = [
    ['/no-such-page/', defaultLocale],
    ['/it/no-such-page/', defaultLocale],
    ['/en/no-such-page/', defaultLocale],
    ...locales
      .filter(locale => locale !== defaultLocale)
      .map((locale): [string, string] => [`/${locale.toLowerCase()}/no-such-page/`, locale]),
  ];
  for (const [path, locale] of cases) {
    const response = await fetch(`${base}${path}`, { redirect: 'manual' });
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get('cache-control'), 'no-store', path);
    const html = await response.text();
    assert.equal(tags(html, 'html')[0]?.get('lang'), locale, path);
    assert.ok(
      tags(html, 'meta').some(meta => meta.get('name') === 'robots' && /noindex/.test(meta.get('content') ?? '')),
      path,
    );
    assert.ok(!tags(html, 'link').some(link => link.get('rel') === 'canonical'), `${path}: no canonical URL`);
  }
});

test('"Add to Chrome" leads to the store, or is not there at all until the store has the extension', () => {
  for (const locale of locales) {
    const links = tags(readFileSync(join(dist, pathOf(locale, ''), 'index.html'), 'utf8'), 'a');
    assert.ok(
      !links.some(link => link.get('href')?.endsWith('#get')),
      `${locale}: a button that leads to its own section`,
    );
    // The hero, the two bands between sections, the free plan, the call to action, the corner reminder, and the
    // header's bar and menu: each with the site's campaign, its place as the medium (src/lib/heroExperiment.ts). The
    // plain links beside the other stores' are the next test's.
    const store = links.filter(
      link => storeUrl !== null && link.get('href')?.startsWith(`${storeUrl}?`) && link.has('data-get-button'),
    );
    assert.equal(store.length, storeUrl ? 8 : 0, locale);
    assert.deepEqual(
      store.map(link => new URL(link.get('href') ?? '').searchParams.get('utm_medium')).sort(),
      storeUrl ? ['band', 'band', 'cta', 'header', 'header', 'hero', 'plans', 'toast'] : [],
      locale,
    );
    for (const link of store) {
      const url = new URL(link.get('href') ?? '');
      assert.equal(url.origin + url.pathname, storeUrl, locale);
      assert.equal(url.searchParams.get('utm_source'), STORE_SOURCE, locale);
      assert.equal(url.searchParams.get('utm_campaign'), NO_VARIANT, `${locale}: the script names the variant`);
      assert.equal(link.get('data-place'), url.searchParams.get('utm_medium'), locale);
      assert.equal(link.get('target'), '_blank', locale);
      assert.equal(link.get('rel'), 'noopener', locale);
    }
  }
});

test('every page’s footer links the three stores, and the home page’s last call to action does', () => {
  const missing: string[] = [];
  const linksIn = (html: string, place: string) =>
    tags(html, 'a')
      .map(link => (link.get('href') ?? '').replaceAll('&#38;', '&').replaceAll('&amp;', '&'))
      .filter(href => stores.some(store => href === storeHref(store.url, place as StorePlace)));
  const home = new Set(locales.map(locale => join(dist, pathOf(locale, ''), 'index.html')));
  let pages = 0;
  for (const file of files(dist, '.html')) {
    const html = readFileSync(file, 'utf8');
    if (!html.includes('<footer')) continue;
    pages += 1;
    const footer = html.slice(html.lastIndexOf('<footer'));
    if (linksIn(footer, 'footer').length !== stores.length) missing.push(`${relative(dist, file)}: the footer`);
    if (home.has(file) && linksIn(html, 'cta').filter(href => !href.includes('chromewebstore')).length !== 2)
      missing.push(`${relative(dist, file)}: the call to action`);
  }
  assert.equal(stores.length, 3);
  assert.ok(pages > 300, `${pages} pages`);
  assert.deepEqual(missing, []);
});

test('every store link of every page carries the UTM parameters of its place', () => {
  const bare: string[] = [];
  for (const file of files(dist, '.html')) {
    for (const link of tags(readFileSync(file, 'utf8'), 'a')) {
      const href = link.get('href') ?? '';
      if (!storeUrl || !href.startsWith(storeUrl)) continue;
      const url = new URL(href);
      const place = url.searchParams.get('utm_medium') ?? '';
      if (
        url.searchParams.get('utm_source') !== STORE_SOURCE ||
        !(storePlaces as readonly string[]).includes(place) ||
        url.searchParams.get('utm_campaign') !== NO_VARIANT ||
        // A button names its place for the events too; the documentation's links and those of the three stores are text.
        (link.has('data-get-button') ? link.get('data-place') !== place : !['docs', 'footer', 'cta'].includes(place))
      )
        bare.push(`${relative(dist, file)}: ${href}`);
    }
  }
  assert.deepEqual(bare, []);
});

test('the home page’s sections are the events’ sections, in page order; the Text Diff card leads to its comparison', () => {
  const textDiff = toolPages.find(page => page.id === 'text-diff');
  for (const locale of locales) {
    const html = readFileSync(fileOf(locale, ''), 'utf8');
    const named = [...html.matchAll(/data-section="([^"]+)"/g)].map(match => match[1]);
    // The dashboard (ops/grafana/make-dashboard.py) counts these, and the endpoint takes no other.
    assert.deepEqual(named, [...sections], locale);
    const card = tags(html, 'a').filter(link => link.get('data-tool') === 'text-diff-card');
    assert.equal(card.length, textDiff?.locales.includes(locale) ? 1 : 0, locale);
    if (textDiff && card[0]) assert.equal(card[0].get('href'), `${pathOf(locale, textDiff.path)}#try`, locale);
  }
});

test('internal links and references reach a file of the build', () => {
  const broken: string[] = [];
  for (const file of files(dist, '.html')) {
    const html = readFileSync(file, 'utf8');
    const ids = new Set(tags(html, '[a-z][a-z0-9-]*').flatMap(tag => (tag.has('id') ? [tag.get('id')] : [])));
    for (const [name, attribute] of [
      ['a', 'href'],
      ['link', 'href'],
      ['script', 'src'],
      ['img', 'src'],
      ['source', 'src'],
    ]) {
      for (const tag of tags(html, name)) {
        const value = tag.get(attribute);
        if (!value) continue;
        const url = new URL(value, new URL(relative(dist, file), `${origin}/`));
        if (url.origin !== origin) continue; // another host: the next test
        if (value.startsWith('#')) {
          if (!ids.has(value.slice(1))) broken.push(`${relative(dist, file)} → ${value}`);
        } else if (!served(url.pathname)) {
          // Canonical and alternate URLs are absolute (the site's own host): their page must be built too.
          broken.push(`${relative(dist, file)} → ${value}`);
        }
      }
    }
  }
  assert.deepEqual(broken, []);
});

test('pictures are WebP sized for their box, and a picture that opens large links its whole WebP', () => {
  const problems: string[] = [];
  for (const file of files(dist, '.html')) {
    const html = readFileSync(file, 'utf8');
    const where = relative(dist, file);
    for (const img of tags(html, 'img')) {
      const src = img.get('src') ?? '';
      if (src.endsWith('.svg')) continue;
      if (!/\.webp$/.test(src)) problems.push(`${where}: <img src="${src}"> is not WebP`);
      if (!img.get('width') || !img.get('height'))
        problems.push(`${where}: <img src="${src}"> has no width and height`);
      for (const candidate of (img.get('srcset') ?? '').split(/,\s*/).filter(Boolean)) {
        const [url = '', width = ''] = candidate.trim().split(/\s+/);
        if (!/^\d+w$/.test(width) || !served(url)) problems.push(`${where}: srcset candidate "${candidate}"`);
      }
      if (img.get('srcset') && !img.get('sizes'))
        problems.push(`${where}: <img src="${src}"> has a srcset but no sizes`);
    }
    for (const video of tags(html, 'video')) {
      const poster = video.get('poster') ?? '';
      if (poster.startsWith('/') && !poster.endsWith('.webp'))
        problems.push(`${where}: poster "${poster}" is not WebP`);
    }
    for (const link of tags(html, 'a').filter(a => a.get('data-zoom') === 'image')) {
      const href = link.get('href') ?? '';
      if (!href.endsWith('.webp') || !served(href)) problems.push(`${where}: zoom link "${href}"`);
    }
    if (/data-zoom="/.test(html) && !/data-zoom-dialog/.test(html))
      problems.push(`${where}: zoom links without the dialog`);
  }
  assert.deepEqual(problems, []);
});

test('the built pages load nothing from another host', () => {
  const foreign: string[] = [];
  // A build given a GA4 or Tag Manager id loads gtag.js or gtm.js from Google, and nothing else from another host.
  const ga = analytics();
  const allowed = new Set(ga ? [analyticsSrc(ga)] : []);
  // The home page's film, poster and clips in the other five languages come from their file host (src/lib/promoVideo.ts),
  // and so do the tool pages' videos and posters (src/lib/tools/media.ts); their subtitles are the site's. The guide's
  // films are there too (src/lib/docs/films.ts), with the small posters the Video guide shows as pictures.
  const mediaOrigins = new Set([PROMO_HOST, TOOL_MEDIA_HOST].flatMap(host => (host ? [new URL(host).origin] : [])));
  const absolute = /^(?:[a-z][a-z0-9+.-]*:)?\/\//i;
  for (const file of files(dist, '.html')) {
    const html = readFileSync(file, 'utf8');
    const where = relative(dist, file);
    for (const [, name, attributes] of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
      for (const [, key, raw] of attributes.matchAll(/([\w:-]+)="([^"]*)"/g)) {
        const value = decode(raw);
        if (!['src', 'href', 'srcset', 'action', 'formaction', 'poster', 'data', 'content'].includes(key)) continue;
        // A link a visitor follows loads nothing: a link out of a page (the documentation's, a tool page's) opens
        // apart, with rel="nofollow noopener".
        if (name === 'a' && key === 'href' && /\bnoopener\b/.test(attributes)) continue;
        for (const candidate of value.split(/,\s*/).map(part => part.trim().split(/\s+/)[0])) {
          if (!absolute.test(candidate) || (name === 'script' && allowed.has(candidate))) continue;
          const from = new URL(candidate, origin).origin;
          if (mediaOrigins.has(from) && ['video', 'source'].includes(name) && ['src', 'poster'].includes(key)) continue;
          if (name === 'img' && key === 'src' && candidate.startsWith(`${TOOL_MEDIA_HOST}manual/`)) continue;
          if (from !== origin) foreign.push(`${where}: <${name} ${key}="${value}">`);
        }
      }
    }
    for (const [, url] of html.matchAll(/url\(\s*['"]?([^'")]+)/g)) {
      if (absolute.test(url)) foreign.push(`${where}: url(${url})`);
    }
  }
  for (const file of [...files(dist, '.css'), ...files(dist, '.js')]) {
    const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [reference] of text.matchAll(
      /(?:url\(\s*['"]?|@import\s+['"]|import\(\s*['"`]|from\s*['"`]|fetch\(\s*['"`])(?:[a-z][a-z0-9+.-]*:)?\/\/[^'"`)\s]+/gi,
    )) {
      foreign.push(`${relative(dist, file)}: ${reference}`);
    }
  }
  assert.deepEqual(foreign, []);
});

test('nothing is built in as a data: URL, which the policy blocks', () => {
  // `default-src 'self'` with no `data:`: a font, picture or other file inlined as `data:` would not load
  // (astro.config.mjs, vite.build.assetsInlineLimit).
  const inlined = [...files(dist, '.html'), ...files(dist, '.css'), ...files(dist, '.js')].flatMap(file =>
    [
      ...readFileSync(file, 'utf8').matchAll(
        /url\(\s*['"]?data:[^,;)'"]{0,40}|\b(?:src|href|srcset|poster)="data:[^,;"]{0,40}/gi,
      ),
    ].map(([reference]) => `${relative(dist, file)}: ${reference}`),
  );
  assert.deepEqual(inlined, []);
});

test('every page has its content security policy as a header of its own path, and nothing on it breaks the policy', () => {
  const policies = staticHeaderPolicies(new URL('../dist/_headers.json', import.meta.url).pathname);
  const problems = files(dist, '.html').flatMap(file => {
    const html = readFileSync(file, 'utf8');
    const path = `/${relative(dist, file)}`.replace(/index\.html$/, '').replace(/\.html$/, '/');
    const policy = policies.get(path) ?? (path === '/404/' ? policies.get('/404') : undefined);
    // An isolated page (the scratches, src/lib/isolated.ts) carries a second, stricter policy of its own; no other page
    // has a meta policy. tests/scratches.test.ts checks that one.
    const isolated = locales.some(locale => path === pathOf(locale, pages.scratches.path));
    if (metaPolicy(html) && !isolated) return [`${path}: a meta policy besides the header`];
    return cspProblems(html, policy ?? '').map(problem => `${path}: ${problem}`);
  });
  assert.deepEqual(problems, []);
});

test('the policy check catches a missing directive, another host, a style attribute and an unhashed script', () => {
  const page = (policy: string, body = '') =>
    `<html><head><meta http-equiv="content-security-policy" content="${policy}"></head><body>${body}</body></html>`;
  const good =
    "default-src 'self';form-action 'self';object-src 'none';base-uri 'self';frame-ancestors 'self'; style-src 'self'";
  assert.deepEqual(cspProblems(page(good, '<p>x</p>')), []);
  assert.equal(cspProblems('<html></html>').length, 1);
  assert.equal(cspProblems(page(good.replace("form-action 'self';", ''))).length, 1);
  assert.equal(cspProblems(page(`${good}; img-src https://cdn.example.invalid`)).length, 1);
  assert.equal(cspProblems(page(good, '<p style="color: red">x</p>')).length, 1);
  assert.equal(cspProblems(page(good, '<script>alert(1)</script>')).length, 1);
});

test('a promotion code is letters, digits, _ and -, at most 64', async () => {
  const { promoCode } = await import('../src/lib/promo.ts');
  assert.equal(promoCode(' LAUNCH-26 '), 'LAUNCH-26');
  assert.equal(promoCode('BF_2026'), 'BF_2026');
  for (const bad of ['', 'no spaces', 'x'.repeat(65), '<script>', null, undefined]) {
    assert.equal(promoCode(bad), null, String(bad));
  }
});
