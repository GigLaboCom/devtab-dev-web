/**
 * The site's own events (docs/pages.md, "Hero experiments"): what the pages
 * send to `POST /e/` (src/scripts/site-events.ts) and the one line the server
 * writes for each to its standard output, where the cluster's log collector
 * takes it to the logs database; the dashboard (ops/grafana/) reads them there
 * by `EVENT_MARKER`.
 *
 * An event says what happened on which page, under which variant of the home
 * page's hero, from which campaign and referring site (its host only), in
 * which language; the server adds the country (Cloudflare's `cf-ipcountry`)
 * and the kind of device (phone, tablet, desktop, from the user agent). The
 * view of the page after the extension is removed (/uninstalled/), and no
 * other event, also names the browser and the operating system: the system
 * from its address, where the extension put one, else both from the user agent
 * (src/lib/browsers.ts). An event carries no IP address, cookie, user or session id, full user agent or full
 * referring address, and nothing in it tells one visitor from another.
 *
 * Pure: the endpoint (src/pages/e.ts) and the tests read it.
 */
import { browserOf, systemOf, type Browser } from './browsers.ts';
import { heroVariants, NO_VARIANT, storePlaces } from './heroExperiment.ts';
import { REMOVED_PATH, systems } from './systems.ts';

/** The marker on every line, for the logs database's filter. */
export const EVENT_MARKER = 'devtab_site';

/** The address the pages send their events to. */
export const EVENT_PATH = '/e/';

/** The largest body the endpoint reads, in bytes. */
export const EVENT_MAX_BYTES = 2048;

/** What stands for a value an event does not have. */
export const NONE = '-';

export const eventNames = ['view', 'cta', 'scroll', 'section', 'tool', 'film'] as const;
export type EventName = (typeof eventNames)[number];

/** How far down the page the visitor has scrolled, in per cent of its height. */
export const scrollDepths = ['25', '50', '75', '100'] as const;
/** The home page's sections, as `data-section` names them. */
export const sections = ['tools', 'features', 'how', 'review', 'compare', 'companion', 'plans', 'get'] as const;
/** The hero's film: started, half seen, seen to the end. */
export const filmSteps = ['play', 'half', 'end'] as const;
export const utmKeys = ['source', 'medium', 'campaign', 'content', 'term'] as const;

/** What a page sends. Every field but `e` may be left out. */
export interface EventBody {
  e: EventName;
  v?: string;
  path?: string;
  lang?: string;
  ref?: string;
  utm?: Partial<Record<(typeof utmKeys)[number], string>>;
  place?: string;
  depth?: string;
  section?: string;
  tool?: string;
  film?: string;
  os?: string;
}

/** The line the server writes, every field always there (`-` when the event has none), in this order. */
export interface EventLine {
  evt: typeof EVENT_MARKER;
  e: EventName;
  v: string;
  path: string;
  lang: string;
  ref: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  country: string;
  device: 'phone' | 'tablet' | 'desktop';
  place: string;
  depth: string;
  section: string;
  tool: string;
  film: string;
  os: string;
  browser: Browser | typeof NONE;
}

const PATH = /^\/[A-Za-z0-9/._~-]{0,200}$/;
const HOST = /^(?=.{1,253}$)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/;
const TOOL = /^[a-z0-9-]{1,40}$/;
const COUNTRY = /^[A-Z][A-Z0-9]$/;

const oneOf = (list: readonly string[], value: unknown): value is string =>
  typeof value === 'string' && list.includes(value);

/**
 * A campaign's value as the line keeps it: lower case, at most 64
 * characters, anything but letters, digits and `._~+-` as `_`, so that an
 * odd value in a shared link is kept rather than the visit lost.
 */
export function utmValue(value: unknown): string {
  if (typeof value !== 'string') return NONE;
  const clean = value
    .trim()
    .toLowerCase()
    .slice(0, 64)
    .replace(/[^a-z0-9._~+-]/g, '_');
  return clean || NONE;
}

/** The kind of device a user agent names, read and dropped: the line keeps the kind alone. */
export function deviceOf(userAgent: string, mobileHint: string | null): EventLine['device'] {
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(userAgent)) return 'tablet';
  if (mobileHint === '?1' || /Mobi|iPhone|iPod|Android|Windows Phone/i.test(userAgent)) return 'phone';
  return 'desktop';
}

/** A user agent of a crawler, a script or a headless browser: its events are dropped. */
export const BOT =
  /bot|crawl|spider|slurp|archiver|lighthouse|pagespeed|headless|phantom|preview|facebookexternalhit|curl|wget|python|httpclient|okhttp|go-http|java\/|node-fetch|undici|axios/i;

/**
 * Whether a request comes from a robot: its user agent, or Cloudflare's bot
 * headers where the zone sends them (`cf-verified-bot`, `cf-bot-score` below
 * 30, Cloudflare's own line for "likely automated").
 */
export function isBot(headers: Headers): boolean {
  const userAgent = headers.get('user-agent') ?? '';
  if (!userAgent || BOT.test(userAgent)) return true;
  if (headers.get('cf-verified-bot') === 'true') return true;
  const score = Number(headers.get('cf-bot-score'));
  return headers.has('cf-bot-score') && Number.isFinite(score) && score < 30;
}

