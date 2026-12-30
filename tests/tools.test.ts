/**
 * The tool pages (/tools/<slug>/, src/lib/tools/), on the build that makes
 * the drafts (`pnpm build:drafts`, dist-drafts/), the same pages in the
 * ordinary build (dist/), and a draft's absence from it (none is a draft
 * since 2026-12-12): the copies of the
 * extension's export agree with their checksums; every page is built in the
 * languages it is written in and in no other, with its title, description,
 * alternates among its own languages, structured data and the draft's mark;
 * every reference of its Markdown is resolved; the settings table shows every
 * setting the tool declares; the video is a player with the media of
 * tool-media/manifest.json (its file and poster on the media host, its
 * subtitles the site's), a placeholder without them; the twin says the same
 * as the page, and /llms.txt lists the page. The media folder's reading on a
 * folder made for the test.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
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
import { cardClipFor } from '../src/lib/promoVideo.ts';
import { ownCardFile } from '../src/lib/og/files.ts';
import { siteUrl } from '../src/lib/site.ts';
import { edgeStoreUrl, firefoxSince, storeUrl } from '../src/lib/store.ts';
import { exportCode, LIMIT_NAME, type Catalogue, type ToolExport, type ToolsIndex } from '../src/lib/tools/docs.ts';
import {
  hostedManifest,
  parseMediaName,
  readToolMedia,
  TOOL_MEDIA_HOST,
  videoOf,
  type HostedMedia,
} from '../src/lib/tools/media.ts';
import { externalLink, inlineText, toolPage, type ToolPageModel } from '../src/lib/tools/page.ts';
import { htmlText, toolLd } from '../src/lib/tools/ld.ts';
import { isoDuration, ldJsonText, pageGraph } from '../src/lib/ldjson.ts';
import {
  mayLink,
  toolDefaultLocale,
  toolIndexFramingModified,
  toolIndexWith,
  toolPagesWith,
  type ToolPageEntry,
} from '../src/lib/tools/pages.ts';
import { toolList } from '../src/lib/tools/list.ts';
import { toolTwin } from '../src/lib/tools/twin.ts';
import { cell, twinPaths } from '../src/lib/twins.ts';
import { startBuiltServer } from './built-server.ts';
import { tags, text } from './html.ts';
import { catalogues, draftsSince, headProblems, ldJsonProblems, pathOf, titlePixels, urlOf } from './seo.ts';

const root = new URL('../', import.meta.url).pathname;
// Every page, drafts included, as the drafts' build makes them.
const toolPages = toolPagesWith(true);
const toolIndex = toolIndexWith(toolPages);
const dist = join(root, 'dist-drafts/client');
const plainDist = join(root, 'dist/client');
const origin = new URL(siteUrl).origin;
const prefix = (locale: string) => (locale === defaultLocale ? '' : `${locale.toLowerCase()}/`);
const docOf = (id: string) => JSON.parse(readFileSync(join(root, 'tool-docs/v1', `${id}.json`), 'utf8')) as ToolExport;
const index = JSON.parse(readFileSync(join(root, 'tool-docs/v1/tools.json'), 'utf8')) as ToolsIndex;
/**
 * The tools the live bundle carries (tool-web/manifest.json), and Text Diff with its comparison (`compare`): their pages
 * carry the tool working, and say so.
 */
