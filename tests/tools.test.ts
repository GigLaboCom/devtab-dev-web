/**
 * The tool pages (/tools/<slug>/, src/lib/tools/), on the build that makes
 * the drafts (`pnpm build:drafts`, dist-drafts/), and their absence from the
 * ordinary build (dist/) when they are drafts: the copies of the
 * extension's export agree with their checksums; every page is built in the
 * languages it is written in and in no other, with its title, description,
 * alternates among its own languages, structured data and the draft's mark;
 * every reference of its Markdown is resolved; the settings table shows every
 * setting the tool declares; the video is a placeholder in a build without
 * media and a player with one; the twin says the same as the page, and
 * /llms.txt lists the page. The media folder's reading on a folder made for
 * the test.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { defaultLocale, locales, type Locale } from '../src/i18n/config.ts';
import { agentFileCache } from '../src/lib/llms.ts';
import {
  documentTitle,
  DESCRIPTION_MAX_CHARS,
  DESCRIPTION_MIN_CHARS,
  indexedPages,
  TITLE_MAX_CHARS,
  TITLE_MAX_PIXELS,
} from '../src/lib/seo.ts';
import { siteUrl } from '../src/lib/site.ts';
import { exportCode, LIMIT_NAME, type ToolExport, type ToolsIndex } from '../src/lib/tools/docs.ts';
import { parseMediaName, readToolMedia } from '../src/lib/tools/media.ts';
import { externalLink, inlineText, toolPage, type ToolPageModel } from '../src/lib/tools/page.ts';
import { htmlText, toolLd } from '../src/lib/tools/ld.ts';
import { isoDuration, ldJsonText, pageGraph } from '../src/lib/ldjson.ts';
import { toolDefaultLocale, toolPagesWith, type ToolPageEntry } from '../src/lib/tools/pages.ts';
import { toolTwin } from '../src/lib/tools/twin.ts';
import { cell, twinPaths } from '../src/lib/twins.ts';
import { startBuiltServer } from './built-server.ts';
import { tags, text } from './html.ts';
import { catalogues, headProblems, ldJsonProblems, pathOf, titlePixels, urlOf } from './seo.ts';

const root = new URL('../', import.meta.url).pathname;
// Every page, drafts included, as the drafts' build makes them.
const toolPages = toolPagesWith(true);
const dist = join(root, 'dist-drafts/client');
const plainDist = join(root, 'dist/client');
const origin = new URL(siteUrl).origin;
const prefix = (locale: string) => (locale === defaultLocale ? '' : `${locale.toLowerCase()}/`);
const docOf = (id: string) => JSON.parse(readFileSync(join(root, 'tool-docs/v1', `${id}.json`), 'utf8')) as ToolExport;
const index = JSON.parse(readFileSync(join(root, 'tool-docs/v1/tools.json'), 'utf8')) as ToolsIndex;

/** A page's blocks as the build makes them (src/lib/tools/data.ts), without media. */
function modelOf(page: ToolPageEntry, locale: Locale, media?: Parameters<typeof toolPage>[0]['media']): ToolPageModel {
  return toolPage({
    doc: docOf(page.id),
    locale,
    index,
    words: catalogues[locale].tools,
    pageOf: id => {
      const other = toolPages.find(p => p.id === id && p.locales.includes(locale));
      return other ? pathOf(locale, other.path) : undefined;
    },
    media,
  });
}

/** A page's questions as a reader sees them: the text of each `{#faq.<id>}` heading and of what follows it. */
function visibleQuestions(html: string): { question: string; answer: string }[] {
  return [...html.matchAll(/<h3 id="faq-[^"]+"[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h[1-3][\s>]|$)/g)].map(
    ([, question, answer]) => ({ question: text(question), answer: text(answer.replace(/<section[\s\S]*$/, '')) }),
  );
}

const base = await startBuiltServer({}, 'dist-drafts');
const plainBase = await startBuiltServer();
async function get(path: string) {
  const response = await fetch(`${base}/${path}`, { redirect: 'manual' });
  return { status: response.status, headers: response.headers, body: await response.text() };
}

