/**
 * Firefox, on and off (docs/pages.md, "Firefox"): the passages of the
 * catalogues and the documentation (src/lib/firefox.ts), and both builds
 * (after `pnpm build` and `pnpm build:drafts`). `pnpm build` is what goes
 * out: until Firefox Add-ons has the extension (src/lib/store.ts) it names
 * no listing and no page about Firefox, anywhere. The drafts' build previews
 * the listing: the page in every language with its card, its structured data
 * and its twin, the links that lead to it, and the buttons for Firefox's
 * visitors. Once there is a listing both builds have it, and both are held
 * to the second.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { defaultLocale, locales } from '../src/i18n/config.ts';
import { flatten } from '../src/i18n/validate.ts';
import { docsPages, docsWithFirefox } from '../src/lib/docs/pages.ts';
import {
  datedWithFirefox,
  firefoxCatalogue,
  firefoxDocs,
  firefoxDocsHtml,
  firefoxText,
  hasFirefoxPassage,
  writtenDay,
} from '../src/lib/firefox.ts';
import { NO_VARIANT, STORE_SOURCE, storePlaces } from '../src/lib/heroExperiment.ts';
import { ownCardFile } from '../src/lib/og/files.ts';
import { pagesWith } from '../src/lib/pages.ts';
import { documentTitle } from '../src/lib/seo.ts';
import { edgeStoreUrl, FIREFOX_LISTING, firefoxSince } from '../src/lib/store.ts';
import { toolPagesWith } from '../src/lib/tools/pages.ts';
import { startBuiltServer } from './built-server.ts';
import { decode, tags, text } from './html.ts';
import { cataloguesWith, draftsSince, expectedPage, headProblems, ldJsonProblems, pathOf, urlOf } from './seo.ts';

const root = new URL('..', import.meta.url).pathname;
const content = join(root, 'src/content/docs/en');
const PATH = 'firefox/';

/** The two builds, each with the day it has the listing since. */
const builds = [
  { name: 'dist', since: firefoxSince },
  { name: 'dist-drafts', since: draftsSince },
] as const;

function files(directory: string, extension: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return files(path, extension);
    return entry.name.endsWith(extension) ? [path] : [];
  });
}

/** The strings of a catalogue as it is written, by their dotted keys. */
const written = async (locale: string) =>
  flatten(((await import(`../src/i18n/messages/${locale}.ts`)) as { default: Parameters<typeof flatten>[0] }).default);

test('a text holds both of its forms, and shows the one of the build', () => {
  const both =
    'For Chrome<!-- firefox --> and Firefox<!-- /firefox --><!-- until-firefox --> alone<!-- /until-firefox -->.';
  assert.equal(firefoxText(both, null), 'For Chrome alone.');
  assert.equal(firefoxText(both, '2027-01-02'), 'For Chrome and Firefox.');
  assert.ok(hasFirefoxPassage(both));
  assert.ok(!hasFirefoxPassage('For Chrome.<!-- a note -->'));
  const page = 'a\n\n<!-- firefox -->\n\nFrom {{FIREFOX_LISTING}}.\n\n<!-- /firefox -->\n\nb';
  assert.equal(firefoxDocs(page, null), 'a\n\nb');
  const link = `${FIREFOX_LISTING}?utm_source=${STORE_SOURCE}&utm_medium=docs&utm_campaign=${NO_VARIANT}`;
  assert.equal(firefoxDocs(page, '2027-01-02'), `a\n\nFrom [Firefox Add-ons](${link}).\n\nb`);
  assert.equal(
    firefoxDocsHtml('<p>{{FIREFOX_LISTING}}</p>', '2027-01-02'),
    `<p><a href="${link.replaceAll('&', '&amp;')}">Firefox Add-ons</a></p>`,
  );
});

