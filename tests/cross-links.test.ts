/**
 * The guide and the tool pages lead to each other (src/lib/tools/guide.ts):
 * a tool page's "In the guide" names one to three pages of the guide, from
 * the tool's facts; the guide's Tools lists every tool by category
 * (`{{TOOLS_BY_CATEGORY}}`), and its pages link the tools they name. A link
 * to a page the build does not make, or to a draft from a page that is no
 * draft, is left as its text. And no internal link of either build, in any
 * language, leads nowhere.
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
import { indexedPages } from '../src/lib/seo.ts';
import { serverPages } from '../src/lib/serverPages.ts';
import { siteUrl } from '../src/lib/site.ts';
import type { ToolExport } from '../src/lib/tools/docs.ts';
import { GUIDE_LINKS, GUIDE_PAGES, guideTopics } from '../src/lib/tools/guide.ts';
import { toolList } from '../src/lib/tools/list.ts';
import { toolIndexWith, toolPagesWith, type ToolPageEntry } from '../src/lib/tools/pages.ts';
import { twinPaths } from '../src/lib/twins.ts';
import { startBuiltServer } from './built-server.ts';
import { tags } from './html.ts';
import { catalogues, pathOf } from './seo.ts';

const root = new URL('../', import.meta.url).pathname;
const builds = { drafts: join(root, 'dist-drafts/client'), plain: join(root, 'dist/client') } as const;
const origin = new URL(siteUrl).origin;
const docOf = (id: string) => JSON.parse(readFileSync(join(root, 'tool-docs/v1', `${id}.json`), 'utf8')) as ToolExport;
const allTools = toolPagesWith(true);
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

test('the guide’s Tools lists every tool by category, linking only the pages a build makes that are no drafts', async () => {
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
        const published = new Set(
          toolPagesWith(name === 'drafts')
            .filter(page => page.locales.includes(locale) && !page.drafts.includes(locale))
            .map(page => page.id),
        );
        let count = 0;
        for (const category of list.categories) {
          assert.ok(html.includes(`id="tools-${category.id}"`), `${name} ${where}: ${category.id}`);
          for (const item of category.items) {
            count++;
            assert.ok(html.includes(item.title.replace(/&/g, '&amp;')), `${name} ${where}: ${item.id}`);
            assert.equal(
              html.includes(`href="${item.href}"`),
              published.has(item.id),
              `${name} ${where}: a link to ${item.id} only if it is published`,
            );
          }
        }
        assert.equal(count, allTools.length, `${name} ${where}: every tool once`);
        if (name === 'drafts') {
          const twin = await fetch(`${base}${where}index.md`).then(response => response.text());
          assert.ok(!twin.includes('TOOLS_BY_CATEGORY'), `${where}index.md: the placeholder is filled`);
          for (const category of list.categories)
            assert.ok(twin.includes(`### ${category.name}`), `${where}index.md: ${category.id}`);
        }
      }
    }
  }
  // With every tool page published, the same list links every tool page.
  const published: ToolPageEntry[] = allTools.map(page => ({ ...page, drafts: [] }));
  const entry = toolIndexWith(published);
  assert.ok(entry);
  const categories = toolList({
    entry,
    locale: 'en',
    words: catalogues.en.tools,
    docOf,
    hrefOf: page => `/${page.path}`,
  }).categories;
  const html = docsHtml(toolsByCategoryHtml('<p>{{TOOLS_BY_CATEGORY}}</p>', categories), linkableToolPaths(published));
  assert.equal(tags(html, 'a').length, allTools.length);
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
    const server = new Set([
      ...Object.values(serverPages).flatMap(page => locales.map(locale => pathOf(locale, page.path))),
      '/llms.txt',
      ...[...indexedPages, ...tools, ...(index ? [index] : []), ...docsPages].flatMap(page =>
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
