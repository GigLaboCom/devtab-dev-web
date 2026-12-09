/**
 * `/llms.txt` as the built server answers it (after `pnpm build`): plain
 * text with open CORS and no `noindex`; every indexed page in every locale
 * listed once, every address in it a page, a file of the build or a twin
 * the server answers, nothing the sitemap hides, no price; notes above the
 * lists of links, as llmstxt.org wants; and every page points at it.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { locales } from '../src/i18n/config.ts';
import { agentFileCache } from '../src/lib/llms.ts';
import { indexedPages } from '../src/lib/seo.ts';
import { serverPages } from '../src/lib/serverPages.ts';
import { siteUrl } from '../src/lib/site.ts';
import { docsPages } from '../src/lib/docs/pages.ts';
import { toolIndex, toolPages } from '../src/lib/tools/pages.ts';
import { plansFixture, startBuiltServer, startPlansApi } from './built-server.ts';
import { tags } from './html.ts';
import { catalogues, urlOf } from './seo.ts';

const dist = new URL('../dist/client/', import.meta.url).pathname;
const origin = new URL(siteUrl).origin;
// The plans page's twin reads the plans from the API: a stub answers them.
const api = await startPlansApi({ down: false, catalogue: plansFixture });
const base = await startBuiltServer({ DEVTAB_API_INTERNAL_URL: api });
const response = await fetch(`${base}/llms.txt`);
const body = await response.text();
const llms = () => body;

/** Whether the server answers an address of the site with 200 (a twin is no file: the server writes it). */
async function answered(url: string): Promise<boolean> {
  const { pathname } = new URL(url);
  return (await fetch(`${base}${pathname}`, { redirect: 'manual' })).status === 200;
}

/** The site's own addresses in a text, without the punctuation Markdown wraps them in. */
const ownUrls = (text: string) =>
  [...text.matchAll(/https?:\/\/[^\s)<>`"]+/g)]
    .map(([url]) => url.replace(/[.,:;]+$/, ''))
    .filter(url => new URL(url).origin === origin);

/** Whether an address of the site is a file of the build, or a page the server renders and search engines may index. */
function served(url: string): boolean {
  const path = decodeURIComponent(new URL(url).pathname);
  const indexedServer = Object.values(serverPages)
    .filter(page => page.index)
    .flatMap(page => locales.map(locale => new URL(urlOf(locale, page.path)).pathname));
  if (indexedServer.includes(path)) return true;
  return [join(dist, path), join(dist, path, 'index.html')].some(file => existsSync(file) && statSync(file).isFile());
}

test('/llms.txt is plain text, open to other origins, cached for an hour, and never noindex', () => {
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/plain; charset=utf-8');
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('cache-control'), agentFileCache);
  assert.equal(response.headers.get('x-robots-tag'), null);
  assert.equal(response.headers.get('set-cookie'), null);
});

test('/llms.txt keeps its notes above its lists, as llmstxt.org wants: every item of a `##` section is a link', () => {
  const sections = llms().split(/^## /m).slice(1);
  assert.ok(sections.length > 0);
  for (const section of sections) {
    const items = section.split('\n').filter(line => line.startsWith('- '));
    assert.ok(items.length > 0, `## ${section.split('\n')[0]} lists something`);
    assert.deepEqual(
      items.filter(item => !/^- \[[^\]]+\]\(https?:\/\/[^)]+\)/.test(item)),
      [],
      `## ${section.split('\n')[0]}`,
    );
  }
  assert.equal(
    llms()
      .split('\n')
      .filter(line => line.startsWith('# ')).length,
    1,
    'one `#` heading, the name',
  );
});

test('/llms.txt names the site, sums it up and states its facts', () => {
  const text = llms();
  assert.match(text, new RegExp(`^# ${catalogues.en.site.name.replace('.', '\\.')}\\n\\n> \\S`));
  assert.match(text, /^Sitemap: \S+\/sitemap\.xml$/m);
});

test('/llms.txt lists every indexed page in every locale once, by its title and description', () => {
  const text = llms();
  for (const locale of locales) {
    for (const page of indexedPages) {
      const { title, description } = catalogues[locale].pages[page.id];
      const link = `[${title}](${urlOf(locale, page.path)}): ${description}`;
      assert.equal(text.split(link).length - 1, 1, `${page.id} (${locale}) is listed once: ${link}`);
    }
  }
  const links = [...text.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(([, url]) => url);
  const tools = toolPages.reduce((sum, page) => sum + page.locales.length, 0) + (toolIndex?.locales.length ?? 0);
  const docs = docsPages.reduce((sum, page) => sum + page.locales.length, 0);
  assert.equal(links.length, locales.length * indexedPages.length + tools + docs, 'no other page is linked');
});

test('every address in /llms.txt is a page, a file of the build or a twin, and none is a page that is not indexed', async () => {
  const urls = ownUrls(llms());
  assert.ok(urls.length > 0);
  const dead: string[] = [];
  for (const url of urls) {
    if (!served(url) && !(url.endsWith('.md') && (await answered(url)))) dead.push(url);
  }
  assert.deepEqual(dead, []);
  const hidden = Object.values(serverPages)
    .filter(page => !page.index)
    .flatMap(page => locales.map(locale => urlOf(locale, page.path)));
  assert.deepEqual(
    urls.filter(url => hidden.includes(url)),
    [],
  );
});

test('/llms.txt states no price', () => {
  assert.doesNotMatch(llms(), /[€$£¥]\s?\d|\d\s?[€$£¥]|\b(?:USD|EUR|GBP)\b/);
});

function htmlFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

test('every page points at /llms.txt', () => {
  for (const file of htmlFiles(dist)) {
    const links = tags(readFileSync(file, 'utf8'), 'link').filter(link => link.get('rel') === 'describedby');
    assert.deepEqual(
      links.map(link => link.get('href')),
      ['/llms.txt'],
      relative(dist, file),
    );
  }
});