test('the copies of the extension’s export agree with tool-docs/SOURCES.sha256', () => {
  const out = execFileSync(process.execPath, [join(root, 'script/tool-docs-sync.ts'), '--check'], { encoding: 'utf8' });
  assert.match(out, /agree with tool-docs\/SOURCES\.sha256/);
});

test('there are tool pages, each with its export, and JSON and JWT among them', () => {
  assert.ok(toolPages.some(page => page.id === 'json'));
  assert.ok(toolPages.some(page => page.id === 'jwt'));
  for (const page of toolPages) {
    assert.ok(existsSync(join(root, 'tool-docs/v1', `${page.id}.json`)), `${page.id}: tool-docs/v1/${page.id}.json`);
    assert.ok(page.locales.length > 0, `${page.id}: in some language`);
    for (const locale of page.locales) {
      assert.ok(docOf(page.id).docs?.pages[exportCode(locale)], `${page.id}: a page in ${locale} in the export`);
      assert.match(page.modified[locale] ?? '', /^\d{4}-\d{2}-\d{2}$/, `${page.id} (${locale}): its date`);
    }
  }
});

test('a tool page is built in the languages it is written in, and in no other', () => {
  for (const page of toolPages) {
    for (const locale of locales) {
      const file = join(dist, pathOf(locale, page.path), 'index.html');
      assert.equal(existsSync(file), page.locales.includes(locale), `${pathOf(locale, page.path)}`);
    }
  }
});

test('every tool page has its title and description within the limits, unique in its language', () => {
  for (const locale of locales) {
    const t = catalogues[locale];
    const seen = new Set(
      indexedPages.flatMap(({ id }) => [documentTitle(t.pages[id].title, t.site.name), t.pages[id].description]),
    );
    for (const page of toolPages.filter(p => p.locales.includes(locale))) {
      const { title: own, description } = modelOf(page, locale);
      const title = documentTitle(own, t.site.name);
      const where = `${page.id} (${locale})`;
      assert.ok(title.length <= TITLE_MAX_CHARS, `${where}: title of ${title.length} characters`);
      assert.ok(titlePixels(title) <= TITLE_MAX_PIXELS, `${where}: title of ~${titlePixels(title)} px`);
      assert.ok(description.length >= DESCRIPTION_MIN_CHARS, `${where}: description of ${description.length}`);
      assert.ok(description.length <= DESCRIPTION_MAX_CHARS, `${where}: description of ${description.length}`);
      assert.ok(!seen.has(title), `${where}: the title of another page`);
      assert.ok(!seen.has(description), `${where}: the description of another page`);
      seen.add(title);
      seen.add(description);
    }
  }
});

