/**
 * The site's own events (src/lib/events.ts, src/pages/e.ts): the schema
 * takes a valid event and refuses anything else; the built server answers a
 * valid one 204 and writes one line for it, marked, without the client's
 * address or cookie; it refuses a body that is too large, invalid or from
 * another site, drops a robot's, and limits an address's rate.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer, type AddressInfo } from 'node:net';
import { after, test } from 'node:test';
import { locales } from '../src/i18n/config.ts';
import {
  deviceOf,
  EVENT_MARKER,
  EVENT_MAX_BYTES,
  EVENT_PATH,
  eventLimiter,
  eventLine,
  isBot,
  type EventLine,
} from '../src/lib/events.ts';
import type { Browser } from '../src/lib/browsers.ts';
import { systems } from '../src/lib/systems.ts';

const CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const valid = {
  e: 'view',
  v: 'agent',
  path: '/',
  lang: 'en',
  ref: 'news.ycombinator.com',
  utm: { source: 'hn', medium: 'post', campaign: 'launch', content: 'agent' },
};

const headers = (more: Record<string, string> = {}) => new Headers({ 'user-agent': CHROME, ...more });

test('a valid event becomes a line with every field, and nothing of the request but country and device', () => {
  const result = eventLine(valid, headers({ 'cf-ipcountry': 'de', 'cf-connecting-ip': '203.0.113.7' }), locales);
  assert.ok('line' in result);
  assert.deepEqual(result.line, {
    evt: EVENT_MARKER,
    e: 'view',
    v: 'agent',
    path: '/',
    lang: 'en',
    ref: 'news.ycombinator.com',
    utm_source: 'hn',
    utm_medium: 'post',
    utm_campaign: 'launch',
    utm_content: 'agent',
    utm_term: '-',
    country: 'DE',
    device: 'desktop',
    place: '-',
    depth: '-',
    section: '-',
    tool: '-',
    film: '-',
    os: '-',
    browser: '-',
  } satisfies EventLine);
  assert.doesNotMatch(JSON.stringify(result.line), /203\.0\.113|Mozilla|Chrome\//);
});

test('each kind of event names what it must', () => {
  const ok = (body: object) => 'line' in eventLine({ e: 'view', ...body }, headers(), locales);
  assert.ok(ok({ e: 'cta', place: 'hero' }));
  assert.ok(ok({ e: 'scroll', depth: '75' }));
  assert.ok(ok({ e: 'section', section: 'plans' }));
  assert.ok(ok({ e: 'tool', tool: 'jwt' }));
  assert.ok(ok({ e: 'film', film: 'half' }));
  assert.ok(ok({ v: 'none' }));
  for (const body of [{ e: 'cta' }, { e: 'scroll' }, { e: 'section' }, { e: 'tool' }, { e: 'film' }])
    assert.ok(!ok(body), JSON.stringify(body));
});

test('only the view of the page after removal names a system, one of the list', () => {
  const line = (body: object) => eventLine({ e: 'view', ...body }, headers(), locales);
  for (const path of ['/uninstalled/', '/ru/uninstalled/']) {
    for (const os of systems) {
      const result = line({ path, os });
      assert.ok('line' in result, `${path} ${os}`);
      assert.equal(result.line.os, os);
    }
    assert.ok('error' in line({ path, os: 'openbsd' }));
    assert.ok('error' in line({ path, os: 'macOS' }));
    assert.ok('error' in line({ e: 'scroll', depth: '25', path, os: 'mac' }));
  }
  assert.ok('error' in line({ path: '/', os: 'mac' }));
  assert.ok('error' in line({ os: 'mac' }));
});

test('a removal is counted by browser and system, also where the address names no system', () => {
  const chromium = (system: string, more = '') =>
    `Mozilla/5.0 (${system}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36${more}`;
  const firefox = (system: string) => `Mozilla/5.0 (${system}; rv:153.0) Gecko/20100101 Firefox/153.0`;
  const cases: [string, Browser, string][] = [
    [chromium('Macintosh; Intel Mac OS X 10_15_7'), 'chrome', 'mac'],
    [chromium('Windows NT 10.0; Win64; x64'), 'chrome', 'win'],
    [chromium('X11; CrOS x86_64 14541.0.0'), 'chrome', 'cros'],
    [chromium('Windows NT 10.0; Win64; x64', ' Edg/144.0.0.0'), 'edge', 'win'],
    [chromium('X11; Linux x86_64', ' Edg/144.0.0.0'), 'edge', 'linux'],
    [chromium('Windows NT 10.0; Win64; x64', ' OPR/128.0.0.0'), 'other', 'win'],
    [firefox('Macintosh; Intel Mac OS X 10.15'), 'firefox', 'mac'],
    [firefox('Windows NT 10.0; Win64; x64'), 'firefox', 'win'],
    [firefox('X11; Linux x86_64'), 'firefox', 'linux'],
    [firefox('Android 16; Mobile'), 'firefox', '-'],
    ['Something/1.0', 'other', '-'],
  ];
  for (const [userAgent, browser, os] of cases) {
    const of = (body: object) => {
      const result = eventLine({ e: 'view', ...body }, headers({ 'user-agent': userAgent }), locales);
      assert.ok('line' in result, userAgent);
      return result.line;
    };
    const removal = of({ path: '/ru/uninstalled/' });
    assert.deepEqual([removal.browser, removal.os], [browser, os], userAgent);
    // What the extension said comes first.
    assert.equal(of({ path: '/uninstalled/', os: 'cros' }).os, 'cros');
    // No other page's view names either.
    const other = of({ path: '/' });
    assert.deepEqual([other.browser, other.os], ['-', '-'], userAgent);
  }
  const scroll = eventLine({ e: 'scroll', depth: '25', path: '/uninstalled/' }, headers(), locales);
  assert.ok('line' in scroll);
  assert.deepEqual([scroll.line.browser, scroll.line.os], ['-', '-']);
  assert.ok('error' in eventLine({ e: 'view', path: '/uninstalled/', browser: 'edge' }, headers(), locales));
});

test('anything outside the schema is refused', () => {
  const refused = [
    null,
    [],
    'view',
    {},
    { e: 'click' },
    { ...valid, ip: '1.2.3.4' },
    { ...valid, v: 'other' },
    { ...valid, path: 'https://devtab.dev/' },
    { ...valid, path: '/a b' },
    { ...valid, path: `/${'a'.repeat(300)}` },
    { ...valid, lang: 'it' },
    { ...valid, ref: 'https://news.ycombinator.com/item?id=1' },
    { ...valid, utm: 'x' },
    { ...valid, utm: { source: 'x', id: 'y' } },
    { e: 'cta', place: 'sidebar' },
    { e: 'scroll', depth: 30 },
    { e: 'section', section: 'secret' },
    { e: 'tool', tool: '../x' },
    { e: 'film', film: 'pause' },
  ];
  for (const body of refused) assert.ok('error' in eventLine(body, headers(), locales), JSON.stringify(body));
});

test("a campaign's odd values are cleaned, not refused; an unknown country is XX", () => {
  const result = eventLine(
    { e: 'view', utm: { source: '  Spring Sale!  ', campaign: 'x'.repeat(100), term: 7 } },
    headers({ 'cf-ipcountry': 'nowhere' }),
    locales,
  );
  assert.ok('line' in result);
  assert.equal(result.line.utm_source, 'spring_sale_');
  assert.equal(result.line.utm_campaign, 'x'.repeat(64));
  assert.equal(result.line.utm_term, '-');
  assert.equal(result.line.country, 'XX');
});

test('the device is a kind, and robots are known by their agent or by Cloudflare', () => {
  assert.equal(deviceOf(CHROME, null), 'desktop');
  assert.equal(deviceOf(IPHONE, null), 'phone');
  assert.equal(deviceOf('Mozilla/5.0 (Linux; Android 14; SM-X710) Safari/537.36', null), 'tablet');
  assert.equal(deviceOf('Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36', null), 'phone');
  assert.equal(deviceOf(CHROME, '?1'), 'phone');
  assert.ok(!isBot(headers()));
  for (const agent of ['', 'Googlebot/2.1', 'curl/8.7.1', 'Mozilla/5.0 HeadlessChrome/131.0', 'python-requests/2.32'])
    assert.ok(isBot(new Headers(agent ? { 'user-agent': agent } : {})), agent);
  assert.ok(isBot(headers({ 'cf-verified-bot': 'true' })));
  assert.ok(isBot(headers({ 'cf-bot-score': '2' })));
  assert.ok(!isBot(headers({ 'cf-bot-score': '90' })));
});

test('the limit counts by address over an hour', () => {
  const allow = eventLimiter(2);
  assert.ok(allow('a', 0));
  assert.ok(allow('a', 1));
  assert.ok(!allow('a', 2));
  assert.ok(allow('b', 3));
  assert.ok(allow('a', 3_600_001));
});

/** The built server with its output kept, for the lines it writes. */
async function startServer(env: Record<string, string> = {}) {
  const entry = new URL('../dist/server/entry.mjs', import.meta.url).pathname;
  const probe = createServer();
  await new Promise<void>(resolve => probe.listen(0, '127.0.0.1', resolve));
  const { port } = probe.address() as AddressInfo;
  await new Promise(resolve => probe.close(resolve));
  const server = spawn(process.execPath, [entry], {
    env: { PATH: process.env.PATH, HOST: '127.0.0.1', PORT: String(port), ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  after(() => server.kill());
  const base = `http://127.0.0.1:${port}`;
  let output = '';
  server.stdout.setEncoding('utf8').on('data', (chunk: string) => (output += chunk));
  server.stderr.setEncoding('utf8').on('data', (chunk: string) => (output += chunk));
  await new Promise<void>((resolve, reject) => {
    const check = setInterval(() => {
      if (output.includes(`Server listening on ${base}`)) {
        clearInterval(check);
        resolve();
      }
    }, 20);
    server.once('exit', code => {
      clearInterval(check);
      reject(new Error(`the built server exited (${code}): run pnpm build first\n${output}`));
    });
  });
  const lines = () =>
    output
      .split('\n')
      .filter(line => line.includes(`"evt":"${EVENT_MARKER}"`))
      .map(line => JSON.parse(line) as EventLine);
  const post = (body: string, more: Record<string, string> = {}) =>
    fetch(`${base}${EVENT_PATH}`, {
      method: 'POST',
      headers: {
        'content-type': 'text/plain;charset=UTF-8',
        origin: base,
        'sec-fetch-site': 'same-origin',
        'user-agent': CHROME,
        cookie: 'devtab-signed-in=1; sb-x-auth-token=secret-cookie',
        'x-forwarded-for': '198.51.100.23',
        ...more,
      },
      body,
    });
  return { lines, post };
}

/** Waits for the server's output to settle after a request. */
const settle = () => new Promise(resolve => setTimeout(resolve, 150));

test('the server writes one marked line for a valid event, without address or cookie, and answers 204', async () => {
  const { lines, post } = await startServer();
  const response = await post(JSON.stringify({ ...valid, e: 'cta', place: 'hero' }), { 'cf-ipcountry': 'FR' });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('set-cookie'), null);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  await settle();
  const written = lines();
  assert.equal(written.length, 1);
  assert.equal(written[0]?.e, 'cta');
  assert.equal(written[0]?.place, 'hero');
  assert.equal(written[0]?.country, 'FR');
  const raw = JSON.stringify(written);
  assert.doesNotMatch(raw, /198\.51\.100|127\.0\.0\.1|secret-cookie|signed-in|Mozilla/);
});

test('the server refuses what is too large, invalid or from another site, and drops a robot', async () => {
  const { lines, post } = await startServer();
  assert.equal((await post(JSON.stringify({ ...valid, ref: 'a'.repeat(EVENT_MAX_BYTES) }))).status, 413);
  assert.equal((await post('{not json')).status, 400);
  assert.equal((await post(JSON.stringify({ e: 'click' }))).status, 400);
  assert.equal((await post(JSON.stringify({ ...valid, extra: 1 }))).status, 400);
  assert.equal((await post(JSON.stringify(valid), { 'sec-fetch-site': 'cross-site' })).status, 403);
  const foreign = await post(JSON.stringify(valid), {
    origin: 'https://evil.example',
    'sec-fetch-site': 'same-origin',
  });
  assert.equal(foreign.status, 403);
  assert.equal((await post(JSON.stringify(valid), { 'user-agent': 'Googlebot/2.1' })).status, 204);
  assert.equal((await post(JSON.stringify(valid), { 'cf-verified-bot': 'true' })).status, 204);
  await settle();
  assert.deepEqual(lines(), []);
});

test('an address past its hourly limit is refused', async () => {
  const { lines, post } = await startServer({ DEVTAB_RATE_EVENTS_PER_IP: '3' });
  const statuses = [];
  for (let i = 0; i < 4; i++) statuses.push((await post(JSON.stringify(valid))).status);
  assert.deepEqual(statuses, [204, 204, 204, 429]);
  await settle();
  assert.equal(lines().length, 3);
});
