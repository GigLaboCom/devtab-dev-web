/**
 * The home page's promo video and its section clips (docs repository:
 * store/promo-assets.md). The approach is VoxWrite's (voxwrite-web): short
 * clips that loop silently in a section (`autoplay muted loop playsinline`),
 * and one longer film with sound that plays only when asked, with its
 * VideoObject in the page's structured data and a video entry in the
 * sitemap. Unlike VoxWrite, the film is served from this site, not embedded
 * from YouTube: no frame of another site, no cookie, nothing for the cookie
 * banner, the policy stays `default-src 'self'`. When the film is on
 * YouTube, `youtube` gets its id: the hero then shows the YouTube facade
 * (src/components/YouTube.astro) and the structured data points at YouTube;
 * without an id, the file is the player exactly as before.
 *
 * The files are made by the extension's scripts/promo/film-render.mjs and
 * re-encoded for the web (film: 1280×720, H.264 CRF 25, AAC 128 k; clips:
 * 960×540, CRF 27, no sound), named after their content's hash so a
 * published file never changes under a cache. Budget: all of them under
 * 10 MB in git (now about 8 MB); anything bigger goes to a file host
 * outside the site, as VoxWrite's files-1 host is.
 *
 * Languages (docs: store/promo-assets.md §10): the film and the clips are
 * made in all six languages (~8 MB each, 48 MB in all: over the budget), so
 * the other five live on a file host, `PROMO_HOST`, under the names of
 * `PROMO_HOSTED`: the R2 bucket `devtab-dev-media` behind its custom domain
 * media.devtab.dev (since 2026-12-09). Their subtitles (well under 1 KB each)
 * stay in git, served by the site: a cross-origin `<track>` would need
 * `crossorigin` on the video and so CORS on the host for the film too.
 * Without a host (`PROMO_HOST` null) every page gets the English files from
 * git; `promoFor(locale)` picks.
 */
import type { Locale } from '../i18n';
import { isoDateTime } from './ldjson.ts';
import { isYoutubeId, youtubeEmbedUrl, youtubeThumbnailUrl, youtubeWatchUrl } from './youtube.ts';

export interface PromoFile {
  readonly url: string;
  readonly bytes: number;
}

export const PROMO_FILM = {
  mp4: { url: '/media/promo/promo.en.b8362999b5.mp4', bytes: 4_749_184 },
  vtt: { url: '/media/promo/promo.en.cf439127e4.vtt', bytes: 547 },
  /** WebP at twice the hero's 1024 CSS pixels, from the product's capture (script/poster.ts). */
  poster: { url: '/media/promo/promo.en.bedef21840.webp' },
  /** Its length in whole seconds. */
  seconds: 58,
  /** YYYY-MM-DD: the day it was made (`promoLd` gives it as a date and time in UTC). */
  uploadDate: '2026-12-11',
  /** The language of its captions and subtitles. */
  language: 'en',
  /** Its name and description for the structured data and the sitemap (the film speaks English). */
  name: 'DevTab.Dev: terminal, projects and tools in one Chrome tab',
  description:
    'A shell in a Chrome tab with split panes; a project’s changes reviewed chunk by chunk and committed, its Git log and blame; tools opened with Shift Shift over the terminal, a JWT and a JSON read offline.',
  /** Its id on YouTube once the owner uploads it (VoxWrite's channel), or null. */
  youtube: null as string | null,
} as const;

export const PROMO_CLIPS = {
  projects: { url: '/media/promo/projects.en.f86164ae4f.mp4', bytes: 894_813 },
  tools: { url: '/media/promo/tools.en.270d3e42bd.mp4', bytes: 476_483 },
} as const satisfies Record<string, PromoFile>;

/**
 * The file host of the other languages' films, posters and clips: the R2
 * bucket `devtab-dev-media` with its custom domain (not the cluster). The
 * site's policy allows its origin in `img-src` and `media-src`
 * (astro.config.mjs). Null would mean English everywhere.
 */
export const PROMO_HOST: string | null = 'https://media.devtab.dev/promo/';

export interface HostedPromo {
  readonly film: PromoFile;
  readonly vtt: PromoFile;
  readonly poster: string;
  readonly clips: { readonly projects: PromoFile; readonly tools: PromoFile };
}

/**
 * The other languages' files on `PROMO_HOST` (names relative to it, hashed as
 * the English ones), made 2026-12-11 (sources: docs repository,
 * store/assets/<lang>/video/web/). The `vtt` names are the site's own files
 * under /media/promo/, not the host's.
 */
