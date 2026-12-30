/**
 * The pages the server renders (src/lib/serverPages.ts), on the built server
 * (dist/server/entry.mjs, after `pnpm build`), against one stub (node:http)
 * standing in for the API's internal listener, which answers the plans of a
 * fixture, and for Supabase Auth, which sends every mail, refuses every code
 * but the reset code of `stubAuth`, knows one password, and signs sessions
 * with tokens it checks itself: every page in every locale with its
 * language, canonical URL, alternates, language switch and content security
 * policy, and no script; then what /pro/ shows, and the forms of every
 * sign-in method, with every method on, then with only some (more servers,
 * the same stub). Signing in for real, by the code and the link of a real
 * mail, is script/e2e-sign-in.ts, against the local stack.
 */
import assert from 'node:assert/strict';
import { type ChildProcess, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { defaultLocale, locales } from '../src/i18n/config.ts';
import en from '../src/i18n/messages/en.ts';
import ru from '../src/i18n/messages/ru.ts';
import { formatPrice } from '../src/lib/price.ts';
import { repos } from '../src/lib/repos.ts';
import { serverPages } from '../src/lib/serverPages.ts';
import { siteUrl } from '../src/lib/site.ts';
import { firefoxStoreUrl, storeUrl } from '../src/lib/store.ts';
import { CLOUDFLARE_CSP, TURNSTILE_SCRIPT } from '../src/lib/cloudflare.ts';
import { commentMax, emailMax, FEEDBACK_PATH, feedbackQuestions } from '../src/lib/uninstallFeedback.ts';
import { cspProblems, directives, metaPolicy } from './csp.ts';
import type { LiveManifest } from '../src/lib/tools/live.ts';
import { STRIPE_CSP } from '../src/lib/checkout.ts';
import { PROMO_HOST } from '../src/lib/promoVideo.ts';
import { analytics, GA_HOSTS } from '../src/lib/analytics.ts';
import { decode, tags, text } from './html.ts';
import { documentTitle } from '../src/lib/seo.ts';
import { catalogues, expectedPage, headProblems, ldJsonProblems } from './seo.ts';

/** A catalogue string with its `{placeholders}` filled in, as the pages fill it. */
const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
const entry = new URL('../dist/server/entry.mjs', import.meta.url).pathname;
const origin = new URL(siteUrl).origin;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/internal-plans.json', import.meta.url), 'utf8')) as {
  plans: { id: string; kind: string; name: string; price: { amount: number; currency: string } | null }[];
};

const pathOf = (locale: string, path: string) =>
  `${locale === defaultLocale ? '' : `/${locale.toLowerCase()}`}/${path}`.replace(/\/?$/, '/');
const urlOf = (locale: string, path: string) => new URL(pathOf(locale, path), origin).href;

/** What the stub of the internal API answers, set by each test, and what Supabase Auth was asked. */
const stub = {
  down: false,
  empty: false,
  available: [] as string[],
  asked: [] as string[],
  team: false,
  /** The lifetime plan is sold too. */
  lifetime: false,
  /** The days of the trial the plans offer; null: none. */
  trialDays: null as number | null,
  /** How `POST /internal/trials` answers: started, or one of its refusals. */
  trial: 'started' as 'started' | 'trial-used' | 'trial-not-eligible',
  trialAsked: [] as { body: Record<string, unknown>; bearer: string }[],
  /** The licences `GET /internal/me` lists for the stub's person. */
  licences: [] as Record<string, unknown>[],
  /** How `POST /internal/manage/portal` answers: the portal, or a refusal. */
  portal: 'open' as 'open' | 'no-provider' | 'down',
  portalAsked: [] as { body: Record<string, unknown>; bearer: string }[],
  /** What `POST /internal/manage/switch` was asked. */
  switchAsked: [] as { body: Record<string, unknown>; bearer: string }[],
};
const PORTAL_URL = 'https://billing.example.invalid/p/session/test_1';
/** A subscription that renews, and a lifetime licence: as `GET /internal/me` lists them. */
const SUBSCRIPTION = {
  lid: 'lic_SUBSCRIPTION0000000000000',
  plan: 'pro-monthly',
  kind: 'subscription',
  status: 'active',
  term: 'month',
  paid_until: '2027-01-07T10:00:00Z',
  cancel_at_period_end: false,
  next_plan: null,
  key_hint: 'WXYZ',
  portal: true,
};
const LIFETIME = {
  lid: 'lic_LIFETIME00000000000000000',
  plan: 'pro-lifetime',
  kind: 'one_time',
  status: 'active',
  term: null,
  paid_until: null,
  cancel_at_period_end: false,
  next_plan: null,
  key_hint: 'LIFE',
  portal: false,
};

/** The checkouts the stub of the internal API starts and shows. */
const GUEST_CHECKOUT = '0b0b0b0b-0000-4000-8000-000000000001';
const PERSON_CHECKOUT = '0b0b0b0b-0000-4000-8000-000000000002';
const CLAIM = 'c'.repeat(43);
const PAY_URL = 'https://pay.example.invalid/c/pay/cs_test_1';
const checkouts = {
  /** `off`: the API refuses guest checkouts (guest-checkout-off). */
  guestApi: 'on' as 'on' | 'off',
  guestState: { status: 'open', key: null, key_hint: null, account: null } as Record<string, unknown>,
  personState: { status: 'completed', key: null, key_hint: 'ABCD' } as Record<string, unknown>,
  asked: [] as { method: string; path: string; body: Record<string, unknown>; bearer: string }[],
};

/** The stub API's answer to a checkout route. */
function checkoutAnswer(method: string, path: string, body: Record<string, unknown>, bearer: string) {
  const signedIn = bearer === stubToken;
  const refuse = (status: number, error: string) => [status, { error, message: error }] as const;
  if (method === 'POST' && path === '/internal/checkouts') {
    return signedIn
      ? ([201, { checkout: PERSON_CHECKOUT, redirect_url: PAY_URL, embedded: null }] as const)
      : refuse(401, 'unauthorized');
  }
  if (method === 'POST' && path === '/internal/checkouts/guest') {
    if (checkouts.guestApi === 'off') return refuse(403, 'guest-checkout-off');
    return [201, { checkout: GUEST_CHECKOUT, redirect_url: PAY_URL, embedded: null, claim: CLAIM }] as const;
  }
  if (method === 'GET' && path === `/internal/checkouts/${PERSON_CHECKOUT}` && signedIn) {
    return [200, checkouts.personState] as const;
  }
  if (method === 'POST' && path === `/internal/checkouts/${GUEST_CHECKOUT}/claim` && body.claim === CLAIM) {
    return [200, checkouts.guestState] as const;
  }
  return refuse(404, 'not-found');
}

/** The lifetime plan the stub adds to the catalogue when `stub.lifetime` is set. */
const lifetimePlan = {
  ...fixture.plans.find(plan => plan.id === 'pro-annual'),
  id: 'pro-lifetime',
  term: 'lifetime',
  name: 'Lifetime',
  badge: null,
  available: true,
};

/** A team plan the stub adds to the catalogue when `stub.team` is set. */
const teamPlan = {
  ...fixture.plans[1],
  id: 'team-monthly',
  name: 'Team',
  minMembers: 2,
  available: true,
};
const auth: { method: string; path: string; query: URLSearchParams; body: Record<string, unknown> }[] = [];
/** The sign-in attempts the test servers allow per client address in an hour. */
const LIMIT = 3;

