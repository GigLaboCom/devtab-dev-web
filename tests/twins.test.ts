/**
 * The Markdown twins as the built server answers them (after `pnpm build`):
 * one for every indexed page in every locale, at both addresses, and no
 * other; served as Markdown with a `Link` to its page and to /llms.txt and
 * no `noindex`, never as a static file; plain Markdown (no HTML, absolute
 * links, one `#` heading) that carries the page's title, description,
 * address and date, and the build's values as the page does; linked from
 * the page's head and from /llms.txt.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { defaultLocale, locales } from '../src/i18n/config.ts';
import { analytics } from '../src/lib/analytics.ts';
import { agentFileCache } from '../src/lib/llms.ts';
import { operator } from '../src/lib/operator.ts';
import { pages } from '../src/lib/pages.ts';
import { indexedPages } from '../src/lib/seo.ts';
import { siteUrl } from '../src/lib/site.ts';
import { formatPrice } from '../src/lib/price.ts';
import { bodies, liveTwinCache, twinHeaders, twinPaths, twinUrl } from '../src/lib/twins.ts';
import { plansFixture, startBuiltServer, startPlansApi } from './built-server.ts';
import { tags, text } from './html.ts';
import { catalogues, pathOf, urlOf } from './seo.ts';

const dist = new URL('../dist/client/', import.meta.url).pathname;
const origin = new URL(siteUrl).origin;
const prefix = (locale: string) => (locale === defaultLocale ? '' : `${locale.toLowerCase()}/`);
/** Text as a twin writes it in a paragraph (`plain` of src/lib/twins.ts). */
const plain = (value: string) => value.replace(/([\\`*_[\]<>|])/g, '\\$1');

/** What the stub of the API answers, set by each test. */
const api = { down: false, catalogue: plansFixture };
// The server with no variable of the build (what a twin shows of the build must come from the build), and the stub's address.
const base = await startBuiltServer({ DEVTAB_API_INTERNAL_URL: await startPlansApi(api) });
/** A site path (without its leading slash) as the server answers it. */
async function get(path: string): Promise<{ status: number; headers: Headers; body: string }> {
  const response = await fetch(`${base}/${path}`, { redirect: 'manual' });
  return { status: response.status, headers: response.headers, body: await response.text() };
}
const twinOf = async (locale: string, path: string) => (await get(twinPaths(prefix(locale), path)[0])).body;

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

test('every indexed page has a twin in every locale, at both addresses, the same text', async () => {
  for (const locale of locales) {
    for (const page of indexedPages) {
      assert.ok(bodies[page.id], `${page.id}: a twin body in src/lib/twins.ts`);
      const paths = twinPaths(prefix(locale), page.path);
      const texts: string[] = [];
      for (const path of paths) {
        const { status, body } = await get(path);
        assert.equal(status, 200, `/${path}`);
        texts.push(body);
      }
      assert.ok(
        texts.every(text => text === texts[0]),
        `${paths.join(' and ')} are the same`,
      );
    }
  }
});

test('no twin and no /llms.txt is a file of the build: a static file would be sent without their headers', () => {
  assert.deepEqual(
    files(dist, '.md').map(file => relative(dist, file)),
    [],
  );
  assert.ok(!existsSync(join(dist, 'llms.txt')), 'llms.txt');
});

test('every twin is served as Markdown in its language, with a Link to its page and to /llms.txt, and without noindex', async () => {
  for (const locale of locales) {
    for (const page of indexedPages) {
      for (const path of twinPaths(prefix(locale), page.path)) {
        const { headers } = await get(path);
        const where = `/${path}`;
        assert.equal(headers.get('content-type'), 'text/markdown; charset=utf-8', where);
        assert.equal(headers.get('content-disposition'), 'inline', where);
        assert.equal(headers.get('content-language'), locale, where);
        assert.equal(
          headers.get('link'),
          `<${urlOf(locale, page.path)}>; rel="canonical", <${origin}/llms.txt>; rel="describedby"`,
          where,
        );
        assert.equal(headers.get('x-content-type-options'), 'nosniff', where);
        assert.equal(headers.get('access-control-allow-origin'), '*', where);
        assert.equal(headers.get('cache-control'), page.id === 'pro' ? liveTwinCache : agentFileCache, where);
        assert.equal(headers.get('x-robots-tag'), null, where);
        assert.equal(headers.get('set-cookie'), null, where);
      }
    }
  }
});

test('an address ending with .md that is no twin is a plain 404: a page without one, an unknown page or language, the default language under its prefix', async () => {
  for (const path of [
    'nope.md',
    'sign-in.md',
    'pro/checkout/index.md',
    'en/cookies.md',
    'xx/cookies.md',
    'cookies/index.md/',
  ]) {
    const { status, headers, body } = await get(path);
    assert.equal(status, 404, `/${path}`);
    if (path.endsWith('.md')) {
      assert.equal(headers.get('content-type'), 'text/plain; charset=utf-8', `/${path}`);
      assert.equal(body, 'Not found\n', `/${path}`);
    }
  }
});

test("a twin's Link header percent-encodes its addresses, as a header must", () => {
  const headers = twinHeaders('ru', 'https://example.invalid/ру/страница/', 'https://example.invalid/llms.txt');
  assert.equal(
    headers.Link,
    '<https://example.invalid/%D1%80%D1%83/%D1%81%D1%82%D1%80%D0%B0%D0%BD%D0%B8%D1%86%D0%B0/>; rel="canonical", <https://example.invalid/llms.txt>; rel="describedby"',
  );
});

test("every twin is plain Markdown with absolute links and one heading, and carries its page's words", async () => {
  for (const locale of locales) {
    for (const page of indexedPages) {
      const path = twinPaths(prefix(locale), page.path)[0];
      const markdown = await twinOf(locale, page.path);
      assert.deepEqual(markdownProblems(markdown), [], path);
      const { title, description } = catalogues[locale].pages[page.id];
      const front = markdown.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
      assert.match(front, new RegExp(`^canonical: ${urlOf(locale, page.path).replace(/[.?]/g, '\\$&')}$`, 'm'), path);
      assert.match(front, new RegExp(`^locale: ${locale}$`, 'm'), path);
      assert.match(front, new RegExp(`^modified: ${page.modified}$`, 'm'), path);
      assert.ok(front.includes(`title: ${JSON.stringify(title)}`), `${path}: title`);
      assert.ok(markdown.includes(`\n${plain(description)}\n`), `${path}: description`);
    }
  }
});

test("the cookie policy's twin lists Google Analytics' cookies exactly when the build has analytics", async () => {
  const markdown = await twinOf(defaultLocale, 'cookies/');
  assert.equal(markdown.includes(catalogues.en.pages.cookies.items.ga.name), analytics() !== undefined);
});

test("the legal texts' twins name the provider as their pages do: the build's values, not the server's", async () => {
  const who = operator();
  for (const locale of locales) {
    const page = text(readFileSync(join(dist, pathOf(locale, 'impressum/'), 'index.html'), 'utf8'));
    const markdown = await twinOf(locale, 'impressum/');
    for (const value of [who.name, who.email, ...who.address]) {
      assert.ok(page.includes(value), `impressum (${locale}) shows ${value}`);
      assert.ok(markdown.includes(plain(value)), `its twin (${locale}) shows ${value}`);
    }
    for (const id of ['terms', 'privacy'] as const) {
      assert.ok((await twinOf(locale, `${id}/`)).includes(plain(who.name)), `${id} (${locale}) names the provider`);
    }
  }
});

test('every indexed static page links its twin in its head; the 404 links none', async () => {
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
  assert.ok(!(await (await fetch(`${base}/no-such-page/`)).text()).includes('text/markdown'));
});

test('/llms.txt names every twin', async () => {
  const llms = (await get('llms.txt')).body;
  for (const locale of locales) {
    for (const page of indexedPages) {
      assert.ok(llms.includes(`Markdown: ${twinUrl(urlOf(locale, page.path))}`), `${page.id} (${locale})`);
    }
  }
});

/** The plans page's twin in a locale, with its status and headers, after setting what the stub answers. */
async function proTwin(locale: string, state: Partial<typeof api> = {}) {
  Object.assign(api, { down: false, catalogue: plansFixture }, state);
  return get(twinPaths(prefix(locale), 'pro/')[0]);
}

test("the plans page's twin shows every plan as the page does, from the same answer of the API, and is cached as long as the page", async () => {
  for (const locale of locales) {
    const t = catalogues[locale].pages.pro;
    const { status, headers, body } = await proTwin(locale);
    const where = `pro (${locale})`;
    assert.equal(status, 200, where);
    assert.equal(headers.get('cache-control'), liveTwinCache, where);
    assert.deepEqual(markdownProblems(body), [], where);
    const html = await fetch(`${base}${pathOf(locale, 'pro/')}`);
    assert.equal(html.headers.get('cache-control'), liveTwinCache, `${where}: the page's own cache`);
    const page = text(await html.text());
    for (const plan of plansFixture.plans) {
      const words = [plan.name, plan.summary, plan.priceNote, plan.badge, ...plan.includes].filter(
        (value): value is string => Boolean(value),
      );
      if (plan.price) words.push(formatPrice(plan.price, locale));
      for (const value of words) {
        assert.ok(page.includes(value), `${where}: the page shows ${value}`);
        assert.ok(body.includes(plain(value)), `${where}: the twin shows ${value}`);
      }
    }
    assert.ok(body.includes(`## ${plain(plansFixture.plans[0]!.name)}\n`), `${where}: a plan is a heading`);
    for (const value of [t.perMonth, t.perYear, t.notOpen, t.freeNote])
      assert.ok(body.includes(plain(value)), `${where}: ${value}`);
    assert.equal(body.split(`\n${plain(t.soon)}\n`).length - 1, 2, `${where}: both paid plans say soon`);
    assert.ok(!body.includes('/pro/checkout/'), `${where}: no checkout link`);
    // The fixture's texts are English, as the repository's catalogue: the twin says so where the page is in another language.
    assert.equal(
      body.includes(`are in en, as on the page`),
      locale !== 'en',
      `${where}: says its plans are in English`,
    );
  }
});