test('a catalogue’s strings are settled, an emptied one leaves its list, and the day is written in the language', () => {
  const catalogue = {
    updated: '<!-- until-firefox -->1 May 2026<!-- /until-firefox --><!-- firefox -->{since}<!-- /firefox -->',
    items: ['one', '<!-- firefox -->two<!-- /firefox -->'],
    rows: [{ a: 'x' }],
  };
  assert.deepEqual(firefoxCatalogue(catalogue, 'en', null), {
    updated: '1 May 2026',
    items: ['one'],
    rows: [{ a: 'x' }],
  });
  assert.deepEqual(firefoxCatalogue(catalogue, 'en', '2027-01-02'), {
    updated: '2 January 2027',
    items: ['one', 'two'],
    rows: [{ a: 'x' }],
  });
  assert.deepEqual(
    locales.map(locale => writtenDay('2027-01-02', locale)),
    [
      '2 January 2027',
      '2 января 2027',
      '2. Januar 2027',
      '2 de enero de 2027',
      '2 janvier 2027',
      '2 de janeiro de 2027',
    ],
  );
  assert.equal(datedWithFirefox('2026-12-24', null), '2026-12-24');
  assert.equal(datedWithFirefox('2026-12-24', '2027-01-02'), '2027-01-02');
  assert.equal(datedWithFirefox('2027-03-04', '2027-01-02'), '2027-03-04');
});

/** What is wrong with a text's passages: a mark left alone, one inside another, or a line a renderer would take apart. */
function passageProblems(source: string): string[] {
  const problems: string[] = [];
  let open: string | undefined;
  for (const [mark, close, name] of source.matchAll(/<!-- (\/?)((?:until-)?firefox) -->/g)) {
    if (close ? open !== name : open !== undefined) problems.push(`${mark} out of its place`);
    open = close ? undefined : name;
  }
  if (open) problems.push(`<!-- ${open} --> is not closed`);
  return problems;
}

test('every passage is closed, and the day stands only inside one', async () => {
  for (const locale of locales) {
    for (const [key, value] of await written(locale)) {
      assert.deepEqual(passageProblems(value), [], `${locale}: ${key}`);
      assert.ok(!firefoxText(value, null).includes('{since}'), `${locale}: ${key} names a day there is not yet`);
    }
  }
});

test('the documentation’s passages: closed, never a heading, no line that begins with a mark and goes on; their pages listed', () => {
  const marked: string[] = [];
  for (const file of files(content, '.md')) {
    const source = readFileSync(file, 'utf8');
    const name = relative(content, file).replace(/\.md$/, '');
    if (hasFirefoxPassage(source)) marked.push(name);
    assert.deepEqual(passageProblems(source), [], name);
    // Markdown takes a line that begins with a comment for HTML of its own: its words would lose their paragraph.
    assert.deepEqual(source.match(/^[ \t]*<!-- \/?(?:until-)?firefox -->[^\n]+$/gm) ?? [], [], `${name}: such a line`);
    const headings = (text: string) => text.match(/^#{1,6} .*$/gm) ?? [];
    // The table of contents is the Markdown's own (DocsPage.astro): the same with and without the listing.
    assert.deepEqual(
      headings(firefoxDocs(source, null)),
      headings(firefoxDocs(source, '2027-01-02')),
      `${name}: headings`,
    );
    // The front matter's words are on the page's card too: no passage there.
    assert.ok(!hasFirefoxPassage(/^---\n[\s\S]*?\n---\n/.exec(source)?.[0] ?? ''), `${name}: front matter`);
  }
  assert.deepEqual([...docsWithFirefox].sort(), marked.sort(), 'docsWithFirefox (src/lib/docs/pages.ts) dates them');
});

test('only the drafts’ build previews the listing: no image, workflow or server setting names the variable', () => {
  const named = [
    'Dockerfile',
    ...['.github/workflows', 'deploy'].flatMap(folder =>
      readdirSync(join(root, folder)).map(name => join(folder, name)),
    ),
  ].filter(file => readFileSync(join(root, file), 'utf8').includes('DEVTAB_FIREFOX_PREVIEW'));
  assert.deepEqual(named, []);
  const { scripts } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
    scripts: Record<string, string>;
  };
  assert.deepEqual(
    Object.keys(scripts).filter(name => scripts[name].includes('DEVTAB_FIREFOX_PREVIEW')),
    ['build:drafts'],
  );
});

