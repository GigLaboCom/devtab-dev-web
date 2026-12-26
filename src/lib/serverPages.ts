/**
 * The localised pages the server renders on each request
 * (`export const prerender = false`), by id: the locale-neutral path, whether
 * search engines may index the page, and whether it reads the visitor's
 * session. The sitemap lists the indexed pages; the others carry `noindex`.
 * A page that reads the session is personal and never cached; one that does
 * not may be (`src/middleware.ts` reads the session only for those that do).
 * A page that needs a signed-in person sends anyone else to the sign-in page
 * and back (`signIn`); a page with `script` runs one script of its own, built
 * and hashed into the policy by Astro (the others run none); /uninstalled/
 * runs it, and Cloudflare Turnstile's, only with its form (a deployment's
 * Turnstile site key, src/lib/uninstallFeedback.ts).
 * Like the pages of `src/lib/pages.ts`, each has `pages.<id>` (title and
 * description) in every catalogue and `modified`, the day its content last
 * changed (the rule is in `src/lib/pages.ts`), and tests/server.test.ts checks
 * every one in every locale on the built server.
 */
import { datedWithFirefox } from './firefox.ts';

interface ServerPage {
  readonly path: string;
  readonly index: boolean;
  readonly session: boolean;
  readonly signIn: boolean;
  readonly script: boolean;
  /** YYYY-MM-DD: the sitemap's `<lastmod>` and the structured data's `dateModified`. */
  readonly modified: string;
}

const list = {
  pro: { path: 'pro/', index: true, session: false, signIn: false, script: false, modified: '2026-12-11' },
  signIn: { path: 'sign-in/', index: false, session: true, signIn: false, script: false, modified: '2026-11-28' },
  // The pages of the `password` sign-in method (src/lib/auth/config.ts): 404 when it is off.
  signUp: { path: 'sign-up/', index: false, session: true, signIn: false, script: false, modified: '2026-11-27' },
  forgotPassword: {
    path: 'forgot-password/',
    index: false,
    session: true,
    signIn: false,
    script: false,
    modified: '2026-11-27',
  },
  resetPassword: {
    path: 'reset-password/',
    index: false,
    session: true,
    signIn: false,
    script: false,
    modified: '2026-11-27',
  },
  connect: {
    path: 'pro/connect/',
    index: false,
    session: true,
    signIn: true,
    script: true,
    modified: datedWithFirefox('2026-12-08'),
  },
  // Buying, with or without an account, and the return from the payment page.
  checkout: {
    path: 'pro/checkout/',
    index: false,
    session: true,
    signIn: false,
    script: false,
    modified: '2026-11-30',
  },
  thanks: {
    path: 'pro/thanks/',
    index: false,
    session: true,
    signIn: false,
    script: true,
    modified: datedWithFirefox('2026-12-08'),
  },
  // The trial without a card: a signed-in person starts it.
  trial: { path: 'pro/trial/', index: false, session: true, signIn: false, script: false, modified: '2026-11-30' },
  // The signed-in person's licences and the provider's portal: `manageUrl` of the plans.
  manage: { path: 'pro/manage/', index: false, session: true, signIn: true, script: false, modified: '2026-12-11' },
  // After the extension is removed (its `runtime.setUninstallURL`): the same for everyone, cached, not indexed.
  uninstalled: {
    path: 'uninstalled/',
    index: false,
    session: false,
    signIn: false,
    script: true,
    modified: datedWithFirefox('2026-12-24'),
  },
};

export type ServerPageId = keyof typeof list;

export const serverPages: Readonly<Record<ServerPageId, ServerPage>> = list;
