/**
 * The guide's films (src/lib/docs/films.ts): their marks in the guide, the
 * manifest, the folder they are handed over in, and what the builds make of
 * them. The build of the repository (`dist`) shows the films of
 * `manual-media/manifest.json` and nothing of the others; the drafts' build
 * (`dist-drafts`) takes those of tests/fixtures/manual-media/, whose
 * "videos" are a line of text each: only their addresses matter here.
 *
 * A mark without its film is no failure: films go out in waves. The test of
 * the manifest names what is still missing.
 *
 * Needs `pnpm build` and `pnpm build:drafts` (`pnpm check` runs both).
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { locales } from '../src/i18n/config.ts';
import { filmPlaces, hostedFilms, placedFilms, readFilmFolder } from '../src/lib/docs/filmMedia.ts';
import {
  docsPieces,
  filmAnchor,
  filmClips,
  filmLength,
  filmMarks,
  filmPassages,
  filmsInMarkdown,
  filmViews,
  publishedFilms,
  stepPieces,
  type FilmView,
  type ManualFilm,
} from '../src/lib/docs/films.ts';
import { docsPagesWith } from '../src/lib/docs/pages.ts';
import { docsFrontmatter } from '../src/lib/docs/twin.ts';
import { isoDuration } from '../src/lib/ldjson.ts';
import { DESCRIPTION_MAX_CHARS, documentTitle, TITLE_MAX_CHARS } from '../src/lib/seo.ts';
import { TOOL_MEDIA_HOST } from '../src/lib/tools/media.ts';
import { twinUrl } from '../src/lib/twins.ts';
import { startBuiltServer } from './built-server.ts';
import { decode, tags, text } from './html.ts';
import { catalogues, pathOf, urlOf } from './seo.ts';

const root = new URL('../', import.meta.url).pathname;
const fixture = join(root, 'tests/fixtures/manual-media');
const guide = join(root, 'src/content/docs/en');
const sourceOf = (id: string) => readFileSync(join(guide, `${id}.md`), 'utf8');
const places = filmPlaces(root);
const t = catalogues.en.docs.film;
const DAY = '2026-12-29';
const fixtureFilms = placedFilms(readFilmFolder(fixture, DAY).films, places);

const viewsOf = (films: readonly ManualFilm[]): FilmView[] =>
  filmViews(
    films,
    docsPagesWith(films).map(entry => {
      const front = docsFrontmatter(sourceOf(entry.id));
      return { entry, name: front.nav ?? front.title ?? '', markdown: sourceOf(entry.id), href: `/${entry.path}` };
    }),
    'en',
  );

test('every mark stands once, alone in its paragraph, in a section of its page', () => {
  assert.ok(places.size > 0);
  for (const [id, page] of places) {
    const source = sourceOf(page);
    const at = source.indexOf(`{{FILM:${id}}}`);
    assert.match(source.slice(0, at), /\n\n$/, `${page}: a blank line before ${id}`);
    assert.match(source.slice(at), /^\{\{FILM:[a-z0-9-]+\}\}(?:\n\n|\n$|$)/, `${page}: a blank line after ${id}`);
    assert.match(source.slice(0, at), /^## /m, `${page}: ${id} is under a heading`);
  }
  // A mark written any other way would be left on the page as text.
  for (const file of readdirSync(guide)) {
    const source = readFileSync(join(guide, file), 'utf8');
    assert.equal(source.match(/FILM:/g)?.length ?? 0, filmMarks(source).length, file);
  }
});

test('no two films stand one after another: each has words of its own before it', () => {
  for (const file of readdirSync(guide))
    assert.doesNotMatch(readFileSync(join(guide, file), 'utf8'), /\{\{FILM:[^}]+\}\}\s*\{\{FILM:/, file);
});

test('the manifest agrees with the subtitles in git and the marks; what is still missing is named', context => {
  const out = execFileSync(process.execPath, [join(root, 'script/manual-media-sync.ts'), '--check'], {
    encoding: 'utf8',
  });
  assert.match(out, /films agree with the subtitles in git and the guide's marks/);
  const missing = [...places.keys()].filter(id => !publishedFilms.some(film => film.id === id));
  if (missing.length > 0) context.diagnostic(`marks still waiting for their film: ${missing.join(', ')}`);
});

test('a folder is read whole, its files named after their content; anything wrong with it stops, all of it said', () => {
  const { films, copies } = readFilmFolder(fixture, DAY);
  assert.deepEqual(
    films.map(film => film.id),
    ['add-a-project', 'make-a-project-writable', 'commit-changes', 'turn-pro-on'],
  );
  assert.equal(copies.length, films.length * 3);
  for (const { to } of copies) assert.match(to, /^media\/manual\/([a-z-]+)\/\1\.en\.[0-9a-f]{8}\.(?:mp4|webp|vtt)$/);
  const [film] = hostedFilms(films, TOOL_MEDIA_HOST);
  assert.ok(film?.languages.en?.video.url.startsWith(`${TOOL_MEDIA_HOST}manual/add-a-project/add-a-project.en.`));
  assert.ok(film?.languages.en?.captions.url.startsWith('/media/manual/add-a-project/'), 'the subtitles stay here');
  assert.deepEqual(
    readFilmFolder(fixture, DAY, ['turn-pro-on']).films.map(({ id }) => id),
    ['turn-pro-on'],
  );

  const broken = mkdtempSync(join(tmpdir(), 'films-'));
  try {
    cpSync(fixture, broken, { recursive: true });
    const media = JSON.parse(readFileSync(join(broken, 'media.json'), 'utf8')) as {
      films: { languages: { en: Record<string, unknown> & { steps: { at: number; button?: string }[] } } }[];
    };
    const [first, second, third] = media.films.map(entry => entry.languages.en);
    assert.ok(first && second && third);
    first.title = 'A title far too long to be the name of one short film of the guide';
    first.steps[1] = { ...first.steps[1], at: 1, button: 'No such button' };
    second.video = { ...(second.video as object), sha256: '0'.repeat(64) };
    second.poster = { ...(second.poster as object), width: 100, height: 100 };
    third.captions = { file: 'nowhere.vtt' };
    writeFileSync(join(broken, 'media.json'), JSON.stringify(media));
    assert.throws(
      () => readFilmFolder(broken, DAY),
      (error: Error) =>
        [
          /add-a-project en: a title of \d+ characters/,
          /step 2 does not come after step 1/,
          /does not name its button "No such button"/,
          /media\.json says 0000/,
          /a poster of 100 × 100 for a film of 1280 × 800/,
          /nowhere\.vtt is not in the folder/,
        ].every(problem => problem.test(error.message)),
    );
  } finally {
    rmSync(broken, { recursive: true, force: true });
  }
});

test('the script takes a folder without the bucket when only asked what it would do, and refuses a film with no mark', () => {
  const run = (...args: string[]) =>
    spawnSync(process.execPath, [join(root, 'script/manual-media-sync.ts'), ...args], { encoding: 'utf8' });
  const before = readFileSync(join(root, 'manual-media/manifest.json'), 'utf8');
  const dry = run(`--from=${fixture}`, '--dry-run');
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /12 files for the media host \([\d.]+ MiB\); nothing sent or written/);
  const homeless = mkdtempSync(join(tmpdir(), 'films-'));
  try {
    cpSync(fixture, homeless, { recursive: true });
    const list = join(homeless, 'media.json');
    writeFileSync(list, readFileSync(list, 'utf8').replaceAll('"turn-pro-on"', '"no-such-place"'));
    const refused = run(`--from=${homeless}`, '--dry-run');
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /no page of the guide has a mark for no-such-place/);
  } finally {
    rmSync(homeless, { recursive: true, force: true });
  }
  assert.equal(readFileSync(join(root, 'manual-media/manifest.json'), 'utf8'), before);
});

test('films are shown in order, at their marks, and lead only to films that are there', () => {
  const views = viewsOf(fixtureFilms);
  assert.deepEqual(
    views.map(view => [view.number, view.id, view.href]),
    [
      [1, 'add-a-project', '/docs/projects/#film-add-a-project'],
      [2, 'make-a-project-writable', '/docs/projects/#film-make-a-project-writable'],
      [3, 'commit-changes', '/docs/projects/#film-commit-changes'],
      [4, 'turn-pro-on', '/docs/pro/#film-turn-pro-on'],
    ],
  );
  assert.deepEqual(views[0]?.next, { title: views[1]?.title, href: views[1]?.href });
  assert.equal(views[0]?.undo, undefined, 'remove-a-project is not out yet');
  const page = {
    entry: docsPagesWith([])[0],
    name: 'A',
    markdown: '{{FILM:add-a-project}}\n\ntext\n\n{{FILM:add-a-project}}\n',
    href: '/a/',
  };
  assert.throws(() => filmViews(fixtureFilms, [page], 'en'), /once only/);
  assert.deepEqual(filmViews(fixtureFilms, [{ ...page, markdown: 'no mark' }], 'en'), []);
  assert.deepEqual(viewsOf([]), []);
});

test('a film moves the date of its page, and makes the Video guide a page', () => {
  const dateOf = (films: readonly ManualFilm[], id: string) =>
    docsPagesWith(films).find(page => page.id === id)?.modified.en;
  const later = fixtureFilms.map(film => ({
    ...film,
    languages: film.languages.en ? { en: { ...film.languages.en, uploaded: '2027-03-01' } } : {},
  }));
  assert.equal(dateOf([], 'videos'), undefined);
  assert.equal(dateOf(later, 'videos'), '2027-03-01');
  assert.equal(dateOf(later, 'projects'), '2027-03-01');
  assert.equal(dateOf(later, 'terminal'), dateOf([], 'terminal'), 'a page without a film keeps its own');
});

test("a page is cut at its marks: a film's place, nothing for one that is missing, and the passages about films", () => {
  const views = viewsOf(fixtureFilms);
  const html = '<p>a</p>\n<p>{{FILM:add-a-project}}</p>\n<p>b</p>\n<p>{{FILM:trust-a-folder}}</p>\n<p>c</p>';
  const pieces = docsPieces(html, views);
  assert.deepEqual(
    pieces.map(piece => ('html' in piece ? piece.html : 'film' in piece ? piece.film.id : 'guide')),
    ['<p>a</p>\n', 'add-a-project', '<p>b</p>\n', '<p>c</p>'],
  );
  assert.equal(
    docsPieces(html, [])
      .map(piece => ('html' in piece ? piece.html : '?'))
      .join(''),
    '<p>a</p>\n<p>b</p>\n<p>c</p>',
  );
  const passage = '- a<!-- films -->\n- b<!-- /films -->\n- c';
  assert.equal(filmPassages(passage, []), '- a\n- c');
  assert.equal(filmPassages(passage, views), '- a\n- b\n- c');
});

test('a film in Markdown: its title, length and steps in words; a missing one leaves no gap', () => {
  const views = viewsOf(fixtureFilms);
  const out = filmsInMarkdown('one\n\n{{FILM:add-a-project}}\n\n{{FILM:trust-a-folder}}\n\ntwo\n', views, t);
  assert.match(out, /^one\n\n\*\*Video: \[Add a project\]\([^)]+\.mp4\)\*\* \(0:41\)\. Choose a folder/);
  assert.match(out, /\n1\. A folder with git can be a project here\.\n2\. Press “Add a folder…”\.\n/);
  assert.match(
    out,
    /\nNext: \[Make a project writable\]\(\/docs\/projects\/#film-make-a-project-writable\)\.\n\ntwo\n$/,
  );
  assert.doesNotMatch(out, /\{\{|\n{3,}/);
  assert.deepEqual(stepPieces({ at: 1, text: 'Press “Commit”.', button: 'Commit' }), {
    before: 'Press “',
    button: 'Commit',
    after: '”.',
  });
  assert.deepEqual([41.2, 12.4, 65, 59.6].map(filmLength), ['0:41', '0:12', '1:05', '1:00']);
});

test("a film's key moments: from 30 seconds on, in order, no two at one second, each address at its second", () => {
  const [long, , short] = viewsOf(fixtureFilms);
  assert.ok(long && short);
  const url = 'https://devtab.dev/docs/projects/';
  // Two steps begin in the sixth second: the first of them is the moment.
  assert.deepEqual(
    filmClips(long, url).map(({ start, end, url: at }) => [start, end, at]),
    [
      [2, 6, `${url}?film=add-a-project&t=2`],
      [6, 33, `${url}?film=add-a-project&t=6`],
      [33, 41, `${url}?film=add-a-project&t=33`],
    ],
  );
  assert.deepEqual(filmClips(short, url), []);
});

test('only the drafts’ build takes the stand-ins: no image, workflow or server setting names the variable', () => {
  const named = [
    'Dockerfile',
    ...['.github/workflows', 'deploy'].flatMap(folder =>
      readdirSync(join(root, folder)).map(name => join(folder, name)),
    ),
  ].filter(file => readFileSync(join(root, file), 'utf8').includes('DEVTAB_MANUAL_MEDIA'));
  assert.deepEqual(named, []);
  const { scripts } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
    scripts: Record<string, string>;
  };
  assert.deepEqual(
    Object.keys(scripts).filter(name => scripts[name]?.includes('DEVTAB_MANUAL_MEDIA')),
    ['build:drafts'],
  );
});

type Node = Record<string, unknown>;
const graphOf = (html: string): Node[] =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(
    ([, json = '']) => (JSON.parse(json) as { '@graph': Node[] })['@graph'],
  );

for (const build of [
  { folder: 'dist', films: publishedFilms },
  { folder: 'dist-drafts', films: fixtureFilms },
]) {
  const client = join(root, build.folder, 'client');
  const views = viewsOf(build.films);
  const htmlOf = (path: string) => readFileSync(join(client, path, 'index.html'), 'utf8');
  const pages = docsPagesWith(build.films);
  const absolute = (url: string) => new URL(url, urlOf('en', '')).href;

  test(`${build.folder}: each film stands on its page alone, as the browser's own player, with its steps in words`, () => {
    for (const page of pages) {
      const html = htmlOf(page.path);
      const here = views.filter(view => view.page.id === page.id);
      const sections = tags(html, 'section').filter(tag => tag.has('data-film'));
      assert.deepEqual(
        sections.map(tag => [tag.get('data-film'), tag.get('id')]),
        filmMarks(sourceOf(page.id))
          .filter(id => here.some(view => view.id === id))
          .map(id => [id, filmAnchor(id)]),
        page.path,
      );
      assert.doesNotMatch(html, /\{\{|<!-- \/?films -->/, `${page.path}: a mark left on the page`);
      for (const view of here) {
        const [, part = ''] = html.split(`data-film="${view.id}"`);
        const its = part.slice(0, part.indexOf('</section>'));
        const [video] = tags(its, 'video');
        assert.ok(video, view.id);
        for (const flag of ['controls', 'muted', 'playsinline']) assert.ok(video.has(flag), `${view.id}: ${flag}`);
        assert.ok(!video.has('autoplay'), `${view.id}: nothing plays by itself`);
        assert.equal(video.get('preload'), 'none');
        assert.equal(video.get('loading'), 'lazy');
        assert.deepEqual([video.get('width'), video.get('height')], [String(view.width), String(view.height)]);
        assert.equal(video.get('poster'), view.poster.url);
        assert.equal(tags(its, 'source')[0]?.get('src'), view.video.url);
        const [track] = tags(its, 'track');
        assert.deepEqual([track?.get('kind'), track?.get('srclang')], ['subtitles', 'en']);
        assert.equal(track?.get('src'), view.captions.url);
        assert.ok(existsSync(join(client, view.captions.url)), `${view.id}: the subtitles are the site's`);
        if (build.folder === 'dist') assert.ok(view.video.url.startsWith(`${TOOL_MEDIA_HOST}manual/${view.id}/`));
        // A button's name is bold inside its sentence: the tag is not a gap between words.
        const words = decode(text(its.replace(/<\/?strong>/g, ''))).replace(/\s+/g, ' ');
        for (const step of view.steps) assert.ok(words.includes(step.text), `${view.id}: ${step.text}`);
        assert.ok(words.includes(view.summary) && words.includes(filmLength(view.seconds)));
        assert.equal(tags(its, 'time')[0]?.get('datetime'), isoDuration(Math.round(view.seconds)));
        const links = tags(its, 'a').map(link => link.get('href'));
        assert.deepEqual(links, [view.next?.href, view.undo?.href].filter(Boolean));
      }
    }
  });

  test(`${build.folder}: the page of a film describes it to search engines, and no other page does`, () => {
    for (const page of pages) {
      const graph = graphOf(htmlOf(page.path));
      const here = views.filter(view => view.page.id === page.id);
      const own = graph.filter(node => node['@type'] === 'VideoObject' && String(node['@id']).includes('#film-'));
      const url = urlOf('en', page.path);
      assert.deepEqual(
        own.map(node => [node['@id'], node.url, node.name, node.description, node.contentUrl]),
        here.map(view => [
          `${url}#${filmAnchor(view.id)}`,
          `${url}#${filmAnchor(view.id)}`,
          documentTitle(view.title, catalogues.en.site.name),
          view.summary,
          absolute(view.video.url),
        ]),
        page.path,
      );
      for (const [index, node] of own.entries()) {
        const view = here[index];
        assert.ok(view);
        assert.deepEqual(node.thumbnailUrl, [absolute(view.poster.url)]);
        assert.equal(node.duration, isoDuration(Math.round(view.seconds)));
        assert.match(String(node.uploadDate), /^\d{4}-\d{2}-\d{2}T00:00:00\+00:00$/);
        assert.equal((node.caption as Node).contentUrl, absolute(view.captions.url));
        const clips = (node.hasPart as Node[] | undefined) ?? [];
        assert.deepEqual(
          clips.map(clip => [clip['@type'], clip.name, clip.startOffset, clip.endOffset, clip.url]),
          filmClips(view, url).map(clip => ['Clip', clip.name, clip.start, clip.end, clip.url]),
        );
        assert.ok(documentTitle(view.title, catalogues.en.site.name).length <= TITLE_MAX_CHARS, view.title);
        assert.ok(view.summary.length <= DESCRIPTION_MAX_CHARS);
      }
      const webPage = graph.find(node => node['@type'] === 'WebPage') as Node;
      if (here.length > 0)
        assert.deepEqual(
          webPage.video,
          here.map(view => ({ '@id': `${url}#${filmAnchor(view.id)}` })),
        );
    }
  });

  test(`${build.folder}: the Video guide lists every film with a link to its place, and plays none`, () => {
    const file = join(client, 'docs/videos/index.html');
    assert.equal(existsSync(file), views.length > 0, 'a page only of a build with a film');
    const home = htmlOf('docs/');
    assert.equal(
      tags(home, 'a').some(link => link.get('href') === '/docs/videos/'),
      views.length > 0,
    );
    if (views.length === 0) return;
    const html = readFileSync(file, 'utf8');
    assert.equal(tags(html, 'video').length, 0);
    assert.equal(graphOf(html).filter(node => node['@type'] === 'VideoObject').length, 0);
    const list = tags(html, 'a').filter(link => link.get('href')?.includes('#film-'));
    assert.deepEqual(
      list.map(link => link.get('href')),
      views.map(view => view.href),
    );
    for (const view of views) {
      const picture = tags(html, 'img').find(img => img.get('src') === (view.thumb ?? view.poster).url);
      assert.equal(picture?.get('loading'), 'lazy', `${view.id}: its picture waits`);
      assert.ok(picture?.has('width') && picture.has('height'), `${view.id}: its picture has its size`);
    }
    // In no other language: the guide is written in English.
    for (const locale of locales.filter(code => code !== 'en'))
      assert.ok(!existsSync(join(client, pathOf(locale, 'docs/videos/'), 'index.html')), locale);
  });

  test(`${build.folder}: the sitemap has each film once, at its page; the twins and /llms.txt have its words`, async () => {
    const base = await startBuiltServer({}, build.folder);
    const read = async (path: string) => (await fetch(new URL(path, base))).text();
    const entries = (await read('/sitemap.xml')).split('<url>').slice(1);
    for (const view of views) {
      const holders = entries.filter(entry => entry.includes(`<video:content_loc>${absolute(view.video.url)}<`));
      assert.equal(holders.length, 1, view.id);
      assert.ok(holders[0]?.includes(`<loc>${urlOf('en', view.page.path)}</loc>`), `${view.id}: at its page`);
      const twin = await read(new URL(twinUrl(urlOf('en', view.page.path))).pathname);
      assert.ok(twin.includes(`**${t.film}: [${view.title}](${absolute(view.video.url)})**`), view.id);
      assert.ok(twin.includes(`\n1. ${view.steps[0]?.text}\n`), `${view.id}: its steps`);
    }
    const llms = await read('/llms.txt');
    assert.equal(llms.includes(`(${urlOf('en', 'docs/videos/')})`), views.length > 0);
    if (views.length === 0) return;
    const twin = await read(new URL(twinUrl(urlOf('en', 'docs/videos/'))).pathname);
    for (const view of views) assert.ok(twin.includes(`[${view.title}](${absolute(view.href)})`), view.id);
    assert.doesNotMatch(twin, /\{\{|\]\(\//);
  });
}
