/**
 * The documentation (src/lib/docs/, src/content/docs/), on its sources and
 * on the build (after `pnpm build`): a Markdown file per page and language
 * with a title and a description within the limits of every indexed page,
 * each unique; every page built in its languages only, with alternates among
 * them; every link to another page's section reaching a heading there; the
 * placeholders filled and the editors' notes kept out of sight; and a twin
 * for every page, answered by the server.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { locales } from '../src/i18n/config.ts';
import { companionChecksums, companionSystems, companionVersion, installCommand } from '../src/lib/companion.ts';
import { docsPages } from '../src/lib/docs/pages.ts';
import { docsHtml, fillDocs } from '../src/lib/docs/placeholders.ts';
import { docsFrontmatter } from '../src/lib/docs/twin.ts';
import { firefoxDocs } from '../src/lib/firefox.ts';
import { repos } from '../src/lib/repos.ts';
import { DESCRIPTION_MAX_CHARS, DESCRIPTION_MIN_CHARS, TITLE_MAX_CHARS, TITLE_MAX_PIXELS } from '../src/lib/seo.ts';
import { twinUrl } from '../src/lib/twins.ts';
import { startBuiltServer } from './built-server.ts';
import { decode, tags } from './html.ts';
import { pathOf, titlePixels, urlOf } from './seo.ts';

const content = new URL('../src/content/docs/', import.meta.url).pathname;
const dist = new URL('../dist/client/', import.meta.url).pathname;
const sourceOf = (locale: string, id: string) => join(content, locale, `${id}.md`);
const htmlOf = (locale: string, path: string) => readFileSync(join(dist, pathOf(locale, path), 'index.html'), 'utf8');

test('the addresses the extension links stay as they are', () => {
  for (const path of [
    'docs/',
    'docs/companion/install/',
    'docs/companion/',
    'docs/getting-started/',
    'docs/terminal/',
    'docs/projects/',
    'docs/tools/',
    'docs/pro/',
    'docs/privacy-and-data/',
    'docs/troubleshooting/',
    'docs/faq/',
    'support/',
  ]) {
    assert.ok(
      docsPages.some(page => page.path === path),
      `${path} is a documentation page`,
    );
  }
  const install = htmlOf('en', 'docs/companion/install/');
  for (const id of ['macos', 'linux', 'windows']) assert.match(install, new RegExp(`<h2 id="${id}"`), `#${id}`);
});

test("the store's listing and id: named by placeholder, and the passages true only until the store has them", () => {
  const source = firefoxDocs(readFileSync(sourceOf('en', 'getting-started'), 'utf8'), null);
  const install = firefoxDocs(readFileSync(sourceOf('en', 'companion-install'), 'utf8'), null);
  const until = { url: null, id: null };
  const after = { url: 'https://chromewebstore.google.com/detail/x/abc', id: 'abcdefghijklmnopabcdefghijklmnop' };
  assert.match(fillDocs(source, until), /116 or later: Chrome Web Store\.[\s\S]*not in the store yet/);
  // A film's mark is not the store's: the page itself takes it (tests/films.test.ts).
  assert.doesNotMatch(fillDocs(source, after), /until-store|not in the store yet|\{\{(?!FILM:)/);
  assert.ok(fillDocs(source, after).includes(`116 or later: [Chrome Web Store](${after.url}).`));
  assert.match(fillDocs(install, until), /STORE_EXTENSION_ID_PENDING/);
  assert.doesNotMatch(fillDocs(install, after), /PENDING|\{\{(?!FILM:)/);
  const passage = 'a\n\n<!-- until-store-id -->\n\nno id yet\n\n<!-- /until-store-id -->\n\nb';
  assert.match(fillDocs(passage, until), /no id yet/);
  assert.equal(fillDocs(passage, after), 'a\n\nb');
  assert.equal(
    docsHtml('<p>{{STORE_LISTING}}</p>', () => true, after),
    `<p><a href="${after.url}" rel="nofollow noopener" target="_blank">Chrome Web Store</a></p>`,
  );
});

test("the companion's downloads: one version, the same links on the home page and the install page", () => {
  const files = [...companionSystems.flatMap(system => system.archives.map(({ href }) => href)), companionChecksums];
  const hrefsOf = (html: string) =>
    [...new Set(tags(html, 'a').map(a => a.get('href') ?? ''))]
      .filter(href => href.includes('/releases/download/'))
      .sort();
  const install = htmlOf('en', 'docs/companion/install/');
  assert.deepEqual(hrefsOf(install), [...files].sort());
  for (const locale of locales) assert.deepEqual(hrefsOf(htmlOf(locale, '')), [...files].sort(), locale);
});

test("the install page names the companion's version, and the build writes companionVersion in its place", () => {
  // The editors' notes may name a version something was checked with; the page itself names none.
  const notes = /<!--[\s\S]*?-->/g;
  const page = readFileSync(sourceOf('en', 'companion-install'), 'utf8').replace(notes, '');
  assert.deepEqual(page.match(/\d+\.\d+\.\d+/g), null, 'a version written in the page: {{COMPANION_VERSION}} instead');
  const named = page.split('{{COMPANION_VERSION}}').length - 1;
  assert.ok(named > 0, 'the page names the version');
  // Each placeholder becomes the version, in a link's address as in the text, and nothing else does.
  const main = htmlOf('en', 'docs/companion/install/')
    .replace(/^[\s\S]*<main\b/, '<main')
    .replace(/<\/main>[\s\S]*$/, '')
    .replace(notes, '');
  assert.doesNotMatch(main, /COMPANION_VERSION/);
  assert.equal(main.split(companionVersion).length - 1, named, 'the version where the page names it');
  // The commands' `v=` lines, as a terminal gets them.
  const versions = [...decode(main).matchAll(/^\$?v ?= ?"?([\d.]+)"?$/gm)].map(([, version]) => version);
  assert.deepEqual(versions, [companionVersion, companionVersion, companionVersion]);
});

test('the install page leads with the one command on macOS and Linux, the steps by hand below it', () => {
  const source = readFileSync(sourceOf('en', 'companion-install'), 'utf8');
  const headings = [...source.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading);
  assert.deepEqual(headings.slice(0, 5), ['One command', 'By hand', 'macOS', 'Linux', 'Windows']);
  // The command as src/lib/companion.ts has it (the home page shows that one), read first, and for another build.
  const commands = [...source.matchAll(/^curl .*$/gm)].map(([line]) => line);
  assert.deepEqual(commands, [
    installCommand,
    'curl -fsSL https://devtab.dev/install.sh -o install.sh',
    `${installCommand} -s -- --extension-id <the id>`,
  ]);
  assert.equal(fillDocs('{{COMPANION_RELEASES}}'), `${repos.companion}/releases`);
  const install = htmlOf('en', 'docs/companion/install/');
  const at = (id: string) => install.indexOf(`<h2 id="${id}"`);
  assert.ok(at('one-command') > 0, 'One command');
  assert.ok(at('one-command') < at('by-hand') && at('by-hand') < at('macos'), 'One command first, then By hand');
  assert.ok(install.includes(installCommand), 'the command');
  // A given release's script, shown as text: not a link, so the downloads stay those of companionVersion.
  assert.ok(install.includes(`<code>${repos.companion}/releases/download/v&lt;version&gt;/install.sh</code>`));
  assert.ok(install.includes('<code>devtab uninstall'), 'how to remove it');
});

test('troubleshooting starts with reloading the extension, and the other steps lead there', () => {
  const source = readFileSync(sourceOf('en', 'troubleshooting'), 'utf8');
  const headings = [...source.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading);
  assert.equal(headings[0], 'First: reload the extension');
  const page = htmlOf('en', 'docs/troubleshooting/');
  assert.ok(page.includes('<h2 id="first-reload-the-extension"'), 'its anchor');
  // A permission allowed to a running worker reaches it only after a restart: the connection case says so.
  const connection = /<h2 id="projects-says-the-companion-is-not-connected"[\s\S]*?(?=<h2 )/.exec(page)?.[0] ?? '';
  assert.ok(connection.includes('href="#first-reload-the-extension"'), 'the not connected case');
  assert.ok(htmlOf('en', 'support/').includes('href="/docs/troubleshooting/#first-reload-the-extension"'), 'support');
});

test("the home page's Companion section shows the same one command in every locale", () => {
  for (const locale of locales) {
    const home = htmlOf(locale, '');
    const block = /<pre\b[^>]*\bdata-install-command\b[^>]*>([\s\S]*?)<\/pre>/.exec(home)?.[1] ?? '';
    assert.equal(block.replace(/<[^>]+>/g, ''), installCommand, locale);
  }
});

test('every page has its Markdown in each of its languages, a title and a description within the limits', () => {
  for (const locale of locales) {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const page of docsPages.filter(entry => entry.locales.includes(locale))) {
      const file = sourceOf(locale, page.id);
      assert.ok(existsSync(file), `${file} is missing`);
      const front = docsFrontmatter(readFileSync(file, 'utf8'));
      const { title = '', description = '', section = '' } = front;
      assert.ok(section, `${page.id}: section`);
      assert.ok(title.length > 0 && title.length <= TITLE_MAX_CHARS, `${page.id}: title ${title}`);
      assert.ok(titlePixels(title) <= TITLE_MAX_PIXELS, `${page.id}: title of ~${titlePixels(title)} px`);
      assert.ok(
        description.length >= DESCRIPTION_MIN_CHARS && description.length <= DESCRIPTION_MAX_CHARS,
        `${page.id}: description of ${description.length} characters`,
      );
      assert.ok(!titles.has(title) && !descriptions.has(description), `${page.id}: unique title and description`);
      titles.add(title);
      descriptions.add(description);
      assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(page.modified[locale] ?? ''), `${page.id}: date`);
    }
  }
});

test('every page is built in its languages only, with alternates among those, filled and without notes', () => {
  for (const page of docsPages) {
    for (const locale of locales) {
      const file = join(dist, pathOf(locale, page.path), 'index.html');
      assert.equal(existsSync(file), page.locales.includes(locale), `${pathOf(locale, page.path)}`);
    }
    for (const locale of page.locales) {
      const html = htmlOf(locale, page.path);
      const alternates = tags(html, 'link')
        .filter(link => link.get('rel') === 'alternate' && link.has('hreflang'))
        .map(link => link.get('hreflang'));
      assert.deepEqual(alternates, [...page.locales, 'x-default'], `${page.path}: alternates`);
      assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${page.path}: one h1`);
      assert.doesNotMatch(html, /\{\{[A-Z_]+\}\}/, `${page.path}: a placeholder left`);
      const main = html.replace(/^[\s\S]*<main\b/, '<main').replace(/<\/main>[\s\S]*$/, '');
      for (const link of tags(main, 'a')) {
        const href = link.get('href') ?? '';
        if (/^https?:/.test(href)) assert.equal(link.get('rel'), 'nofollow noopener', `${page.path}: ${href}`);
      }
    }
  }
});

test("every link to another page's section reaches a heading there", () => {
  const broken: string[] = [];
  for (const page of docsPages) {
    for (const locale of page.locales) {
      for (const link of tags(htmlOf(locale, page.path), 'a')) {
        const href = link.get('href') ?? '';
        const [path, id] = href.split('#');
        if (!id || !path?.startsWith('/')) continue;
        const target = join(dist, path, 'index.html');
        if (!existsSync(target)) continue; // the site's link test reports it
        const ids = tags(readFileSync(target, 'utf8'), '[a-z][a-z0-9-]*').flatMap(tag =>
          tag.has('id') ? [tag.get('id')] : [],
        );
        if (!ids.includes(id)) broken.push(`${page.path} → ${href}`);
      }
    }
  }
  assert.deepEqual(broken, []);
});

test('every page has a Markdown twin the server answers, filled, without notes and with absolute links', async () => {
  const base = await startBuiltServer();
  for (const page of docsPages) {
    for (const locale of page.locales) {
      const url = twinUrl(urlOf(locale, page.path));
      const response = await fetch(new URL(new URL(url).pathname, base));
      assert.equal(response.status, 200, url);
      assert.match(response.headers.get('content-type') ?? '', /^text\/markdown/);
      const text = await response.text();
      assert.doesNotMatch(text, /<!--|\{\{[A-Z_]+\}\}/, `${url}: a note or a placeholder`);
      assert.doesNotMatch(text, /\]\(\//, `${url}: a relative link`);
      assert.ok(text.includes(`canonical: ${urlOf(locale, page.path)}`), `${url}: canonical`);
    }
  }
});
