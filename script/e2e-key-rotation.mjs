/* global chrome */
/**
 * The key rotation drill (D85) on this machine: a second API on :9080 (same
 * local database, its own key files) and the extension build that talks to
 * it. A: activate a comp licence with key A. B: promote B (A standby until
 * notAfter); the A token stays valid, a check brings a B token and the newer
 * list. C: A retired; with the server away an A token is invalid at once,
 * the next check heals it. D: A removed; the same. Then an older list served
 * again is not taken back. Prints PASS/FAIL lines only; no key material is
 * printed. Every list is drafted by `admin keys draft` and signed by
 * `licence-root sign` with the local TEST root of script/api-dev.
 *
 *   cargo build -p devtab-api --bins      # target/debug/devtab-api, licence-root
 *   # the extension's drill build, in the extension's repository:
 *   DEVTAB_VARIANT=edition:licensed,licence:local DEVTAB_LICENCE_ORIGIN=http://localhost:9080 \
 *     DEVTAB_LICENCE_ROOTS_FILE=<this repo>/.state/signing/test-roots.json \
 *     DEVTAB_OUT_DIR=../.state/licence-builds/drill pnpm --filter extension exec vite build
 *   DIST=<extension>/.state/licence-builds/drill DRILL_EXTENSION_ID=<its id> node script/e2e-key-rotation.mjs
 *
 * EXTENSION (default ../devtab-dev-extension): its .state/e2e/ holds
 * Playwright and Chromium. DIST (default $EXTENSION/.state/licence-builds/drill).
 * DRILL_EXTENSION_ID: the unpacked build's id (the API allows that origin).
 * OUT (default a new temporary folder): the drill's key files and profile.
 */
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const W = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const EXT = process.env.EXTENSION ?? new URL('../../devtab-dev-extension', import.meta.url).pathname;
const BIN = `${W}/target/debug/devtab-api`;
const ROOTBIN = `${W}/target/debug/licence-root`;
const SIGNING = `${W}/.state/signing`;
const DIST = process.env.DIST ?? `${EXT}/.state/licence-builds/drill`;
const D = process.env.OUT ?? mkdtempSync(join(tmpdir(), 'key-rotation-'));
mkdirSync(D, { recursive: true, mode: 0o700 });
const EXTENSION_ID = process.env.DRILL_EXTENSION_ID ?? 'hpaekcgghgbndahghebgmmhplofpdopj';
const DB = execFileSync('bash', ['-c', `source ${W}/script/lib/supabase.sh >/dev/null; api_db_url`], { cwd: W })
  .toString()
  .trim();
process.env.PLAYWRIGHT_BROWSERS_PATH ??= `${EXT}/.state/e2e/browsers`;
const { chromium } = createRequire(`${EXT}/.state/e2e/node/package.json`)('playwright');

const results = [];
const step = (name, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const run = (cmd, args, env = {}) =>
  execFileSync(cmd, args, { cwd: W, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] }).toString();

const rootKid = JSON.parse(readFileSync(`${SIGNING}/test-roots.json`, 'utf8')).keys[0].kid;
const entryA = JSON.parse(readFileSync(`${SIGNING}/test-key.json`, 'utf8'));
const pemA = `${SIGNING}/test-key.pem`;
run(BIN, ['admin', 'keys', 'generate', '--test', '--out', `${D}/b.pem`, '--entry-out', `${D}/b.json`]);
const entryB = JSON.parse(readFileSync(`${D}/b.json`, 'utf8'));
const now = () => Math.floor(Date.now() / 1000);

/** A list signed by the local test root: draft by the API's admin command, signature by the offline tool. */
const signList = (name, keys) => {
  writeFileSync(`${D}/${name}.plan.json`, JSON.stringify({ keys }));
  run(BIN, [
    'admin',
    'keys',
    'draft',
    '--plan',
    `${D}/${name}.plan.json`,
    '--days',
    '365',
    '--out',
    `${D}/${name}.draft.json`,
  ]);
  run(ROOTBIN, [
    'sign',
    `${D}/${name}.draft.json`,
    '--root',
    `${SIGNING}/test-root.pem`,
    '--kid',
    rootKid,
    '--out',
    `${D}/${name}.jws`,
  ]);
  return `${D}/${name}.jws`;
};