export const PROMO_HOSTED: Partial<Record<Locale, HostedPromo>> = {
  ru: {
    film: { url: 'promo.ru.747073cf9f.mp4', bytes: 5170153 },
    vtt: { url: 'promo.ru.72232c51b0.vtt', bytes: 694 },
    poster: 'promo.ru.fbab49be85.jpg',
    clips: {
      projects: { url: 'projects.ru.fc41e6018e.mp4', bytes: 973994 },
      tools: { url: 'tools.ru.facc526c8d.mp4', bytes: 513429 },
    },
  },
  de: {
    film: { url: 'promo.de.3c8ca123e3.mp4', bytes: 4926994 },
    vtt: { url: 'promo.de.d4293ae59b.vtt', bytes: 539 },
    poster: 'promo.de.ad50a970b1.jpg',
    clips: {
      projects: { url: 'projects.de.dee41bcf4e.mp4', bytes: 946646 },
      tools: { url: 'tools.de.67731ddf0a.mp4', bytes: 497629 },
    },
  },
  es: {
    film: { url: 'promo.es.5d6b5dec6a.mp4', bytes: 5091584 },
    vtt: { url: 'promo.es.77fadfc147.vtt', bytes: 560 },
    poster: 'promo.es.0ce606722c.jpg',
    clips: {
      projects: { url: 'projects.es.469a8706c9.mp4', bytes: 948220 },
      tools: { url: 'tools.es.6235eb8463.mp4', bytes: 511743 },
    },
  },
  fr: {
    film: { url: 'promo.fr.a0076f2811.mp4', bytes: 4995909 },
    vtt: { url: 'promo.fr.393c40fdc1.vtt', bytes: 555 },
    poster: 'promo.fr.3fe1be9b72.jpg',
    clips: {
      projects: { url: 'projects.fr.b96ef176ca.mp4', bytes: 945393 },
      tools: { url: 'tools.fr.8418922298.mp4', bytes: 498293 },
    },
  },
  'pt-BR': {
    film: { url: 'promo.pt-BR.931b662c69.mp4', bytes: 5057874 },
    vtt: { url: 'promo.pt-BR.fd7f0cd52b.vtt', bytes: 555 },
    poster: 'promo.pt-BR.8b08483e19.jpg',
    clips: {
      projects: { url: 'projects.pt-BR.a7bc7de758.mp4', bytes: 950956 },
      tools: { url: 'tools.pt-BR.5482135029.mp4', bytes: 505304 },
    },
  },
};

/**
 * The tool pages' short clip, behind the "?" of the store card
 * (src/components/tools/CardClip.astro): each language's film without its
 * intro and outro, frames 92 to 1600 of the 30 fps master (3.07 s to
 * 53.37 s: the terminal, the projects with the review of a diff, the tools),
 * 50.3 s, 960×540, H.264 CRF 28, no sound, `+faststart`; its poster is the
 * clip's first frame, WebP. Made 2026-12-12 from the films of 2026-12-11
 * (docs repository: tasks/card-clip.done.md). All six on `PROMO_HOST`, none
 * in git: about 1.9 MB each.
 */
export interface CardClip {
  readonly mp4: PromoFile;
  readonly poster: PromoFile;
}

export const CARD_CLIPS: Record<Locale, CardClip> = {
  en: {
    mp4: { url: 'card.en.8c9708a6e3.mp4', bytes: 1823907 },
    poster: { url: 'card.en.4d7aca5f92.webp', bytes: 6774 },
  },
  ru: {
    mp4: { url: 'card.ru.a9d7175a2e.mp4', bytes: 1953176 },
    poster: { url: 'card.ru.84f80cd105.webp', bytes: 7694 },
  },
  de: {
    mp4: { url: 'card.de.5cc0d5a2ec.mp4', bytes: 1901996 },
    poster: { url: 'card.de.1640d05568.webp', bytes: 7164 },
  },
  es: {
    mp4: { url: 'card.es.b6345d11df.mp4', bytes: 1957678 },
    poster: { url: 'card.es.806c3995ef.webp', bytes: 7390 },
  },
  fr: {
    mp4: { url: 'card.fr.ed42e8674f.mp4', bytes: 1912421 },
    poster: { url: 'card.fr.2e7eb6543e.webp', bytes: 7526 },
  },
  'pt-BR': {
    mp4: { url: 'card.pt-BR.3e426cbcad.mp4', bytes: 1968306 },
    poster: { url: 'card.pt-BR.5a943ad7fd.webp', bytes: 7332 },
  },
};

