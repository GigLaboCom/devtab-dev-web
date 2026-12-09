/**
 * Whether every page fits, in every language: the built server's pages and
 * the static ones and the documentation, each locale, at 320, 768 and 1280 pixels wide, with the
 * language menu closed and open, in a headless Chrome with a fresh profile.
 * It fails on a horizontal scroll, an element that sticks out of the
 * window, and text cut by its box. Then it saves a screenshot of the page
 * with the most text in the language that makes it longest, 320 pixels wide,
 * to .scratch/layout/ (never committed).
 *
 *   pnpm build && node script/layout-check.ts
 *
 * It starts the built server (dist/server/entry.mjs) against a stub of the
 * API's internal listener (the plans of tests/fixtures/internal-plans.json,
 * every paid plan on sale, a 14-day trial) and of Supabase Auth, with every
 * sign-in method and buying without an account on, so that every form
 * shows. Nothing leaves the machine. CHROME names another Chrome or
 * Chromium binary.
 */
import { type ChildProcess, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defaultLocale, locales } from '../src/i18n/config.ts';
import { docsPages } from '../src/lib/docs/pages.ts';
import { pages } from '../src/lib/pages.ts';
import { serverPages } from '../src/lib/serverPages.ts';

const root = new URL('..', import.meta.url).pathname;
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const widths = [320, 768, 1280];
const out = join(root, '.scratch/layout');

const fixture = JSON.parse(readFileSync(join(root, 'tests/fixtures/internal-plans.json'), 'utf8')) as {
  plans: { kind: string; available: boolean }[];
};
const catalogue = {
  ...fixture,
  trialDays: 14,
  plans: fixture.plans.map(plan => ({ ...plan, available: plan.kind === 'paid' })),
};

const listen = (server: Server) =>
  new Promise<number>(resolve => server.listen(0, '127.0.0.1', () => resolve((server.address() as AddressInfo).port)));

/** The API's internal listener and Supabase Auth, as far as a signed-out visitor's pages ask. */
const stub = createServer((request, response) => {
  const path = new URL(request.url ?? '/', 'http://stub').pathname;
  const [status, body] = path === '/internal/plans' ? [200, catalogue] : [404, { error: 'not-found', message: '' }];
  response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
});
const stubBase = `http://127.0.0.1:${await listen(stub)}`;

const probe = createServer();
const port = await listen(probe);
await new Promise(resolve => probe.close(resolve));
const site: ChildProcess = spawn(process.execPath, [join(root, 'dist/server/entry.mjs')], {
  env: {
    PATH: process.env.PATH,
    HOST: '127.0.0.1',
    PORT: String(port),
    DEVTAB_API_INTERNAL_URL: stubBase,
    DEVTAB_SUPABASE_URL: stubBase,
    // Not a key: the stub takes anything.
    DEVTAB_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_stub',
    DEVTAB_SIGN_IN_METHODS: 'email,password,google',
    DEVTAB_GUEST_CHECKOUT: 'true',
  },
  stdio: 'ignore',
});
const base = `http://127.0.0.1:${port}`;

const profile = mkdtempSync(join(tmpdir(), 'devtab-layout-'));
const browser = spawn(
  chrome,
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-sync',
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
);

async function stop(): Promise<void> {
  site.kill();
  stub.close();
  if (browser.exitCode === null) {
    const exited = new Promise(resolve => browser.once('exit', resolve));
    browser.kill();
    await exited;
  }
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}

