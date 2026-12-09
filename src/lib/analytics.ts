/**
 * Google Analytics 4 with Consent Mode v2, and the cookie consent around it,
 * the way the owner's other sites do it (the design gallery's
 * `src/lib/analytics.ts`, `cookie-consent.ts` and its banner):
 *
 * - The measurement id is a build value, `PUBLIC_GA_ID` (like SITE_URL: the
 *   pages are prerendered, so the id is written into them when the site is
 *   built). Unset or empty: no analytics at all, no banner, no script but
 *   the theme's, and the policy names no other host, as before.
 * - Before gtag.js loads, every storage is `denied` (`gtagBootstrap`): until
 *   the visitor chooses, GA4 sends only cookieless pings.
 * - The banner asks only in the EU. Whether the visitor is there comes from
 *   `/api-shared/ip` on the site's own host (the shared service, routed by
 *   the cluster's ingress, answers `{ "isEu": … }` and nothing else); the
 *   answer is kept for the session. Outside the EU everything is granted
 *   without asking; when the answer cannot be had, the banner asks.
 * - The choice is kept in localStorage (`CONSENT_KEY`) with a version, and
 *   applied to gtag on every page (`consentScript`). The cookie policy page
 *   (/cookies/) changes it, and so does the footer's "Cookie settings".
 *
 * - Google Tag Manager instead of, or beside, it: `PUBLIC_GTM_ID` (GTM-…).
 *   Either id may be set. With a container id the first script also starts
 *   the container (`gtm.start`, as Google's snippet does) after the consent
 *   default, and gtm.js loads; GA4 is then best configured inside the
 *   container. With both ids gtag also configures the GA4 id directly
 *   (two page views, if the container fires GA4 for the same id too). The
 *   policy allows Google's tag and analytics hosts only: a container's
 *   Custom HTML tags, or tags of other vendors, are blocked by it and would
 *   need their hosts and hashes added here.
 *
 * Both scripts are inline so that they run before gtag.js; the content
 * security policy allows them by their hashes, which astro.config.mjs
 * computes from these same texts, and adds Google's hosts only when the id
 * is set (`GA_HOSTS`).
 */

/** The GA4 measurement id the build was given, or none; a malformed one fails the build. */
export function gaId(raw: string | undefined = process.env.PUBLIC_GA_ID): string | undefined {
  const id = raw?.trim();
  if (!id) return undefined;
  if (!/^G-[A-Z0-9]{4,16}$/.test(id)) {
    throw new Error(`PUBLIC_GA_ID is "${id}", not a GA4 measurement id (G-XXXXXXXXXX)`);
  }
  return id;
}

/** The Google Tag Manager container id the build was given, or none; a malformed one fails the build. */
export function gtmId(raw: string | undefined = process.env.PUBLIC_GTM_ID): string | undefined {
  const id = raw?.trim();
  if (!id) return undefined;
  if (!/^GTM-[A-Z0-9]{4,12}$/.test(id)) {
    throw new Error(`PUBLIC_GTM_ID is "${id}", not a Google Tag Manager container id (GTM-XXXXXXX)`);
  }
  return id;
}

/** The analytics of the build: its GA4 id and its container id, either or both; none means no analytics. */
export interface Analytics {
  ga?: string;
  gtm?: string;
}

/** The build's analytics, or undefined when it has neither id. */
export function analytics(ga: string | undefined = gaId(), gtm: string | undefined = gtmId()): Analytics | undefined {
  return ga || gtm ? { ...(ga ? { ga } : {}), ...(gtm ? { gtm } : {}) } : undefined;
}

/** The hosts GA4 needs, by directive, as Google's CSP guide lists them for GA4. */
export const GA_HOSTS = {
  script: ['https://*.googletagmanager.com'],
  connect: ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com'],
  img: ['https://*.google-analytics.com', 'https://*.googletagmanager.com'],
} as const;

/** gtag.js for the id: the one script loaded from another host. */
export const gtagSrc = (id: string) => `https://www.googletagmanager.com/gtag/js?id=${id}`;

/** gtm.js for the container id. */
export const gtmSrc = (id: string) => `https://www.googletagmanager.com/gtm.js?id=${id}`;

/** The scripts the page loads from Google: gtm.js with a container, else gtag.js. */
export function analyticsSrc(a: Analytics): string {
  return a.gtm ? gtmSrc(a.gtm) : gtagSrc(a.ga as string);
}

/** The key the visitor's choice is kept under in localStorage. */
export const CONSENT_KEY = 'devtab-consent';

/** The categories of the banner and the policy page; `essential` is always on. */
export const consentCategories = ['essential', 'analytics', 'marketing', 'personalization'] as const;
export type ConsentCategory = (typeof consentCategories)[number];

/**
 * The first script: gtag's queue, every storage denied until the visitor
 * chooses (`wait_for_update` gives a stored choice time to arrive), the GA4
 * id's configuration, which sends the page view, and the container's start.
 */
export function gtagBootstrap(a: Analytics | string): string {
  const { ga, gtm } = typeof a === 'string' ? { ga: a, gtm: undefined } : a;
  return `window.dataLayer = window.dataLayer || [];
window.gtag = function gtag() { window.dataLayer.push(arguments); };
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'denied',
  personalization_storage: 'denied',
  security_storage: 'granted',
  wait_for_update: 500,
});
gtag('js', new Date());
${ga ? `gtag('config', ${JSON.stringify(ga)});` : ''}${gtm ? `${ga ? '\n' : ''}window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });` : ''}`;
}

