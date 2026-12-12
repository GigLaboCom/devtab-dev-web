/**
 * The height each live tool takes on its page (docs/live-tools.md), so that
 * the page keeps that room for it while the example stands in its place and
 * nothing under it moves when the tool comes: src/styles/live-heights.css,
 * one `min-height` per tool, width (the narrowest of each of the site's
 * widths: 360, 768 and 1024 pixels) and code size (src/lib/codeFont.ts: the
 * default's under no attribute, each other step's under its `data-code-size`),
 * the tallest of its languages and of the code fonts. Only with script
 * (`@media (scripting: enabled)`): without, there is no tool to wait for.
 *
 *   pnpm build:drafts && DEVTAB_OUT_DIR=dist-drafts pnpm preview --port 4391
 *   node script/live-heights.ts [http://127.0.0.1:4391]
 *
 * Run it again when a tool, the bundle (script/tool-web-sync.ts) or the tool
 * page's layout changes; tests/live-tools.test.ts checks every live tool has
 * its heights. It opens every live tool's page in every language once in a
 * headless Chrome with a fresh profile (CHROME names another binary) and
 * reads the tool's height at each width, in each code font and size (set on
 * <html> as the head's script sets them).
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defaultLocale } from '../src/i18n/config.ts';
import { codeFonts, codeSizes, defaultCodeFont, defaultCodeSize } from '../src/lib/codeFont.ts';
import type { LiveManifest } from '../src/lib/tools/live.ts';
import { toolPagesWith } from '../src/lib/tools/pages.ts';

const root = new URL('..', import.meta.url).pathname;
const base = (process.argv[2] ?? 'http://127.0.0.1:4391').replace(/\/$/, '');
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
/** The narrowest width of each of the site's widths: below `md`, `md` to `lg`, `lg` and wider. */
const tiers = [
  { width: 360, media: '' },
  { width: 768, media: '(width >= 48rem)' },
  { width: 1024, media: '(width >= 64rem)' },
] as const;
const out = join(root, 'src/styles/live-heights.css');

const manifest = JSON.parse(readFileSync(join(root, 'tool-web/manifest.json'), 'utf8')) as LiveManifest;
const pages = toolPagesWith(true).filter(page => manifest.tools.includes(page.id));

const profile = mkdtempSync(join(tmpdir(), 'devtab-live-heights-'));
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

/** By tool: by code size (codeSizes), by width (tiers). */
const heights = new Map<string, number[][]>();
const problems: string[] = [];
try {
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
  const tab: Send = (method, params = {}) => cdp.send(method, params, sessionId);
  await tab('Page.enable');

  for (const page of pages) {
    const tallest = codeSizes.map(() => tiers.map(() => 0));
    for (const locale of page.locales) {
      const prefix = locale === defaultLocale ? '' : `/${locale.toLowerCase()}`;
      const url = `${base}${prefix}/${page.path}`;
      await tab('Emulation.setDeviceMetricsOverride', {
        width: tiers[0].width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: true,
      });
      await tab('Page.navigate', { url });
      const state = await evaluate<string>(
        tab,
        `(async () => {
          for (let i = 0; i < 200 && document.readyState !== 'complete'; i++) await new Promise(r => setTimeout(r, 50));
          const island = document.querySelector('[data-live-tool]');
          if (!island) return 'none';
          island.scrollIntoView();
          for (let i = 0; i < 300 && !['ready', 'failed'].includes(island.dataset.liveState); i++)
            await new Promise(r => setTimeout(r, 50));
          await document.fonts.ready;
          return island.dataset.liveState ?? 'waiting';
        })()`,
      );
      if (state !== 'ready') {
        problems.push(`${url}: the tool is ${state}`);
        continue;
      }
      for (const font of codeFonts) {
        // The face first, at the narrowest width, and wait for it: a size then changes nothing but the size.
        await tab('Emulation.setDeviceMetricsOverride', {
          width: tiers[0].width,
          height: 900,
          deviceScaleFactor: 1,
          mobile: true,
        });
        await evaluate<boolean>(
          tab,
          `(async () => {
            const root = document.documentElement;
            if (${JSON.stringify(font.id)} === ${JSON.stringify(defaultCodeFont)}) root.removeAttribute('data-code-font');
            else root.setAttribute('data-code-font', ${JSON.stringify(font.id)});
            root.removeAttribute('data-code-size');
            document.body.getBoundingClientRect();
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            await document.fonts.ready;
            return true;
          })()`,
        );
        for (const [index, tier] of tiers.entries()) {
          await tab('Emulation.setDeviceMetricsOverride', {
            width: tier.width,
            height: 900,
            deviceScaleFactor: 1,
            mobile: tier.width < 500,
          });
          for (const [step, { size }] of codeSizes.entries()) {
            const height = await evaluate<number>(
              tab,
              `(async () => {
                const root = document.documentElement;
                if (${size} === ${defaultCodeSize}) root.removeAttribute('data-code-size');
                else root.setAttribute('data-code-size', '${size}');
                await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
                await document.fonts.ready;
                return Math.ceil(document.querySelector('[data-live-slot]').getBoundingClientRect().height);
              })()`,
            );
            tallest[step][index] = Math.max(tallest[step][index], height);
          }
        }
      }
    }
    heights.set(page.id, tallest);
    console.log(`${page.id}: ${tallest.map(row => row.join(' / ')).join(', ')} px`);
  }
  cdp.close();
} finally {
  if (browser.exitCode === null) {
    const exited = new Promise(resolve => browser.once('exit', resolve));
    browser.kill();
    await exited;
  }
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}

if (problems.length > 0) {
  console.error(`\n${problems.length} problems; ${out.slice(root.length)} left as it was:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}

const rule = (id: string, size: number, height: number) =>
  `${size === defaultCodeSize ? '' : `[data-code-size='${size}'] `}[data-live-tool='${id}'] [data-live-box] { min-height: ${height}px; }`;
const ids = [...heights.keys()].sort();
const css = [
  '/* The room each live tool takes on its page, while the example stands in its place (src/components/tools/',
  '   LiveTool.astro), at each width and code size (src/lib/codeFont.ts), the tallest of the languages and code fonts:',
  '   written by script/live-heights.ts, never by hand. Only with script: without, no tool comes. */',
  '@media (scripting: enabled) {',
  ...tiers.flatMap((tier, index) => {
    const rules = codeSizes.flatMap(({ size }, step) =>
      ids.map(id => rule(id, size, heights.get(id)?.[step]?.[index] ?? 0)),
    );
    return tier.media
      ? [`  @media ${tier.media} {`, ...rules.map(line => `    ${line}`), '  }']
      : rules.map(line => `  ${line}`);
  }),
  '}',
  '',
].join('\n');
writeFileSync(out, css);
console.log(`${ids.length} tools → ${out.slice(root.length)}`);

type Send = <T>(method: string, params?: object) => Promise<T>;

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