let api;
const stopApi = async () => {
  if (api && api.exitCode === null) {
    api.kill('SIGTERM');
    await new Promise(r => api.once('exit', r));
  }
  api = undefined;
};
const startApi = async (list, pem, kid) => {
  await stopApi();
  api = spawn(BIN, ['serve'], {
    cwd: W,
    env: {
      ...process.env,
      DEVTAB_DATABASE_URL: DB,
      DEVTAB_PUBLIC_ADDR: '127.0.0.1:9080',
      DEVTAB_INTERNAL_ADDR: '127.0.0.1:9081',
      DEVTAB_SIGNING_KEY_FILE: pem,
      DEVTAB_SIGNING_KID: kid,
      DEVTAB_KEY_LIST_FILE: list,
      DEVTAB_DEV_ROOT_KEYS_FILE: `${SIGNING}/test-roots.json`,
      DEVTAB_EXTENSION_ORIGINS: `chrome-extension://${EXTENSION_ID}`,
      DEVTAB_LOG: 'warn',
    },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let err = '';
  api.stderr.on('data', d => (err += d));
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch('http://127.0.0.1:9080/api/healthz')).ok) return;
    } catch {
      // not listening yet
    }
    if (api.exitCode !== null) throw new Error(`the drill API stopped: ${err.slice(-400)}`);
    await sleep(200);
  }
  throw new Error('the drill API did not start');
};

// The licence: a comp key from the admin command (kept in a file of mode 600, never printed).
const compOut = run(BIN, ['admin', 'licence', 'comp', '--plan', 'pro-lifetime', '--note', 'key rotation drill D85'], {
  DEVTAB_DATABASE_URL: DB,
});
const licenceKey = /DTD(?:-[A-Z0-9]{4}){5}/.exec(compOut)?.[0];
writeFileSync(`${D}/licence-key`, licenceKey ?? '', { mode: 0o600 });
step('a comp licence key for the drill', !!licenceKey);

const listA = signList('a', [{ ...entryA, status: 'current' }]);
await startApi(listA, pemA, entryA.kid);

const profile = mkdtempSync(join(D, 'profile-'));
const ctx = await chromium.launchPersistentContext(profile, {
  channel: 'chromium',
  headless: true,
  ignoreDefaultArgs: ['--disable-extensions'],
  args: [`--disable-extensions-except=${DIST}`, `--load-extension=${DIST}`, '--lang=en-US'],
});
let [sw] = ctx.serviceWorkers();
sw ??= await ctx.waitForEvent('serviceworker');
const id = new URL(sw.url()).host;
const page = await ctx.newPage();
await page.goto(`chrome-extension://${id}/src/app/index.html#/settings/plan`);
await page.waitForTimeout(2500);

const decode = part => JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
const records = async () => {
  const got = await page.evaluate(() => chrome.storage.local.get(['entitlement', 'licenceKeys']));
  const kid = got.entitlement ? decode(got.entitlement.token.split('.')[0]).kid : undefined;
  const list = got.licenceKeys ? decode(got.licenceKeys.list.split('.')[1]) : undefined;
  return {
    token: got.entitlement?.token,
    kid,
    issued: list?.issued,
    keys: list?.keys.map(
      k =>
        `${k.kid === entryA.kid ? 'A' : k.kid === entryB.kid ? 'B' : k.kid}:${k.status}${k.notAfter ? '(notAfter)' : ''}`,
    ),
  };
};
const stateText = async () => {
  await page.reload();
  await page.waitForTimeout(2500);
  const text = await page.locator('main').innerText();
  return /couldn’t be verified/.test(text)
    ? 'invalid'
    : /Active in this browser|Pro is active in this browser/.test(text)
      ? 'active'
      : 'other';
};
// `Check now` is allowed once a minute (BUTTON_GAP_MS); the drill forgets the last attempt instead of waiting.
const check = () =>
  page.evaluate(async () => {
    const { licence } = await chrome.storage.local.get('licence');
    await chrome.storage.local.set({ licence: { ...licence, attempts: { failures: 0 } } });
    return chrome.runtime.sendMessage({ type: 'licence/check', v: 1 });
  });
