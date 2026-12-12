/**
 * A page that keeps what the visitor may hold secret — the scratches (/scratches/, docs/pages.md, "Scratches") — runs
 * nothing of anyone else's: BaseLayout's `isolated` leaves out the analytics (gtag.js or Tag Manager, their queue and
 * the consent script), the consent banner and the footer's "Cookie settings", and adds a second content security policy
 * to the site's (astro.config.mjs; Astro sends it per page, with the hashes of the page's own inline scripts). A browser
 * enforces both policies together — what either blocks is blocked —, so on this page nothing of another host loads or
 * is reached, whatever the first policy allows: no script, connection, picture, frame, font or worker of Google, of
 * Cloudflare (its Web Analytics beacon, its challenges) or of the media host.
 *
 * The second policy names hosts only: `'self'` for everything, and what the page needs beyond it (`'wasm-unsafe-eval'`
 * for the scratches' editor). Inline scripts and styles stay the first policy's to rule, by its hashes: the second
 * leaves them to it (`'unsafe-inline'` here allows nothing the first does not, since both must allow). It is a
 * `<meta http-equiv>` placed before every script of the page, so it governs all of them; it cannot name
 * `frame-ancestors` (a policy in a `meta` element may not), which the first policy and the server's `X-Frame-Options`
 * keep.
 *
 * Pure, no Astro import: the tests run it too.
 */

/** The second policy of an isolated page: only the site itself, and `scriptSources` beyond (see above). */
export function isolatedPolicy(options: { scriptSources?: readonly string[] } = {}): string {
  const script = ["'self'", ...(options.scriptSources ?? []), "'unsafe-inline'"];
  return [
    "default-src 'self'",
    `script-src ${script.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "connect-src 'self'",
    "img-src 'self'",
    "media-src 'self'",
    "font-src 'self'",
    "frame-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}
