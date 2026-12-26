/**
 * The guide, the home page and the tool pages lead to each other
 * (src/lib/tools/guide.ts): a tool page's "In the guide" names one to three
 * pages of the guide, from the tool's facts; the guide's Tools lists every
 * tool by category (`{{TOOLS_BY_CATEGORY}}`), and its pages link the tools
 * they name; the home page's strip links the tools it names and the list of
 * all tools, and the header and the footer link that list. A tool page is
 * linked whenever the build makes it, a draft or not; a link to a page the
 * build does not make (a draft without `DEVTAB_BUILD_DRAFTS=1`; none since
 * 2026-12-12, when every tool page was published) is left as its text. And
 * no internal link of either build, in any language, leads nowhere.
 *
 * Needs `pnpm build` and `pnpm build:drafts` (`pnpm check` runs both).
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { defaultLocale, locales, type Locale } from '../src/i18n/config.ts';
import { docsHtml, linkableToolPaths, toolsByCategoryHtml } from '../src/lib/docs/placeholders.ts';
import { docsPages } from '../src/lib/docs/pages.ts';
import { pages } from '../src/lib/pages.ts';
import { indexedPagesWith } from '../src/lib/seo.ts';
import { firefoxSince } from '../src/lib/store.ts';
import { serverPages } from '../src/lib/serverPages.ts';
import { siteUrl } from '../src/lib/site.ts';
import type { ToolExport } from '../src/lib/tools/docs.ts';
import { GUIDE_LINKS, GUIDE_PAGES, guideTopics } from '../src/lib/tools/guide.ts';
import { toolList } from '../src/lib/tools/list.ts';
import { toolIndexWith, toolPagesWith, type ToolPageEntry } from '../src/lib/tools/pages.ts';
import { twinPaths } from '../src/lib/twins.ts';
import { startBuiltServer } from './built-server.ts';
import { tags } from './html.ts';
import { catalogues, draftsSince, pathOf } from './seo.ts';

const root = new URL('../', import.meta.url).pathname;
const builds = { drafts: join(root, 'dist-drafts/client'), plain: join(root, 'dist/client') } as const;
const origin = new URL(siteUrl).origin;
const docOf = (id: string) => JSON.parse(readFileSync(join(root, 'tool-docs/v1', `${id}.json`), 'utf8')) as ToolExport;
const allTools = toolPagesWith(true);
/** The tool pages and the list the build without drafts makes, by their paths in every language. */
const plainBuilt = (() => {
  const tools = toolPagesWith(false);
  const index = toolIndexWith(tools);
  return new Set(
    [...tools, ...(index ? [index] : [])].flatMap(page => page.locales.map(locale => pathOf(locale, page.path))),
  );
})();
const prefix = (locale: string) => (locale === defaultLocale ? '' : `${locale.toLowerCase()}/`);
/** A page of the guide in a language where it is written, else in its first. */
const docsPath = (id: string, locale: Locale) => {
  const page = docsPages.find(entry => entry.id === id);
  assert.ok(page, id);
  const its = page.locales.includes(locale) ? locale : (page.locales[0] ?? 'en');
  return `/${pathOf(its, page.path)}`.replace(/\/+/g, '/');
};

const base = await startBuiltServer({}, 'dist-drafts');

test('a tool leads to one to three pages of the guide, Tools first, Privacy and data and Pro from its facts', () => {
  for (const page of allTools) {
    const doc = docOf(page.id);
    const topics = guideTopics(doc);
    assert.ok(topics.length >= 1 && topics.length <= GUIDE_LINKS, page.id);
    assert.equal(topics[0], 'tools', page.id);
    assert.equal(new Set(topics).size, topics.length, page.id);
    for (const topic of topics)
      assert.ok(
        docsPages.some(entry => entry.id === GUIDE_PAGES[topic]),
        topic,
      );
    const secret = (doc.history?.secretKinds.length ?? 0) > 0;
    const kept = (doc.history?.kinds.length ?? 0) > 0;
    if (topics.length < GUIDE_LINKS || !topics.includes('projects')) {
      assert.equal(topics.includes('privacy'), secret, `${page.id}: Privacy and data`);
      assert.equal(topics.includes('pro'), kept, `${page.id}: Pro`);
    }
  }
  assert.deepEqual(guideTopics(docOf('text-diff')), ['tools', 'projects']);
  assert.deepEqual(guideTopics(docOf('jwt')), ['tools', 'privacy', 'pro']);
});

