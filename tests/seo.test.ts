/**
 * What search engines and agents read from the built static pages
 * (dist/client/, after `pnpm build`): every page's structured data in every
 * locale, against the page's catalogue and its date. The server's pages get
 * the same checks on the running server, in server.test.ts.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { LOGO, OG_IMAGE, rasterIcons } from '../src/brand/icons.ts';
import { locales } from '../src/i18n/config.ts';
import { breadcrumbPaths, ldJsonText, pageGraph } from '../src/lib/ldjson.ts';
import { pages } from '../src/lib/pages.ts';
import { expectedPage, ldJsonBlocks, ldJsonProblems, pathOf, type ExpectedPage } from './seo.ts';

const dist = new URL('../dist/client/', import.meta.url).pathname;

test('every static page describes itself in one JSON-LD graph, as its catalogue and its date say', () => {
  for (const [id, { path, modified }] of Object.entries(pages)) {
    for (const locale of locales) {
      const html = readFileSync(join(dist, pathOf(locale, path), 'index.html'), 'utf8');
      assert.deepEqual(
        ldJsonProblems(html, expectedPage(locale, id, path, modified)),
        [],
        `${pathOf(locale, path)}: JSON-LD`,
      );
    }
  }
});

test("the structured data's logo and image are files of the build", () => {
  assert.ok(
    rasterIcons.some(icon => icon.file === LOGO.file && icon.width === LOGO.width && icon.height === LOGO.height),
    'LOGO is one of the icons, at its size',
  );
  for (const file of [LOGO.file, OG_IMAGE.file]) assert.ok(existsSync(join(dist, file)), `${file} is built`);
});

test('the 404 carries no structured data', () => {
  assert.deepEqual(ldJsonBlocks(readFileSync(join(dist, '404.html'), 'utf8')), []);
});

test('the structured data check catches a price, a wrong name, a stale date and a dangling reference', () => {
  const input = {
    locale: 'en',
    locales: ['en'],
    siteUrl: 'https://example.invalid/',
    siteName: 'Site',
    url: 'https://example.invalid/a/',
    name: 'A page',
    description: 'What the page is.',
    modified: '2026-01-02',
    image: 'https://example.invalid/og.png',
    logo: { url: 'https://example.invalid/logo.png', width: 512, height: 512 },
    breadcrumbs: [
      { name: 'Site', url: 'https://example.invalid/' },
      { name: 'A page', url: 'https://example.invalid/a/' },
    ],
  };
  const expected: ExpectedPage = {
    locale: 'en',
    url: input.url,
    name: input.name,
    description: input.description,
    modified: input.modified,
    home: false,
    breadcrumbs: input.breadcrumbs,
  };
  const page = (graph: object) => `<script type="application/ld+json">${ldJsonText(graph)}</script>`;
  const good = pageGraph(input);
  assert.deepEqual(ldJsonProblems(page(good), expected), []);
  assert.equal(ldJsonProblems(page(pageGraph({ ...input, name: 'Another' })), expected).length, 1);
  assert.equal(ldJsonProblems(page(pageGraph({ ...input, modified: '2025-01-01' })), expected).length, 1);
  const priced = structuredClone(good);
  priced['@graph'].push({ '@type': 'Thing', offers: { price: '1' } });
  assert.ok(ldJsonProblems(page(priced), expected).some(problem => /offers/.test(problem)));
  const dangling = structuredClone(good);
  dangling['@graph'].splice(1, 1);
  assert.ok(ldJsonProblems(page(dangling), expected).some(problem => /reference/.test(problem)));
});

test('the structured data cannot close its element, and the breadcrumb skips levels that are no page', () => {
  assert.equal(ldJsonText({ name: '</script><b>' }), '{"name":"\\u003c/script>\\u003cb>"}');
  assert.deepEqual(
    breadcrumbPaths('pro/checkout/', level => level === 'pro/checkout/'),
    ['', 'pro/checkout/'],
  );
  assert.deepEqual(
    breadcrumbPaths('pro/checkout/', () => true),
    ['', 'pro/', 'pro/checkout/'],
  );
  assert.deepEqual(
    breadcrumbPaths('', () => true),
    [''],
  );
});