const liveManifest = JSON.parse(readFileSync(join(root, 'tool-web/manifest.json'), 'utf8')) as {
  tools: string[];
  compare?: unknown;
};
const liveTools = [...liveManifest.tools, ...(liveManifest.compare ? ['text-diff'] : [])];
/** The media the builds take (script/tool-media-sync.ts): videos and posters on the media host, subtitles the site's. */
const hostedMedia = (JSON.parse(readFileSync(join(root, 'tool-media/manifest.json'), 'utf8')) as HostedMedia).tools;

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
  return [
    ...html.matchAll(
      /<h3 id="faq-[^"]+"[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h[1-3][\s>]|<\/article>|<p[^>]*data-facts=|$)/g,
    ),
  ].map(([, question, answer]) => ({ question: text(question), answer: text(answer.replace(/<section[\s\S]*$/, '')) }));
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
      const image = `${origin}/${ownCardFile(page.path, locale)}`;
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
          since: draftsSince,
          image,
          breadcrumbs: [
            { name: t.tools.crumbs.home, url: urlOf(locale, '') },
            { name: t.tools.index.crumb, url: urlOf(locale, 'tools/') },
            { name: model.title, url: urlOf(locale, page.path) },
          ],
          // The questions as the page shows them: each heading and the text under it, read from the HTML.
          tool: {
            name: model.heading,
            description: model.summary,
            faq: visibleQuestions(html),
            live: liveTools.includes(page.id) ? t.tools.live.note : undefined,
            // The film the build publishes (tool-media/manifest.json): its file and poster on the media host.
            video: toolLd({
              model: modelOf(page, locale, hostedMedia[page.id]),
              origin: `${origin}/`,
              modified: page.modified[locale] ?? '',
            }).video,
          },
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
      // Code is shown as written: `{...{ '@click': 'go()' }}` on HTML to JSX is JSX, not a reference; so is the
      // example in the live tool's field (`{"city":"Paris"}}` on JSON to CSV).
      const prose = text(
        html
          .replace(/^[\s\S]*<main\b/, '<main')
          .replace(/<\/main>[\s\S]*$/, '')
          .replace(/<code\b[^>]*>[\s\S]*?<\/code>/g, '')
          .replace(/<textarea\b[^>]*>[\s\S]*?<\/textarea>/g, ''),
      );
      assert.doesNotMatch(prose, /\{\{|\{#|\}\}/, `${where}: an unresolved reference`);
      const settings = model.blocks.find(block => block.t === 'settings');
      const shown = doc.settings.filter(setting => !model.front.params.settings[setting.field]?.hide);
      assert.equal(settings?.t === 'settings' ? settings.rows.length : 0, shown.length, `${where}: a row per setting`);
      for (const row of settings?.t === 'settings' ? settings.rows : []) {
        assert.ok(main.includes(row.label), `${where}: the setting ${row.label}`);
        assert.ok(main.includes(row.default), `${where}: the default of ${row.label}`);
      }
      // Built with tool-media/manifest.json: a page that shows a video plays it from the media host, with its poster
      // there and its subtitles from the site; a video it does not list would be a placeholder that says so.
      const demo = model.blocks.find(block => block.t === 'video');
      const video = demo?.t === 'video' ? videoOf(hostedMedia[page.id], demo.tour, locale, demo.tour) : undefined;
      // The store card's "?" (src/components/tools/CardClip.astro) has its own clips, apart from the tool's video: in
      // the page's language, waiting (`preload="none"`, no poster until opened) and not playing by themselves.
      const clips = tags(html, 'video').filter(tag => tag.get('class') === 'clip-video');
      assert.ok(clips.length === 1 || clips.length === 2, `${where}: the band's clip, and the card's beside the text`);
      for (const clip of clips) {
        assert.equal(clip.get('src'), cardClipFor(locale)?.mp4, `${where}: the clip in the page's language`);
        assert.equal(clip.get('preload'), 'none', `${where}: the clip waits`);
        assert.equal(clip.get('poster'), undefined, `${where}: no poster before the clip is opened`);
        assert.equal(clip.get('autoplay'), undefined, `${where}: the clip does not play by itself`);
      }
      const players = tags(html, 'video').filter(tag => tag.get('class') !== 'clip-video');
      assert.equal(players.length, video ? 1 : 0, `${where}: a player where the manifest has the video`);
      if (video) {
        assert.ok(video.mp4.url.startsWith(`${TOOL_MEDIA_HOST}tools/${page.id}/`), `${where}: the video's host`);
        assert.equal(players[0].get('poster'), video.poster?.url, `${where}: the poster`);
        assert.equal(players[0].get('autoplay'), undefined, `${where}: no autoplay`);
        assert.equal(tags(html, 'source')[0]?.get('src'), video.mp4.url, `${where}: the video's file`);
        const track = tags(html, 'track')[0]?.get('src') ?? '';
        assert.equal(track, video.vtt?.url, `${where}: the subtitles`);
        assert.ok(track.startsWith('/media/tools/') && existsSync(join(dist, track)), `${where}: ${track} is served`);
      }
      assert.equal(
        html.includes('data-media-placeholder="video"'),
        !!demo && !video,
        `${where}: the video's placeholder`,
      );
      assert.equal(main.includes(t.videoPending), !!demo && !video, `${where}: the placeholder's words`);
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
      links: json.docs?.links ?? null,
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

test('a message of the tool that takes a limit: its parameter filled with the limit, in the page’s language', () => {
  const json = docOf('json');
  const page = json.docs?.pages.en;
  assert.ok(page);
  const ui = (message: Catalogue[string]) => ({ ...json.ui, en: { ...json.ui.en, 'messages.demo': message } });
  const build = (body: string, message: Catalogue[string] = 'Longer than {max} characters.') =>
    toolPage({
      doc: {
        ...json,
        ui: ui(message),
        docs: { tour: null, pages: { en: { front: page.front, body } }, links: json.docs?.links ?? null },
      },
      locale: 'en',
      index,
      words: catalogues.en.tools,
      pageOf: () => undefined,
    });
  const said = (body: string, message?: Catalogue[string]) =>
    build(body, message)
      .blocks.flatMap(block => (block.t === 'paragraph' ? block.content.map(piece => piece.text) : []))
      .join('');
  const max = new Intl.NumberFormat('en').format(json.limits.MAX_INPUT);
  assert.ok(
    said('# JSON\n\nIt says {{ui:messages.demo max=MAX_INPUT}}\n').includes(`It says Longer than ${max} characters.`),
  );
  assert.ok(
    said('# JSON\n\n{{ui:messages.demo count=MAX_INPUT}}\n', { one: '{count} line', other: '{count} lines' }).includes(
      `${max} lines`,
    ),
  );
  // A year is written without a group separator, in a message and alone.
  const withYear = { ...json, limits: { ...json.limits, MIN_YEAR: 1970 } };
  const yearPage = toolPage({
    doc: {
      ...withYear,
      ui: ui('From {max}.'),
      docs: {
        tour: null,
        pages: {
          en: { front: page.front, body: '# JSON\n\n{{ui:messages.demo max=MIN_YEAR}} {{facts.limits.MIN_YEAR}}\n' },
        },
        links: json.docs?.links ?? null,
      },
    },
    locale: 'en',
    index,
    words: catalogues.en.tools,
    pageOf: () => undefined,
  });
  assert.ok(
    yearPage.blocks
      .flatMap(block => (block.t === 'paragraph' ? block.content.map(piece => piece.text) : []))
      .join('')
      .includes('From 1970. 1970'),
  );
  assert.throws(() => build('# JSON\n\n{{ui:messages.demo max=MAX_NOTHING}}\n'), /has no limit MAX_NOTHING/);
  assert.throws(() => build('# JSON\n\n{{ui:messages.none max=MAX_INPUT}}\n'), /no messages\.none/);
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

test('with media, the structured data has the film: poster, file, length, the page’s day, subtitles; without a poster, none', () => {
  const json = toolPages.find(page => page.id === 'json') as ToolPageEntry;
  const video = {
    mp4: { url: '/media/tools/json/main.en.0123456789.mp4', bytes: 1 },
    seconds: 21.833,
    vtt: { url: '/media/tools/json/main.en.0123456789.vtt', bytes: 1 },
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
    uploadDate: '2026-12-05T00:00:00+00:00',
    captionUrl: `${origin}${video.vtt.url}`,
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
    installUrl: storeUrl ?? undefined,
    edgeInstallUrl: edgeStoreUrl ?? undefined,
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
      since: null,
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
          uploadDate: '2026-12-05T00:00:00+00:00',
          captionUrl: `${origin}${video.vtt.url}`,
        },
      },
    }),
    [],
  );
  // No date, no VideoObject: Google needs its uploadDate (src/lib/ldjson.ts, `isoDateTime`).
  assert.equal(toolLd({ model, origin: `${origin}/`, modified: '' }).video, undefined);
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
  assert.match(ld.faq[0]?.answer ?? '', /<a href="https:\/\/www\.rfc-editor\.org\/rfc\/rfc8259\.html#section-4">/);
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
        // "Add to Chrome" is the site's own button to its listing: followed, in the same tab, as on every page.
        if (storeUrl && href.startsWith(`${storeUrl}?`)) continue;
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

test("the sitemap names each tool page's video on the media host, the home page's promo film, and declares the video namespace", async () => {
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  assert.match(sitemap, /xmlns:video="http:\/\/www\.google\.com\/schemas\/sitemap-video\/1\.1"/);
  const films = toolPages.flatMap(page =>
    page.locales.flatMap(locale => {
      const demo = modelOf(page, locale).blocks.find(block => block.t === 'video');
      const video = demo?.t === 'video' ? videoOf(hostedMedia[page.id], demo.tour, locale, demo.tour) : undefined;
      return video?.poster ? [video] : [];
    }),
  );
  assert.ok(films.length > 0, 'the tool pages have videos');
  // The drafts' build has the guide's stand-ins too (tests/films.test.ts).
  const guide = sitemap.match(/<video:content_loc>[^<]*\/media\/manual\//g)?.length ?? 0;
  assert.equal(
    sitemap.match(/<video:video>/g)?.length ?? 0,
    locales.length + films.length + guide,
    'the promo film, the tools and the guide',
  );
  for (const film of films) {
    assert.ok(sitemap.includes(`<video:content_loc>${film.mp4.url}</video:content_loc>`), film.mp4.url);
    assert.ok(sitemap.includes(`<video:thumbnail_loc>${film.poster?.url}</video:thumbnail_loc>`), film.mp4.url);
  }
  assert.doesNotMatch(sitemap, /<video:content_loc>[^<]*devtab\.dev\/media\/tools\//, 'no video from the site itself');
});

test('the tool media manifest agrees with the subtitles in git and covers every tool page that shows a video', () => {
  const out = execFileSync(process.execPath, [join(root, 'script/tool-media-sync.ts'), '--check'], {
    encoding: 'utf8',
  });
  assert.match(out, /cover every tool page with a video/);
});

test('the media host: videos, posters and pictures move there, the subtitles stay on the site', () => {
  const file = (url: string) => ({ url, bytes: 1, sha256: '0'.repeat(64) });
  const hosted = hostedManifest({
    json: {
      videos: {
        main: {
          en: {
            mp4: file('/media/tools/json/main.en.0000000000.mp4'),
            seconds: 20,
            vtt: file('/media/tools/json/main.en.0000000000.vtt'),
            poster: file('/media/tools/json/main.en.poster.0000000000.webp'),
          },
        },
      },
      shots: { sorted: { en: file('/media/tools/json/sorted.en.0000000000.webp') } },
    },
  });
  const video = hosted.json.videos.main.en;
  assert.equal(video.mp4.url, 'https://media.devtab.dev/tools/json/main.en.0000000000.mp4');
  assert.equal(video.poster?.url, 'https://media.devtab.dev/tools/json/main.en.poster.0000000000.webp');
  assert.equal(video.vtt?.url, '/media/tools/json/main.en.0000000000.vtt');
  assert.equal(video.seconds, 20);
  assert.equal(hosted.json.shots.sorted.en.url, 'https://media.devtab.dev/tools/json/sorted.en.0000000000.webp');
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
      // Prose: without the front matter, the inline code, and the fenced code of the steps' worked examples (an
      // example of HTML Entities or of a regular expression is code, tags and braces included).
      const prose = body
        .replace(/^---\n[\s\S]*?\n---\n/, '')
        .replace(/^( *)(`{3,})\n[\s\S]*?\n\1\2$/gm, '')
        .replace(/`[^`\n]*`/g, '');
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

/** The steps of a page's visible breadcrumb: each step's words and, but for the last, its link. */
function visibleCrumbs(html: string): { name: string; href?: string }[] {
  const nav = /<nav[^>]*data-breadcrumb[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? '';
  return [...nav.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, item]) => {
    const href = /<a [^>]*href="([^"]*)"/.exec(item)?.[1];
    return { name: text(item.replace(/<span aria-hidden="true">[^<]*<\/span>/, '')), ...(href ? { href } : {}) };
  });
}

/** The BreadcrumbList of a page's JSON-LD: names and absolute URLs. */
function ldCrumbs(html: string): { name: string; url: string }[] {
  const graph = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)?.[1] ?? '{}')[
    '@graph'
  ] as {
    '@type': string;
    itemListElement?: { name: string; item: string }[];
  }[];
  return (graph.find(node => node['@type'] === 'BreadcrumbList')?.itemListElement ?? []).map(item => ({
    name: item.name,
    url: item.item,
  }));
}

test('every tool page and the list of tools show their breadcrumb, and the BreadcrumbList says the same', () => {
  assert.ok(toolIndex, 'the build with drafts has a list of tools');
  const pagesWithCrumbs = [
    ...toolPages.flatMap(page => page.locales.map(locale => ({ locale, path: page.path, steps: 3 }))),
    ...(toolIndex?.locales ?? []).map(locale => ({ locale, path: 'tools/', steps: 2 })),
  ];
  for (const { locale, path, steps } of pagesWithCrumbs) {
    const where = pathOf(locale, path);
    const html = readFileSync(join(dist, where, 'index.html'), 'utf8');
    const shown = visibleCrumbs(html);
    const t = catalogues[locale].tools;
    assert.equal(shown.length, steps, `${where}: ${JSON.stringify(shown)}`);
    assert.equal(shown[0]?.name, t.crumbs.home, `${where}: the home page first`);
    assert.equal(shown[1]?.name, t.index.crumb, `${where}: the list second`);
    assert.equal(shown.at(-1)?.href, undefined, `${where}: the last step is the page, no link`);
    assert.deepEqual(
      ldCrumbs(html),
      shown.map((crumb, index) => ({
        name: crumb.name,
        url: index === shown.length - 1 ? urlOf(locale, path) : `${origin}${crumb.href}`,
      })),
      `${where}: the BreadcrumbList is the visible breadcrumb`,
    );
  }
});

/** Every link of a built tool page or list of tools that stays on the site, with the page it is on. */
function siteLinks(root: string): { from: string; href: string }[] {
  const pagesOf = (dir: string): string[] =>
    existsSync(dir)
      ? readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
          entry.isDirectory()
            ? pagesOf(join(dir, entry.name))
            : entry.name === 'index.html' && /(^|\/)tools(\/|$)/.test(dir.slice(root.length))
              ? [join(dir, entry.name)]
              : [],
        )
      : [];
  return pagesOf(root).flatMap(file => {
    const main = readFileSync(file, 'utf8')
      .replace(/^[\s\S]*<main\b/, '<main')
      .replace(/<\/main>[\s\S]*$/, '');
    return tags(main, 'a')
      .map(link => link.get('href') ?? '')
      .filter(href => href.startsWith('/'))
      .map(href => ({ from: file.slice(root.length), href }));
  });
}

test('every link of the breadcrumbs, the related tools and the categories leads to a built page, with and without drafts', () => {
  for (const root of [dist, plainDist]) {
    const dead: string[] = [];
    for (const { from, href } of siteLinks(root)) {
      const [path, anchor] = href.split('#');
      const file = [join(root, path ?? ''), join(root, path ?? '', 'index.html')].find(
        candidate => existsSync(candidate) && statSync(candidate).isFile(),
      );
      if (!file) dead.push(`${from} → ${href}`);
      else if (anchor && !readFileSync(file, 'utf8').includes(`id="${anchor}"`))
        dead.push(`${from} → ${href} (no #${anchor})`);
    }
    assert.deepEqual(dead, [], root);
  }
  assert.ok(
    siteLinks(dist).some(link => link.href.includes('/tools/#')),
    'a tool page links its category',
  );
});

test('a page links a tool page whenever the build makes it, a draft or not: the rule, the list of tools', () => {
  const page = (id: string, draft: boolean): ToolPageEntry => ({
    id,
    path: `tools/${id}/`,
    locales: ['en'],
    modified: { en: '2026-12-01' },
    drafts: draft ? ['en'] : [],
  });
  const published = page('json', false);
  const draft = page('jwt', true);
  assert.equal(mayLink(draft, 'en'), true);
  assert.equal(mayLink(published, 'en'), true);
  assert.equal(mayLink(published, 'ru'), false);
  // The list shows every page the build makes; it carries the draft's mark only where all of them are drafts.
  const mixed = toolIndexWith([published, draft]);
  assert.deepEqual(
    mixed?.listed.en?.map(p => p.id),
    ['json', 'jwt'],
  );
  assert.deepEqual(mixed?.drafts, []);
  assert.equal(mixed?.modified.en, toolIndexFramingModified);
  const drafts = toolIndexWith([draft]);
  assert.deepEqual(
    drafts?.listed.en?.map(p => p.id),
    ['jwt'],
  );
  assert.deepEqual(drafts?.drafts, ['en']);
  assert.equal(toolIndexWith([]), undefined);
});

test('the list of tools: every page it lists by category, by its title and summary, its head and twin', async () => {
  assert.ok(toolIndex);
  for (const locale of toolIndex.locales) {
    const t = catalogues[locale].tools;
    const model = toolList({
      entry: toolIndex,
      locale,
      words: t,
      docOf: docOf,
      hrefOf: entry => pathOf(locale, entry.path),
    });
    const where = pathOf(locale, 'tools/');
    const html = readFileSync(join(dist, where, 'index.html'), 'utf8');
    const listed: readonly ToolPageEntry[] = toolIndex.listed[locale] ?? [];
    assert.deepEqual(
      listed.map(page => page.id),
      toolPages.filter(page => page.locales.includes(locale)).map(page => page.id),
      `${where}: every page the build makes in its language`,
    );
    assert.equal(
      model.categories.reduce((sum, category) => sum + category.items.length, 0),
      listed.length,
      `${where}: every listed page once`,
    );
    for (const category of model.categories) {
      assert.ok(html.includes(`id="${category.id}"`), `${where}: the section ${category.id}`);
      for (const item of category.items) assert.ok(html.includes(`href="${item.href}"`), `${where}: ${item.id}`);
    }
    assert.deepEqual(
      headProblems(
        html,
        documentTitle(t.index.title, catalogues[locale].site.name),
        t.index.description,
        `${origin}/${ownCardFile('tools/', locale)}`,
      ),
      [],
      where,
    );
    assert.ok(documentTitle(t.index.title, catalogues[locale].site.name).length <= TITLE_MAX_CHARS, `${where}: title`);
    assert.ok(
      t.index.description.length >= DESCRIPTION_MIN_CHARS && t.index.description.length <= DESCRIPTION_MAX_CHARS,
      `${where}: description`,
    );
    assert.equal(html.includes(t.draftNote), toolIndex.drafts.includes(locale), `${where}: the draft's mark`);
    const twin = await get(`${where}index.md`);
    assert.equal(twin.status, 200, `${where}index.md`);
    for (const category of model.categories)
      assert.ok(twin.body.includes(`## ${category.name}`), `${where}: twin ${category.id}`);
  }
});

test('the list names Text Diff by the site’s words, first in its category; its page keeps its search title', () => {
  assert.ok(toolIndex);
  const page = toolPages.find(entry => entry.id === 'text-diff');
  assert.ok(page);
  for (const locale of toolIndex.locales) {
    const t = catalogues[locale].tools;
    const name = t.index.names['text-diff'];
    assert.ok(name?.startsWith('Text Diff'), `${locale}: «Text Diff» stays in the list's name`);
    const model = toolList({ entry: toolIndex, locale, words: t, docOf, hrefOf: entry => pathOf(locale, entry.path) });
    const category = model.categories.find(each => each.id === 'text');
    assert.equal(category?.items[0]?.id, 'text-diff', `${locale}: first in Text`);
    assert.equal(category?.items[0]?.title, name, locale);
    const list = readFileSync(join(dist, pathOf(locale, 'tools/'), 'index.html'), 'utf8');
    assert.ok(list.includes(`>${name}</a>`), `${locale}: /tools/ shows the list's name`);
    // The page itself keeps the title and heading chosen from search demand.
    const front = docOf('text-diff').docs?.pages[exportCode(locale)]?.front;
    assert.ok(front && front.title !== name, locale);
    const own = readFileSync(join(dist, pathOf(locale, page.path), 'index.html'), 'utf8');
    assert.ok(own.includes(front.title.replace(/&/g, '&amp;')), `${locale}: the page keeps its title`);
  }
});

test('a related tool shows why to go there, and the page’s foot names its category', () => {
  for (const page of toolPages) {
    for (const locale of page.locales) {
      const model = modelOf(page, locale);
      const related = model.blocks.find(block => block.t === 'related');
      const doc = docOf(page.id);
      assert.ok(related?.t === 'related' && related.items.length >= 3 && related.items.length <= 5, page.id);
      for (const item of related.t === 'related' ? related.items : [])
        assert.equal(
          item.reason,
          doc.docs?.links?.related.find(link => link.tool === item.id)?.reason[exportCode(locale)],
          `${page.id} → ${item.id}`,
        );
      const html = readFileSync(join(dist, pathOf(locale, page.path), 'index.html'), 'utf8');
      assert.ok(
        html.includes(`data-tool-category="${doc.docs?.links?.category}"`),
        `${page.id} (${locale}): its category`,
      );
      const names: Readonly<Record<string, string>> = catalogues[locale].tools.categories;
      assert.ok(names[doc.docs?.links?.category ?? ''], `${page.id}: a named category`);
    }
  }
});

/**
 * A page as it is without the listing in Firefox Add-ons (docs/pages.md, "Firefox"). Until there is one the drafts' build
 * alone previews it, and a tool page's two builds differ in exactly this: the buttons' second address and words, the
 * header's script, the two links to /firefox/, and the browsers and listings of the structured data.
 */
const withoutListing = (html: string) =>
  html
    .replace(/ data-(?:firefox-href|get-words)="[^"]*"/g, '')
    .replace(/<script type="module" src="[^"]*\/SiteHeader\.[^"]*"><\/script>/g, '')
    .replace(/<a href="[^"]*\/firefox\/"[^>]*>[^<]*<\/a>/g, '')
    .replaceAll('"operatingSystem":"Chrome, Edge, Firefox"', '"operatingSystem":"Chrome, Edge"')
    .replace(/"installUrl":\["([^"]*)","([^"]*)","[^"]*"\]/g, '"installUrl":["$1","$2"]')
    .replace(/>\s+</g, '><');

test('without DEVTAB_BUILD_DRAFTS, a published tool page is built as with it, and a draft is nowhere', async () => {
  const sitemap = readFileSync(join(plainDist, 'sitemap.xml'), 'utf8');
  const llms = await (await fetch(`${plainBase}/llms.txt`)).text();
  let published = 0;
  for (const page of toolPages) {
    for (const locale of page.locales) {
      const where = pathOf(locale, page.path);
      const twins = twinPaths(prefix(locale), page.path);
      if (!page.drafts.includes(locale)) {
        // A published page: the same page in both builds, no mark, listed and indexed.
        published++;
        const plain = readFileSync(join(plainDist, where, 'index.html'), 'utf8');
        const other = readFileSync(join(dist, where, 'index.html'), 'utf8');
        if (firefoxSince === draftsSince) assert.equal(plain, other, `${where}: as with drafts`);
        else
          assert.equal(withoutListing(plain), withoutListing(other), `${where}: as with drafts, but for the listing`);
        assert.ok(!text(plain).includes(catalogues[locale].tools.draftNote), `${where}: no draft's mark`);
        assert.ok(!/<meta name="robots"/.test(plain), `${where}: indexed`);
        for (const twin of twins)
          assert.equal((await fetch(`${plainBase}/${twin}`, { redirect: 'manual' })).status, 200, `/${twin}: 200`);
        assert.ok(sitemap.includes(`<loc>${urlOf(locale, page.path)}</loc>`), `${where}: in the sitemap`);
        assert.ok(llms.includes(urlOf(locale, page.path)), `${where}: in /llms.txt`);
        continue;
      }
      assert.ok(!existsSync(join(plainDist, where, 'index.html')), `${where}: not built`);
      assert.equal((await fetch(`${plainBase}${where}`, { redirect: 'manual' })).status, 404, `${where}: 404`);
      for (const twin of twins)
        assert.equal((await fetch(`${plainBase}/${twin}`, { redirect: 'manual' })).status, 404, `/${twin}: 404`);
      assert.ok(!sitemap.includes(urlOf(locale, page.path)), `${where}: not in the sitemap`);
      assert.ok(!llms.includes(urlOf(locale, page.path)), `${where}: not in /llms.txt`);
      // With the key, the same page is there, with the draft's mark.
      const response = await fetch(`${base}${where}`);
      assert.equal(response.status, 200);
      assert.ok(text(await response.text()).includes(catalogues[locale].tools.draftNote), `${where}: the mark`);
    }
  }
  // Every tool page was published on 2026-12-12 by the owner's word: none is a draft.
  assert.equal(
    published,
    toolPages.reduce((sum, page) => sum + page.locales.length, 0),
    'every page published',
  );
});