test('every tool page shows "In the guide" in each of its languages, and its twin has the same links', async () => {
  let links = 0;
  for (const page of allTools) {
    for (const locale of page.locales) {
      const words = catalogues[locale].tools.guide;
      const where = pathOf(locale, page.path);
      const html = readFileSync(join(builds.drafts, where, 'index.html'), 'utf8');
      const block = /<nav[^>]*data-tool-guide[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1];
      assert.ok(block, `${where}: In the guide`);
      assert.ok(block.includes(`>${words.heading}</h2>`), `${where}: its heading`);
      const expected = guideTopics(docOf(page.id)).map(topic => ({
        topic,
        href: docsPath(GUIDE_PAGES[topic], locale),
      }));
      const shown = tags(block, 'a').map(link => link.get('href'));
      assert.deepEqual(
        shown,
        expected.map(({ href }) => href),
        where,
      );
      for (const { topic } of expected) assert.ok(block.includes(words.topics[topic].reason), `${where}: ${topic}`);
      links += shown.length;
      const twin = await fetch(`${base}${where}index.md`).then(response => response.text());
      assert.ok(twin.includes(`## ${words.heading}`), `${where}index.md: In the guide`);
      for (const { href } of expected) assert.ok(twin.includes(`](${origin}${href})`), `${where}index.md → ${href}`);
    }
  }
  assert.ok(links >= allTools.length * 2, `${links} links from the tool pages to the guide`);
});

test('the guide’s Tools lists every tool by category, linking every page a build makes, drafts too', async () => {
  for (const [name, dist] of Object.entries(builds)) {
    for (const docs of docsPages.filter(entry => entry.id === 'tools')) {
      for (const locale of docs.locales) {
        const entry = toolIndexWith(allTools);
        assert.ok(entry);
        const list = toolList({
          entry,
          locale,
          words: catalogues[locale].tools,
          docOf,
          hrefOf: page => `/${pathOf(locale, page.path)}`.replace(/\/+/g, '/'),
        });
        const where = pathOf(locale, docs.path);
        const html = readFileSync(join(dist, where, 'index.html'), 'utf8');
        assert.ok(!html.includes('TOOLS_BY_CATEGORY'), `${name} ${where}: the placeholder is filled`);
        const built = new Set(
          toolPagesWith(name === 'drafts')
            .filter(page => page.locales.includes(locale))
            .map(page => page.id),
        );
        let count = 0;
        let linked = 0;
        for (const category of list.categories) {
          assert.ok(html.includes(`id="tools-${category.id}"`), `${name} ${where}: ${category.id}`);
          for (const item of category.items) {
            count++;
            assert.ok(html.includes(item.title.replace(/&/g, '&amp;')), `${name} ${where}: ${item.id}`);
            const link = html.includes(`href="${item.href}"`);
            assert.equal(link, built.has(item.id), `${name} ${where}: a link to ${item.id} exactly when it is built`);
            if (link) linked++;
          }
        }
        assert.equal(count, allTools.length, `${name} ${where}: every tool once`);
        // The build with drafts links every tool; the build without, every tool but the drafts (none since 2026-12-12).
        assert.equal(linked, built.size, `${name} ${where}: ${linked} tools linked`);
        if (name === 'drafts') assert.equal(linked, allTools.length, `${where}: every tool linked`);
        if (name === 'drafts') {
          const twin = await fetch(`${base}${where}index.md`).then(response => response.text());
          assert.ok(!twin.includes('TOOLS_BY_CATEGORY'), `${where}index.md: the placeholder is filled`);
          for (const category of list.categories)
            assert.ok(twin.includes(`### ${category.name}`), `${where}index.md: ${category.id}`);
          for (const category of list.categories)
            for (const item of category.items)
              assert.ok(twin.includes(`](${origin}${item.href})`), `${where}index.md → ${item.href}`);
        }
      }
    }
  }
  // The rule itself: a page the build makes is linked, a draft or not; one it does not make is text.
  const entry = toolIndexWith(allTools);
  assert.ok(entry);
  const categories = toolList({
    entry,
    locale: 'en',
    words: catalogues.en.tools,
    docOf,
    hrefOf: page => `/${page.path}`,
  }).categories;
  const html = (pages: readonly ToolPageEntry[]) =>
    docsHtml(toolsByCategoryHtml('<p>{{TOOLS_BY_CATEGORY}}</p>', categories), linkableToolPaths(pages));
  assert.equal(tags(html(allTools), 'a').length, allTools.length);
  assert.equal(tags(html([]), 'a').length, 0);
  const linkable = linkableToolPaths(allTools.filter(page => page.id === 'json'));
  assert.equal(linkable('/tools/json/'), true);
  assert.equal(linkable('/ru/tools/json/'), allTools.find(page => page.id === 'json')?.locales.includes('ru'));
  assert.equal(linkable('/tools/'), true);
  assert.equal(linkable('/tools/jwt/'), false);
  assert.equal(linkable('/docs/tools/'), true);
});