/**
 * The second script: the visitor's choice. It applies a stored one at once;
 * with none, it asks the region and either grants everything (outside the
 * EU) or shows the banner. It wires the banner (`#consent-banner`), every
 * "Cookie settings" button (`[data-consent-open]`) and every form of
 * choices (`[data-consent-form]`: the banner's and the policy page's), each
 * of which carries `hidden` until this script runs.
 */
export const consentScript = `(() => {
  const KEY = ${JSON.stringify(CONSENT_KEY)};
  const VERSION = 1;
  const REGION_KEY = 'devtab-consent-eu';
  const optional = ['analytics', 'marketing', 'personalization'];
  const gtag = (...args) => { if (typeof window.gtag === 'function') window.gtag(...args); };
  const load = () => {
    try {
      const state = JSON.parse(localStorage.getItem(KEY) || 'null');
      return state && state.version === VERSION && state.categories ? state.categories : null;
    } catch {
      return null;
    }
  };
  const all = (on) => ({ essential: true, analytics: on, marketing: on, personalization: on });
  const apply = (c) => {
    const v = (on) => (on ? 'granted' : 'denied');
    gtag('consent', 'update', {
      analytics_storage: v(c.analytics),
      ad_storage: v(c.marketing),
      ad_user_data: v(c.marketing),
      ad_personalization: v(c.marketing),
      functionality_storage: v(c.personalization),
      personalization_storage: v(c.personalization),
      security_storage: 'granted',
    });
  };
  const choose = (c, action) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ categories: c, timestamp: Date.now(), version: VERSION }));
    } catch {
      // Not kept: it holds for this page only.
    }
    apply(c);
    gtag('event', 'cookie_consent', { action, analytics: c.analytics, marketing: c.marketing, personalization: c.personalization });
  };
  const inEu = async () => {
    try {
      const cached = sessionStorage.getItem(REGION_KEY);
      if (cached === 'true' || cached === 'false') return cached === 'true';
    } catch {
      // No session storage: ask every time.
    }
    let eu = true;
    try {
      const response = await fetch('/api-shared/ip', { signal: AbortSignal.timeout(3000) });
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      const flag = data && (data.isEu ?? (data.ip && data.ip.isEu) ?? data.is_eu);
      if (typeof flag !== 'boolean') throw new Error('no region');
      eu = flag;
    } catch {
      // Unknown: ask, as in the EU.
    }
    try {
      sessionStorage.setItem(REGION_KEY, String(eu));
    } catch {
      // Not kept.
    }
    return eu;
  };

  const stored = load();
  if (stored) apply(stored);
  const asked = stored ? Promise.resolve(false) : inEu();

  const ready = () => {
    const banner = document.getElementById('consent-banner');
    const fill = (form, c) => {
      for (const box of form.querySelectorAll('input[data-consent-category]')) {
        const name = box.dataset.consentCategory;
        if (optional.includes(name)) box.checked = Boolean(c[name]);
      }
    };
    const read = (form) => {
      const c = all(false);
      for (const box of form.querySelectorAll('input[data-consent-category]')) {
        const name = box.dataset.consentCategory;
        if (optional.includes(name)) c[name] = box.checked;
      }
      return c;
    };
    const show = (customise) => {
      if (!banner) return;
      const panel = banner.querySelector('[data-consent-panel]');
      if (panel) {
        panel.hidden = !customise;
        fill(panel, load() || all(false));
      }
      banner.hidden = false;
      requestAnimationFrame(() => banner.setAttribute('data-open', ''));
    };
    const hide = () => {
      if (!banner) return;
      banner.removeAttribute('data-open');
      banner.hidden = true;
    };
    for (const form of document.querySelectorAll('[data-consent-form]')) {
      fill(form, load() || all(false));
      // The banner shows only when asked; a page's own form as soon as it works.
      if (form !== banner) form.hidden = false;
      form.addEventListener('click', (event) => {
        const button = event.target instanceof Element ? event.target.closest('[data-consent-action]') : null;
        if (!button) return;
        const action = button.dataset.consentAction;
        if (action === 'customise') {
          const panel = banner && banner.querySelector('[data-consent-panel]');
          if (panel) {
            panel.hidden = !panel.hidden;
            fill(panel, load() || all(false));
          }
          return;
        }
        const c = action === 'accept' ? all(true) : action === 'reject' ? all(false) : read(form);
        choose(c, action === 'accept' ? 'accept_all' : action === 'reject' ? 'reject_all' : 'custom_save');
        for (const other of document.querySelectorAll('[data-consent-form]')) fill(other, c);
        const saved = form.querySelector('[data-consent-saved]');
        if (saved) saved.hidden = false;
        if (banner && banner.contains(form)) hide();
      });
    }
    for (const button of document.querySelectorAll('[data-consent-open]')) {
      button.hidden = false;
      button.addEventListener('click', () => show(true));
    }
    asked.then((eu) => {
      if (stored) return;
      if (eu) show(false);
      else choose(all(true), 'auto_grant');
    });
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', ready);
  else ready();
})();`;