test('no build shows a mark, a placeholder of the passages, or the listing without its place', () => {
  for (const { name, since } of builds) {
    const dist = join(root, name, 'client');
    const problems: string[] = [];
    let listed = 0;
    for (const file of files(dist, '.html')) {
      const html = readFileSync(file, 'utf8');
      const where = `${name}/${relative(dist, file)}`;
      if (hasFirefoxPassage(html)) problems.push(`${where}: a mark`);
      if (/\{since\}|FIREFOX_LISTING/.test(html)) problems.push(`${where}: a placeholder`);
      for (const link of tags(html, 'a')) {
        const href = decode(link.get('href') ?? '');
        if (!href.startsWith(FIREFOX_LISTING)) continue;
        listed += 1;
        const url = new URL(href);
        const place = url.searchParams.get('utm_medium') ?? '';
        if (
          url.origin + url.pathname !== FIREFOX_LISTING ||
          url.searchParams.get('utm_source') !== STORE_SOURCE ||
          url.searchParams.get('utm_campaign') !== NO_VARIANT ||
          !(storePlaces as readonly string[]).includes(place) ||
          !/\bnoopener\b/.test(link.get('rel') ?? '') ||
          (link.has('data-get-button') ? link.get('data-place') !== place : !['docs', 'footer', 'cta'].includes(place))
        )
          problems.push(`${where}: ${href}`);
        // Mozilla's statistics take 40 characters of each parameter.
        for (const [key, value] of url.searchParams) if (value.length > 40) problems.push(`${where}: ${key}`);
      }
    }
    assert.deepEqual(problems, []);
    assert.equal(listed > 0, since !== null, `${name}: ${listed} links to the listing`);
  }
});

test('every store button knows Firefox’s listing exactly when there is one, by the same place', () => {
  for (const { name, since } of builds) {
    const dist = join(root, name, 'client');
    let buttons = 0;
    for (const file of files(dist, '.html')) {
      const html = readFileSync(file, 'utf8');
      const where = `${name}/${relative(dist, file)}`;
      for (const button of tags(html, '(?:a|span)').filter(tag => tag.has('data-get-extension'))) {
        // The page about Firefox has one button that is Firefox's for everyone.
        if (button.get('data-get-store') === 'firefox') continue;
        buttons += 1;
        const href = button.get('data-firefox-href');
        if (since === null) assert.equal(href, undefined, where);
        else
          assert.ok(decode(href ?? '').startsWith(`${FIREFOX_LISTING}?utm_source=${STORE_SOURCE}&utm_medium=`), where);
      }
      // On every page, or the header would send Firefox's visitors to Chrome's store from those without a button.
      if (since !== null && tags(html, 'header').length > 0)
        assert.match(html, /SiteHeader\.astro_astro_type_script/, `${where}: the header names the browser`);
    }
    assert.ok(buttons > 1000, `${name}: ${buttons} buttons`);
  }
});