/** The guide's own links to tool pages, from its Markdown: `[words](/tools/…)`. */
const guideToolLinks = (locale: Locale, id: string) => {
  const source = readFileSync(join(root, 'src/content/docs', locale, `${id}.md`), 'utf8');
  return [...source.matchAll(/\]\((\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?tools\/[^)#\s]*)\)/g)].map(match => match[1] ?? '');
};
/** The links to tool pages, the list of tools included, in a page's HTML. */
const toolHrefs = (html: string) =>
  tags(html, 'a')
    .map(link => link.get('href') ?? '')
    .filter(href => /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?tools\//.test(href));

test('the guide links the tool pages it names in its text whenever the build makes them, and its twin too', async () => {
  let inText = 0;
  for (const page of docsPages) {
    for (const locale of page.locales) {
      const links = guideToolLinks(locale, page.id);
      const where = pathOf(locale, page.path);
      const drafts = readFileSync(join(builds.drafts, where, 'index.html'), 'utf8');
      const main = drafts.replace(/^[\s\S]*<main\b/, '<main').replace(/<\/main>[\s\S]*$/, '');
      const shown = new Set(toolHrefs(main));
      for (const href of links) assert.ok(shown.has(href), `drafts ${where}: a link to ${href}`);
      inText += links.length;
      if (links.length > 0) {
        const twin = await fetch(`${base}${where}index.md`).then(response => response.text());
        for (const href of links) assert.ok(twin.includes(`](${origin}${href})`), `${where}index.md → ${href}`);
      }
      // Without drafts a draft is not built: the guide links every tool page but the drafts, whose names stay text.
      const plain = readFileSync(join(builds.plain, where, 'index.html'), 'utf8');
      const plainMain = plain.replace(/^[\s\S]*<main\b/, '<main').replace(/<\/main>[\s\S]*$/, '');
      const plainShown = new Set(toolHrefs(plainMain));
      for (const href of links)
        assert.equal(
          plainShown.has(href),
          plainBuilt.has(href),
          `plain ${where}: a link to ${href} exactly when built`,
        );
    }
  }
  assert.ok(inText >= 9, `${inText} links to tool pages in the guide's text`);
});

/** The tools the home page's strip names (`landing.tools.items`), by id, in its order. */
const STRIP_TOOLS = [
  'json',
  'jwt',
  'base64',
  'uuid',
  'hash',
  'regexp',
  'unix-time',
  'text-diff',
  'cron',
  'sql-format',
  'qr',
  'subnet',
];

test('the home page links the tools it names and the list of all tools, in its language; the header and footer the list', () => {
  for (const locale of locales) {
    assert.equal(catalogues[locale].landing.tools.items.length, STRIP_TOOLS.length, `${locale}: the strip's tools`);
    const home = pathOf(locale, pages.home.path);
    const list = pathOf(locale, 'tools/');
    const html = readFileSync(join(builds.drafts, home, 'index.html'), 'utf8');
    for (const id of STRIP_TOOLS) {
      const page = allTools.find(entry => entry.id === id);
      assert.ok(page && page.locales.includes(locale), `${id} has a page in ${locale}`);
      assert.ok(html.includes(`href="${pathOf(locale, page.path)}"`), `${home}: a link to ${id}`);
    }
    const all = tags(html, 'a').find(link => link.has('data-all-tools'));
    assert.equal(all?.get('href'), list, `${home}: the link to all tools`);
    assert.ok(html.includes(catalogues[locale].landing.tools.all), `${home}: its words`);
    // The header's menu and the footer link the list on every page; the strip's link adds one on the home page.
    for (const where of [home, pathOf(locale, 'privacy/')]) {
      const page = readFileSync(join(builds.drafts, where, 'index.html'), 'utf8');
      const footer = page.slice(page.lastIndexOf('<footer'));
      assert.ok(
        tags(footer, 'a').some(link => link.get('href') === list),
        `${where}: the footer links ${list}`,
      );
      const header = page.slice(page.indexOf('<header'), page.indexOf('</header>'));
      assert.ok(
        tags(header, 'a').some(link => link.get('href') === list),
        `${where}: the header links ${list}`,
      );
    }
    // Without drafts a draft is not built: its name stays text, and the list is linked only when it lists a page.
    const plain = readFileSync(join(builds.plain, home, 'index.html'), 'utf8');
    // A link may lead to a section of its page (the Text Diff card: `#try`).
    for (const href of toolHrefs(plain))
      assert.ok(plainBuilt.has(href.replace(/#.*$/, '')), `plain ${home}: ${href} is built`);
    for (const id of STRIP_TOOLS) {
      const href = pathOf(locale, allTools.find(entry => entry.id === id)?.path ?? `tools/${id}/`);
      assert.equal(
        plain.includes(`href="${href}"`),
        plainBuilt.has(href),
        `plain ${home}: a link to ${id} exactly when built`,
      );
    }
    assert.equal(plain.includes('data-all-tools'), plainBuilt.has(list), `plain ${home}: the link to all tools`);
    for (const name of catalogues[locale].landing.tools.items)
      assert.ok(plain.includes(name), `plain ${home}: ${name}`);
  }
});

/** Every built page of a build: its site path and its HTML. */
function builtPages(dist: string): { path: string; html: string }[] {
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
      entry.isDirectory() ? walk(join(dir, entry.name)) : entry.name.endsWith('.html') ? [join(dir, entry.name)] : [],
    );
  return walk(dist).map(file => ({ path: file.slice(dist.length), html: readFileSync(file, 'utf8') }));
}

test('no internal link of either build leads nowhere, in any language, its #section included', () => {
  for (const [name, dist] of Object.entries(builds)) {
    const tools = toolPagesWith(name === 'drafts');
    const index = toolIndexWith(tools);
    const indexed = indexedPagesWith(name === 'drafts' ? draftsSince : firefoxSince);
    const server = new Set([
      ...Object.values(serverPages).flatMap(page => locales.map(locale => pathOf(locale, page.path))),
      '/llms.txt',
      ...[...indexed, ...tools, ...(index ? [index] : []), ...docsPages].flatMap(page =>
        ((page as { locales?: readonly Locale[] }).locales ?? locales).flatMap(locale =>
          twinPaths(prefix(locale), page.path).map(path => `/${path}`),
        ),
      ),
    ]);
    const fileOf = (path: string) =>
      [join(dist, path), join(dist, path, 'index.html')].find(file => existsSync(file) && statSync(file).isFile());
    const dead: string[] = [];
    let checked = 0;
    for (const page of builtPages(dist)) {
      const here = new URL(page.path.replace(/index\.html$/, ''), `${origin}/`);
      for (const link of tags(page.html, 'a')) {
        const href = link.get('href');
        if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
        const url = new URL(href, here);
        if (url.origin !== origin) continue;
        checked++;
        const path = decodeURIComponent(url.pathname);
        if (href.startsWith('#') || (url.pathname === here.pathname && url.hash)) {
          if (!page.html.includes(`id="${url.hash.slice(1)}"`)) dead.push(`${page.path} → ${href}`);
          continue;
        }
        if (server.has(path)) continue;
        const file = fileOf(path);
        if (!file) dead.push(`${page.path} → ${href}`);
        else if (
          url.hash &&
          file.endsWith('.html') &&
          !readFileSync(file, 'utf8').includes(`id="${url.hash.slice(1)}"`)
        )
          dead.push(`${page.path} → ${href} (no ${url.hash})`);
      }
    }
    assert.deepEqual(dead, [], name);
    assert.ok(checked > 1000, `${name}: ${checked} links checked`);
    // Every language of the site has pages in both builds.
    for (const locale of locales) assert.ok(existsSync(join(dist, pathOf(locale, pages.home.path), 'index.html')));
  }
});
