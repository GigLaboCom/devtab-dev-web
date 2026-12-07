/**
 * A promotion code the buyer came with: `/pro/?promo=CODE` (or the checkout page with it) keeps the code in a cookie
 * for the browser's session, and the checkout sends it to the API, which applies it on Stripe's page when it is an
 * active code there; otherwise Stripe's page has a field to type one (D84, as giglabo's stores do).
 */
import type { AstroCookies } from 'astro';

export const PROMO_COOKIE = 'devtab_promo';

/** A code as Stripe's promotion codes are written: letters, digits, `_` and `-`, at most 64. */
export function promoCode(raw: string | null | undefined): string | null {
  const code = raw?.trim() ?? '';
  return /^[A-Za-z0-9_-]{1,64}$/.test(code) ? code : null;
}

/**
 * The code of this visit: the address's `promo`, kept for the session (a cookie without an expiry), else the one
 * kept earlier.
 */
export function keepPromo(cookies: AstroCookies, url: URL): string | null {
  const fresh = promoCode(url.searchParams.get('promo'));
  if (fresh) {
    cookies.set(PROMO_COOKIE, fresh, {
      httpOnly: true,
      secure: url.protocol === 'https:',
      sameSite: 'lax',
      path: '/',
    });
    return fresh;
  }
  return promoCode(cookies.get(PROMO_COOKIE)?.value);
}
