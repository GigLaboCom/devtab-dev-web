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
