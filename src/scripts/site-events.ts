/**
 * The site's own events (src/lib/events.ts), sent to the site itself with
 * `navigator.sendBeacon`, on every page but an isolated one
 * (src/components/SiteEvents.astro):
 *
 * - `view`, once a page is shown; on /uninstalled/, with the operating system
 *   the extension put in its address (src/lib/systems.ts); the server adds the
 *   browser, and the system where the address has none (src/lib/browsers.ts);
 * - `cta`, a press on a store button (`data-place` names where it sits);
 * - `scroll`, the first time the page is read to 25, 50, 75 and 100 %;
 * - `section`, the first time a home page's section (`data-section`) shows;
 * - `tool`, a press on a tool's link on the home page (`data-tool`);
 * - `film`, the hero's film started, half seen and seen to its end.
 *
 * Each names the page, its language, the hero's variant (src/lib/heroExperiment.ts),
 * the host of the site that sent the visitor here, and the campaign of the
 * link they came by: its `utm_*` parameters, kept for the tab's session
 * (sessionStorage, `VISIT_KEY`) so that a later page's events carry them too.
 * Nothing else: no cookie, no id. An automated browser sends nothing, unless
 * its link says `utm_source=test` (the dashboard leaves those out).
 */
import { currentVariant, HERO_KEY } from '../lib/heroExperiment.ts';
import { EVENT_PATH, utmKeys, type EventBody } from '../lib/events.ts';
import { REMOVED_PATH, systemIn } from '../lib/systems.ts';

const VISIT_KEY = 'devtab-visit';

type Utm = NonNullable<EventBody['utm']>;

/** The campaign of the link this tab came by: this address's, else the one kept for the session. */
function campaign(): Utm {
  const query = new URLSearchParams(location.search);
  const here: Utm = {};
  for (const key of utmKeys) {
    const value = query.get(`utm_${key}`);
    if (value) here[key] = value.slice(0, 64);
  }
  try {
    if (Object.keys(here).length > 0) sessionStorage.setItem(VISIT_KEY, JSON.stringify(here));
    else {
      const kept = JSON.parse(sessionStorage.getItem(VISIT_KEY) ?? 'null') as unknown;
      if (kept && typeof kept === 'object') {
        for (const key of utmKeys) {
          const value = (kept as Record<string, unknown>)[key];
          if (typeof value === 'string' && value) here[key] = value.slice(0, 64);
        }
      }
    }
  } catch {
    // No storage: this address's campaign only.
  }
  return here;
}

function keptVariant(): string | null {
  try {
    return localStorage.getItem(HERO_KEY);
  } catch {
    return null;
  }
}

/** The host of the page that linked here, nothing more of its address. */
function referrerHost(): string | undefined {
  try {
    return document.referrer ? new URL(document.referrer).hostname.toLowerCase() || undefined : undefined;
  } catch {
    return undefined;
  }
}

const utm = campaign();
const common: Omit<EventBody, 'e'> = {
  v: currentVariant(document.documentElement, keptVariant()),
  path: location.pathname.slice(0, 200),
  lang: document.documentElement.lang,
  ref: referrerHost(),
  utm,
};
const quiet = navigator.webdriver && utm.source !== 'test';

function send(event: Pick<EventBody, 'e'> & Partial<EventBody>): void {
  if (quiet || !navigator.sendBeacon) return;
  try {
    navigator.sendBeacon(EVENT_PATH, JSON.stringify({ ...common, ...event }));
  } catch {
    // Not sent: an event is never worth an error.
  }
}

send({ e: 'view', os: location.pathname.endsWith(REMOVED_PATH) ? systemIn(location.search) : undefined });

// A store button: the press itself, before the store's tab opens.
document.addEventListener(
  'click',
  event => {
    const target = event.target instanceof Element ? event.target : null;
    const store = target?.closest<HTMLElement>('a[data-get-button][data-place]');
    if (store) send({ e: 'cta', place: store.dataset.place });
    const tool = target?.closest<HTMLElement>('a[data-tool]');
    if (tool) send({ e: 'tool', tool: tool.dataset.tool });
  },
  { capture: true },
);

// How far down the page: each step once.
const depths = ['25', '50', '75', '100'] as const;
const reached = new Set<string>();
let ticking = false;
const measure = () => {
  ticking = false;
  const height = document.documentElement.scrollHeight;
  if (height <= 0) return;
  const seen = Math.min(100, ((scrollY + innerHeight) / height) * 100);
  for (const depth of depths) {
    if (seen + 0.5 >= Number(depth) && !reached.has(depth)) {
      reached.add(depth);
      send({ e: 'scroll', depth });
    }
  }
  if (reached.size === depths.length) removeEventListener('scroll', onScroll);
};
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(measure);
};
addEventListener('scroll', onScroll, { passive: true });
// A page that the window shows whole, or opened scrolled down, counts at once.
onScroll();

// The home page's sections, once each, when a good part of one is in view.
const sectionEls = document.querySelectorAll<HTMLElement>('[data-section]');
if (sectionEls.length > 0 && 'IntersectionObserver' in window) {
  const watcher = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        watcher.unobserve(element);
        send({ e: 'section', section: element.dataset.section });
      }
    },
    { threshold: 0.3 },
  );
  for (const element of sectionEls) watcher.observe(element);
}

// The hero's film (a <video data-film>): started, half seen, ended, each once.
for (const video of document.querySelectorAll<HTMLVideoElement>('video[data-film]')) {
  const done = new Set<string>();
  const once = (film: 'play' | 'half' | 'end') => {
    if (done.has(film)) return;
    done.add(film);
    send({ e: 'film', film });
  };
  video.addEventListener('play', () => once('play'));
  video.addEventListener('timeupdate', () => {
    if (video.duration > 0 && video.currentTime / video.duration >= 0.5) once('half');
  });
  video.addEventListener('ended', () => once('end'));
}
// On YouTube instead (src/components/YouTube.astro): its frame tells nothing back, so only the start.
for (const play of document.querySelectorAll<HTMLElement>('[data-film] [data-youtube-play]')) {
  play.addEventListener('click', () => send({ e: 'film', film: 'play' }));
}