/** What the stub of Supabase Auth knows: one account with a password, and the code of a reset mail. */
const stubAuth = {
  email: 'person@example.invalid',
  password: 'correct horse',
  unconfirmed: 'waiting@example.invalid',
  resetCode: '654321',
  /** A PKCE code that the token endpoint exchanges (any verifier). */
  goodCode: 'good-code',
  userId: '00000000-0000-4000-8000-000000000001',
  sessionId: '00000000-0000-4000-8000-0000000000aa',
  /** The token hash of an invite mail's link, and one of an invite that names no purchase. */
  inviteHash: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4',
  plainInviteHash: 'f6e5d4c3b2a1f6e5d4c3b2a1f6e5d4c3b2a1f6e5d4c3b2a1f6e5d4c3',
};
const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
/** A token of the stub's session: HS256, so that supabase-js asks the stub (`GET /user`) to check it. */
const stubToken = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({
  sub: stubAuth.userId,
  email: stubAuth.email,
  session_id: stubAuth.sessionId,
  aud: 'authenticated',
  role: 'authenticated',
  exp: Math.floor(Date.now() / 1000) + 86_400,
})}.c3R1Yg`;
const stubUser = {
  id: stubAuth.userId,
  aud: 'authenticated',
  role: 'authenticated',
  email: stubAuth.email,
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-11-01T00:00:00Z',
};
const stubSession = () => ({
  access_token: stubToken,
  token_type: 'bearer',
  expires_in: 86_400,
  expires_at: Math.floor(Date.now() / 1000) + 86_400,
  refresh_token: 'stub-refresh',
  user: stubUser,
});

/** Supabase Auth's answer to one request of the stub. */
function authAnswer(
  method: string,
  path: string,
  query: URLSearchParams,
  body: Record<string, unknown>,
  bearer: string,
) {
  const refuse = (status: number, code: string) => [status, { code, msg: code }] as const;
  switch (`${method} ${path}`) {
    case 'POST /auth/v1/otp':
    case 'POST /auth/v1/recover':
      return [200, {}] as const;
    case 'POST /auth/v1/verify':
      if (body.type === 'invite') {
        // The metadata the API gives an account it invites for a purchase.
        const metadata = { locale: 'ru', app: 'devtab', source: 'purchase', checkout: PERSON_CHECKOUT, team: false };
        if (body.token_hash === stubAuth.inviteHash) {
          return [200, { ...stubSession(), user: { ...stubUser, user_metadata: metadata } }] as const;
        }
        if (body.token_hash === stubAuth.plainInviteHash) return [200, stubSession()] as const;
        return refuse(403, 'otp_expired');
      }
      return body.type === 'recovery' && body.token === stubAuth.resetCode && body.email === stubAuth.email
        ? ([200, stubSession()] as const)
        : refuse(403, 'otp_expired');
    case 'POST /auth/v1/token':
      if (query.get('grant_type') === 'password') {
        if (body.email === stubAuth.unconfirmed) return refuse(400, 'email_not_confirmed');
        return body.email === stubAuth.email && body.password === stubAuth.password
          ? ([200, stubSession()] as const)
          : refuse(400, 'invalid_credentials');
      }
      return body.auth_code === stubAuth.goodCode && body.code_verifier
        ? ([200, stubSession()] as const)
        : refuse(403, 'flow_state_not_found');
    case 'POST /auth/v1/signup':
      // A project that confirms addresses: the new user, and no session until the mail's link or code.
      return body.password === 'short'
        ? refuse(422, 'weak_password')
        : ([200, { ...stubUser, email: body.email }] as const);
    case 'GET /auth/v1/user':
      return bearer === stubToken ? ([200, stubUser] as const) : refuse(401, 'bad_jwt');
    case 'PUT /auth/v1/user':
      if (bearer !== stubToken) return refuse(401, 'bad_jwt');
      return body.password === stubAuth.password ? refuse(422, 'same_password') : ([200, stubUser] as const);
    case 'POST /auth/v1/logout':
      return [204, null] as const;
    default:
      return refuse(404, 'not_found');
  }
}

let api: Server;
let apiBase: string;
const sites: ChildProcess[] = [];
let base: string;

async function listen(server: Server): Promise<number> {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  return (server.address() as AddressInfo).port;
}

/**
 * Starts the built server against the stub, with `methods` as
 * DEVTAB_SIGN_IN_METHODS (none: unset) and `env` besides; its address.
 */
async function startSite(methods?: string, env: Record<string, string> = {}): Promise<string> {
  const probe = createServer();
  const port = await listen(probe);
  await new Promise(resolve => probe.close(resolve));
  const site = spawn(process.execPath, [entry], {
    env: {
      PATH: process.env.PATH,
      HOST: '127.0.0.1',
      PORT: String(port),
      DEVTAB_API_INTERNAL_URL: apiBase,
      DEVTAB_SUPABASE_URL: apiBase,
      // Not a key: the stub takes anything.
      DEVTAB_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_stub',
      DEVTAB_RATE_SIGN_IN_PER_IP: String(LIMIT),
      ...(methods === undefined ? {} : { DEVTAB_SIGN_IN_METHODS: methods }),
      ...env,
    },
    stdio: 'ignore',
  });
  sites.push(site);
  const address = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      await fetch(`${address}/`);
      return address;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  throw new Error('the built server did not start: run pnpm build first');
}

before(async () => {
  api = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://stub.invalid');
    if (url.pathname.startsWith('/auth/v1/')) {
      let body = '';
      request.on('data', chunk => (body += chunk));
      request.on('end', () => {
        const method = request.method ?? 'GET';
        const parsed = body ? (JSON.parse(body) as Record<string, unknown>) : {};
        auth.push({ method, path: url.pathname, query: url.searchParams, body: parsed });
        const bearer = request.headers.authorization?.replace(/^Bearer /, '') ?? '';
        const [status, answer] = authAnswer(method, url.pathname, url.searchParams, parsed, bearer);
        // Errors as Supabase Auth words them since this API version: `{"code": "<error code>", "msg": …}`.
        const headers = { 'x-supabase-api-version': '2024-01-01' };
        response.writeHead(status, answer === null ? headers : { ...headers, 'content-type': 'application/json' });
        response.end(answer === null ? undefined : JSON.stringify(answer));
      });
      return;
    }
    if (url.pathname === '/internal/trials') {
      let body = '';
      request.on('data', chunk => (body += chunk));
      request.on('end', () => {
        const bearer = request.headers.authorization?.replace(/^Bearer /, '') ?? '';
        stub.trialAsked.push({ body: body ? (JSON.parse(body) as Record<string, unknown>) : {}, bearer });
        const [status, answer] =
          bearer !== stubToken
            ? [401, { error: 'unauthorized', message: 'no' }]
            : stub.trial === 'started'
              ? [201, { lid: 'lic_TRIAL', key: 'DTD-TRIA-LKEY-AAAA-BBBB-CCCC', ends_at: '2026-12-06T10:00:00Z' }]
              : [409, { error: stub.trial, message: stub.trial }];
        response.writeHead(status, { 'content-type': 'application/json' });
        response.end(JSON.stringify(answer));
      });
      return;
    }
    if (url.pathname === '/internal/me' || url.pathname.startsWith('/internal/manage/')) {
      let body = '';
      request.on('data', chunk => (body += chunk));
      request.on('end', () => {
        const bearer = request.headers.authorization?.replace(/^Bearer /, '') ?? '';
        let answer: readonly [number, unknown];
        if (bearer !== stubToken) {
          answer = [401, { error: 'unauthorized', message: 'no' }];
        } else if (url.pathname === '/internal/me') {
          answer = [200, { user: stubAuth.userId, email: stubAuth.email, licences: stub.licences }];
        } else if (url.pathname === '/internal/manage/switch') {
          stub.switchAsked.push({ body: JSON.parse(body) as Record<string, unknown>, bearer });
          answer = [200, { url: PORTAL_URL }];
        } else {
          stub.portalAsked.push({ body: body ? (JSON.parse(body) as Record<string, unknown>) : {}, bearer });
          answer =
            stub.portal === 'open'
              ? [200, { url: PORTAL_URL }]
              : stub.portal === 'no-provider'
                ? [409, { error: 'no-provider', message: 'no' }]
                : [503, { error: 'payments-unavailable', message: 'no' }];
        }
        response.writeHead(answer[0], { 'content-type': 'application/json' });
        response.end(JSON.stringify(answer[1]));
      });
      return;
    }
    if (url.pathname.startsWith('/internal/checkouts')) {
      let body = '';
      request.on('data', chunk => (body += chunk));
      request.on('end', () => {
        const method = request.method ?? 'GET';
        const parsed = body ? (JSON.parse(body) as Record<string, unknown>) : {};
        const bearer = request.headers.authorization?.replace(/^Bearer /, '') ?? '';
        checkouts.asked.push({ method, path: url.pathname, body: parsed, bearer });
        const [status, answer] = checkoutAnswer(method, url.pathname, parsed, bearer);
        response.writeHead(status, { 'content-type': 'application/json' });
        response.end(JSON.stringify(answer));
      });
      return;
    }
    stub.asked.push(`${url.pathname}${url.search}`);
    if (url.pathname !== '/internal/plans' || stub.down) {
      response.writeHead(503, { 'content-type': 'application/json' });
      response.end('{"error":"unavailable","message":"service unavailable"}');
      return;
    }
    const plans = stub.empty
      ? []
      : [
          ...fixture.plans.map(plan => ({ ...plan, available: stub.available.includes(plan.id) })),
          ...(stub.lifetime ? [lifetimePlan] : []),
          ...(stub.team ? [teamPlan] : []),
        ];
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(
      JSON.stringify({ ...fixture, locale: url.searchParams.get('locale'), plans, trialDays: stub.trialDays }),
    );
  });
  apiBase = `http://127.0.0.1:${await listen(api)}`;
  // Every method on: every page of signing in exists; buying without an account too.
  base = await startSite('email,password,google', { DEVTAB_GUEST_CHECKOUT: 'true' });
});

after(() => {
  for (const site of sites) site.kill();
  api?.close();
});

async function get(path: string): Promise<{ status: number; headers: Headers; html: string }> {
  const response = await fetch(`${base}${path}`, { redirect: 'manual' });
  return { status: response.status, headers: response.headers, html: await response.text() };
}

test('the server sends the content security policy as a header with static pages, server pages and a 404', async () => {
  for (const path of ['/', '/ru/', '/docs/', '/cookies/', '/pro/', '/sign-in/', '/no-such-page/']) {
    const { headers, html } = await get(path);
    const policy = headers.get('content-security-policy') ?? undefined;
    assert.ok(policy, `${path}: no content security policy header`);
    assert.equal(metaPolicy(html), undefined, `${path}: a meta policy besides the header`);
    // A static page's header is its own path's: the hashes of its own inline scripts (patches/@astrojs__node*).
    assert.deepEqual(cspProblems(html, policy), [], `${path}: content security policy`);
    const found = directives(policy);
    assert.deepEqual(found.get('frame-ancestors'), ["'self'"], `${path}: frame-ancestors`);
    assert.ok(
      found.get('script-src')?.includes('https://challenges.cloudflare.com'),
      `${path}: Cloudflare's challenge`,
    );
    assert.ok(found.get('frame-src')?.includes('https://challenges.cloudflare.com'), `${path}: Cloudflare's frame`);
    assert.ok(found.get('connect-src')?.includes('https://cloudflareinsights.com'), `${path}: Cloudflare's beacon`);
  }
});

test('the live tools\u2019 files are cached for good but their licences; the wasm goes out compressed, with its type', async () => {
  const manifest = JSON.parse(
    readFileSync(new URL('../tool-web/manifest.json', import.meta.url), 'utf8'),
  ) as LiveManifest;
  const wasm = `/live/${manifest.compare!.wasm}`;
  const ask = async (path: string, encoding?: string) => {
    const response = await fetch(`${base}${path}`, { headers: encoding ? { 'accept-encoding': encoding } : {} });
    // Fetch decompresses what it is sent: the bytes it reads are the wasm's own, whatever travelled.
    const bytes = new Uint8Array(await response.arrayBuffer());
    return { status: response.status, headers: response.headers, bytes };
  };
  const immutable = 'public, max-age=31536000, immutable';
  for (const [encoding, expected] of [
    ['br, gzip, deflate', 'br'],
    ['gzip', 'gzip'],
    ['gzip;q=1, br;q=0', 'gzip'],
    ['identity', null],
  ] as const) {
    const { status, headers, bytes } = await ask(wasm, encoding);
    assert.equal(status, 200, encoding);
    assert.equal(
      headers.get('content-type'),
      'application/wasm',
      `${encoding}: the type that streaming compilation needs`,
    );
    assert.equal(headers.get('content-encoding'), expected, encoding);
    assert.equal(headers.get('cache-control'), immutable, encoding);
    assert.match(headers.get('vary') ?? '', /accept-encoding/i, encoding);
    assert.deepEqual([...bytes.slice(0, 4)], [0x00, 0x61, 0x73, 0x6d], `${encoding}: a wasm module`);
    assert.equal(bytes.length, manifest.files[manifest.compare!.wasm]!.bytes, encoding);
  }
  const entry = await ask(`/live/${manifest.entry}`);
  assert.equal(entry.headers.get('cache-control'), immutable, 'the entry');
  assert.equal(entry.headers.get('content-encoding'), null, 'Cloudflare compresses scripts; the server does not');
  const notices = await ask('/live/licenses/THIRD-PARTY-NPM.txt');
  assert.equal(notices.status, 200);
  assert.notEqual(notices.headers.get('cache-control'), immutable, 'the licences keep their names: not for good');
  assert.equal((await ask(`${wasm}.missing`, 'br')).status, 404);
});

