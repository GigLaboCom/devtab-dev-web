/**
 * What search engines and agents read from the built static pages
 * (dist/client/, after `pnpm build`): every page's structured data in every
 * locale, against the page's catalogue and its date. The server's pages get
 * the same checks on the running server, in server.test.ts.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { startBuiltServer } from './built-server.ts';
import { LOGO, rasterIcons } from '../src/brand/icons.ts';
import { SITE_CARD_FILE } from '../src/lib/og/files.ts';
import { locales } from '../src/i18n/config.ts';
import { breadcrumbPaths, isoDateTime, ldJsonText, pageGraph } from '../src/lib/ldjson.ts';
import { pages } from '../src/lib/pages.ts';
import {
  DESCRIPTION_MAX_CHARS,
  DESCRIPTION_MIN_CHARS,
  documentTitle,
  indexedPages,
  shortDescriptionsAwaitingOwner,
  TITLE_MAX_CHARS,
  TITLE_MAX_PIXELS,
} from '../src/lib/seo.ts';
import {
  catalogues,
  expectedPage,
  headProblems,
  ldJsonBlocks,
  ldJsonProblems,
  pathOf,
  titlePixels,
  VIDEO_DATE,
  type ExpectedPage,
} from './seo.ts';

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

test('every indexed page has a title and a description within the limits, unique in its locale', () => {
  const problems: string[] = [];
  const short = new Set<string>();
  for (const locale of locales) {
    const t = catalogues[locale];
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    for (const { id } of indexedPages) {
      const where = `${id} (${locale})`;
      const { title: own, description } = t.pages[id];
      const title = documentTitle(own, t.site.name);
      if (title.length > TITLE_MAX_CHARS) problems.push(`${where}: title of ${title.length} characters: ${title}`);
      if (titlePixels(title) > TITLE_MAX_PIXELS)
        problems.push(`${where}: title of ~${titlePixels(title)} px: ${title}`);
      if (description.length > DESCRIPTION_MAX_CHARS) {
        problems.push(`${where}: description of ${description.length} characters`);
      }
      if (description.length < DESCRIPTION_MIN_CHARS) {
        short.add(id);
        if (!shortDescriptionsAwaitingOwner.includes(id)) {
          problems.push(`${where}: description of ${description.length} characters, under ${DESCRIPTION_MIN_CHARS}`);
        }
      }
      if (titles.has(title)) problems.push(`${where}: the same title as ${titles.get(title)}`);
      if (descriptions.has(description))
        problems.push(`${where}: the same description as ${descriptions.get(description)}`);
      titles.set(title, id);
      descriptions.set(description, id);
    }
  }
  for (const id of shortDescriptionsAwaitingOwner) {
    if (!short.has(id))
      problems.push(`${id}: long enough in every locale now; take it off shortDescriptionsAwaitingOwner`);
  }
  assert.deepEqual(problems, []);
});

test('every static page shows its title and description, and its share tags say the same', () => {
  for (const [id, { path }] of Object.entries(pages)) {
    for (const locale of locales) {
      const t = catalogues[locale];
      const { title, description } = t.pages[id as keyof typeof pages];
      const html = readFileSync(join(dist, pathOf(locale, path), 'index.html'), 'utf8');
      assert.deepEqual(
        headProblems(html, documentTitle(title, t.site.name), description, expectedPage(locale, id, path, '').image),
        [],
        `${pathOf(locale, path)}: head`,
      );
    }
  }
});

test('the title width follows the audit: a wide title is wider than a narrow one of the same length', () => {
  assert.equal(titlePixels('iiii'), Math.round((4 * 222 * 20) / 1000));
  assert.ok(titlePixels('WWWW') > titlePixels('iiii'));
  assert.equal(titlePixels('Pro · 漢'), Math.round(((667 + 333 + 556 + 278 + 278 + 278 + 1000) * 20) / 1000));
});

test("the structured data's logo and image are files of the build", () => {
  assert.ok(
    rasterIcons.some(icon => icon.file === LOGO.file && icon.width === LOGO.width && icon.height === LOGO.height),
    'LOGO is one of the icons, at its size',
  );
  for (const file of [LOGO.file, SITE_CARD_FILE]) assert.ok(existsSync(join(dist, file)), `${file} is built`);
});

test('the 404 carries no structured data', async () => {
  const base = await startBuiltServer();
  assert.deepEqual(ldJsonBlocks(await (await fetch(`${base}/no-such-page/`)).text()), []);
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
    image: input.image,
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

test("a film's date is a date and time with its zone: a day becomes its midnight in UTC, nothing else passes", () => {
  assert.equal(isoDateTime('2026-12-12'), '2026-12-12T00:00:00+00:00');
  assert.equal(isoDateTime('2026-12-11T09:30:00+01:00'), '2026-12-11T09:30:00+01:00');
  assert.equal(isoDateTime('2026-12-11T09:30Z'), '2026-12-11T09:30Z');
  assert.equal(isoDateTime('2026-12-11T09:30:00.250-05:00'), '2026-12-11T09:30:00.250-05:00');
  for (const wrong of ['', undefined, '2026-12-11T09:30:00', '2026-02-30', '2026-13-01', '12/11/2026', ' 2026-12-11'])
    assert.equal(isoDateTime(wrong), undefined, String(wrong));
  for (const day of ['2026-12-12', '2024-02-29']) assert.match(String(isoDateTime(day)), VIDEO_DATE);
});

/** Every page of a build: its file under the build and its HTML. */
function builtHtml(root: string): { file: string; html: string }[] {
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
      entry.isDirectory() ? walk(join(dir, entry.name)) : entry.name.endsWith('.html') ? [join(dir, entry.name)] : [],
    );
  return walk(root).map(file => ({ file: file.slice(root.length), html: readFileSync(file, 'utf8') }));
}

test('every film of both builds is dated with a time and its zone, in its VideoObject and in the sitemap', () => {
  const builds = { plain: dist, drafts: new URL('../dist-drafts/client/', import.meta.url).pathname };
  for (const [name, root] of Object.entries(builds)) {
    let films = 0;
    for (const { file, html } of builtHtml(root)) {
      const nodes = ldJsonBlocks(html).flatMap(
        block =>
          ((block as { '@graph'?: unknown[] })['@graph'] ?? []) as {
            '@type'?: string;
            uploadDate?: unknown;
          }[],
      );
      for (const node of nodes.filter(node => node['@type'] === 'VideoObject')) {
        films += 1;
        assert.match(String(node.uploadDate), VIDEO_DATE, `${name} ${file}: uploadDate`);
      }
    }
    assert.ok(films > 0, `${name}: the build has films`);
    const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
    const dates = [...sitemap.matchAll(/<video:publication_date>([^<]*)<\/video:publication_date>/g)].map(m => m[1]);
    assert.equal(dates.length, sitemap.match(/<video:video>/g)?.length ?? 0, `${name}: every video entry is dated`);
    assert.ok(dates.length > 0, `${name}: the sitemap has films`);
    for (const date of dates) assert.match(date, VIDEO_DATE, `${name} sitemap: ${date}`);
  }
});
