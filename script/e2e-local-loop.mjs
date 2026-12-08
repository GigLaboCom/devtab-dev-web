/* global chrome */
/**
 * The purchase loop of the local-licence extension build against the site on
 * this machine (script/local-stack), in Playwright: Get Pro → the local
 * checkout → sign-in by the code from Mailpit → Stripe's sandbox (4242) →
 * the local /pro/thanks/, which waits for the payment event and hands the
 * licence to the extension by itself (no Connect click, no reload) → the
 * extension's open Pro page says "Pro is active — thank you!" live → Manage → Stripe's portal → back to the local site; then a
 * trial on a second profile, its key pasted into the extension. Addresses
 * are new @example.com ones each run; keys are printed masked.
 *
 *   node script/e2e-local-loop.mjs [buy] [trial]
 *
 * EXTENSION (default ../devtab-dev-extension): its .state/e2e/ holds
 * Playwright and Chromium (the extension's e2e setup); DIST (default
 * $EXTENSION/.state/licence-builds/local): the build:local-licence output;
 * OUT (default a new temporary folder): profiles and screenshots.
 */
import { createRequire } from 'node:module';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const ROOT = resolve(process.env.EXTENSION ?? new URL('../../devtab-dev-extension', import.meta.url).pathname);
const S = process.env.OUT ?? mkdtempSync(join(tmpdir(), 'local-loop-'));
process.env.PLAYWRIGHT_BROWSERS_PATH ??= ROOT + '/.state/e2e/browsers';
const { chromium } = createRequire(ROOT + '/.state/e2e/node/package.json')('playwright');
const dist = resolve(process.env.DIST ?? ROOT + '/.state/licence-builds/local');
const SITE = 'http://127.0.0.1:4321',
  MAIL = 'http://127.0.0.1:54334';
const results = [];
const step = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
  return ok;
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function open() {
  const profile = mkdtempSync(S + '/prof-');
  const ctx = await chromium.launchPersistentContext(profile, {
    channel: 'chromium',
    headless: true,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`, '--lang=en-US'],
    viewport: { width: 1440, height: 1000 },
  });
  let [sw] = ctx.serviceWorkers();
  sw ??= await ctx.waitForEvent('serviceworker');
  return { ctx, id: new URL(sw.url()).host };
}
const shot = (p, n) => p.screenshot({ path: `${S}/shot-${n}.png`, fullPage: true }).catch(() => {});

async function code(email, after) {
  for (let i = 0; i < 60; i++) {
    const r = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent('to:' + email)}&limit=5`)).json();
    const m = r.messages?.find(m => Date.parse(m.Created) >= after);
    if (m) {
      const full = await (await fetch(`${MAIL}/api/v1/message/${m.ID}`)).json();
      const c = /\b(\d{6,8})\b/.exec(full.Text)?.[1];
      if (c) return c;
    }
    await sleep(1000);
  }
  throw new Error('no code mail for ' + email);
}

/** On a sign-in page: sign in by the mailed code; returns when it has left. */
async function signIn(page, email) {
  const t0 = Date.now() - 2000;
  await page.locator('#email').fill(email);
  await page.locator('form[action="/auth/sign-in/"] button[type=submit]').click();
  await page.waitForLoadState();
  const c = await code(email, t0);
  await page.locator('input[name=code]').fill(c);
  await page.locator('input[name=code]').press('Enter');
  await page.waitForURL(u => !u.pathname.includes('sign-in'), { timeout: 30000 });
}

async function settingsPlan(ctx, id) {
  const p = await ctx.newPage();
  await p.goto(`chrome-extension://${id}/src/app/index.html#/settings/plan`);
  await p.waitForTimeout(2500);
  return p;
}

async function payStripe(page, email) {
  // Hosted page or the embedded form's iframe.
  await page.waitForTimeout(4000);
  let f;
  if (/checkout\.stripe\.com/.test(page.url())) f = page;
  else {
    const el = await page.waitForSelector(
      'iframe[src*="stripe.com"][name^="embedded-checkout"], iframe[src*="js.stripe.com/v3/embedded"], iframe[src*="checkout.stripe.com"]',
      { timeout: 30000 },
    );
    f = await el.contentFrame();
  }
  await f.waitForSelector('#cardNumber, [name=cardNumber], button[data-testid=card-accordion-item-button]', {
    timeout: 60000,
  });
  const acc = await f.$('[data-testid=card-accordion-item-button]');
  if (acc) await acc.click().catch(() => {});
  const em = await f.$('#email');
  if (em && (await em.isEditable())) await em.fill(email).catch(() => {});
  await f.fill('#cardNumber', '4242 4242 4242 4242');
  await f.fill('#cardExpiry', '12 / 34');
  await f.fill('#cardCvc', '123');
  const name = await f.$('#billingName');
  if (name) await name.fill('Test Buyer');
  const country = await f.$('#billingCountry');
  if (country) await country.selectOption('DE').catch(() => {});
  const zip = await f.$('#billingPostalCode');
  if (zip && (await zip.isVisible())) await zip.fill('10115');
  const addr = await f.$('#billingAddressLine1');
  if (addr && (await addr.isVisible())) {
    await addr.fill('Teststr. 1');
    await f.fill('#billingLocality', 'Berlin').catch(() => {});
  }
  const link = await f.$('#enableStripePass');
  if (link && (await link.isChecked().catch(() => false))) await link.uncheck().catch(() => {});
  await f.click('[data-testid=hosted-payment-submit-button], button[type=submit]');
}