test('every server page exists in every locale, with its language, canonical URL, alternates, structured data and policy, and no script', async () => {
  for (const [id, page] of Object.entries(serverPages)) {
    for (const locale of locales) {
      const where = `${id} (${locale})`;
      const { status, headers, html } = await get(pathOf(locale, page.path));
      if (page.signIn) {
        // Signed out: to the sign-in page of the same language, and back.
        assert.equal(status, 303, where);
        const next = encodeURIComponent(pathOf(locale, page.path));
        assert.equal(headers.get('location'), `${pathOf(locale, 'sign-in/')}?next=${next}`, where);
        continue;
      }
      assert.equal(status, 200, where);
      assert.equal(tags(html, 'html')[0]?.get('lang'), locale, `${where}: <html lang>`);
      assert.match(html, /<title>[^<]+<\/title>/, `${where}: title`);
      assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${where}: one h1`);

      const links = tags(html, 'link');
      const canonical = links.filter(link => link.get('rel') === 'canonical').map(link => link.get('href'));
      assert.deepEqual(canonical, [urlOf(locale, page.path)], `${where}: canonical`);
      const alternates = links
        .filter(link => link.get('rel') === 'alternate' && link.has('hreflang'))
        .map(link => [link.get('hreflang'), link.get('href')]);
      assert.deepEqual(
        alternates,
        [...locales.map(other => [other, urlOf(other, page.path)]), ['x-default', urlOf(defaultLocale, page.path)]],
        `${where}: hreflang alternates`,
      );
      const switchLinks = tags(html, 'a').filter(link => link.has('hreflang'));
      assert.deepEqual(
        switchLinks.map(link => [link.get('hreflang'), link.get('href'), link.get('aria-current')]),
        locales.map(other => [other, pathOf(other, page.path), other === locale ? 'page' : undefined]),
        `${where}: language switch`,
      );
      const own = catalogues[locale].pages[id as keyof typeof serverPages];
      assert.deepEqual(
        headProblems(
          html,
          documentTitle(own.title, catalogues[locale].site.name),
          own.description,
          expectedPage(locale, id, page.path, page.modified).image,
        ),
        [],
        `${where}: title, description and share tags`,
      );
      assert.deepEqual(
        ldJsonProblems(html, expectedPage(locale, id, page.path, page.modified)),
        [],
        `${where}: JSON-LD`,
      );
      // An indexed page links its Markdown twin (src/lib/twins.ts); a noindex page has none.
      const twins = links.filter(link => link.get('rel') === 'alternate' && link.get('type') === 'text/markdown');
      assert.deepEqual(
        twins.map(link => link.get('href')),
        page.index ? [`${urlOf(locale, page.path)}index.md`] : [],
        `${where}: Markdown twin`,
      );
      const noindex = tags(html, 'meta').some(meta => meta.get('name') === 'robots');
      assert.equal(noindex, !page.index, `${where}: robots`);
      const policy = headers.get('content-security-policy') ?? undefined;
      assert.deepEqual(cspProblems(html, policy), [], `${where}: content security policy`);
      // Every page runs the theme's script in <head> (and analytics' in a build with a GA4 id) and the site's own events'
      // (src/components/SiteEvents.astro); a page with `script` one more of its own.
      // The structured data is a data block, not a script (src/lib/ldjson.ts).
      const scripts = tags(html, 'script').filter(
        script =>
          !script.has('data-theme-script') &&
          !script.has('data-analytics') &&
          !/\/SiteEvents\.astro_astro_type_script/.test(script.get('src') ?? '') &&
          // With a listing in Firefox Add-ons the header names the visitor's browser on every page (SiteHeader.astro).
          !(firefoxStoreUrl && /\/SiteHeader\.astro_astro_type_script/.test(script.get('src') ?? '')) &&
          script.get('type') !== 'application/ld+json',
      );
      if (!page.script) assert.deepEqual(scripts, [], `${where}: no client-side script but the theme's`);
    }
  }
});

test('/uninstalled/ thanks, links the extension’s Issues and the store, is the same for everyone and, without a Turnstile site key, has no form', async () => {
  for (const locale of locales) {
    const t = catalogues[locale].pages.uninstalled;
    const { status, headers, html } = await get(pathOf(locale, 'uninstalled/'));
    assert.equal(status, 200, locale);
    assert.equal(headers.get('cache-control'), 'public, max-age=300', locale);
    assert.equal(tags(html, 'form').length, 0, `${locale}: no form`);
    assert.ok(!html.includes(TURNSTILE_SCRIPT), `${locale}: no Turnstile`);
    const page = text(html);
    assert.ok(page.includes(t.thanks), `${locale}: the thanks`);
    const links = tags(html, 'a').map(a => [a.get('href'), a.get('rel')]);
    assert.ok(
      links.some(([href, rel]) => href === `${repos.extension}/issues` && rel === 'noopener'),
      `${locale}: the extension's Issues`,
    );
    if (storeUrl)
      assert.ok(
        links.some(([href]) => href === storeUrl),
        `${locale}: the store`,
      );
    // Each sentence reads as written around its link: no space the markup adds before or after the link.
    const sentence = (id: string) =>
      decode(
        new RegExp(`<li data-uninstalled="${id}">([\\s\\S]*?)</li>`).exec(html)?.[1].replace(/<[^>]+>/g, '') ?? '',
      );
    assert.equal(sentence('problem'), fill(t.problem, { link: t.problemLink }), locale);
    if (storeUrl)
      assert.equal(
        sentence('back'),
        fill(t.back, { link: t.backLink, edge: t.backEdge, firefox: t.backFirefox }),
        locale,
      );
    // The companion stays when the extension goes: the guide (English only) says how to remove it.
    assert.equal(sentence('companion'), fill(t.companion, { link: t.companionLink }), locale);
    assert.ok(
      links.some(([href]) => href === '/docs/companion/install/#remove'),
      `${locale}: the guide's Remove section`,
    );
  }
});

test('/uninstalled/ with a Turnstile site key has the form: every question of the file, a comment, an address, the widget, and why it cannot send without JavaScript', async () => {
  const siteKey = '1x00000000000000000000AA';
  const site = await startSite(undefined, { DEVTAB_TURNSTILE_SITE_KEY: siteKey });
  for (const locale of locales) {
    const t = catalogues[locale].pages.uninstalled;
    const words = t.form.questions as Record<string, { question: string; answers: Record<string, string> }>;
    const response = await fetch(`${site}${pathOf(locale, 'uninstalled/')}?v=0.2.0`);
    const html = await response.text();
    assert.equal(response.status, 200, locale);
    // The version is read by the page's script from the address: the page stays the same for everyone.
    assert.equal(response.headers.get('cache-control'), 'public, max-age=300', locale);
    assert.equal(response.headers.get('set-cookie'), null, `${locale}: no cookie`);
    assert.ok(!html.includes('0.2.0'), `${locale}: the version is not in the markup`);
    // The thanks and the links stay.
    assert.ok(text(html).includes(t.thanks), `${locale}: the thanks`);
    assert.ok(
      tags(html, 'a').some(a => a.get('href') === `${repos.extension}/issues`),
      `${locale}: the extension's Issues`,
    );

    const [form] = tags(html, 'form');
    assert.ok(form, `${locale}: a form`);
    assert.equal(form.get('id'), 'uninstall-feedback', locale);
    assert.equal(form.get('data-path'), FEEDBACK_PATH, locale);
    assert.equal(form.get('data-sitekey'), siteKey, locale);
    assert.equal(form.get('data-language'), locale.toLowerCase(), locale);
    assert.equal(form.get('data-locale'), locale, locale);
    assert.equal(form.get('action'), undefined, `${locale}: the script posts it, the form itself goes nowhere`);
    const inputs = tags(html, 'input');
    for (const question of feedbackQuestions) {
      assert.ok(text(html).includes(words[question.id].question), `${locale}: ${question.id}`);
      if (question.multiple) {
        assert.deepEqual(
          inputs
            .filter(input => input.get('name') === question.id)
            .map(input => [input.get('type'), input.get('value')]),
          question.answers.map(answer => ['checkbox', answer.id]),
          `${locale}: the answers to ${question.id}`,
        );
      } else {
        const options =
          new RegExp(`<select[^>]*name="${question.id}"[^>]*>([\\s\\S]*?)</select>`).exec(html)?.[1] ?? '';
        assert.deepEqual(
          tags(options, 'option').map(option => option.get('value')),
          ['', ...question.answers.map(answer => answer.id)],
          `${locale}: the answers to ${question.id}, none chosen first`,
        );
      }
      for (const answer of question.answers) {
        assert.ok(text(html).includes(words[question.id].answers[answer.id]), `${locale}: ${answer.id}`);
      }
    }
    const [comment] = tags(html, 'textarea');
    assert.equal(comment?.get('name'), 'comment', locale);
    assert.equal(comment?.get('maxlength'), String(commentMax), locale);
    const email = inputs.find(input => input.get('name') === 'email');
    assert.deepEqual([email?.get('type'), email?.get('maxlength')], ['email', String(emailMax)], locale);
    assert.equal(
      tags(html, 'button')
        .find(b => b.get('type') === 'submit')
        ?.has('disabled'),
      true,
      `${locale}: disabled`,
    );
    assert.ok(html.includes(`<noscript>`), `${locale}: a line without JavaScript`);
    assert.ok(text(html).includes(t.form.noScript), `${locale}: why it cannot send`);
    assert.ok(
      tags(html, 'a').some(a => a.get('href') === `${pathOf(locale, 'privacy/')}`),
      `${locale}: the privacy policy`,
    );
    // Turnstile's script from the host the policy already allows, rendered by the page's own.
    const scripts = tags(html, 'script').map(script => script.get('src'));
    assert.ok(scripts.includes(TURNSTILE_SCRIPT), `${locale}: Turnstile's script`);
    const policy = response.headers.get('content-security-policy') ?? undefined;
    assert.deepEqual(cspProblems(html, policy), [], `${locale}: content security policy`);
    const found = directives(policy ?? metaPolicy(html) ?? '');
    assert.ok(found.get('script-src')?.includes('https://challenges.cloudflare.com'), `${locale}: script-src`);
    assert.ok(found.get('frame-src')?.includes('https://challenges.cloudflare.com'), `${locale}: frame-src`);
  }
});

test('/install.sh sends curl to the script of the companion’s latest release: a bare 302, cached a few minutes', async () => {
  const latest = `${repos.companion}/releases/latest/download/install.sh`;
  assert.match(latest, /^https:\/\/github\.com\/[^/]+\/devtab-dev-server\/releases\/latest\/download\/install\.sh$/);
  for (const method of ['GET', 'HEAD']) {
    // As `curl -fsSL` asks; `redirect: 'manual'` reads the hop itself instead of following it to GitHub.
    const response = await fetch(`${base}/install.sh`, {
      method,
      redirect: 'manual',
      headers: { 'user-agent': 'curl/8.7.1', accept: '*/*' },
    });
    assert.equal(response.status, 302, method);
    assert.equal(response.headers.get('location'), latest, method);
    assert.equal(response.headers.get('cache-control'), 'public, max-age=300', method);
    assert.equal(response.headers.get('set-cookie'), null, `${method}: no cookie`);
    assert.doesNotMatch(response.headers.get('content-type') ?? '', /html/, `${method}: no page`);
    assert.equal(await response.text(), '', `${method}: nothing for the shell to run`);
  }
  assert.equal((await get('/install.sh/')).status, 404, 'one address, without a slash');
  assert.equal((await fetch(`${base}/install.sh`, { method: 'POST', redirect: 'manual' })).status, 404, 'POST');
});

test('/pro/ shows every plan with its price, and "soon" where a plan cannot be bought yet', async () => {
  Object.assign(stub, { down: false, empty: false, available: [], asked: [] });
  for (const locale of locales) {
    const t = catalogues[locale].pages.pro;
    const { status, headers, html } = await get(pathOf(locale, 'pro/'));
    assert.equal(status, 200);
    assert.equal(headers.get('cache-control'), 'public, max-age=300');
    const names = tags(html, 'h3').map(tag => tag.get('id'));
    assert.deepEqual(names, ['plan-free-name', 'plan-pro-monthly-name', 'plan-pro-annual-name'], locale);
    const page = text(html);
    for (const plan of fixture.plans) {
      assert.ok(page.includes(plan.name), `${locale}: ${plan.name}`);
      const price = plan.price && formatPrice(plan.price, locale);
      if (price) assert.ok(page.includes(price), `${locale}: the price of ${plan.id}, ${price}`);
    }
    assert.ok(page.includes(t.perMonth) && page.includes(t.perYear), `${locale}: periods`);
    assert.equal(page.split(t.soon).length - 1, 2, `${locale}: both paid plans say soon`);
    assert.ok(page.includes(t.notOpen), `${locale}: purchases not open`);
    assert.ok(!html.includes('/pro/checkout/'), `${locale}: no checkout link`);
    assert.equal(
      tags(html, 'ul')
        .find(list => list.get('role') === 'list')
        ?.get('aria-label'),
      t.listLabel,
    );
  }
  assert.deepEqual(
    stub.asked,
    locales.map(locale => `/internal/plans?locale=${locale}`),
  );
});