/**
 * The line for an event's body, or why it is refused. The schema is strict:
 * an object of the known fields only, each of its type and its list; the
 * campaign's values alone are cleaned instead (`utmValue`).
 */
export function eventLine(
  body: unknown,
  headers: Headers,
  locales: readonly string[],
): { line: EventLine } | { error: string } {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return { error: 'not an object' };
  const event = body as Record<string, unknown>;
  const known = new Set(['e', 'v', 'path', 'lang', 'ref', 'utm', 'place', 'depth', 'section', 'tool', 'film', 'os']);
  const unknown = Object.keys(event).filter(key => !known.has(key));
  if (unknown.length > 0) return { error: `unknown fields: ${unknown.join(', ')}` };
  if (!oneOf(eventNames, event.e)) return { error: 'e' };
  const e = event.e as EventName;
  const optional = (key: string, valid: (value: unknown) => boolean): string | null => {
    const value = event[key];
    if (value === undefined || value === NONE) return NONE;
    return valid(value) ? (value as string) : null;
  };
  const v = optional('v', value => oneOf(heroVariants, value) || value === NO_VARIANT);
  const path = optional('path', value => typeof value === 'string' && PATH.test(value));
  const lang = optional('lang', value => oneOf(locales, value));
  const ref = optional('ref', value => typeof value === 'string' && HOST.test(value));
  const place = optional('place', value => oneOf(storePlaces, value));
  const depth = optional('depth', value => oneOf(scrollDepths, value));
  const section = optional('section', value => oneOf(sections, value));
  const tool = optional('tool', value => typeof value === 'string' && TOOL.test(value));
  const film = optional('film', value => oneOf(filmSteps, value));
  const os = optional('os', value => oneOf(systems, value));
  const fields = { v, path, lang, ref, place, depth, section, tool, film, os };
  const bad = Object.entries(fields).filter(([, value]) => value === null);
  if (bad.length > 0) return { error: bad.map(([key]) => key).join(', ') };
  // What each event must name.
  const needs: Partial<Record<EventName, keyof typeof fields>> = {
    cta: 'place',
    scroll: 'depth',
    section: 'section',
    tool: 'tool',
    film: 'film',
  };
  const need = needs[e];
  if (need && fields[need] === NONE) return { error: `${e} without ${need}` };
  // The system belongs to the page after removal alone: no other visit names one.
  const removal = e === 'view' && path?.endsWith(REMOVED_PATH) === true;
  if (os !== NONE && !removal) return { error: 'os' };
  const utm = event.utm;
  if (utm !== undefined && (typeof utm !== 'object' || utm === null || Array.isArray(utm))) return { error: 'utm' };
  const utmFields = (utm ?? {}) as Record<string, unknown>;
  if (Object.keys(utmFields).some(key => !(utmKeys as readonly string[]).includes(key))) return { error: 'utm' };
  const country = (headers.get('cf-ipcountry') ?? '').toUpperCase();
  const userAgent = headers.get('user-agent') ?? '';
  return {
    line: {
      evt: EVENT_MARKER,
      e,
      v: v as string,
      path: path as string,
      lang: lang as string,
      ref: ref as string,
      utm_source: utmValue(utmFields.source),
      utm_medium: utmValue(utmFields.medium),
      utm_campaign: utmValue(utmFields.campaign),
      utm_content: utmValue(utmFields.content),
      utm_term: utmValue(utmFields.term),
      country: COUNTRY.test(country) ? country : 'XX',
      device: deviceOf(userAgent, headers.get('sec-ch-ua-mobile')),
      place: place as string,
      depth: depth as string,
      section: section as string,
      tool: tool as string,
      film: film as string,
      os: removal && os === NONE ? (systemOf(userAgent) ?? NONE) : (os as string),
      browser: removal ? browserOf(userAgent) : NONE,
    },
  };
}

/** How many events one address may send in an hour, by default (`DEVTAB_RATE_EVENTS_PER_IP`). */
export const DEFAULT_EVENTS_PER_HOUR = 600;

/**
 * A count of events by address over the last hour, in this process's memory
 * (one server, as the site runs): the addresses are held there only, never
 * written. `allow` counts one and says whether it is within the limit; past
 * 100 times the limit from every address together, nobody is.
 */
export function eventLimiter(perHour: number) {
  const HOUR_MS = 3_600_000;
  const seen = new Map<string, number[]>();
  // Every address together, by the hour.
  let hourStart = 0;
  let inHour = 0;
  return (address: string, now = Date.now()): boolean => {
    if (now - hourStart >= HOUR_MS) {
      hourStart = now;
      inHour = 0;
    }
    if (inHour >= perHour * 100) return false;
    const recent = (seen.get(address) ?? []).filter(at => now - at < HOUR_MS);
    if (seen.size > 20_000) {
      for (const [key, times] of seen) if (times.every(at => now - at >= HOUR_MS)) seen.delete(key);
    }
    const allowed = recent.length < perHour;
    if (allowed) {
      recent.push(now);
      inHour += 1;
    }
    seen.set(address, recent);
    return allowed;
  };
}