test('every tool page shows its head, alternates among its own languages, and its structured data', () => {
  for (const page of toolPages) {
    for (const locale of page.locales) {
      const t = catalogues[locale];
      const model = modelOf(page, locale);
      const where = pathOf(locale, page.path);
      const html = readFileSync(join(dist, where, 'index.html'), 'utf8');
      assert.equal(tags(html, 'html')[0]?.get('lang'), locale, `${where}: <html lang>`);
      assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${where}: one h1`);
      const image = `${origin}/og.png`;
      assert.deepEqual(
        headProblems(html, documentTitle(model.title, t.site.name), model.description, image),
        [],
        where,
      );
      const links = tags(html, 'link');
      assert.deepEqual(
        links.filter(link => link.get('rel') === 'canonical').map(link => link.get('href')),
        [urlOf(locale, page.path)],
        `${where}: canonical`,
      );
      assert.deepEqual(
        links
          .filter(link => link.get('rel') === 'alternate' && link.has('hreflang'))
          .map(link => [link.get('hreflang'), link.get('href')]),
        [
          ...page.locales.map(other => [other, urlOf(other, page.path)]),
          ['x-default', urlOf(toolDefaultLocale(page), page.path)],
        ],
        `${where}: alternates`,
      );
      assert.ok(
        links.some(
          link => link.get('rel') === 'alternate' && link.get('href') === `${urlOf(locale, page.path)}index.md`,
        ),
        `${where}: its twin in the head`,
      );
      assert.deepEqual(
        ldJsonProblems(html, {
          locale,
          url: urlOf(locale, page.path),
          name: model.title,
          description: model.description,
          modified: page.modified[locale] ?? '',
          home: false,
          image,
          breadcrumbs: [
            { name: t.pages.home.title, url: urlOf(locale, '') },
            { name: model.title, url: urlOf(locale, page.path) },
          ],
          // The questions as the page shows them: each heading and the text under it, read from the HTML.
          tool: { name: model.heading, description: model.summary, faq: visibleQuestions(html) },
        }),
        [],
        `${where}: JSON-LD`,
      );
      assert.equal(visibleQuestions(html).length, model.faq.length, `${where}: every question is on the page`);
      // The language switch: the page in its languages, every other language's home page.
      assert.deepEqual(
        tags(html, 'a')
          .filter(link => link.has('hreflang'))
          .map(link => [link.get('hreflang'), link.get('href')]),
        locales.map(other => [other, pathOf(other, page.locales.includes(other) ? page.path : '')]),
        `${where}: language switch`,
      );
    }
  }
});

test('a draft shows its mark; every reference is resolved; every setting of the tool is in the table', () => {
  for (const page of toolPages) {
    for (const locale of page.locales) {
      const t = catalogues[locale].tools;
      const doc = docOf(page.id);
      const model = modelOf(page, locale);
      const where = pathOf(locale, page.path);
      const html = readFileSync(join(dist, where, 'index.html'), 'utf8');
      const main = text(html.replace(/^[\s\S]*<main\b/, '<main').replace(/<\/main>[\s\S]*$/, ''));
      assert.equal(main.includes(t.draftNote), model.draft, `${where}: the draft's mark`);
      assert.doesNotMatch(main, /\{\{|\{#|\}\}/, `${where}: an unresolved reference`);
      const settings = model.blocks.find(block => block.t === 'settings');
      const shown = doc.settings.filter(setting => !model.front.params.settings[setting.field]?.hide);
      assert.equal(settings?.t === 'settings' ? settings.rows.length : 0, shown.length, `${where}: a row per setting`);
      for (const row of settings?.t === 'settings' ? settings.rows : []) {
        assert.ok(main.includes(row.label), `${where}: the setting ${row.label}`);
        assert.ok(main.includes(row.default), `${where}: the default of ${row.label}`);
      }
      // Built without media: the video's place, on a page that has one, says it is being made.
      const demo = model.blocks.some(block => block.t === 'video');
      assert.equal(tags(html, 'video').length, 0, `${where}: no video without media`);
      assert.equal(html.includes('data-media-placeholder="video"'), demo, `${where}: the video's placeholder`);
      assert.equal(main.includes(t.videoPending), demo, `${where}: the placeholder's words`);
    }
  }
});

test('a control’s name and a limit come from the tool’s catalogue and code, in the page’s language', () => {
  const json = toolPages.find(page => page.id === 'json') as ToolPageEntry;
  const html = readFileSync(join(dist, pathOf('en', json.path), 'index.html'), 'utf8');
  const doc = docOf('json');
  assert.ok(text(html).includes(String(doc.ui.en['options.sortKeys'])));
  assert.ok(text(html).includes(new Intl.NumberFormat('en').format(doc.limits.MAX_INPUT)));
  assert.match(html, /<strong[^>]*>Sort keys<\/strong>/);
});

test('a limit is a constant or a field of the logic’s LIMITS object, and both resolve in a line and in the list', () => {
  for (const name of ['MAX_INPUT', 'SETTLE_MS', 'LIMITS.maxLines', 'LIMITS.liveChars']) assert.match(name, LIMIT_NAME);
  for (const name of [
    'max_input',
    'LIMITS.',
    'LIMITS.MaxLines',
    'LIMITS.max.lines',
    'LIMITS.max_lines',
    'limits.maxLines',
  ])
    assert.doesNotMatch(name, LIMIT_NAME, name);
  // JSON's export with a LIMITS field added, as the extension's export writes Lines' limits.
  const json = docOf('json');
  const page = json.docs?.pages.en;
  assert.ok(page);
  const doc = (body: string): ToolExport => ({
    ...json,
    limits: { ...json.limits, 'LIMITS.maxLines': 200_000 },
    docs: {
      tour: null,
      pages: {
        en: {
          front: { ...page.front, params: { ...page.front.params, limits: ['LIMITS.maxLines', 'MAX_INPUT'] } },
          body,
        },
      },
    },
  });
  const words = {
    ...catalogues.en.tools,
    limits: { ...catalogues.en.tools.limits, 'LIMITS.maxLines': 'Lines: {value}.' },
  };
  const build = (body: string) => toolPage({ doc: doc(body), locale: 'en', index, words, pageOf: () => undefined });
  const model = build('# JSON\n\nUp to {{facts.limits.LIMITS.maxLines}} lines.\n\n{{facts.limits}}\n');
  const said = model.blocks.flatMap(block => (block.t === 'paragraph' ? block.content.map(piece => piece.text) : []));
  assert.ok(said.join('').includes('Up to 200,000 lines.'), 'a line says LIMITS.maxLines');
  const list = model.blocks.find(block => block.t === 'limits');
  assert.deepEqual(list?.t === 'limits' ? list.items : [], [
    'Lines: 200,000.',
    words.limits.MAX_INPUT.replace('{value}', new Intl.NumberFormat('en').format(json.limits.MAX_INPUT)),
  ]);
  // A name that is not a limit's is an unknown reference; a limit the logic lacks stops the build.
  assert.throws(() => build('# JSON\n\nUp to {{facts.limits.LIMITS.max.lines}}.\n'), /unknown reference/);
  assert.throws(() => build('# JSON\n\nUp to {{facts.limits.LIMITS.maxWords}}.\n'), /has no limit LIMITS\.maxWords/);
});

test('every limit a tool page lists has its sentence in every language of the site', () => {
  for (const name of Object.keys(catalogues.en.tools.limits)) assert.match(name, LIMIT_NAME, `tools.limits.${name}`);
  for (const file of readdirSync(join(root, 'tool-docs/v1')).filter(name => name !== 'tools.json')) {
    const doc = JSON.parse(readFileSync(join(root, 'tool-docs/v1', file), 'utf8')) as ToolExport;
    for (const [code, page] of Object.entries(doc.docs?.pages ?? {})) {
      for (const name of page.front.params.limits ?? []) {
        assert.ok(name in doc.limits, `${doc.tool} (${code}): the logic has the limit ${name}`);
        for (const locale of locales) {
          const sentence: string | undefined = (catalogues[locale].tools.limits as Record<string, string>)[name];
          assert.ok(sentence?.includes('{value}'), `${doc.tool} (${code}): ${locale} has a sentence for ${name}`);
        }
      }
    }
  }
});

test('Lines names its limits as fields of its LIMITS object, in a line and in the list', () => {
  const lines = toolPages.find(page => page.id === 'lines') as ToolPageEntry;
  const doc = docOf('lines');
  assert.deepEqual(doc.docs?.pages.en?.front.params.limits?.slice(0, 4), [
    'LIMITS.maxLines',
    'LIMITS.maxChars',
    'LIMITS.liveLines',
    'LIMITS.liveChars',
  ]);
  const html = text(readFileSync(join(dist, pathOf('en', lines.path), 'index.html'), 'utf8'));
  const max = new Intl.NumberFormat('en').format(doc.limits['LIMITS.maxLines'] as number);
  assert.ok(html.includes(`takes up to ${max} lines`), 'a line says LIMITS.maxLines');
  assert.ok(html.includes(catalogues.en.tools.limits['LIMITS.maxLines'].replace('{value}', max)), 'the list says it');
});

test('with media, the demo is a muted player with its poster and subtitles, and a shot is a picture', () => {
  const json = toolPages.find(page => page.id === 'json') as ToolPageEntry;
  const media = {
    videos: {
      main: {
        en: {
          mp4: { url: '/media/tools/json/main.en.0123456789.mp4', bytes: 1 },
          vtt: { url: '/media/tools/json/main.en.0123456789.vtt', bytes: 1 },
          poster: { url: '/media/tools/json/main.en.poster.0123456789.webp', bytes: 1 },
        },
      },
    },
    shots: { 'comment-refused': { en: { url: '/media/tools/json/comment-refused.en.0123456789.webp', bytes: 1 } } },
  };
  const model = modelOf(json, 'en', media);
  const video = model.blocks.find(block => block.t === 'video');
  assert.equal(video?.t === 'video' ? video.video?.mp4.url : undefined, media.videos.main.en.mp4.url);
  const shot = model.blocks.find(block => block.t === 'shot');
  assert.equal(shot?.t === 'shot' ? shot.file?.url : undefined, media.shots['comment-refused'].en.url);
  const twin = toolTwin({
    model,
    words: catalogues.en.tools,
    pageUrl: urlOf('en', json.path),
    origin: `${origin}/`,
    modified: '2026-12-04',
    others: [],
    llms: `${origin}/llms.txt`,
  });
  assert.ok(twin.includes(`${origin}/media/tools/json/main.en.0123456789.mp4`));
  assert.ok(twin.includes(`](${origin}/media/tools/json/comment-refused.en.0123456789.webp)`));
});

test('with media, the structured data has the film: poster, file, length, the page’s day; without a poster, none', () => {
  const json = toolPages.find(page => page.id === 'json') as ToolPageEntry;
  const video = {
    mp4: { url: '/media/tools/json/main.en.0123456789.mp4', bytes: 1 },
    seconds: 21.833,
    poster: { url: '/media/tools/json/main.en.poster.0123456789.webp', bytes: 1 },
  };
  const model = modelOf(json, 'en', { videos: { main: { en: video } }, shots: {} });
  const ld = toolLd({ model, origin: `${origin}/`, modified: '2026-12-05' });
  const demo = model.blocks.find(block => block.t === 'video');
  assert.ok(demo?.t === 'video');
  assert.deepEqual(ld.video, {
    name: demo.title,
    description: demo.captions.join(' '),
    thumbnailUrl: `${origin}${video.poster.url}`,
    contentUrl: `${origin}${video.mp4.url}`,
    seconds: 22,
    uploadDate: '2026-12-05',
  });
  // The steps the description reads are the captions of the tour's steps on the page.
  const steps = model.blocks.flatMap(block =>
    block.t === 'list'
      ? block.items.filter(item => item.id?.startsWith('step-main-')).map(item => inlineText(item.content))
      : [],
  );
  assert.deepEqual(demo.captions, steps);
  assert.equal(isoDuration(22), 'PT22S');
  assert.equal(isoDuration(114), 'PT1M54S');
  const url = urlOf('en', json.path);
  const graph = pageGraph({
    locale: 'en',
    locales,
    siteUrl: `${origin}/`,
    siteName: catalogues.en.site.name,
    url,
    name: model.title,
    description: model.description,
    modified: '2026-12-05',
    image: `${origin}/og.png`,
    logo: { url: `${origin}/logo.png`, width: 512, height: 512 },
    breadcrumbs: [
      { name: catalogues.en.pages.home.title, url: urlOf('en', '') },
      { name: model.title, url },
    ],
    tool: ld,
  });
  const html = `<script type="application/ld+json">${ldJsonText(graph)}</script>`;
  assert.deepEqual(
    ldJsonProblems(html, {
      locale: 'en',
      url,
      name: model.title,
      description: model.description,
      modified: '2026-12-05',
      home: false,
      image: `${origin}/og.png`,
      breadcrumbs: [
        { name: catalogues.en.pages.home.title, url: urlOf('en', '') },
        { name: model.title, url },
      ],
      tool: {
        name: model.heading,
        description: model.summary,
        faq: ld.faq.map(entry => ({ question: entry.question, answer: htmlText(entry.answer) })),
        video: {
          name: demo.title,
          thumbnailUrl: `${origin}${video.poster.url}`,
          contentUrl: `${origin}${video.mp4.url}`,
          uploadDate: '2026-12-05',
        },
      },
    }),
    [],
  );
  const withoutPoster = { mp4: video.mp4, seconds: video.seconds };
  assert.equal(
    toolLd({ model: modelOf(json, 'en', { videos: { main: { en: withoutPoster } }, shots: {} }), origin, modified: '' })
      .video,
    undefined,
  );
});

test('the questions: each heading {#faq.<id>} with its answer, the logic’s words as code, links out marked', () => {
  const json = toolPages.find(page => page.id === 'json') as ToolPageEntry;
  const model = modelOf(json, 'en');
  assert.ok(model.faq.length >= 6 && model.faq.length <= 10, `${model.faq.length} questions`);
  for (const entry of model.faq) {
    assert.match(inlineText(entry.question), /\?$/);
    assert.ok(entry.answer.length > 0 && entry.answer.every(block => block.t === 'paragraph' || block.t === 'list'));
  }
  const invalid = model.faq.find(entry => entry.id === 'invalid');
  const pieces = invalid?.answer.flatMap(block =>
    block.t === 'list' ? block.items.flatMap(item => item.content) : block.t === 'paragraph' ? block.content : [],
  );
  assert.ok(pieces?.some(piece => piece.t === 'code' && piece.text === 'trailing comma'));
  assert.ok(pieces?.some(piece => piece.t === 'link' && externalLink(piece.href)));
  // The answer's HTML says what the page says, its links absolute.
  const ld = toolLd({ model, origin: `${origin}/`, modified: '' });
  assert.match(ld.faq[0]?.answer ?? '', /<a href="https:\/\/www\.rfc-editor\.org\/rfc\/rfc8259#section-4">/);
  assert.equal(externalLink('/tools/jwt/'), false);
  // A link that is neither https nor a site path stops the build.
  const doc = docOf('json');
  const broken = {
    ...doc,
    docs: {
      ...doc.docs!,
      pages: {
        ...doc.docs!.pages,
        en: { ...doc.docs!.pages.en!, body: `${doc.docs!.pages.en!.body}\n[RFC](http://example.com/)\n` },
      },
    },
  } as ToolExport;
  assert.throws(
    () => toolPage({ doc: broken, locale: 'en', index, words: catalogues.en.tools, pageOf: () => undefined }),
    /the link http:\/\/example\.com\/ is neither an https address nor a site path/,
  );
});

test('a link out of a tool page opens apart with rel="nofollow noopener"; a link within the site does not', () => {
  let out = 0;
  for (const page of toolPages) {
    for (const locale of page.locales) {
      const where = pathOf(locale, page.path);
      const html = readFileSync(join(dist, where, 'index.html'), 'utf8');
      const main = html.replace(/^[\s\S]*<main\b/, '<main').replace(/<\/main>[\s\S]*$/, '');
      for (const link of tags(main, 'a')) {
        const href = link.get('href') ?? '';
        if (/^https?:/.test(href)) {
          out++;
          assert.match(href, /^https:\/\//, `${where}: ${href}`);
          assert.equal(link.get('rel'), 'nofollow noopener', `${where}: rel of ${href}`);
          assert.equal(link.get('target'), '_blank', `${where}: target of ${href}`);
        } else {
          assert.equal(link.get('target'), undefined, `${where}: ${href} opens in the same tab`);
        }
      }
    }
  }
  assert.ok(out > 0, 'the pages link out');
});

test('the sitemap names no video in a build without media, and declares the video namespace', async () => {
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  assert.match(sitemap, /xmlns:video="http:\/\/www\.google\.com\/schemas\/sitemap-video\/1\.1"/);
  assert.doesNotMatch(sitemap, /<video:video>/);
});

test('every tool page has a twin in its languages, the same text at both addresses, and none in the others', async () => {
  for (const page of toolPages) {
    for (const locale of locales) {
      const paths = twinPaths(prefix(locale), page.path);
      const answers = await Promise.all(paths.map(get));
      if (!page.locales.includes(locale)) {
        assert.deepEqual(
          answers.map(answer => answer.status),
          [404, 404],
          `${paths[0]}: no twin where there is no page`,
        );
        continue;
      }
      const where = `/${paths[0]}`;
      assert.deepEqual(
        answers.map(answer => answer.status),
        [200, 200],
        where,
      );
      assert.equal(answers[0].body, answers[1].body, `${paths.join(' and ')} are the same`);
      const { headers, body } = answers[0];
      assert.equal(headers.get('content-type'), 'text/markdown; charset=utf-8', where);
      assert.equal(headers.get('content-language'), locale, where);
      assert.equal(
        headers.get('link'),
        `<${urlOf(locale, page.path)}>; rel="canonical", <${origin}/llms.txt>; rel="describedby"`,
        where,
      );
      assert.equal(headers.get('cache-control'), agentFileCache, where);
      assert.equal(headers.get('x-robots-tag'), null, where);

      const model = modelOf(page, locale);
      const prose = body.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/`[^`\n]*`/g, '');
      assert.doesNotMatch(prose, /<\/?[a-z][a-z0-9-]*(?:\s[^>]*)?\/?>/i, `${where}: HTML`);
      assert.doesNotMatch(prose, /\{\{|\{#/, `${where}: an unresolved reference`);
      for (const [, target] of body.matchAll(/\]\(([^)]*)\)/g))
        assert.match(target, /^https?:\/\//, `${where}: ${target}`);
      assert.equal(body.split('\n').filter(line => /^# /.test(line)).length, 1, `${where}: one # heading`);
      assert.ok(body.includes(`title: ${JSON.stringify(model.title)}`), `${where}: title`);
      assert.ok(body.includes(`canonical: ${urlOf(locale, page.path)}`), `${where}: canonical`);
      assert.ok(body.includes(`modified: ${page.modified[locale]}`), `${where}: date`);
      assert.equal(body.includes('draft: true'), model.draft, `${where}: the draft in its front matter`);
      const settings = model.blocks.find(block => block.t === 'settings');
      for (const row of settings?.t === 'settings' ? settings.rows : []) {
        assert.ok(body.includes(`**${cell(row.label)}**`), `${where}: the setting ${row.label}`);
      }
    }
  }
});

test('/llms.txt lists every tool page once in each of its languages, with its twin', async () => {
  const llms = (await get('llms.txt')).body;
  for (const page of toolPages) {
    for (const locale of page.locales) {
      const { title, description } = modelOf(page, locale);
      const line = `- [${title}](${urlOf(locale, page.path)}): ${description} (updated ${page.modified[locale]}) Markdown: ${urlOf(locale, page.path)}index.md`;
      assert.equal(llms.split(line).length - 1, 1, `${page.id} (${locale}) listed once`);
    }
  }
  assert.match(llms, /^## Tools$/m);
});

test('the media folder: names by tool, a hashed published name, media.json checked', () => {
  assert.deepEqual(
    [
      parseMediaName('json', 'main.en.mp4')?.kind,
      parseMediaName('json', 'main.pt_BR.5c9bdf20.mp4')?.locale,
      parseMediaName('json', 'main.en.5c9bdf20.poster.webp')?.kind,
      parseMediaName('json', 'en.vtt')?.name,
      parseMediaName('json', 'comment-refused.en.dark.webp')?.theme,
      parseMediaName('json', 'notes.txt'),
    ],
    ['mp4', 'pt-BR', 'poster', '', 'dark', null],
  );
  const folder = mkdtempSync(join(tmpdir(), 'tool-media-'));
  try {
    mkdirSync(join(folder, 'json'));
    writeFileSync(join(folder, 'json', 'main.en.mp4'), 'video');
    writeFileSync(join(folder, 'json', 'main.en.vtt'), 'WEBVTT\n');
    writeFileSync(join(folder, 'json', 'main.en.poster.webp'), 'poster');
    writeFileSync(join(folder, 'jwt.ru.mp4'), 'demo');
    writeFileSync(join(folder, 'json', 'sorted.en.light.png'), 'shot');
    writeFileSync(join(folder, 'json', 'sorted.en.dark.png'), 'dark');
    const { manifest, copies } = readToolMedia(folder, ['json', 'jwt']);
    const sha = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 10);
    assert.equal(manifest.json?.videos.main?.en?.mp4.url, `/media/tools/json/main.en.${sha('video')}.mp4`);
    assert.equal(manifest.json?.videos.main?.en?.vtt?.url, `/media/tools/json/main.en.${sha('WEBVTT\n')}.vtt`);
    assert.equal(manifest.json?.videos.main?.en?.poster?.url, `/media/tools/json/main.en.poster.${sha('poster')}.webp`);
    assert.equal(manifest.jwt?.videos['']?.ru?.mp4.url, `/media/tools/jwt/demo.ru.${sha('demo')}.mp4`);
    assert.equal(manifest.json?.shots.sorted?.en?.url, `/media/tools/json/sorted.en.${sha('shot')}.png`);
    assert.equal(copies.length, 5, 'the dark shot is not published');
    assert.equal(JSON.stringify(manifest).includes(folder), false, 'the manifest says nothing of where the files are');

    // media.json as the extension's films pipeline writes it: a film's length, its files with their hashes.
    const full = createHash('sha256').update('video').digest('hex');
    const list = (sha256: string) =>
      JSON.stringify({ films: { 'json/main/en': { seconds: 21.8, mp4: { file: 'json/main.en.mp4', sha256 } } } });
    writeFileSync(join(folder, 'media.json'), list(full));
    assert.equal(readToolMedia(folder, ['json']).manifest.json?.videos.main?.en?.seconds, 21.8);
    writeFileSync(join(folder, 'media.json'), list('0'.repeat(64)));
    assert.throws(() => readToolMedia(folder, ['json']), /json\/main\.en\.mp4: its sha256/);
    assert.deepEqual(readToolMedia(join(folder, 'none'), ['json']), { manifest: {}, copies: [] });
    assert.deepEqual(readToolMedia(undefined, ['json']), { manifest: {}, copies: [] });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('without DEVTAB_BUILD_DRAFTS, a draft tool page is nowhere: no page, no twin, no sitemap entry, no llms.txt line', async () => {
  const drafts = toolPages.flatMap(page => page.drafts.map(locale => ({ page, locale })));
  assert.ok(drafts.length > 0, 'some page is a draft');
  const sitemap = readFileSync(join(plainDist, 'sitemap.xml'), 'utf8');
  const llms = await (await fetch(`${plainBase}/llms.txt`)).text();
  for (const { page, locale } of drafts) {
    const where = pathOf(locale, page.path);
    assert.ok(!existsSync(join(plainDist, where, 'index.html')), `${where}: not built`);
    assert.equal((await fetch(`${plainBase}${where}`, { redirect: 'manual' })).status, 404, `${where}: 404`);
    for (const twin of twinPaths(prefix(locale), page.path)) {
      assert.equal((await fetch(`${plainBase}/${twin}`, { redirect: 'manual' })).status, 404, `/${twin}: 404`);
    }
    assert.ok(!sitemap.includes(urlOf(locale, page.path)), `${where}: not in the sitemap`);
    assert.ok(!llms.includes(urlOf(locale, page.path)), `${where}: not in /llms.txt`);
  }
  // With the key, the same page is there, with the draft's mark.
  const { page, locale } = drafts[0];
  const response = await fetch(`${base}${pathOf(locale, page.path)}`);
  assert.equal(response.status, 200);
  assert.ok(text(await response.text()).includes(catalogues[locale].tools.draftNote));
});