test('/pro/ links a plan that can be bought to its checkout', async () => {
  Object.assign(stub, { down: false, empty: false, available: ['pro-monthly'] });
  const { html } = await get('/pro/');
  const choose = tags(html, 'a').filter(link => link.get('href')?.startsWith('/pro/checkout/'));
  assert.deepEqual(
    choose.map(link => link.get('href')),
    ['/pro/checkout/?plan=pro-monthly'],
  );
  const page = text(html);
  assert.ok(page.includes('Choose Monthly'));
  assert.equal(page.split(en.pages.pro.soon).length - 1, 1, 'the other paid plan still says soon');
  assert.ok(!page.includes(en.pages.pro.notOpen));
});

test('every locale\u2019s /pro/ links a plan that can be bought to the checkout of that locale', async () => {
  Object.assign(stub, { down: false, empty: false, available: ['pro-monthly'] });
  for (const locale of locales) {
    const { html } = await get(pathOf(locale, 'pro/'));
    const hrefs = tags(html, 'a')
      .map(link => link.get('href'))
      .filter(href => href?.includes('/pro/checkout/'));
    assert.deepEqual(hrefs, [`${pathOf(locale, 'pro/checkout/')}?plan=pro-monthly`], `${locale}: the purchase link`);
  }
});

test('/pro/ says so when no plan is offered, and when the API cannot be reached, without being cached', async () => {
  Object.assign(stub, { down: false, empty: true, available: [] });
  const empty = await get('/ru/pro/');
  assert.equal(empty.status, 200);
  assert.ok(text(empty.html).includes(ru.pages.pro.empty));

  Object.assign(stub, { down: true, empty: false });
  const down = await get('/pro/');
  assert.equal(down.status, 503);
  assert.equal(down.headers.get('cache-control'), 'no-store');
  assert.ok(text(down.html).includes(en.pages.pro.unavailable));
  assert.deepEqual(cspProblems(down.html, down.headers.get('content-security-policy') ?? undefined), []);
  stub.down = false;
});

test("a server page under no locale, or under the default locale's own prefix, is not found", async () => {
  // Italian is one of Chrome's languages the site lacks; a prefix is the tag in lower case, exactly.
  // The 404 speaks the language of an implemented prefix (/ru/ru/pro/), English otherwise.
  for (const [path, words] of [
    ['/it/pro/', en],
    ['/pt-BR/pro/', en],
    ['/pt_BR/pro/', en],
    ['/en/pro/', en],
    ['/ru/ru/pro/', ru],
  ] as const) {
    const { status, html } = await get(path);
    assert.equal(status, 404, path);
    assert.ok(text(html).includes(words.notFound.message), `${path}: the site's 404 page`);
  }
});

/** A form posted from the site's own page, as a browser would, from client address `from`. */
async function post(path: string, fields: Record<string, string>, from: string, cookie = '', origin = base) {
  const response = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { origin, cookie, 'x-forwarded-for': from, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields),
    redirect: 'manual',
  });
  return {
    status: response.status,
    location: response.headers.get('location'),
    cookies: response.headers.getSetCookie(),
  };
}

test('the sign-in page is personal: never cached, and /pro/ never sets a cookie', async () => {
  for (const locale of locales) {
    const { headers, html } = await get(pathOf(locale, 'sign-in/'));
    assert.equal(headers.get('cache-control'), 'no-store');
    assert.ok(text(html).includes(catalogues[locale].pages.signIn.intro), locale);
    assert.ok(html.includes('action="/auth/sign-in/"'));
  }
  const response = await fetch(`${base}/pro/`, { headers: { cookie: 'sb-127-auth-token=base64-e30' } });
  assert.deepEqual(response.headers.getSetCookie(), []);
});

test('the e-mail form asks Supabase Auth for a mail with a link back and a code, and keeps the address for the code', async () => {
  auth.length = 0;
  const bad = await post('/auth/sign-in/', { step: 'email', email: 'not-an-address', locale: 'en' }, '192.0.2.1');
  assert.equal(bad.location, '/sign-in/?error=email');

  const sent = await post(
    '/auth/sign-in/',
    { step: 'email', email: 'Person@Example.invalid', locale: 'ru', next: '/ru/pro/' },
    '192.0.2.2',
  );
  assert.deepEqual([sent.status, sent.location], [303, '/ru/sign-in/?next=%2Fru%2Fpro%2F']);
  assert.equal(auth.length, 1);
  const [asked] = auth;
  assert.equal(asked.path, '/auth/v1/otp');
  assert.equal(asked.body.email, 'person@example.invalid');
  assert.deepEqual(asked.body.data, { locale: 'ru' });
  assert.ok(asked.body.code_challenge, 'the link is a PKCE one');
  assert.equal(asked.query.get('redirect_to'), `${base}/auth/callback/?locale=ru&next=%2Fru%2Fpro%2F`);
  const pending = sent.cookies.find(c => c.startsWith('devtab-sign-in='));
  assert.ok(pending && /HttpOnly/i.test(pending) && /SameSite=Lax/i.test(pending), pending);
  const verifier = sent.cookies.find(c => /^sb-[^=]+-auth-token-code-verifier=/.test(c));
  assert.ok(verifier && /HttpOnly/i.test(verifier), 'the PKCE verifier stays in this browser');

  const cookie = [pending, verifier].map(c => c!.split(';')[0]).join('; ');
  const waiting = await fetch(`${base}/ru/sign-in/?next=%2Fru%2Fpro%2F`, { headers: { cookie } });
  const page = text(await waiting.text());
  assert.ok(page.includes(ru.pages.signIn.sent.replace('{email}', 'person@example.invalid')), page);
  assert.ok(page.includes(ru.pages.signIn.codeLabel));

  const letters = await post('/auth/sign-in/', { step: 'code', code: 'abc', locale: 'ru' }, '192.0.2.2', cookie);
  assert.equal(letters.location, '/ru/sign-in/?error=code');
  assert.equal(auth.length, 1, 'a code that is not digits never reaches Supabase Auth');
  const wrong = await post('/auth/sign-in/', { step: 'code', code: '123456', locale: 'ru' }, '192.0.2.3', cookie);
  assert.equal(wrong.location, '/ru/sign-in/?error=code');
  assert.deepEqual(
    [auth[1].path, auth[1].body.email, auth[1].body.token, auth[1].body.type],
    ['/auth/v1/verify', 'person@example.invalid', '123456', 'email'],
  );
  const reset = await post('/auth/sign-in/', { step: 'reset', locale: 'en' }, '192.0.2.3', cookie);
  assert.equal(reset.location, '/sign-in/');
  assert.ok(
    reset.cookies.some(c => /^devtab-sign-in=/.test(c) && /Expires=Thu, 01 Jan 1970/i.test(c)),
    'the address is forgotten',
  );
});

test('the forms keep `next` to this site only, refuse other sites and limit attempts per address', async () => {
  const away = await post(
    '/auth/sign-in/',
    { step: 'email', email: 'a@example.invalid', locale: 'en', next: '//elsewhere.example.invalid/' },
    '192.0.2.10',
  );
  assert.equal(away.location, '/sign-in/');
  const forward = await get('/sign-in/?next=https://elsewhere.example.invalid/');
  assert.equal(forward.status, 200, 'not signed in: the page, and no next');
  assert.ok(!forward.html.includes('elsewhere'));

  const crossSite = await post(
    '/auth/sign-in/',
    { step: 'reset' },
    '192.0.2.11',
    '',
    'https://elsewhere.example.invalid',
  );
  assert.equal(crossSite.status, 403);
  const signOut = await post('/auth/signout/', {}, '192.0.2.11', '', 'https://elsewhere.example.invalid');
  assert.equal(signOut.status, 403);

  const attempt = () =>
    post('/auth/sign-in/', { step: 'email', email: 'b@example.invalid', locale: 'en' }, '192.0.2.12');
  for (let n = 0; n < LIMIT; n += 1) assert.equal((await attempt()).location, '/sign-in/');
  assert.equal((await attempt()).location, '/sign-in/?error=rate');
  const other = await post('/auth/sign-in/', { step: 'email', email: 'b@example.invalid', locale: 'en' }, '192.0.2.13');
  assert.equal(other.location, '/sign-in/', 'another address is counted apart');
});

test('a link back without a code, or with one this browser did not ask for, returns to the sign-in page', async () => {
  for (const [path, location] of [
    ['/auth/callback/?locale=ru', '/ru/sign-in/?error=link'],
    ['/auth/callback/?code=00000000-0000-0000-0000-000000000000&next=%2Fpro%2F', '/sign-in/?next=%2Fpro%2F&error=link'],
  ]) {
    const response = await get(path);
    assert.deepEqual([response.status, response.headers.get('location')], [303, location], path);
  }
});

test('/auth/connect/ answers only the site’s own pages, and only for a signed-in person', async () => {
  const post = (headers: Record<string, string>) =>
    fetch(`${base}/auth/connect/`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify({ inst: 'AAAAAAAAAAAAAAAAAAAAAA' }),
      redirect: 'manual',
    });
  const foreign = await post({ origin: 'https://elsewhere.example.invalid' });
  assert.equal(foreign.status, 403);
  const signedOut = await post({ origin: base });
  assert.equal(signedOut.status, 401);
  assert.equal(signedOut.headers.get('cache-control'), 'no-store');
});