test("the plans page's twin links a plan that can be bought to its checkout, offers the trial, and shows a team plan's steps", async () => {
  const team = {
    ...plansFixture.plans[1]!,
    id: 'team-monthly',
    name: 'Team',
    minMembers: 2,
    available: true,
    tiers: [
      { amount: 1111, upTo: 4 },
      { amount: 999, upTo: null },
    ],
  };
  const catalogue = {
    ...plansFixture,
    trialDays: 14,
    plans: [...plansFixture.plans.map(plan => ({ ...plan, available: plan.id === 'pro-monthly' })), team],
  };
  const { status, body } = await proTwin('ru', { catalogue });
  const t = catalogues.ru.pages.pro;
  assert.equal(status, 200);
  assert.deepEqual(markdownProblems(body), []);
  assert.ok(body.includes(`(${urlOf('ru', 'pro/checkout/')}?plan=pro-monthly)`), 'the checkout of the plan on sale');
  assert.ok(body.includes(`(${urlOf('ru', 'pro/checkout/')}?plan=team-monthly)`), 'the checkout of the team plan');
  assert.ok(!body.includes('plan=pro-annual'), 'none for the plan not on sale');
  assert.ok(!body.includes(plain(t.notOpen)), 'purchases are open');
  assert.ok(body.includes(`[${plain(t.trialStart)}](${urlOf('ru', 'pro/trial/')})`), 'the trial');
  assert.ok(body.includes(plain(t.trial.replace('{days}', '14'))), 'its days');
  assert.ok(body.includes(`## ${plain(t.teamsHeading)}\n`) && body.includes('### Team\n'), 'the teams group');
  assert.ok(body.includes(plain(t.perMemberMonth)), 'per member');
  const step = t.fromMembers
    .replace('{price}', formatPrice({ amount: 999, currency: 'XTS' }, 'ru'))
    .replace('{count}', '5');
  assert.ok(body.includes(`- ${plain(step)}`), `the step: ${step}`);
});

