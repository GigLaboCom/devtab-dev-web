/**
 * `POST /e/`: the site's own events (src/lib/events.ts), sent by the pages
 * with `navigator.sendBeacon` (src/scripts/site-events.ts). A valid event
 * becomes one JSON line on the server's standard output, marked
 * `"evt":"devtab_site"`, which the cluster's log collector takes to the logs
 * database; the answer is 204 and sets nothing.
 *
 * Refused: a body over `EVENT_MAX_BYTES` (413), one that is not an event of
 * the schema (400), one from another site (403: its `Sec-Fetch-Site` or its
 * `Origin`), and more than DEVTAB_RATE_EVENTS_PER_IP events an
 * hour from one address (429). A robot's event is answered 204 and dropped.
 * The client's address is held in memory for the count only, never written.
 */
import type { APIRoute } from 'astro';
import { locales } from '../i18n/config.ts';
import { clientAddress } from '../lib/auth/server.ts';
import { DEFAULT_EVENTS_PER_HOUR, EVENT_MAX_BYTES, eventLimiter, eventLine, isBot } from '../lib/events.ts';

export const prerender = false;

const perHour = (() => {
  const limit = Number.parseInt(process.env.DEVTAB_RATE_EVENTS_PER_IP ?? '', 10);
  return Number.isInteger(limit) && limit > 0 ? limit : DEFAULT_EVENTS_PER_HOUR;
})();
const allow = eventLimiter(perHour);

const answer = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

/** The body as text, or null past the limit, without reading more than the limit. */
async function readBody(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > EVENT_MAX_BYTES) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > EVENT_MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}

/** Whether a request names another site as its origin: its `Origin` is neither this address's nor its `Host`'s. */
function fromElsewhere(request: Request, url: URL): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    const from = new URL(origin);
    return from.origin !== url.origin && from.host !== request.headers.get('host');
  } catch {
    return true;
  }
}

export const POST: APIRoute = async ({ request, url, clientAddress: peer }) => {
  const site = request.headers.get('sec-fetch-site');
  if ((site && site !== 'same-origin') || fromElsewhere(request, url)) return answer(403);
  const text = await readBody(request);
  if (text === null) return answer(413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return answer(400);
  }
  const result = eventLine(body, request.headers, locales);
  if ('error' in result) return answer(400);
  if (isBot(request.headers)) return answer(204);
  // Behind Cloudflare the visitor's address is its header (the last proxy's would be Cloudflare's own); else the peer.
  if (!allow(request.headers.get('cf-connecting-ip') ?? clientAddress(request, peer))) return answer(429);
  console.log(JSON.stringify(result.line));
  return answer(204);
};