test('without the listing nothing names the page about Firefox; with it the page is whole in every language', async () => {
  for (const { name, since } of builds) {
    const dist = join(root, name, 'client');
    const base = await startBuiltServer({}, name);
    const get = async (path: string) => {
      const response = await fetch(new URL(path, base), { redirect: 'manual' });
      return { status: response.status, body: await response.text() };
    };
    const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
    const llms = (await get('/llms.txt')).body;
    const page = pagesWith(since).firefox;
    assert.equal(page !== undefined, since !== null, name);
    assert.equal(
      /\bFirefox\b/.test(llms.split('### Not listed')[0] ?? ''),
      since !== null,
      `${name}: llms.txt's facts`,
    );
    for (const locale of locales) {
      const at = pathOf(locale, PATH);
      const where = `${name}${at}`;
      const file = join(dist, at, 'index.html');
      const card = ownCardFile(PATH, locale);
      const twin = await get(`${at}index.md`);
      if (!page) {
        assert.ok(!existsSync(file), `${where} is not built`);
        assert.equal((await get(at)).status, 404, where);
        assert.equal(twin.status, 404, `${where}: no twin`);
        assert.ok(!existsSync(join(dist, card)), `${where}: no card`);
        assert.ok(!sitemap.includes(urlOf(locale, PATH)), `${where}: not in the sitemap`);
        assert.ok(!llms.includes(urlOf(locale, PATH)), `${where}: not in llms.txt`);
        continue;
      }
      const all = cataloguesWith(since)[locale];
      const t = all.pages.firefox;
      const html = readFileSync(file, 'utf8');
      const expected = expectedPage(locale, 'firefox', PATH, page.modified, since);
      assert.deepEqual(
        headProblems(html, documentTitle(t.title, all.site.name), t.description, expected.image),
        [],
        where,
      );
      assert.deepEqual(ldJsonProblems(html, expected), [], `${where}: JSON-LD`);
      assert.ok(!tags(html, 'meta').some(meta => meta.get('name') === 'robots'), `${where}: indexed`);
      assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${where}: one h1`);
      const links = tags(html, 'link');
      assert.deepEqual(
        links.filter(link => link.get('rel') === 'canonical').map(link => link.get('href')),
        [urlOf(locale, PATH)],
        `${where}: canonical`,
      );
      assert.deepEqual(
        links.filter(link => link.has('hreflang')).map(link => [link.get('hreflang'), link.get('href')]),
        [...locales.map(other => [other, urlOf(other, PATH)]), ['x-default', urlOf(defaultLocale, PATH)]],
        `${where}: alternates`,
      );
      assert.ok(existsSync(join(dist, card)), `${where}: its card`);
      const entry = sitemap.split('<url>').find(part => part.includes(`<loc>${urlOf(locale, PATH)}</loc>`)) ?? '';
      assert.ok(entry.includes(`<lastmod>${page.modified}</lastmod>`), `${where}: in the sitemap, with its date`);
      assert.equal(entry.split('hreflang=').length - 1, locales.length + 1, `${where}: its alternates there`);
      assert.ok(llms.includes(`[${t.title}](${urlOf(locale, PATH)}): ${t.description}`), `${where}: in llms.txt`);
      assert.equal(twin.status, 200, `${where}: its twin`);
      const words = text(html);
      for (const item of [t.heading, t.lead, ...t.differs, ...t.questions.flatMap(({ q, a }) => [q, a])]) {
        assert.ok(words.includes(item), `${where}: ${item}`);
        assert.ok(twin.body.includes(item.replace(/([\\`*_[\]<>|])/g, '\\$1')), `${where}: the twin says ${item}`);
      }
      // Its own buttons lead to Firefox's listing, whatever the visitor's browser.
      const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
      const own = tags(main, 'a').filter(link => link.has('data-get-button'));
      assert.equal(own.length, 2, `${where}: its two buttons`);
      for (const link of own) {
        assert.equal(link.get('data-place'), 'firefox', where);
        assert.ok(link.get('href')?.startsWith(FIREFOX_LISTING), where);
      }
    }
  }
});