try {
  await waitFor(async () => (await fetch(`${base}/`)).ok, 'the built server did not start: run pnpm build first');
  const endpoint = await new Promise<string>((resolve, reject) => {
    let seen = '';
    browser.stderr?.on('data', (chunk: Buffer) => {
      seen += chunk.toString();
      const found = /DevTools listening on (ws:\/\/\S+)/.exec(seen);
      if (found) resolve(found[1]);
    });
    browser.on('exit', () => reject(new Error(`Chrome did not start (${chrome}): ${seen}`)));
  });
  const cdp = await connect(endpoint);
  const { targetId } = await cdp.send<{ targetId: string }>('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send<{ sessionId: string }>('Target.attachToTarget', { targetId, flatten: true });
  const tab = <T>(method: string, params: object = {}) => cdp.send<T>(method, params, sessionId);
  await tab('Page.enable');

  const paths = [
    ...Object.entries(pages).map(([id, page]) => [id, page.path] as const),
    ...Object.entries(serverPages).map(([id, page]) => [id, page.path] as const),
  ].map(([id, path]) => [id, id === 'checkout' ? `${path}?plan=pro-monthly` : path] as const);

  const problems: string[] = [];
  let longest = { chars: 0, url: '', name: '' };
  for (const locale of locales) {
    const prefix = locale === defaultLocale ? '' : `/${locale.toLowerCase()}`;
    const visits = [...paths.map(([id, path]) => [id, `${prefix}/${path}`] as const)];
    if (locale === defaultLocale) visits.push(['notFound', '/no-such-page/']);
    // The documentation, in the languages each page is written in (src/lib/docs/pages.ts).
    for (const page of docsPages.filter(entry => entry.locales.includes(locale))) {
      visits.push([`docs-${page.id}`, `${prefix}/${page.path}`]);
    }
    for (const [id, path] of visits) {
      for (const width of widths) {
        await tab('Emulation.setDeviceMetricsOverride', {
          width,
          height: 900,
          deviceScaleFactor: 1,
          mobile: width < 500,
        });
        await navigate(tab, `${base}${path}`);
        for (const menu of [false, true]) {
          const found = await evaluate<string[]>(tab, `(${inspect.toString()})(${menu})`);
          problems.push(...found.map(problem => `${locale} ${path} ${width}px${menu ? ' menu open' : ''}: ${problem}`));
        }
        if (width === widths[0]) {
          const chars = await evaluate<number>(tab, 'document.body.innerText.length');
          if (chars > longest.chars) longest = { chars, url: `${base}${path}`, name: `${locale}-${id}` };
        }
      }
      console.log(`ok  ${locale} ${path}`);
    }
  }

  await tab('Emulation.setDeviceMetricsOverride', { width: 320, height: 900, deviceScaleFactor: 2, mobile: true });
  await navigate(tab, longest.url);
  const height = await evaluate<number>(tab, 'document.documentElement.scrollHeight');
  await tab('Emulation.setDeviceMetricsOverride', { width: 320, height, deviceScaleFactor: 2, mobile: true });
  const shot = await tab<{ data: string }>('Page.captureScreenshot', { format: 'png' });
  mkdirSync(out, { recursive: true });
  const file = join(out, `${longest.name}-320.png`);
  writeFileSync(file, Buffer.from(shot.data, 'base64'));
  console.log(`the longest page: ${longest.name}, ${longest.chars} characters; ${file.slice(root.length)}`);

  const visited = locales.length * paths.length + 1 + docsPages.reduce((sum, page) => sum + page.locales.length, 0);
  if (problems.length > 0) {
    console.error(`\n${problems.length} problems:\n  ${problems.join('\n  ')}`);
    process.exitCode = 1;
  } else {
    console.log(`${visited} pages × ${widths.length} widths × the menu closed and open: everything fits`);
  }
  cdp.close();
} finally {
  await stop();
}

/**
 * Runs in the page: what does not fit. `menu` opens the language menu
 * first. Skips what is hidden on purpose (the skip link until focused).
 */
function inspect(menu: boolean): string[] {
  const details = document.querySelector('header details');
  if (details instanceof HTMLDetailsElement) details.open = menu;
  const width = document.documentElement.clientWidth;
  const found: string[] = [];
  const name = (element: Element) => {
    const text = (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `<${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}> “${text}”`;
  };
  if (document.documentElement.scrollWidth > width) {
    found.push(`horizontal scroll: ${document.documentElement.scrollWidth} > ${width}`);
  }
  for (const element of document.body.querySelectorAll('*')) {
    if (element.closest('.sr-only, [hidden], details:not([open]) > :not(summary)')) continue;
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const box = element.getBoundingClientRect();
    if (box.width === 0 && box.height === 0) continue;
    if (box.right > width + 0.5 || box.left < -0.5) {
      found.push(`sticks out: ${name(element)} from ${Math.round(box.left)} to ${Math.round(box.right)}`);
    }
    const inline = style.display === 'inline';
    if (!inline && element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0) {
      found.push(`text wider than its box: ${name(element)} ${element.scrollWidth} > ${element.clientWidth}`);
    }
  }
  return found;
}

async function waitFor(ready: () => Promise<boolean>, failure: string): Promise<void> {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      if (await ready()) return;
    } catch {
      // not yet
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(failure);
}

type Send = <T>(method: string, params?: object) => Promise<T>;

async function navigate(tab: Send, url: string): Promise<void> {
  await tab('Page.navigate', { url });
  await waitFor(async () => (await evaluate<string>(tab, 'document.readyState')) === 'complete', `${url} did not load`);
}

async function evaluate<T>(tab: Send, expression: string): Promise<T> {
  const { result, exceptionDetails } = await tab<{ result: { value: T }; exceptionDetails?: { text: string } }>(
    'Runtime.evaluate',
    { expression, returnByValue: true, awaitPromise: true },
  );
  if (exceptionDetails) throw new Error(`${expression.slice(0, 60)}: ${exceptionDetails.text}`);
  return result.value;
}

/** The Chrome DevTools Protocol over the browser's WebSocket: commands and their answers. */
async function connect(url: string) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let next = 0;
  const waiting = new Map<number, { resolve: (value: unknown) => void; reject: (error: Error) => void }>();
  socket.addEventListener('message', event => {
    const message = JSON.parse(String(event.data)) as { id?: number; result?: unknown; error?: { message: string } };
    const pending = message.id === undefined ? undefined : waiting.get(message.id);
    if (!pending || message.id === undefined) return;
    waiting.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message));
    else pending.resolve(message.result);
  });
  return {
    send<T>(method: string, params: object = {}, sessionId?: string): Promise<T> {
      next += 1;
      const id = next;
      socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
      return new Promise<T>((resolve, reject) => {
        waiting.set(id, { resolve: value => resolve(value as T), reject });
      });
    },
    close: () => socket.close(),
  };
}