const which = process.argv.slice(2);
const want = s => !which.length || which.includes(s);
const email = `local-loop-${Date.now()}@example.com`;

const { ctx, id } = await open();
step('extension loaded', true, id + ' (pass it to script/local-stack --extension-id)');
try {
  if (want('buy')) {
    const s = await settingsPlan(ctx, id);
    await s.getByRole('button', { name: 'See plans' }).click();
    const [tab] = await Promise.all([
      ctx.waitForEvent('page'),
      s.getByRole('link', { name: /Choose Monthly/ }).click(),
    ]);
    await tab.waitForLoadState();
    step('Get Pro → Choose Monthly opens the local site', tab.url().startsWith(SITE), tab.url());
    const sib = tab
      .getByRole('link', { name: 'Sign in to buy' })
      .or(tab.getByRole('button', { name: 'Sign in to buy' }));
    if (await sib.count()) {
      await sib.first().click();
      await tab.waitForLoadState();
    }
    if (tab.url().includes('/sign-in/')) {
      await signIn(tab, email);
      step('sign-in by the code from Mailpit, back to checkout', tab.url().startsWith(SITE), tab.url());
    }
    await tab.waitForTimeout(1500);
    await shot(tab, '1-checkout');
    const buy = tab
      .locator('main')
      .getByRole('button', { name: /Buy|Pay|Continue|Checkout/i })
      .first();
    if (await buy.count()) await buy.click();
    await payStripe(tab, email);
    await tab.waitForURL(u => u.href.startsWith(SITE + '/pro/thanks/'), { timeout: 120000 });
    step(
      'Stripe sandbox checkout (4242) returns to the local /pro/thanks/',
      true,
      tab.url().replace(/ref=.*/, 'ref=…'),
    );
    // Automatic connect: no reload, no Connect click. The page waits for the
    // payment event and hands the licence to the extension by itself.
    const handed = await tab
      .waitForFunction(() => globalThis.document.documentElement.dataset.proConnected === 'true', null, {
        timeout: 120000,
      })
      .then(() => true)
      .catch(() => false);
    const thanks = await tab.locator('main').innerText();
    await shot(tab, '2-thanks');
    step(
      'thanks page: Pro is now active in DevTab.Dev, without a click',
      handed && /Pro is now active in DevTab\.Dev/.test(thanks),
      thanks
        .slice(0, 240)
        .replace(/\s+/g, ' ')
        .replace(/DTD(-[A-Z0-9]{4}){5}/g, '<key>'),
    );
    // The extension tab that opened the checkout: live, without a reload.
    await s.bringToFront();
    const live = await s
      .waitForSelector('[data-pro-activated]', { timeout: 20000 })
      .then(() => true)
      .catch(() => false);
    await shot(s, '3-pro-page-live');
    const lt = await s.locator('main').innerText();
    step(
      'extension Pro page, never reloaded: "Pro is active — thank you!"',
      live && /Pro is active — thank you!/.test(lt),
      lt.slice(0, 200).replace(/\s+/g, ' '),
    );
    // D85: the extension bakes only the local test root; it fetched GET /v1/keys and keeps the signed list.
    const held = await s
      .evaluate(async () => {
        const { licenceKeys } = await chrome.storage.local.get('licenceKeys');
        if (typeof licenceKeys?.list !== 'string') return undefined;
        const [head, body] = licenceKeys.list
          .split('.')
          .slice(0, 2)
          .map(p => JSON.parse(atob(p.replace(/-/g, '+').replace(/_/g, '/'))));
        return { root: head.kid, keys: body.keys.map(k => `${k.kid}:${k.status}`) };
      })
      .catch(() => undefined);
    step('the extension keeps the root-signed key list (GET /v1/keys)', !!held, JSON.stringify(held));
    await s.reload();
    await s.waitForTimeout(3000);
    const st = await s.locator('main').innerText();
    await shot(s, '4-settings-pro');
    step(
      'extension shows Pro active',
      /Monthly|active|renews/i.test(st) && !/Paste your licence key/.test(st),
      st.slice(st.indexOf('Pro'), st.indexOf('Pro') + 300).replace(/\s+/g, ' '),
    );
    // Manage.
    const manage = s.getByRole('link', { name: /Manage/ }).first();
    const href = await manage.getAttribute('href').catch(() => null);
    step('extension Manage link points at the local site', !!href?.startsWith(SITE), String(href));
    if (href) {
      const [m] = await Promise.all([ctx.waitForEvent('page'), manage.click()]);
      await m.waitForLoadState();
      await m.waitForTimeout(3000);
      await shot(m, '5-manage');
      step('/pro/manage/ on the local site, signed in', m.url().startsWith(SITE + '/pro/manage/'), m.url());
      const btn = m
        .getByRole('button', { name: /billing|portal|manage|payment|subscription/i })
        .or(m.getByRole('link', { name: /billing|portal|Stripe/i }))
        .first();
      await Promise.all([m.waitForURL(/billing\.stripe\.com/, { timeout: 60000 }), btn.click()]);
      step('Stripe customer portal opens', true, new URL(m.url()).host);
      await m.waitForTimeout(4000);
      await shot(m, '6-portal');
      const back = m.locator('a[href^="http://127.0.0.1:4321"], [data-testid=return-to-business-link]').first();
      const bh = await back.getAttribute('href').catch(() => null);
      await back.click();
      await m.waitForURL(u => u.href.startsWith(SITE), { timeout: 30000 });
      step('portal "return" goes back to the local site', true, m.url() + (bh ? ` (link ${bh})` : ''));
    }
  }
  if (want('trial')) {
    const temail = `local-trial-${Date.now()}@example.com`;
    const { ctx: c2, id: id2 } = await open();
    const s = await settingsPlan(c2, id2);
    await s.getByRole('button', { name: 'See plans' }).click();
    const [tab] = await Promise.all([
      c2.waitForEvent('page'),
      s.getByRole('link', { name: /free 14-day trial/ }).click(),
    ]);
    await tab.waitForLoadState();
    step('Start trial opens the local /pro/trial/', tab.url().startsWith(SITE), tab.url());
    const sis = tab
      .getByRole('link', { name: /Sign in to start/ })
      .or(tab.getByRole('button', { name: /Sign in to start/ }));
    if (await sis.count()) {
      await sis.first().click();
      await tab.waitForLoadState();
    }
    if (tab.url().includes('/sign-in/')) await signIn(tab, temail);
    step(
      'trial: sign-in by the Mailpit code, back to the local /pro/trial/',
      tab.url().startsWith(SITE + '/pro/trial/'),
      tab.url(),
    );
    await tab.waitForTimeout(2000);
    await shot(tab, '7-trial');
    let t = await tab.locator('main').innerText();
    await shot(tab, '7b-trial-signed-in');
    const start = tab
      .locator('main')
      .getByRole('button', { name: /start|trial/i })
      .first();
    if (await start.count()) {
      await start.click();
      await tab.waitForLoadState();
      await tab.waitForTimeout(3000);
    }
    t = await tab.locator('main').innerText();
    await shot(tab, '8-trial-started');
    step(
      'trial started on the local site',
      /trial|days|key/i.test(t),
      t
        .slice(0, 200)
        .replace(/\s+/g, ' ')
        .replace(/DTD(-[A-Z0-9]{4}){5}/g, '<key>'),
    );
    const keyM = /\b(DTD(?:-[A-Z0-9]{4}){5})\b/.exec(t);
    await s.bringToFront();
    await s.reload();
    await s.waitForTimeout(2000);
    // The trial page hands the licence to the extension by itself, as the thanks page does; the key is pasted only
    // when the extension still asks for one.
    const field = s.getByLabel('Licence key');
    const asks = await field.isVisible().catch(() => false);
    if (!asks) {
      step('trial: the page handed the licence over by itself (no key field left)', true);
    } else if (keyM) {
      await field.fill(keyM[1]);
      await s.getByRole('button', { name: 'Activate' }).click();
    } else {
      const [cc] = await Promise.all([
        c2.waitForEvent('page'),
        s
          .getByRole('link', { name: /Connect with your account/ })
          .or(s.getByRole('button', { name: /Connect with your account/ }))
          .first()
          .click(),
      ]);
      await cc.waitForTimeout(6000);
    }
    await s.bringToFront();
    await s.waitForTimeout(4000);
    await s.reload();
    await s.waitForTimeout(3000);
    const st = await s.locator('main').innerText();
    await shot(s, '9-trial-settings');
    step(
      `trial licence reaches the extension (${!asks ? 'handed over' : keyM ? 'key paste' : 'connect'})`,
      /trial|days left|Pro is on|active/i.test(st) && !/Paste your licence key/.test(st),
      st.slice(st.indexOf('Pro'), st.indexOf('Pro') + 300).replace(/\s+/g, ' '),
    );
    await c2.close();
  }
} catch (e) {
  step('run finished', false, String(e?.message ?? e).split('\n')[0]);
  for (const p of ctx.pages()) await shot(p, 'err-' + ctx.pages().indexOf(p));
}
await ctx.close();
writeFileSync(S + '/results.json', JSON.stringify(results, null, 2));
console.log('screenshots and results.json in ' + S);
process.exit(results.every(r => r.ok) ? 0 : 1);