/** The cookies a browser keeps from a series of answers, as one `Cookie` header. */
class Jar {
  readonly cookies = new Map<string, string>();
  take(setCookies: string[]): this {
    for (const line of setCookies) {
      const [pair = '', ...attributes] = line.split(';');
      const name = pair.slice(0, pair.indexOf('='));
      const value = pair.slice(pair.indexOf('=') + 1);
      const gone = attributes.some(a => /^\s*(max-age=0|expires=thu, 01 jan 1970)/i.test(a));
      if (gone || value === '') this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
    return this;
  }
  has(name: string | RegExp): boolean {
    return [...this.cookies.keys()].some(key => (typeof name === 'string' ? key === name : name.test(key)));
  }
  get header(): string {
    return [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ');
  }
}

async function page(path: string, cookie = '', at = base) {
  const response = await fetch(`${at}${path}`, { headers: { cookie }, redirect: 'manual' });
  const html = await response.text();
  return { status: response.status, html, text: text(html), location: response.headers.get('location') };
}

const hrefs = (html: string) => tags(html, 'a').map(link => link.get('href') ?? '');
/** The forms of the page's content; the header's (signing out) are left out. */
const actions = (html: string) =>
  tags(html.slice(Math.max(0, html.indexOf('<main'))), 'form').map(form => form.get('action') ?? '');
/** The forms of the header alone. */
const headerActions = (html: string) =>
  tags(html.slice(0, Math.max(0, html.indexOf('</header>'))), 'form').map(form => form.get('action') ?? '');

test('with every method on, the sign-in page offers Google, a password and the e-mail, and links the other pages', async () => {
  for (const locale of locales) {
    const t = catalogues[locale].pages.signIn;
    const next = pathOf(locale, 'pro/');
    const { html, text: words } = await page(`${pathOf(locale, 'sign-in/')}?next=${encodeURIComponent(next)}`);
    const query = new URLSearchParams({ locale, next });
    assert.ok(hrefs(html).includes(`/auth/google/?${query}`), `${locale}: the Google link`);
    assert.deepEqual(actions(html), ['/auth/password/', '/auth/sign-in/'], locale);
    assert.ok(hrefs(html).includes(`${pathOf(locale, 'forgot-password/')}?next=${encodeURIComponent(next)}`));
    assert.ok(hrefs(html).includes(`${pathOf(locale, 'sign-up/')}?next=${encodeURIComponent(next)}`));
    for (const phrase of [t.google, t.passwordLabel, t.forgot, t.intro, t.noAccount]) {
      assert.ok(words.includes(phrase), `${locale}: ${phrase}`);
    }
    // The page's own error words, and none it does not know.
    const wrong = await page(`${pathOf(locale, 'sign-in/')}?error=credentials`);
    assert.ok(wrong.text.includes(t.errorCredentials), locale);
    assert.ok(!(await page(`${pathOf(locale, 'sign-in/')}?error=%3Cb%3E`)).html.includes('role="alert"'));
  }
});

test('a password signs in, and a wrong or unconfirmed one says so without a session', async () => {
  auth.length = 0;
  const wrong = await post(
    '/auth/password/',
    { step: 'sign-in', email: stubAuth.email, password: 'wrong', locale: 'en' },
    '198.51.100.1',
  );
  assert.deepEqual([wrong.status, wrong.location], [303, '/sign-in/?error=credentials']);
  assert.ok(!wrong.cookies.some(c => c.startsWith('sb-')), 'no session');
  const [asked] = auth;
  assert.deepEqual(
    [asked.method, asked.path, asked.query.get('grant_type'), asked.body.email, asked.body.password],
    ['POST', '/auth/v1/token', 'password', stubAuth.email, 'wrong'],
  );
  const waiting = await post(
    '/auth/password/',
    { step: 'sign-in', email: stubAuth.unconfirmed, password: 'anything', locale: 'ru' },
    '198.51.100.1',
  );
  assert.equal(waiting.location, '/ru/sign-in/?error=unconfirmed');
  const bad = await post(
    '/auth/password/',
    { step: 'sign-in', email: 'nope', password: 'x', locale: 'en' },
    '198.51.100.2',
  );
  assert.equal(bad.location, '/sign-in/?error=email');

  const right = await post(
    '/auth/password/',
    { step: 'sign-in', email: 'Person@Example.invalid', password: stubAuth.password, locale: 'ru', next: '/ru/pro/' },
    '198.51.100.2',
  );
  assert.deepEqual([right.status, right.location], [303, '/ru/pro/']);
  const jar = new Jar().take(right.cookies);
  assert.ok(jar.has(/^sb-127-auth-token(\.\d+)?$/), 'the session');
  assert.ok(right.cookies.filter(c => c.startsWith('sb-')).every(c => /HttpOnly/i.test(c)));
  const signedIn = await page('/ru/sign-in/', jar.header);
  assert.ok(signedIn.text.includes(ru.pages.signIn.signedIn.replace('{email}', stubAuth.email)), signedIn.text);
  const out = await post('/auth/signout/', { locale: 'ru' }, '198.51.100.2', jar.header);
  assert.equal(out.location, '/ru/sign-in/');
  assert.ok(new Jar().take(right.cookies).take(out.cookies).cookies.size === 0, 'signed out: no cookie left');
});

test('signing up checks the passwords, asks Supabase Auth to confirm the address, and waits for the code', async () => {
  auth.length = 0;
  const fields = { step: 'sign-up', email: 'New@Example.invalid', locale: 'ru', next: '/ru/pro/' };
  const mismatch = await post(
    '/auth/password/',
    { ...fields, password: 'one two', confirm: 'two one' },
    '198.51.100.3',
  );
  assert.equal(mismatch.location, '/ru/sign-up/?next=%2Fru%2Fpro%2F&error=password-mismatch');
  const long = 'x'.repeat(73);
  const tooLong = await post('/auth/password/', { ...fields, password: long, confirm: long }, '198.51.100.3');
  assert.equal(tooLong.location, '/ru/sign-up/?next=%2Fru%2Fpro%2F&error=password-long');
  assert.equal(auth.length, 0, 'never reaches Supabase Auth');
  const weak = await post('/auth/password/', { ...fields, password: 'short', confirm: 'short' }, '198.51.100.3');
  assert.equal(weak.location, '/ru/sign-up/?next=%2Fru%2Fpro%2F&error=password-weak');
  const wording = await page(`/ru/sign-up/?error=password-weak`);
  assert.ok(wording.text.includes(ru.pages.signIn.errorPasswordWeak));

  const made = await post(
    '/auth/password/',
    { ...fields, password: 'a long one', confirm: 'a long one' },
    '198.51.100.4',
  );
  assert.deepEqual([made.status, made.location], [303, '/ru/sign-in/?next=%2Fru%2Fpro%2F']);
  const asked = auth.at(-1)!;
  assert.equal(asked.path, '/auth/v1/signup');
  assert.deepEqual(
    [asked.body.email, asked.body.password, asked.body.data],
    ['new@example.invalid', 'a long one', { locale: 'ru' }],
  );
  assert.ok(asked.body.code_challenge, "the mail's link is a PKCE one");
  assert.equal(asked.query.get('redirect_to'), `${base}/auth/callback/?locale=ru&next=%2Fru%2Fpro%2F`);
  const jar = new Jar().take(made.cookies);
  assert.ok(
    jar.has('devtab-sign-in') && jar.has(/code-verifier$/),
    'the address waits for the code, the verifier for the link',
  );
  const waiting = await page('/ru/sign-in/?next=%2Fru%2Fpro%2F', jar.header);
  assert.ok(waiting.text.includes(ru.pages.signIn.sent.replace('{email}', 'new@example.invalid')), waiting.text);
  assert.ok(waiting.text.includes(ru.pages.signIn.codeLabel));
});

test('a forgotten password: the mail, its code, the new password, only in the session the reset started', async () => {
  auth.length = 0;
  const bad = await post('/auth/password/', { step: 'forgot', email: 'nope', locale: 'en' }, '198.51.100.5');
  assert.equal(bad.location, '/forgot-password/?error=email');
  const sent = await post('/auth/password/', { step: 'forgot', email: stubAuth.email, locale: 'en' }, '198.51.100.5');
  assert.deepEqual([sent.status, sent.location], [303, '/forgot-password/']);
  const asked = auth.at(-1)!;
  assert.deepEqual([asked.path, asked.body.email], ['/auth/v1/recover', stubAuth.email]);
  assert.ok(asked.body.code_challenge);
  assert.equal(asked.query.get('redirect_to'), `${base}/auth/callback/?locale=en&via=recovery`);
  const jar = new Jar().take(sent.cookies);
  assert.ok(jar.has('devtab-reset-address'));
  const waiting = await page('/forgot-password/', jar.header);
  assert.ok(waiting.text.includes(en.pages.forgotPassword.sent.replace('{email}', stubAuth.email)));
  assert.deepEqual(actions(waiting.html), ['/auth/password/', '/auth/password/']);

  const wrong = await post(
    '/auth/password/',
    { step: 'code', code: '111111', locale: 'en' },
    '198.51.100.5',
    jar.header,
  );
  assert.equal(wrong.location, '/forgot-password/?error=code');
  const right = await post(
    '/auth/password/',
    { step: 'code', code: stubAuth.resetCode, locale: 'en' },
    '198.51.100.6',
    jar.header,
  );
  assert.deepEqual([right.status, right.location], [303, '/reset-password/']);
  jar.take(right.cookies);
  assert.ok(!jar.has('devtab-reset-address'), 'the address is forgotten');
  assert.equal(jar.cookies.get('devtab-reset'), stubAuth.sessionId, 'the reset is bound to its session');
  assert.ok(jar.has(/^sb-127-auth-token(\.\d+)?$/));

  const form = await page('/reset-password/', jar.header);
  assert.ok(form.text.includes(en.pages.resetPassword.intro.replace('{email}', stubAuth.email)), form.text);
  assert.deepEqual(actions(form.html), ['/auth/password/']);
  // The same session without the mark: no form.
  const session = [...jar.cookies]
    .filter(([name]) => name.startsWith('sb-'))
    .map(([n, v]) => `${n}=${v}`)
    .join('; ');
  const unmarked = await page('/reset-password/', session);
  assert.ok(unmarked.text.includes(en.pages.resetPassword.expired));
  assert.deepEqual(actions(unmarked.html), []);
  const refused = await post(
    '/auth/password/',
    { step: 'update', password: 'p1', confirm: 'p1', locale: 'en' },
    '198.51.100.7',
    session,
  );
  assert.equal(refused.location, '/reset-password/');

  const update = (password: string, confirm = password) =>
    post('/auth/password/', { step: 'update', password, confirm, locale: 'en' }, '198.51.100.8', jar.header);
  assert.equal((await update('new one', 'other')).location, '/reset-password/?error=password-mismatch');
  assert.equal((await update(stubAuth.password)).location, '/reset-password/?error=password-same');
  const saved = await update('a new password');
  assert.deepEqual([saved.status, saved.location], [303, '/sign-in/?notice=password']);
  assert.deepEqual(
    [auth.at(-1)!.method, auth.at(-1)!.path, auth.at(-1)!.body.password],
    ['PUT', '/auth/v1/user', 'a new password'],
  );
  jar.take(saved.cookies);
  assert.ok(!jar.has('devtab-reset'), 'the mark is gone');
  const notice = await page('/sign-in/?notice=password', jar.header);
  assert.ok(notice.text.includes(en.pages.signIn.passwordChanged));
});

test("a reset mail's link comes back through the callback to the new password, and fails to the reset page", async () => {
  const sent = await post(
    '/auth/password/',
    { step: 'forgot', email: stubAuth.email, locale: 'ru', next: '/ru/pro/' },
    '198.51.100.9',
  );
  const jar = new Jar().take(sent.cookies);
  const back = await page(
    `/auth/callback/?code=${stubAuth.goodCode}&locale=ru&next=%2Fru%2Fpro%2F&via=recovery`,
    jar.header,
  );
  assert.deepEqual([back.status, back.location], [303, '/ru/reset-password/?next=%2Fru%2Fpro%2F']);
  const response = await fetch(`${base}/auth/callback/?code=${stubAuth.goodCode}&locale=ru&via=recovery`, {
    headers: { cookie: jar.header },
    redirect: 'manual',
  });
  jar.take(response.headers.getSetCookie());
  assert.equal(jar.cookies.get('devtab-reset'), stubAuth.sessionId);

  const elsewhere = await page(`/auth/callback/?code=${stubAuth.goodCode}&locale=ru&via=recovery`);
  assert.equal(elsewhere.location, '/ru/forgot-password/?error=link', 'no verifier in another browser');
  const google = await page('/auth/callback/?error=access_denied&locale=en&next=%2Fpro%2F&via=google');
  assert.equal(google.location, '/sign-in/?next=%2Fpro%2F&error=google');
});

test('Google starts at Supabase Auth with a PKCE verifier in this browser, only from the site itself', async () => {
  const start = (query: string, site?: string, from = '198.51.100.10') =>
    fetch(`${base}/auth/google/?${query}`, {
      headers: { 'x-forwarded-for': from, ...(site ? { 'sec-fetch-site': site } : {}) },
      redirect: 'manual',
    });
  const response = await start('locale=ru&next=%2Fru%2Fpro%2F', 'same-origin');
  assert.equal(response.status, 303);
  const location = new URL(response.headers.get('location') ?? '');
  assert.equal(`${location.origin}${location.pathname}`, `${apiBase}/auth/v1/authorize`);
  assert.equal(location.searchParams.get('provider'), 'google');
  assert.equal(
    location.searchParams.get('redirect_to'),
    `${base}/auth/callback/?locale=ru&next=%2Fru%2Fpro%2F&via=google`,
  );
  assert.ok(location.searchParams.get('code_challenge'));
  assert.equal(location.searchParams.get('skip_http_redirect'), null);
  const verifier = response.headers.getSetCookie().find(c => /^sb-[^=]+-auth-token-code-verifier=/.test(c));
  assert.ok(verifier && /HttpOnly/i.test(verifier), 'the verifier stays in this browser');

  const away = await start('locale=en&next=%2F%2Felsewhere.example.invalid%2F');
  assert.ok(!new URL(away.headers.get('location') ?? '').searchParams.get('redirect_to')?.includes('elsewhere'));
  for (const site of ['cross-site', 'same-site']) {
    const foreign = await start('locale=ru&next=%2Fru%2Fpro%2F', site);
    assert.deepEqual(
      [foreign.status, foreign.headers.get('location')],
      [303, '/ru/sign-in/?next=%2Fru%2Fpro%2F'],
      site,
    );
    assert.deepEqual(foreign.headers.getSetCookie(), [], `${site}: nothing started`);
  }
  for (let n = 0; n < LIMIT; n += 1) await start('locale=en', 'none', '198.51.100.11');
  assert.equal((await start('locale=en', 'none', '198.51.100.11')).headers.get('location'), '/sign-in/?error=rate');
});

test('the password forms refuse other sites and count attempts with the other forms', async () => {
  const crossSite = await post(
    '/auth/password/',
    { step: 'sign-in', email: stubAuth.email, password: 'x' },
    '198.51.100.12',
    '',
    'https://elsewhere.example.invalid',
  );
  assert.equal(crossSite.status, 403);
  const from = '198.51.100.13';
  await post('/auth/sign-in/', { step: 'email', email: 'c@example.invalid', locale: 'en' }, from);
  for (let n = 1; n < LIMIT; n += 1) {
    await post('/auth/password/', { step: 'forgot', email: 'c@example.invalid', locale: 'en' }, from);
  }
  const over = await post(
    '/auth/password/',
    { step: 'sign-in', email: 'c@example.invalid', password: 'x', locale: 'en' },
    from,
  );
  assert.equal(over.location, '/sign-in/?error=rate');
});

test('a method that is off is not offered, and its pages and endpoints are not found', async () => {
  // DEVTAB_SIGN_IN_METHODS unset: the e-mail alone.
  const emailOnly = await startSite();
  const signIn = await page('/sign-in/', '', emailOnly);
  assert.deepEqual(actions(signIn.html), ['/auth/sign-in/']);
  // The header's "Add to Chrome" leads to chromewebstore.google.com, which is no sign-in method.
  assert.ok(
    !hrefs(signIn.html).some(
      href => !(storeUrl && href.startsWith(`${storeUrl}?`)) && /google|sign-up|forgot/.test(href),
    ),
    'no other method',
  );
  for (const [path, catalogue] of [
    ['/sign-up/', en],
    ['/ru/forgot-password/', ru],
    ['/reset-password/', en],
  ] as const) {
    const { status, text: words } = await page(path, '', emailOnly);
    assert.equal(status, 404, path);
    assert.ok(words.includes(catalogue.notFound.message), `${path}: the site's 404 page`);
  }
  const google = await fetch(`${emailOnly}/auth/google/?locale=en`, { redirect: 'manual' });
  assert.equal(google.status, 404);
  const password = await fetch(`${emailOnly}/auth/password/`, {
    method: 'POST',
    headers: { origin: emailOnly, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ step: 'sign-in', email: stubAuth.email, password: stubAuth.password }),
    redirect: 'manual',
  });
  assert.equal(password.status, 404);

  // A password alone: no e-mail form, but the code of a sign-up's confirmation still works.
  const passwordOnly = await startSite('password');
  const page_ = await page('/sign-in/', '', passwordOnly);
  assert.deepEqual(actions(page_.html), ['/auth/password/']);
  assert.ok(!page_.text.includes(en.pages.signIn.intro));
  const form = (fields: Record<string, string>) =>
    fetch(`${passwordOnly}/auth/sign-in/`, {
      method: 'POST',
      headers: {
        origin: passwordOnly,
        cookie: 'devtab-sign-in=new%40example.invalid',
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(fields),
      redirect: 'manual',
    });
  assert.equal((await form({ step: 'email', email: 'd@example.invalid' })).status, 404);
  const code = await form({ step: 'code', code: '123456' });
  assert.deepEqual([code.status, code.headers.get('location')], [303, '/sign-in/?error=code']);

  // Nothing known: no way to sign in, and the page says so.
  const none = await startSite('carrier-pigeon');
  const nothing = await page('/sign-in/', '', none);
  assert.deepEqual(actions(nothing.html), []);
  assert.ok(nothing.text.includes(en.pages.signIn.unavailable));
});

/** The `<meta http-equiv="refresh">` target of a page, if any. */
const refreshOf = (html: string) =>
  tags(html, 'meta')
    .find(meta => meta.get('http-equiv') === 'refresh')
    ?.get('content')
    ?.replace(/^0;url=/, '')
    .replace(/&amp;/g, '&');

/** A signed-in browser's cookies, by the stub's password. */
async function signedInJar(from: string): Promise<Jar> {
  const signedIn = await post(
    '/auth/password/',
    { step: 'sign-in', email: stubAuth.email, password: stubAuth.password, locale: 'en' },
    from,
  );
  return new Jar().take(signedIn.cookies);
}

test('with DEVTAB_STRIPE_CHECKOUT_UI=embedded, /pro/ and /pro/checkout/ carry the modal and allow Stripe’s hosts, and no other page does', async () => {
  const embedded = await startSite('email,password,google', {
    DEVTAB_GUEST_CHECKOUT: 'true',
    DEVTAB_STRIPE_CHECKOUT_UI: 'embedded',
  });
  for (const path of ['/pro/', '/pro/checkout/?plan=pro-monthly']) {
    const response = await fetch(`${embedded}${path}`);
    const html = await response.text();
    assert.ok(html.includes('id="embedded-checkout"'), `${path}: the modal`);
    const found = directives(response.headers.get('content-security-policy') ?? metaPolicy(html) ?? '');
    assert.ok(found.get('script-src')?.includes("'self'"), `${path}: the site's own scripts`);
    for (const host of STRIPE_CSP.script) assert.ok(found.get('script-src')?.includes(host), `${path}: script ${host}`);
    assert.deepEqual(
      found.get('frame-src'),
      ["'self'", ...CLOUDFLARE_CSP.frame, ...STRIPE_CSP.frame],
      `${path}: frames`,
    );
    assert.deepEqual(
      found.get('connect-src'),
      ["'self'", ...(analytics() ? GA_HOSTS.connect : []), ...CLOUDFLARE_CSP.connect, ...STRIPE_CSP.connect],
      `${path}: calls`,
    );
    assert.deepEqual(
      found.get('img-src'),
      ["'self'", ...(analytics() ? GA_HOSTS.img : []), new URL(PROMO_HOST!).origin, ...STRIPE_CSP.img],
      `${path}: pictures`,
    );
    assert.equal(found.get('default-src')?.join(' '), "'self'");
    assert.equal(found.get('form-action')?.join(' '), "'self'", `${path}: forms still post only to the site`);
  }
  for (const path of ['/', '/pro/thanks/', '/sign-in/']) {
    const html = await (await fetch(`${embedded}${path}`)).text();
    assert.ok(!html.includes('stripe.com'), `${path}: nothing of Stripe`);
  }
  const plain = await (await fetch(`${base}/pro/checkout/?plan=pro-monthly`)).text();
  assert.ok(!plain.includes('embedded-checkout') && !plain.includes('stripe.com'), 'without the setting, no modal');
});

test('/pro/checkout/ answers the modal’s script in JSON and lets the API choose the page or the form', async () => {
  checkouts.guestApi = 'on';
  checkouts.asked.length = 0;
  const ask = (fields: Record<string, string>) =>
    fetch(`${base}/pro/checkout/`, {
      method: 'POST',
      headers: { origin: base, accept: 'application/json', 'x-forwarded-for': '203.0.113.77' },
      body: (() => {
        const form = new FormData();
        for (const [name, value] of Object.entries(fields)) form.set(name, value);
        return form;
      })(),
      redirect: 'manual',
    });
  const started = await ask({ as: 'guest', plan: 'pro-monthly' });
  assert.equal(started.status, 201);
  assert.equal(started.headers.get('content-type'), 'application/json');
  assert.deepEqual(await started.json(), { redirect: PAY_URL }, 'the API gave Stripe’s page: the script goes there');
  assert.deepEqual(checkouts.asked, [
    { method: 'POST', path: '/internal/checkouts/guest', body: { plan: 'pro-monthly', locale: 'en' }, bearer: '' },
  ]);
  const kept = started.headers.getSetCookie().find(c => c.startsWith('devtab-checkout='));
  assert.ok(kept && /HttpOnly/i.test(kept), 'the secret goes into the cookie as with the form');

  const refused = await ask({ as: 'guest', plan: 'pro-monthly', members: '0' });
  assert.equal(refused.status, 400);
  assert.ok(String(((await refused.json()) as { error?: unknown }).error).length > 0, 'the message for the modal');
});

test('/pro/checkout/ sells a plan without an account and keeps the checkout’s secret in this browser', async () => {
  Object.assign(stub, { down: false, empty: false, available: ['pro-monthly'], team: false });
  checkouts.guestApi = 'on';
  const t = en.pages.checkout;
  const offer = await page('/pro/checkout/?plan=pro-monthly');
  assert.equal(offer.status, 200);
  assert.ok(offer.text.includes('Monthly') && offer.text.includes(t.guestNote), offer.text);
  assert.deepEqual(actions(offer.html), ['/pro/checkout/']);
  const as = tags(offer.html, 'input').find(input => input.get('name') === 'as');
  assert.equal(as?.get('value'), 'guest');
  const next = encodeURIComponent('/pro/checkout/?plan=pro-monthly');
  assert.ok(hrefs(offer.html).includes(`/sign-in/?next=${next}`), 'or sign in first, and back');

  checkouts.asked.length = 0;
  const response = await fetch(`${base}/ru/pro/checkout/`, {
    method: 'POST',
    headers: { origin: base, 'x-forwarded-for': '203.0.113.1', 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ as: 'guest', plan: 'pro-monthly' }),
    redirect: 'manual',
  });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.equal(refreshOf(html), PAY_URL, 'on to the provider’s page, not by a redirect of the form');
  assert.ok(hrefs(html).includes(PAY_URL));
  assert.ok(text(html).includes(ru.pages.checkout.continueNote));
  assert.deepEqual(cspProblems(html, response.headers.get('content-security-policy') ?? undefined), []);
  assert.deepEqual(checkouts.asked, [
    {
      method: 'POST',
      path: '/internal/checkouts/guest',
      body: { plan: 'pro-monthly', locale: 'ru', ui: 'hosted' },
      bearer: '',
    },
  ]);
  const kept = response.headers.getSetCookie().find(c => c.startsWith('devtab-checkout='));
  assert.ok(kept && /HttpOnly/i.test(kept) && /SameSite=Lax/i.test(kept), kept);
  assert.equal(new Jar().take([kept]).cookies.get('devtab-checkout'), `${GUEST_CHECKOUT}.${CLAIM}`);
  assert.ok(!html.includes(CLAIM), 'the secret is never in the page');

  // A plan not for sale, another site, too many attempts.
  const gone = await page('/pro/checkout/?plan=pro-annual');
  assert.ok(gone.text.includes(t.notForSale));
  assert.deepEqual(actions(gone.html), []);
  const foreign = await post(
    '/pro/checkout/',
    { as: 'guest', plan: 'pro-monthly' },
    '203.0.113.2',
    '',
    'https://elsewhere.example.invalid',
  );
  assert.equal(foreign.status, 403);
  const from = '203.0.113.3';
  for (let n = 0; n < LIMIT; n += 1) await post('/pro/checkout/', { as: 'guest', plan: 'pro-monthly' }, from);
  const over = await fetch(`${base}/pro/checkout/`, {
    method: 'POST',
    headers: { origin: base, 'x-forwarded-for': from, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ as: 'guest', plan: 'pro-monthly' }),
  });
  assert.ok(text(await over.text()).includes(en.pages.signIn.errorRate), 'counted like signing in');
});