/** The card's clip and poster for a page's language (English if it has none), on the host; none without a host. */
export function cardClipFor(
  locale: Locale,
  host: string | null = PROMO_HOST,
  clips: Partial<Record<Locale, CardClip>> = CARD_CLIPS,
): { readonly mp4: string; readonly poster: string } | null {
  const clip = clips[locale] ?? clips.en;
  if (!host || !clip) return null;
  return { mp4: new URL(clip.mp4.url, host).href, poster: new URL(clip.poster.url, host).href };
}

/** The words of each language's subtitle track. */
const TRACK_LABEL: Record<Locale, string> = {
  en: 'English',
  ru: 'Русский',
  de: 'Deutsch',
  es: 'Español',
  fr: 'Français',
  'pt-BR': 'Português (Brasil)',
};

export interface PromoChoice {
  readonly mp4: string;
  readonly vtt: string;
  readonly poster: string;
  readonly clips: { readonly projects: string; readonly tools: string };
  /** The language the files speak: the page's, or English when it has none yet. */
  readonly language: Locale;
  readonly trackLabel: string;
}

/** The film and clips for a page's language, English when the host or its files are missing. */
export function promoFor(
  locale: Locale,
  host: string | null = PROMO_HOST,
  hosted: Partial<Record<Locale, HostedPromo>> = PROMO_HOSTED,
): PromoChoice {
  const files = locale === 'en' || !host ? undefined : hosted[locale];
  if (!files || !host)
    return {
      mp4: PROMO_FILM.mp4.url,
      vtt: PROMO_FILM.vtt.url,
      poster: PROMO_FILM.poster.url,
      clips: { projects: PROMO_CLIPS.projects.url, tools: PROMO_CLIPS.tools.url },
      language: 'en',
      trackLabel: TRACK_LABEL.en,
    };
  const at = (name: string) => new URL(name, host).href;
  return {
    mp4: at(files.film.url),
    vtt: `/media/promo/${files.vtt.url}`,
    poster: at(files.poster),
    clips: { projects: at(files.clips.projects.url), tools: at(files.clips.tools.url) },
    language: locale,
    trackLabel: TRACK_LABEL[locale],
  };
}

/** A film as the structured data and the sitemap give it (src/lib/ldjson.ts). */
export interface FilmLd {
  name: string;
  description: string;
  thumbnailUrl: string;
  /** Our own file, when the film is served from the site. */
  contentUrl?: string;
  /** YouTube's frame and page, when the film is there. */
  embedUrl?: string;
  url?: string;
  captionUrl?: string;
  seconds: number;
  /** ISO 8601 with a time and its zone (`isoDateTime`, src/lib/ldjson.ts): `2026-12-11T00:00:00+00:00`. */
  uploadDate: string;
  inLanguage: string;
  /** Its moments, when it has any to name (a film of the guide: its steps). */
  clips?: readonly FilmClip[];
}

/** A moment of a film (`hasPart`, Google's `Clip`): its name, its seconds, and the page's address that opens it there. */
export interface FilmClip {
  name: string;
  start: number;
  end: number;
  url: string;
}

/**
 * The promo film as the structured data and the sitemap give it: with a
 * YouTube id, YouTube's poster, frame and page (as VoxWrite's VideoObject);
 * without one, our poster, file and subtitles on `origin`.
 */
export function promoLd(origin: string, youtube: string | null = PROMO_FILM.youtube): FilmLd {
  const uploadDate = isoDateTime(PROMO_FILM.uploadDate);
  // Our own constant: a wrong one stops the build rather than leave the home page's film undated.
  if (!uploadDate) throw new Error(`PROMO_FILM.uploadDate is no date: ${PROMO_FILM.uploadDate}`);
  const common = {
    name: PROMO_FILM.name,
    description: PROMO_FILM.description,
    seconds: PROMO_FILM.seconds,
    uploadDate,
    inLanguage: PROMO_FILM.language,
  };
  return isYoutubeId(youtube)
    ? {
        ...common,
        thumbnailUrl: youtubeThumbnailUrl(youtube),
        embedUrl: youtubeEmbedUrl(youtube),
        url: youtubeWatchUrl(youtube),
      }
    : {
        ...common,
        thumbnailUrl: new URL(PROMO_FILM.poster.url, origin).href,
        contentUrl: new URL(PROMO_FILM.mp4.url, origin).href,
        captionUrl: new URL(PROMO_FILM.vtt.url, origin).href,
      };
}
