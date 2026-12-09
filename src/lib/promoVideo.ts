/**
 * The home page's promo video and its section clips (docs repository:
 * store/promo-assets.md). The approach is VoxWrite's (voxwrite-web): short
 * clips that loop silently in a section (`autoplay muted loop playsinline`),
 * and one longer film with sound that plays only when asked, with its
 * VideoObject in the page's structured data and a video entry in the
 * sitemap. Unlike VoxWrite, the film is served from this site, not embedded
 * from YouTube: no frame of another site, no cookie, nothing for the cookie
 * banner, the policy stays `default-src 'self'`. When the film is on
 * YouTube, `youtube` gets its id; the file stays the page's player.
 *
 * The files are made by the extension's scripts/promo/film-render.mjs and
 * re-encoded for the web (film: 1280×720, H.264 CRF 25, AAC 128 k; clips:
 * 960×540, CRF 27, no sound), named after their content's hash so a
 * published file never changes under a cache. Budget: all of them under
 * 10 MB in git (now about 8 MB); anything bigger goes to a file host
 * outside the site, as VoxWrite's files-1 host is.
 */

export interface PromoFile {
  readonly url: string;
  readonly bytes: number;
}

export const PROMO_FILM = {
  mp4: { url: '/media/promo/promo.en.3e91654d30.mp4', bytes: 6_072_864 },
  vtt: { url: '/media/promo/promo.en.f63edc7702.vtt', bytes: 546 },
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

/** The film as the structured data and the sitemap give it: absolute addresses on `origin`. */
export const promoLd = (origin: string) => ({
  name: PROMO_FILM.name,
  description: PROMO_FILM.description,
  thumbnailUrl: new URL(PROMO_FILM.poster.url, origin).href,
  contentUrl: new URL(PROMO_FILM.mp4.url, origin).href,
  captionUrl: new URL(PROMO_FILM.vtt.url, origin).href,
  seconds: PROMO_FILM.seconds,
  uploadDate: PROMO_FILM.uploadDate,
  inLanguage: PROMO_FILM.language,
});