test('/pro/checkout/ asks a team’s size, and says so when the API refuses a guest', async () => {
  Object.assign(stub, { down: false, empty: false, available: [], team: true });
  const t = en.pages.checkout;
  const offer = await page('/pro/checkout/?plan=team-monthly');
  const members = tags(offer.html, 'input').find(input => input.get('name') === 'members');
  assert.deepEqual([members?.get('min'), members?.get('value')], ['2', '2']);
  checkouts.asked.length = 0;
  const post_ = (fields: Record<string, string>, from: string) =>
    fetch(`${base}/pro/checkout/`, {
      method: 'POST',
      headers: { origin: base, 'x-forwarded-for': from, 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(fields),
    }).then(async r => text(await r.text()));
  await post_({ as: 'guest', plan: 'team-monthly', members: '3' }, '203.0.113.20');
  assert.deepEqual(checkouts.asked.at(-1)?.body, { plan: 'team-monthly', locale: 'en', members: 3, ui: 'hosted' });
  const wrong = await post_({ as: 'guest', plan: 'team-monthly', members: '0' }, '203.0.113.21');
  assert.ok(wrong.includes(fill(t.errorMembers, { min: '2' })), wrong);
  assert.equal(checkouts.asked.length, 1, 'a wrong size never reaches the API');

  checkouts.guestApi = 'off';
  const refused = await post_({ as: 'guest', plan: 'team-monthly', members: '2' }, '203.0.113.22');
  assert.ok(refused.includes(t.errorGuestOff), refused);
  checkouts.guestApi = 'on';
  stub.team = false;
});

test('/pro/checkout/ buys for a signed-in person’s account', async () => {
  Object.assign(stub, { down: false, empty: false, available: ['pro-monthly'], team: false });
  const jar = await signedInJar('203.0.113.30');
  const offer = await page('/pro/checkout/?plan=pro-monthly', jar.header);
  assert.ok(offer.text.includes(fill(en.pages.checkout.signedInAs, { email: stubAuth.email })), offer.text);
  // "Not you? Sign out" before paying, back here through signing in.
  assert.ok(offer.text.includes(en.pages.checkout.notYou));
  assert.deepEqual(actions(offer.html), ['/auth/signout/', '/pro/checkout/']);
  const next = tags(offer.html, 'input').find(input => input.get('name') === 'next');
  assert.ok(next?.get('value')?.includes(encodeURIComponent('/pro/checkout/?plan=pro-monthly')), next?.get('value'));
  const as = tags(offer.html, 'input').find(input => input.get('name') === 'as');
  assert.equal(as?.get('value'), 'account');
  assert.ok(!offer.text.includes(en.pages.checkout.payGuest));
  checkouts.asked.length = 0;
  const response = await fetch(`${base}/pro/checkout/`, {
    method: 'POST',
    headers: {
      origin: base,
      cookie: jar.header,
      'x-forwarded-for': '203.0.113.31',
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ as: 'account', plan: 'pro-monthly' }),
  });
  assert.equal(refreshOf(await response.text()), PAY_URL);
  assert.deepEqual(checkouts.asked, [
    {
      method: 'POST',
      path: '/internal/checkouts',
      body: { plan: 'pro-monthly', locale: 'en', ui: 'hosted' },
      bearer: stubToken,
    },
  ]);
  assert.ok(!response.headers.getSetCookie().some(c => c.startsWith('devtab-checkout=')));
});

