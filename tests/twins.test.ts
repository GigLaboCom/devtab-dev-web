/**
 * The Markdown twins as built (dist/client/, after `pnpm build`): one for
 * every indexed page in every locale, at both addresses, and no other;
 * plain Markdown (no HTML, absolute links, one `#` heading) that carries
 * the page's title, description, address and date; linked from the page's
 * head and from /llms.txt.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { defaultLocale, locales } from '../src/i18n/config.ts';
import { gaId } from '../src/lib/analytics.ts';
import { pages } from '../src/lib/pages.ts';
import { indexedPages } from '../src/lib/seo.ts';
import { bodies, twinPaths, twinUrl } from '../src/lib/twins.ts';
import { tags } from './html.ts';
import { catalogues, pathOf, urlOf } from './seo.ts';

const dist = new URL('../dist/client/', import.meta.url).pathname;
const prefix = (locale: string) => (locale === defaultLocale ? '' : `${locale.toLowerCase()}/`);

function files(directory: string, extension: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return files(path, extension);
    return entry.name.endsWith(extension) ? [path] : [];
  });
}

/** What is wrong with a twin's Markdown, one line per problem. */
function markdownProblems(markdown: string): string[] {
  const problems: string[] = [];
  const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, '');
  const prose = body.replace(/`[^`\n]*`/g, '');
  if (/<\/?[a-z][a-z0-9-]*(?:\s[^>]*)?\/?>/i.test(prose)) problems.push('HTML in the Markdown');
  for (const [, target] of body.matchAll(/\]\(([^)]*)\)/g)) {
    if (!/^https?:\/\//.test(target)) problems.push(`a relative link: ${target}`);
  }
  const headings = body.split('\n').filter(line => /^# /.test(line));
  if (headings.length !== 1) problems.push(`${headings.length} level-one headings, not one`);
  return problems;
}

test('every indexed page has a twin in every locale, at both addresses, and nothing else is one', () => {
  const expected = new Set<string>();
  for (const locale of locales) {
    for (const page of indexedPages) {
      assert.ok(bodies[page.id], `${page.id}: a twin body in src/lib/twins.ts`);
      const paths = twinPaths(prefix(locale), page.path);
      const texts = paths.map(path => {
        expected.add(path);
        const file = join(dist, path);
        assert.ok(existsSync(file), `${path} is built`);
        return readFileSync(file, 'utf8');
      });
      assert.ok(
        texts.every(text => text === texts[0]),
        `${paths.join(' and ')} are the same`,
      );
    }
  }
  assert.deepEqual(
    files(dist, '.md')
      .map(file => relative(dist, file))
      .filter(path => !expected.has(path)),
    [],
    'twins of pages that are not indexed',
  );
});

test("every twin is plain Markdown with absolute links and one heading, and carries its page's words", () => {
  for (const locale of locales) {
    for (const page of indexedPages) {
      const path = twinPaths(prefix(locale), page.path)[0];
      const markdown = readFileSync(join(dist, path), 'utf8');
      assert.deepEqual(markdownProblems(markdown), [], path);
      const { title, description } = catalogues[locale].pages[page.id];
      const front = markdown.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
      assert.match(front, new RegExp(`^canonical: ${urlOf(locale, page.path).replace(/[.?]/g, '\\$&')}$`, 'm'), path);
      assert.match(front, new RegExp(`^locale: ${locale}$`, 'm'), path);
      assert.match(front, new RegExp(`^modified: ${page.modified}$`, 'm'), path);
      assert.ok(front.includes(`title: ${JSON.stringify(title)}`), `${path}: title`);
      assert.ok(markdown.includes(`\n${description.replace(/([\\`*_[\]<>|])/g, '\\$1')}\n`), `${path}: description`);
    }
  }
});

test("the cookie policy's twin lists Google Analytics' cookies exactly when the build has analytics", () => {
  const markdown = readFileSync(join(dist, 'cookies/index.md'), 'utf8');
  assert.equal(markdown.includes(catalogues.en.pages.cookies.items.ga.name), gaId() !== undefined);
});

test('every indexed static page links its twin in its head; the 404 links none', () => {
  for (const { path } of Object.values(pages)) {
    for (const locale of locales) {
      const html = readFileSync(join(dist, pathOf(locale, path), 'index.html'), 'utf8');
      const twins = tags(html, 'link').filter(
        link => link.get('rel') === 'alternate' && link.get('type') === 'text/markdown',
      );
      assert.deepEqual(
        twins.map(link => link.get('href')),
        [twinUrl(urlOf(locale, path))],
        pathOf(locale, path),
      );
    }
  }
  assert.ok(!readFileSync(join(dist, '404.html'), 'utf8').includes('text/markdown'));
});

test('/llms.txt names every twin', () => {
  const llms = readFileSync(join(dist, 'llms.txt'), 'utf8');
  for (const locale of locales) {
    for (const page of indexedPages) {
      assert.ok(llms.includes(`Markdown: ${twinUrl(urlOf(locale, page.path))}`), `${page.id} (${locale})`);
    }
  }
});

test('the Markdown check catches HTML, a relative link and a second heading', () => {
  const good = '---\ntitle: "x"\n---\n\n# X\n\nText with `<code>` and [a](https://example.invalid/).\n';
  assert.deepEqual(markdownProblems(good), []);
  assert.equal(markdownProblems(`${good}<div>x</div>\n`).length, 1);
  assert.equal(markdownProblems(`${good}[b](/b/)\n`).length, 1);
  assert.equal(markdownProblems(`${good}# Y\n`).length, 1);
});