test("the plans page's twin says so when no plan is offered, and answers 503 uncached as the page when the API cannot be reached", async () => {
  const empty = await proTwin('de', { catalogue: { ...plansFixture, plans: [] } });
  assert.equal(empty.status, 200);
  assert.ok(empty.body.includes(`\n${plain(catalogues.de.pages.pro.empty)}\n`));
  for (const locale of locales) {
    const down = await proTwin(locale, { down: true });
    const where = `pro (${locale})`;
    assert.equal(down.status, 503, where);
    assert.equal(down.headers.get('cache-control'), 'no-store', where);
    assert.equal(down.headers.get('content-type'), 'text/markdown; charset=utf-8', where);
    assert.equal(
      down.headers.get('link'),
      `<${urlOf(locale, 'pro/')}>; rel="canonical", <${origin}/llms.txt>; rel="describedby"`,
      where,
    );
    assert.deepEqual(markdownProblems(down.body), [], where);
    assert.ok(down.body.includes(`\n${plain(catalogues[locale].pages.pro.unavailable)}\n`), where);
    const page = await fetch(`${base}${pathOf(locale, 'pro/')}`);
    assert.deepEqual([page.status, page.headers.get('cache-control')], [503, 'no-store'], `${where}: the page too`);
  }
  Object.assign(api, { down: false, catalogue: plansFixture });
});

test('the Markdown check catches HTML, a relative link and a second heading', () => {
  const good = '---\ntitle: "x"\n---\n\n# X\n\nText with `<code>` and [a](https://example.invalid/).\n';
  assert.deepEqual(markdownProblems(good), []);
  assert.equal(markdownProblems(`${good}<div>x</div>\n`).length, 1);
  assert.equal(markdownProblems(`${good}[b](/b/)\n`).length, 1);
  assert.equal(markdownProblems(`${good}# Y\n`).length, 1);
});
