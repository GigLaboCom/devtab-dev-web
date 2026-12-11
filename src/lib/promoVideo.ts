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
import { isYoutubeId, youtubeEmbedUrl, youtubeThumbnailUrl, youtubeWatchUrl } from './youtube.ts';

export interface PromoFile {
  readonly url: string;
  readonly bytes: number;
}

export const PROMO_FILM = {
  mp4: { url: '/media/promo/promo.en.3e91654d30.mp4', bytes: 6_072_864 },
  vtt: { url: '/media/promo/promo.en.cf439127e4.vtt', bytes: 547 },
  poster: { url: '/images/screens/hero-terminal-tools.jpg' },
  /** Its length in whole seconds. */
  seconds: 58,
  /** YYYY-MM-DD: the day it was made. */
  uploadDate: '2026-12-09',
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
  projects: { url: '/media/promo/projects.en.4d02e183cd.mp4', bytes: 1_222_925 },
  tools: { url: '/media/promo/tools.en.75663d8408.mp4', bytes: 682_914 },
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
 * the English ones), made 2026-12-09 (sources: docs repository,
 * store/assets/<lang>/video/web/). The `vtt` names are the site's own files
 * under /media/promo/, not the host's.
 */
export const PROMO_HOSTED: Partial<Record<Locale, HostedPromo>> = {
  ru: {
    film: { url: 'promo.ru.3839c85c2b.mp4', bytes: 6469348 },
    vtt: { url: 'promo.ru.72232c51b0.vtt', bytes: 694 },
    poster: 'promo.ru.1d5230b751.jpg',
    clips: {
      projects: { url: 'projects.ru.906273db88.mp4', bytes: 1306625 },
      tools: { url: 'tools.ru.af24c160af.mp4', bytes: 754187 },
    },
  },
  de: {
    film: { url: 'promo.de.aef97510df.mp4', bytes: 6384096 },
    vtt: { url: 'promo.de.d4293ae59b.vtt', bytes: 539 },
    poster: 'promo.de.8504e612a0.jpg',
    clips: {
      projects: { url: 'projects.de.7ab3dcebfe.mp4', bytes: 1270669 },
      tools: { url: 'tools.de.426d29d1d3.mp4', bytes: 719992 },
    },
  },
  es: {
    film: { url: 'promo.es.63b69aa1d3.mp4', bytes: 6449678 },
    vtt: { url: 'promo.es.77fadfc147.vtt', bytes: 560 },
    poster: 'promo.es.da829ad7ed.jpg',
    clips: {
      projects: { url: 'projects.es.4fe8d70c97.mp4', bytes: 1298148 },
      tools: { url: 'tools.es.58ea33c4ee.mp4', bytes: 735452 },
    },
  },
  fr: {
    film: { url: 'promo.fr.9a0e0af6b8.mp4', bytes: 6394911 },
    vtt: { url: 'promo.fr.393c40fdc1.vtt', bytes: 555 },
    poster: 'promo.fr.33a490b006.jpg',
    clips: {
      projects: { url: 'projects.fr.53970f1201.mp4', bytes: 1295774 },
      tools: { url: 'tools.fr.b304787783.mp4', bytes: 731505 },
    },
  },
  'pt-BR': {
    film: { url: 'promo.pt-BR.6b8339f637.mp4', bytes: 6460624 },
    vtt: { url: 'promo.pt-BR.fd7f0cd52b.vtt', bytes: 555 },
    poster: 'promo.pt-BR.573c6d4aa9.jpg',
    clips: {
      projects: { url: 'projects.pt-BR.dd732de98f.mp4', bytes: 1286216 },
      tools: { url: 'tools.pt-BR.15bdf483be.mp4', bytes: 734811 },
    },
  },
};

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
  uploadDate: string;
  inLanguage: string;
}

/**
 * The promo film as the structured data and the sitemap give it: with a
 * YouTube id, YouTube's poster, frame and page (as VoxWrite's VideoObject);
 * without one, our poster, file and subtitles on `origin`.
 */
export function promoLd(origin: string, youtube: string | null = PROMO_FILM.youtube): FilmLd {
  const common = {
    name: PROMO_FILM.name,
    description: PROMO_FILM.description,
    seconds: PROMO_FILM.seconds,
    uploadDate: PROMO_FILM.uploadDate,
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