test('without guest checkout, /pro/checkout/ asks to sign in and refuses a guest’s form', async () => {
  Object.assign(stub, { down: false, empty: false, available: ['pro-monthly'], team: false });
  const accountsOnly = await startSite('email,password');
  const offer = await page('/pro/checkout/?plan=pro-monthly', '', accountsOnly);
  assert.deepEqual(actions(offer.html), [], 'no form to buy without an account');
  assert.ok(offer.text.includes(en.pages.checkout.signInFirst));
  const next = encodeURIComponent('/pro/checkout/?plan=pro-monthly');
  assert.ok(hrefs(offer.html).includes(`/sign-in/?next=${next}`));
  const refused = await fetch(`${accountsOnly}/pro/checkout/`, {
    method: 'POST',
    headers: { origin: accountsOnly, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ as: 'guest', plan: 'pro-monthly' }),
    redirect: 'manual',
  });
  assert.equal(refused.status, 404);
});

test('/pro/thanks/ shows a guest checkout to the browser that started it, and only to it', async () => {
  const t = en.pages.thanks;
  const cookie = `devtab-checkout=${GUEST_CHECKOUT}.${CLAIM}`;
  const path = `/pro/thanks/?ref=${GUEST_CHECKOUT}`;
  const elsewhere = await page(path);
  assert.ok(elsewhere.text.includes(t.nothing), 'another browser sees nothing');
  const otherCheckout = await page(`/pro/thanks/?ref=${PERSON_CHECKOUT}`, cookie);
  assert.ok(otherCheckout.text.includes(t.nothing));

  checkouts.guestState = { status: 'open', key: null, key_hint: null, account: null };
  const open = await page(path, cookie);
  assert.ok(open.text.includes(t.open) && open.text.includes(t.openGuest), open.text);
  assert.ok(hrefs(open.html).includes(path), 'reload to ask again');

  checkouts.guestState = {
    status: 'completed',
    key: 'DTD-AAAA-BBBB-CCCC-DDDD-EEEE',
    key_hint: 'EEEE',
    account: 'invited',
  };
  const done = await page(path, cookie);
  assert.ok(done.text.includes('DTD-AAAA-BBBB-CCCC-DDDD-EEEE') && done.text.includes(t.invited), done.text);
  assert.ok(!hrefs(done.html).includes('/pro/connect/'), 'connecting needs the account');

  checkouts.guestState = { status: 'completed', key: null, key_hint: 'EEEE', account: 'existing' };
  const existing = await page(`/ru/pro/thanks/?ref=${GUEST_CHECKOUT}`, cookie);
  assert.ok(existing.text.includes(ru.pages.thanks.existing), existing.text);
  assert.ok(existing.text.includes(fill(ru.pages.thanks.keyHint, { hint: 'EEEE' })));
  assert.ok(hrefs(existing.html).includes(`/ru/sign-in/?next=${encodeURIComponent(`/ru${path}`)}`));
});

test('an invite’s link signs the buyer in and lands on the purchase, with a password offered but not asked', async () => {
  auth.length = 0;
  const response = await fetch(`${base}/auth/callback/?token_hash=${stubAuth.inviteHash}&type=invite&locale=en`, {
    redirect: 'manual',
  });
  assert.equal(response.status, 303);
  assert.equal(
    response.headers.get('location'),
    `/ru/pro/thanks/?ref=${PERSON_CHECKOUT}`,
    'the account’s purchase, in its language: the callback decides, not the link',
  );
  const asked = auth.at(-1)!;
  assert.deepEqual(
    [asked.path, asked.body.type, asked.body.token_hash],
    ['/auth/v1/verify', 'invite', stubAuth.inviteHash],
  );
  const jar = new Jar().take(response.headers.getSetCookie());
  assert.ok(jar.has(/^sb-127-auth-token(\.\d+)?$/), 'signed in');
  assert.equal(jar.cookies.get('devtab-reset'), stubAuth.sessionId, 'this session may set a password');

  checkouts.personState = { status: 'completed', key: null, key_hint: 'ABCD' };
  const landing = await page(`/ru/pro/thanks/?ref=${PERSON_CHECKOUT}`, jar.header);
  const t = ru.pages.thanks;
  assert.ok(landing.text.includes(t.done) && landing.text.includes(fill(t.keyHint, { hint: 'ABCD' })), landing.text);
  assert.ok(hrefs(landing.html).includes('/ru/pro/connect/'));
  const next = encodeURIComponent(`/ru/pro/thanks/?ref=${PERSON_CHECKOUT}`);
  assert.ok(hrefs(landing.html).includes(`/ru/reset-password/?next=${next}`), 'a password, if wanted');

  // Signed in otherwise (no invite): no password offered.
  const plain = await signedInJar('203.0.113.40');
  const other = await page(`/pro/thanks/?ref=${PERSON_CHECKOUT}`, plain.header);
  assert.ok(hrefs(other.html).includes('/pro/connect/'));
  assert.ok(!hrefs(other.html).some(href => href.startsWith('/reset-password/')));

  const noPurchase = await page(`/auth/callback/?token_hash=${stubAuth.plainInviteHash}&type=invite&locale=ru`);
  assert.equal(noPurchase.location, '/ru/sign-in/');
  const used = await page('/auth/callback/?token_hash=0000000000000000000000000000&type=invite&locale=ru');
  assert.equal(used.location, '/ru/sign-in/?error=invite');
  const wording = await page('/ru/sign-in/?error=invite');
  assert.ok(wording.text.includes(ru.pages.signIn.errorInvite));
});

test('/pro/ offers the trial when there is one, and /pro/trial/ asks to sign in first', async () => {
  Object.assign(stub, { down: false, empty: false, available: [], team: false, trialDays: 7 });
  const offered = await page('/ru/pro/');
  assert.ok(offered.text.includes(fill(ru.pages.pro.trial, { days: '7' })), offered.text);
  assert.ok(hrefs(offered.html).includes('/ru/pro/trial/'));
  const signedOut = await page('/ru/pro/trial/');
  assert.ok(signedOut.text.includes(fill(ru.pages.trial.intro, { days: '7' })));
  assert.deepEqual(actions(signedOut.html), [], 'no form without an account');
  assert.ok(hrefs(signedOut.html).includes(`/ru/sign-in/?next=${encodeURIComponent('/ru/pro/trial/')}`));

  stub.trialDays = null;
  const none = await page('/pro/');
  assert.ok(!hrefs(none.html).includes('/pro/trial/'), 'no trial, no offer');
  const off = await page('/pro/trial/');
  assert.ok(off.text.includes(en.pages.trial.off));
});

