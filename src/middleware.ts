/**
 * Reads the Supabase session on the server's pages that need it (the sign-in
 * page and the endpoints under `/auth/`); prerendered pages and the public,
 * cacheable server pages (`/pro/`) are left alone, so that no session cookie
 * is ever set on a response a cache may keep. `/pro/` alone reads the
 * session, without ever writing it, when the request carries one (an `sb-`
 * cookie), to tell someone who holds Pro already; it then answers `no-store`. `locals.auth` is the signed-in
 * person with a verified token, or null; `locals.supabase` is the request's
 * server client of Supabase Auth.
 *
 * Those pages also keep `devtab-signed-in`, a readable cookie that says only
 * whether this browser is signed in: the prerendered pages cannot read the
 * HttpOnly session, and their reminder to install the extension is not shown
 * to someone signed in (src/scripts/get-toast.ts). Not on `/pro/`, which
 * never writes cookies.
 */
import { defineMiddleware } from 'astro:middleware';
import { localeOfParam } from './i18n';
import { authConfig } from './lib/auth/config';
import { serverClient } from './lib/auth/server';
import { serverPages } from './lib/serverPages';

/** A server page's locale-neutral path (`pro/`), whatever its locale prefix. */
function neutralPath(path: string): string {
  const [, first = '', ...rest] = path.split('/');
  const prefixed = localeOfParam(first) !== null && first !== '';
  return prefixed ? rest.join('/') : path.slice(1);
}

/** The paths of the server's pages that read the session, in every locale. */
function readsSession(path: string): boolean {
  if (path.startsWith('/auth/')) return true;
  const neutral = neutralPath(path);
  return Object.values(serverPages).some(page => page.session && page.path === neutral);
}

/** Whether the request carries a Supabase session's cookie. */
function hasSessionCookie(request: Request): boolean {
  return (request.headers.get('cookie') ?? '').split(';').some(part => part.trim().startsWith('sb-'));
}

/** `/pro/` with a session's cookie: read the session, never write it. */
function peeksSession(path: string, request: Request): boolean {
  return neutralPath(path) === serverPages.pro.path && hasSessionCookie(request);
}

/** The readable hint that this browser is signed in (src/scripts/get-toast.ts reads it). */
export const SIGNED_IN_HINT = 'devtab-signed-in';

/** Sets or clears the hint on the pages that read the session; `/pro/` (peek) never writes cookies. */
function keepHint(context: Parameters<Parameters<typeof defineMiddleware>[0]>[0], peek: boolean): void {
  if (peek) return;
  const signingOut = context.url.pathname.startsWith('/auth/signout');
  if (context.locals.auth && !signingOut)
    context.cookies.set(SIGNED_IN_HINT, '1', {
      path: '/',
      sameSite: 'lax',
      secure: context.url.protocol === 'https:',
      maxAge: 60 * 60 * 24 * 30,
    });
  else if (context.cookies.has(SIGNED_IN_HINT)) context.cookies.delete(SIGNED_IN_HINT, { path: '/' });
}

export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.auth = null;
  context.locals.supabase = null;
  const peek = !context.isPrerendered && peeksSession(context.url.pathname, context.request);
  const cfg = context.isPrerendered || !(peek || readsSession(context.url.pathname)) ? null : authConfig();
  if (!cfg) {
    if (!context.isPrerendered && readsSession(context.url.pathname)) keepHint(context, peek);
    return next();
  }

  const headers = new Headers();
  const supabase = serverClient(cfg, context.request, context.cookies, headers, peek);
  context.locals.supabase = supabase;
  // getClaims checks the token against the project's keys and refreshes an
  // expired session; the session's own fields are not trusted before that.
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) {
    const { data: session } = await supabase.auth.getSession();
    if (session.session) {
      context.locals.auth = {
        userId: data.claims.sub,
        email: typeof data.claims.email === 'string' ? data.claims.email : null,
        sessionId: typeof data.claims.session_id === 'string' ? data.claims.session_id : null,
        accessToken: session.session.access_token,
      };
    }
  }

  keepHint(context, peek);

  const response = await next();
  headers.forEach((value, key) => response.headers.set(key, value));
  return response;
});