test('the page about Firefox is linked from the home page, every tool page, the footer and the guide, and links back', () => {
  for (const { name, since } of builds) {
    const dist = join(root, name, 'client');
    const read = (path: string) => readFileSync(join(dist, path, 'index.html'), 'utf8');
    const hrefs = (html: string) => tags(html, 'a').map(link => link.get('href') ?? '');
    const mainOf = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const tools = toolPagesWith(name === 'dist-drafts');
    for (const locale of locales) {
      const target = pathOf(locale, PATH);
      const linked = ['', ...tools.filter(tool => tool.locales.includes(locale)).map(tool => tool.path)].map(
        path => [path, hrefs(mainOf(read(pathOf(locale, path)))).includes(target)] as const,
      );
      assert.deepEqual(
        linked.filter(([, has]) => has !== (since !== null)),
        [],
        `${name} (${locale}): links to ${target}`,
      );
      const privacy = read(pathOf(locale, 'privacy/'));
      assert.equal(hrefs(privacy.slice(privacy.lastIndexOf('<footer'))).includes(target), since !== null, 'the footer');
      if (since === null) continue;
      // And from it: the guide, the tools and the comparison, so nobody ends there.
      const out = hrefs(mainOf(read(target)));
      for (const path of [
        '/docs/companion/install/',
        '/docs/getting-started/',
        '/docs/terminal/',
        '/docs/projects/',
        '/docs/privacy-and-data/',
        '/docs/troubleshooting/#on-linux-the-browser-cannot-start-the-companion',
        pathOf(locale, 'tools/'),
        `${pathOf(locale, 'tools/compare-code/')}#try`,
        pathOf(locale, 'tools/json/'),
        pathOf(locale, 'tools/markdown-preview/'),
        pathOf(locale, 'tools/qr/'),
      ])
        assert.ok(out.includes(path), `${name}${target}: a link to ${path}`);
    }
    const guide = docsPages.filter(page =>
      hrefs(mainOf(read(pathOf('en', page.path)))).some(href => href.startsWith(`/${PATH}`)),
    );
    assert.deepEqual(
      guide.map(page => page.id),
      since === null ? [] : ['index', 'getting-started', 'troubleshooting', 'faq'],
      `${name}: the guide's pages that link it`,
    );
  }
});

test('every store button knows Edge’s listing, by the same place, and the guide links it', () => {
  assert.match(edgeStoreUrl ?? '', /^https:\/\/microsoftedge\.microsoft\.com\/addons\/detail\/[a-p]{32}$/);
  for (const { name } of builds) {
    const dist = join(root, name, 'client');
    let buttons = 0;
    for (const file of files(dist, '.html')) {
      for (const button of tags(readFileSync(file, 'utf8'), '(?:a|span)').filter(tag =>
        tag.has('data-get-extension'),
      )) {
        if (button.get('data-get-store') === 'firefox') continue;
        buttons += 1;
        const href = decode(button.get('data-edge-href') ?? '');
        assert.ok(
          href.startsWith(`${edgeStoreUrl}?utm_source=${STORE_SOURCE}&utm_medium=`),
          `${name}/${relative(dist, file)}: ${href}`,
        );
      }
    }
    assert.ok(buttons > 1000, `${name}: ${buttons} buttons`);
    for (const page of ['docs/getting-started/', 'docs/faq/']) {
      const html = readFileSync(join(dist, page, 'index.html'), 'utf8');
      const links = tags(html, 'a').map(link => decode(link.get('href') ?? ''));
      assert.ok(
        links.some(href => href.startsWith(`${edgeStoreUrl}?`) && href.includes('utm_medium=docs')),
        `${name}/${page}`,
      );
      assert.doesNotMatch(html, /EDGE_LISTING/, `${name}/${page}`);
    }
  }
});

test('/uninstalled/ offers Chrome’s store, and Edge’s and Firefox’s beside it once the extension is there', async () => {
  for (const { name, since } of builds) {
    const base = await startBuiltServer({}, name);
    for (const locale of locales) {
      const t = cataloguesWith(since)[locale].pages.uninstalled;
      const html = await (await fetch(new URL(pathOf(locale, 'uninstalled/'), base))).text();
      const line = /<li data-uninstalled="back">([\s\S]*?)<\/li>/.exec(html)?.[1] ?? '';
      const said = t.back
        .replace('{link}', t.backLink)
        .replace('{edge}', t.backEdge)
        .replace('{firefox}', t.backFirefox);
      assert.equal(decode(line.replace(/<[^>]+>/g, '')), said, `${name} (${locale})`);
      assert.deepEqual(
        tags(line, 'a')
          .map(link => link.get('href') ?? '')
          .map(href => (href === edgeStoreUrl ? 'edge' : href.startsWith(FIREFOX_LISTING) ? 'firefox' : 'chrome')),
        since === null ? ['chrome'] : ['chrome', 'edge', 'firefox'],
        `${name} (${locale})`,
      );
    }
  }
});
