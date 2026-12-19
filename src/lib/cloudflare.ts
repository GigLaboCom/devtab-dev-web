/**
 * What Cloudflare, in front of the site, may need from a page's policy, and no more:
 * - Web Analytics' beacon (https://developers.cloudflare.com/web-analytics/faq/, "CSP"): the script from
 *   static.cloudflareinsights.com and its pings to cloudflareinsights.com (to the site itself when the zone
 *   injects it, which `'self'` already allows);
 * - challenges and Turnstile (https://developers.cloudflare.com/cloudflare-challenges/reference/content-security-policy/):
 *   the script and frame of challenges.cloudflare.com; the scripts under /cdn-cgi/challenge-platform/ come from the
 *   site itself (`'self'`). The challenge pages themselves are Cloudflare's, with Cloudflare's own policy.
 * JavaScript Detections (Bot Fight Mode) injects an inline script that a policy of hashes blocks; it is off on this
 * zone (no /cdn-cgi/ in the pages), and turning it on needs nonces in the header (tasks/site-csp.done.md, docs).
 */
export const CLOUDFLARE_CSP = {
  script: ['https://challenges.cloudflare.com', 'https://static.cloudflareinsights.com'],
  frame: ['https://challenges.cloudflare.com'],
  connect: ['https://cloudflareinsights.com'],
} as const;

/**
 * Turnstile's script, which the form on /uninstalled/ loads when the deployment has a site key
 * (src/lib/uninstallFeedback.ts): from challenges.cloudflare.com, already in the policy above, rendered by the page's
 * own script (`render=explicit`), so that the widget takes the page's language and theme. Its frame comes from the
 * same host (`frame-src`); its answer, the token, goes to the API, which checks it with Cloudflare.
 */
export const TURNSTILE_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
