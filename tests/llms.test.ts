/**
 * `/llms.txt` as built (dist/client/llms.txt, after `pnpm build`): every
 * indexed page in every locale listed once, every address in it a page or a
 * file of the build, nothing the sitemap hides, no price; and every page
 * points at it.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { locales } from '../src/i18n/config.ts';
import { indexedPages } from '../src/lib/seo.ts';
import { serverPages } from '../src/lib/serverPages.ts';
import { siteUrl } from '../src/lib/site.ts';
import { tags } from './html.ts';
import { catalogues, urlOf } from './seo.ts';

const dist = new URL('../dist/client/', import.meta.url).pathname;
const origin = new URL(siteUrl).origin;
const llms = () => readFileSync(join(dist, 'llms.txt'), 'utf8');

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
  assert.equal(links.length, locales.length * indexedPages.length, 'no other page is linked');
});

test('every address in /llms.txt is a page or a file of the build, and none is a page that is not indexed', () => {
  const urls = ownUrls(llms());
  assert.ok(urls.length > 0);
  assert.deepEqual(
    urls.filter(url => !served(url)),
    [],
  );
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