const putToken = token =>
  page.evaluate(async t => {
    const { entitlement } = await chrome.storage.local.get('entitlement');
    await chrome.storage.local.set({ entitlement: { ...entitlement, token: t } });
  }, token);

try {
  // A: activate.
  await page.getByLabel('Licence key').fill(licenceKey);
  await page.getByRole('button', { name: 'Activate' }).click();
  await page.waitForTimeout(4000);
  const a = await records();
  step(
    'A: activation keeps a token of key A and the list from GET /v1/keys',
    a.kid === entryA.kid && a.keys?.join() === 'A:current',
    JSON.stringify({ kid: a.kid === entryA.kid ? 'A' : a.kid, keys: a.keys }),
  );
  step('A: Pro is active', (await stateText()) === 'active');
  const tokenA = a.token;

  // B: promote — B current, A standby until notAfter (30 days).
  await sleep(1100);
  const listB = signList('b', [
    { ...entryB, status: 'current' },
    { ...entryA, status: 'standby', notAfter: now() + 30 * 86_400 },
  ]);
  await startApi(listB, `${D}/b.pem`, entryB.kid);
  step('B: before any check the A token stays valid (list still A)', (await stateText()) === 'active');
  const answer = await check();
  const b = await records();
  step(
    'B: a check brings a token of key B and the newer list',
    answer?.ok === true && b.kid === entryB.kid && b.issued > a.issued,
    JSON.stringify({ kid: b.kid === entryB.kid ? 'B' : b.kid, keys: b.keys }),
  );
  await putToken(tokenA);
  step(
    'B: the old A token is still valid under the new list (A standby until notAfter)',
    (await stateText()) === 'active',
  );

  // C: retire A.
  await sleep(1100);
  const listC = signList('c', [
    { ...entryB, status: 'current' },
    { ...entryA, status: 'retired' },
  ]);
  await startApi(listC, `${D}/b.pem`, entryB.kid);
  await check();
  const c = await records();
  step(
    'C: a check brings the list with A retired',
    c.keys?.includes('A:retired') && c.kid === entryB.kid,
    JSON.stringify(c.keys),
  );
  // The server away (an installation offline): the worker cannot fetch a new token, so the page shows what it decides.
  await stopApi();
  await putToken(tokenA);
  const cState = await stateText();
  step(
    'C: a token of the retired key A is invalid at once',
    cState === 'invalid',
    `${cState}; stored token ${(await records()).kid === entryA.kid ? 'A' : 'B'}`,
  );
  await startApi(listC, `${D}/b.pem`, entryB.kid);
  await check();
  step(
    'C: the next check heals it: a B token, Pro active',
    (await records()).kid === entryB.kid && (await stateText()) === 'active',
  );

  // D: remove A.
  await sleep(1100);
  const listD = signList('d', [{ ...entryB, status: 'current' }]);
  await startApi(listD, `${D}/b.pem`, entryB.kid);
  await check();
  const d = await records();
  step('D: a check brings the list without A', d.keys?.join() === 'B:current', JSON.stringify(d.keys));
  await stopApi();
  await putToken(tokenA);
  step('D: a token of the removed key A is invalid', (await stateText()) === 'invalid');
  await startApi(listD, `${D}/b.pem`, entryB.kid);
  await check();
  step('D: the next check heals it', (await stateText()) === 'active');

  // Rollback: an older list served again is not taken.
  await startApi(listB, `${D}/b.pem`, entryB.kid);
  await check();
  step('rollback: the older list (A standby) is not taken back', (await records()).keys?.join() === 'B:current');
} catch (e) {
  step('drill finished', false, String(e?.message ?? e).split('\n')[0]);
} finally {
  await ctx.close();
  api?.kill('SIGTERM');
}
console.log(`${results.filter(Boolean).length}/${results.length} passed`);
process.exit(results.every(Boolean) ? 0 : 1);