test('/pro/trial/ starts a signed-in person’s trial and shows its key once, or says why not', async () => {
  Object.assign(stub, { down: false, empty: false, available: [], team: false, trialDays: 7, trial: 'started' });
  stub.trialAsked.length = 0;
  const jar = await signedInJar('203.0.113.50');
  const offer = await page('/pro/trial/', jar.header);
  assert.deepEqual(actions(offer.html), ['/pro/trial/']);
  const start = (from: string) =>
    fetch(`${base}/pro/trial/`, {
      method: 'POST',
      headers: {
        origin: base,
        cookie: jar.header,
        'x-forwarded-for': from,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({}),
    }).then(async r => text(await r.text()));
  const started = await start('203.0.113.51');
  assert.ok(
    started.includes('DTD-TRIA-LKEY-AAAA-BBBB-CCCC') && started.includes(en.pages.trial.startedHeading),
    started,
  );
  assert.ok(started.includes('December 6, 2026'), 'its end, in the page’s language');
  assert.deepEqual(stub.trialAsked, [{ body: { locale: 'en' }, bearer: stubToken }]);

  stub.trial = 'trial-used';
  assert.ok((await start('203.0.113.52')).includes(en.pages.trial.errorUsed));
  stub.trial = 'trial-not-eligible';
  assert.ok((await start('203.0.113.53')).includes(en.pages.trial.errorNotEligible));
  const foreign = await post('/pro/trial/', {}, '203.0.113.54', jar.header, 'https://elsewhere.example.invalid');
  assert.equal(foreign.status, 403);
  Object.assign(stub, { trialDays: null, trial: 'started' });
});

test('/pro/manage/ lists a signed-in person’s licences and opens the portal of a subscription only', async () => {
  Object.assign(stub, { down: false, empty: false, available: [], team: false, trialDays: null, portal: 'open' });
  stub.licences = [SUBSCRIPTION, LIFETIME];
  stub.portalAsked.length = 0;
  const jar = await signedInJar('203.0.113.60');
  const listed = await page('/pro/manage/', jar.header);
  assert.equal(listed.status, 200);
  assert.ok(listed.text.includes(fill(en.pages.manage.renews, { date: 'January 7, 2027' })), listed.text);
  assert.ok(listed.text.includes(fill(en.pages.manage.key, { hint: 'WXYZ' })));
  assert.ok(listed.text.includes(fill(en.pages.manage.key, { hint: 'LIFE' })));
  assert.ok(listed.text.includes(en.pages.manage.lifetimeNote), 'a lifetime licence says why it has no portal');
  assert.deepEqual(actions(listed.html), ['/pro/manage/'], 'one portal form: the subscription’s');
  // The header knows the person: their address, their licences and signing out (twice: bar and menu).
  assert.deepEqual(headerActions(listed.html), ['/auth/signout/', '/auth/signout/']);
  assert.ok(!listed.html.slice(0, listed.html.indexOf('</header>')).includes('href="/sign-in/"'), 'no "Sign in"');
  const lids = tags(listed.html, 'input')
    .filter(input => input.get('name') === 'lid')
    .map(input => input.get('value'));
  assert.deepEqual(lids, [SUBSCRIPTION.lid]);

  const open = await fetch(`${base}/ru/pro/manage/`, {
    method: 'POST',
    headers: { origin: base, cookie: jar.header, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ lid: SUBSCRIPTION.lid }),
  });
  assert.equal(open.headers.get('cache-control'), 'no-store');
  assert.equal(refreshOf(await open.text()), PORTAL_URL);
  assert.deepEqual(stub.portalAsked, [{ body: { lid: SUBSCRIPTION.lid, locale: 'ru' }, bearer: stubToken }]);

  const submit = (lid: string) =>
    fetch(`${base}/pro/manage/`, {
      method: 'POST',
      headers: { origin: base, cookie: jar.header, 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ lid }),
    }).then(r => r.text());
  stub.portal = 'no-provider';
  const refused = await submit(LIFETIME.lid);
  assert.ok(text(refused).includes(en.pages.manage.errorNoProvider));
  stub.portal = 'down';
  const down = await submit(SUBSCRIPTION.lid);
  assert.ok(text(down).includes(en.pages.manage.errorUnavailable));
  const foreign = await post(
    '/pro/manage/',
    { lid: SUBSCRIPTION.lid },
    '203.0.113.63',
    jar.header,
    'https://elsewhere.example.invalid',
  );
  assert.equal(foreign.status, 403);

  stub.licences = [];
  const none = await page('/pro/manage/', jar.header);
  assert.ok(none.text.includes(en.pages.manage.none), none.text);
  assert.ok(hrefs(none.html).includes('/pro/'));
  Object.assign(stub, { portal: 'open' });
});

test('a paid plan is switched and not bought on top: /pro/, /pro/manage/?plan= and /pro/checkout/', async () => {
  const jar = await signedInJar('203.0.113.44');
  Object.assign(stub, {
    down: false,
    empty: false,
    available: ['pro-monthly', 'pro-annual'],
    team: false,
    lifetime: true,
    licences: [SUBSCRIPTION],
  });
  const t = en.pages.manage;
  const switchTo = (name: string) => fill(en.pages.pro.switch, { name });

  // The cards: theirs, and a switch to each of the others.
  const cards = await page('/pro/', jar.header);
  assert.ok(cards.text.includes(en.pages.pro.current), cards.text);
  assert.ok(cards.text.includes(switchTo('Annually')) && cards.text.includes(switchTo('Lifetime')));
  assert.ok(!cards.text.includes(switchTo('Monthly')));
  assert.ok(hrefs(cards.html).includes('/pro/manage/?plan=pro-annual'));
  assert.ok(hrefs(cards.html).includes('/pro/checkout/?plan=pro-lifetime'));
  assert.ok(!hrefs(cards.html).includes('/pro/checkout/?plan=pro-annual'));

  // A longer period at once; the form names the licence and the plan.
  const longer = await page('/pro/manage/?plan=pro-annual', jar.header);
  assert.ok(longer.text.includes(fill(t.switchNow, { name: 'Annually' })), longer.text);
  stub.switchAsked.length = 0;
  const go = await fetch(`${base}/de/pro/manage/`, {
    method: 'POST',
    headers: { origin: base, cookie: jar.header, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ lid: SUBSCRIPTION.lid, plan: 'pro-annual' }),
  });
  assert.equal(refreshOf(await go.text()), PORTAL_URL);
  assert.deepEqual(stub.switchAsked, [
    { body: { lid: SUBSCRIPTION.lid, plan: 'pro-annual', locale: 'de' }, bearer: stubToken },
  ]);

  // The lifetime plan is bought for the difference.
  const forLife = await page('/pro/manage/?plan=pro-lifetime', jar.header);
  assert.ok(forLife.text.includes(fill(t.switchLifetime, { name: 'Lifetime' })), forLife.text);
  assert.ok(hrefs(forLife.html).includes('/pro/checkout/?plan=pro-lifetime'));
  const buy = await page('/pro/checkout/?plan=pro-lifetime', jar.header);
  assert.ok(buy.text.includes(fill(t.switchLifetime, { name: 'Lifetime' })), buy.text);
  assert.deepEqual(actions(buy.html), ['/auth/signout/', '/pro/checkout/']);

  // Another subscription has no form at the checkout.
  const second = await page('/pro/checkout/?plan=pro-annual', jar.header);
  assert.ok(second.text.includes(en.pages.checkout.errorOwned), second.text);
  assert.deepEqual(actions(second.html), ['/auth/signout/']);
  assert.ok(hrefs(second.html).includes('/pro/manage/?plan=pro-annual'));
  const same = await page('/pro/manage/?plan=pro-monthly', jar.header);
  assert.ok(same.text.includes(fill(t.switchSame, { name: 'Monthly' })), same.text);

  // A shorter period when the paid one is over.
  stub.licences = [{ ...SUBSCRIPTION, plan: 'pro-annual', term: 'year' }];
  const shorter = await page('/pro/manage/?plan=pro-monthly', jar.header);
  assert.ok(shorter.text.includes(fill(t.switchLater, { name: 'Monthly', date: 'January 7, 2027' })), shorter.text);

  assert.equal(actions(shorter.html).length, 2, 'the switch and the portal');

  // Once it is scheduled, the page says when it starts, not that the paid plan renews, and asks for it no more.
  stub.licences = [{ ...SUBSCRIPTION, plan: 'pro-annual', term: 'year', next_plan: 'pro-monthly' }];
  const starts = fill(t.nextPlan, { name: 'Monthly', date: 'January 7, 2027' });
  const scheduled = await page('/pro/manage/', jar.header);
  assert.ok(scheduled.text.includes(starts), scheduled.text);
  assert.ok(!scheduled.text.includes(fill(t.renews, { date: 'January 7, 2027' })), scheduled.text);
  const again = await page('/pro/manage/?plan=pro-monthly', jar.header);
  assert.equal(again.text.split(starts).length - 1, 2, again.text);
  assert.ok(!again.text.includes(fill(t.switchLater, { name: 'Monthly', date: 'January 7, 2027' })), again.text);
  assert.equal(
    tags(again.html, 'input').filter(input => input.get('name') === 'plan').length,
    0,
    'no form for what is scheduled',
  );

  // The lifetime plan's owner has nothing to buy.
  stub.licences = [SUBSCRIPTION, LIFETIME];
  const owner = await page('/pro/', jar.header);
  assert.ok(owner.text.includes(en.pages.pro.current) && owner.text.includes(en.pages.pro.included));
  assert.ok(!hrefs(owner.html).some(href => href.includes('plan=pro-')), 'no purchase and no switch');
  const nothing = await page('/pro/manage/?plan=pro-annual', jar.header);
  assert.ok(nothing.text.includes(fill(t.switchNothing, { name: 'Lifetime' })), nothing.text);

  // A trial, a complimentary licence or an ended subscription is no plan.
  stub.licences = [
    { ...LIFETIME, kind: 'complimentary' },
    { ...SUBSCRIPTION, kind: 'trial', portal: false },
    { ...SUBSCRIPTION, status: 'ended' },
  ];
  const free = await page('/pro/', jar.header);
  assert.ok(hrefs(free.html).includes('/pro/checkout/?plan=pro-annual'));
  const choose = await page('/pro/manage/?plan=pro-annual', jar.header);
  assert.ok(hrefs(choose.html).includes('/pro/checkout/?plan=pro-annual'));
  // Signed out, the plan is kept through signing in.
  const out = await fetch(`${base}/pro/manage/?plan=pro-annual`, { redirect: 'manual' });
  assert.equal(out.headers.get('location'), `/sign-in/?next=${encodeURIComponent('/pro/manage/?plan=pro-annual')}`);
  Object.assign(stub, { lifetime: false, licences: [] });
});

test('/pro/ offers no trial to someone who holds Pro, and is not cached for them', async () => {
  Object.assign(stub, { down: false, empty: false, available: [], team: false, trialDays: 7 });
  const jar = await signedInJar('203.0.113.70');
  stub.licences = [SUBSCRIPTION];
  const owner = await fetch(`${base}/pro/`, { headers: { cookie: jar.header } });
  const ownerHtml = await owner.text();
  assert.equal(owner.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(owner.headers.getSetCookie(), [], 'the session is read, never written');
  assert.ok(!hrefs(ownerHtml).includes('/pro/trial/'), 'no trial for an owner');
  assert.ok(hrefs(ownerHtml).includes('/pro/manage/'));
  assert.ok(text(ownerHtml).includes(en.pages.pro.owned));

  stub.licences = [{ ...SUBSCRIPTION, status: 'ended' }];
  const former = await page('/pro/', jar.header);
  assert.ok(hrefs(former.html).includes('/pro/trial/'), 'an ended licence is not Pro');
  const anonymous = await get('/pro/');
  assert.equal(anonymous.headers.get('cache-control'), 'public, max-age=300');
  assert.ok(hrefs(anonymous.html).includes('/pro/trial/'));
  Object.assign(stub, { trialDays: null, licences: [] });
});
