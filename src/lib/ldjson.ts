/**
 * The structured data of a page (JSON-LD, schema.org), built from data: one
 * `@graph` per page, in the page's language, written by `BaseLayout.astro`
 * into `<script type="application/ld+json">` (a data block, not a script: the
 * content security policy does not apply to it).
 *
 * - `WebSite` and `Organization`: the site and its publisher, the same on
 *   every page (the logo is the brand's icon, `src/brand/icons.ts`);
 * - `WebPage`: this page, its name and description exactly the page's title
 *   and description from the catalogue, its `dateModified` the page's
 *   `modified` (`src/lib/pages.ts`), which the sitemap's `<lastmod>` reads too;
 * - `BreadcrumbList`: the home page and every page on the way down the path,
 *   by their titles (none on the home page itself);
 * - on the home page, `SoftwareApplication`: the extension, a Chrome
 *   (`BrowserApplication`) application by name and description, and its
 *   listing in the Chrome Web Store as `installUrl` once there is one; with
 *   a listing in Firefox Add-ons too, an application for both browsers with
 *   both listings (`installs`);
 * - on the page about Firefox (`firefox`), `SoftwareApplication`: the
 *   extension's build for Firefox, the version it needs, and its listing;
 * - on a tool page (`tool`, src/lib/tools/ld.ts): the tool as a
 *   `WebApplication` when the page carries it working (`#try`, with a
 *   `UseAction` there), and as a
 *   `SoftwareApplication` (`DeveloperApplication`, in Chrome) by the page's
 *   heading and the line under it, the same listings; its film as a `VideoObject` when the build
 *   publishes it with its poster (name, steps, poster, file, length, the
 *   page's date as the day it was put up (`isoDateTime`), its subtitles as a `caption`
 *   when the build publishes them); its questions as a `FAQPage`, the
 *   same words the page shows. Google shows neither an FAQ nor a how-to rich
 *   result any more (FAQ since 2026-05-07, how-to since 2023-09-13): the
 *   FAQPage is for the other readers of schema.org, and the steps stay text,
 *   with no `HowTo`.
 *
 * - on a page of the guide with films (`films`, src/lib/docs/films.ts): each
 *   film as a `VideoObject` at its place (`#film-<id>`), its steps as its key
 *   moments (`hasPart` of `Clip`s, which Google's documentation still takes:
 *   checked 2026-12-29) when it is long enough for them.
 *
 * Only what is true and shown: no price, offer, rating or review (the plans'
 * prices come from the API, and no static page shows one), no how-to. Pure,
 * no Astro import, so that the tests run it too.
 */

export interface LdJsonInput {
  /** The page's language, a BCP 47 tag. */
  locale: string;
  /** Every language of the site, for the site's `inLanguage`. */
  locales: readonly string[];
  /** The site's origin with a trailing slash (`https://devtab.dev/`). */
  siteUrl: string;
  /** The site's name, the wordmark. */
  siteName: string;
  /** The page's canonical URL. */
  url: string;
  /** The page's own title and description, as the catalogue has them. */
  name: string;
  description: string;
  /** YYYY-MM-DD, the page's `modified`. */
  modified: string;
  /** The share card's absolute URL. */
  image: string;
  /** The publisher's logo: an absolute URL and its size. */
  logo: { url: string; width: number; height: number };
  /** The pages from the home page down to this one, this one last: absolute URLs and titles. */
  breadcrumbs: readonly { name: string; url: string }[];
  /** On the home page: the extension the site is about, and its promo film when the page shows one. */
  software?: { name: string; description: string; video?: FilmLd };
  /** On a docs page: its film on YouTube (front matter `youtube:`). */
  video?: FilmLd;
  /** On a docs page: the films that stand on it (src/lib/docs/films.ts), each with the anchor of its place. */
  films?: readonly (FilmLd & { anchor: string })[];
  /** On a tool page: the tool, its film and its questions (src/lib/tools/ld.ts). */
  tool?: ToolLd;
  /** On the page about Firefox: the extension there, by the page's own words. */
  firefox?: { name: string; description: string };
  /** The extension's listing in the Chrome Web Store (src/lib/store.ts), when it is public. */
  installUrl?: string;
  /** Its listing in Microsoft Edge Add-ons, when that is public. */
  edgeInstallUrl?: string;
  /** Its listing in Firefox Add-ons, when that is public. */
  firefoxInstallUrl?: string;
}

/** The oldest Firefox the extension's build takes, as its manifest says; the page about Firefox says the same. */
export const FIREFOX_REQUIRED = 'Firefox 153 or later';

/** The browsers whose stores have the extension: Chrome, and Edge and Firefox once they list it. */
const browsers = (input: LdJsonInput): string =>
  ['Chrome', input.edgeInstallUrl && 'Edge', input.firefoxInstallUrl && 'Firefox'].filter(Boolean).join(', ');

/** Where each of them installs it from. */
const installs = (input: LdJsonInput): Node => {
  if (!input.installUrl) return {};
  const listings = [input.installUrl, input.edgeInstallUrl, input.firefoxInstallUrl].filter(url => url !== undefined);
  return { installUrl: listings.length > 1 ? listings : input.installUrl };
};

/** A tool page's structured data: only what the page shows. */
export interface ToolLd {
  /** The page's heading and the line under it. */
  name: string;
  description: string;
  /** The film, when the build publishes it with its poster. */
  video?: {
    name: string;
    description: string;
    thumbnailUrl: string;
    contentUrl: string;
    /** Its length in whole seconds, as the page's caption says it. */
    seconds: number;
    /** ISO 8601 with a time and its zone (`isoDateTime`): `2026-12-12T00:00:00+00:00`. */
    uploadDate: string;
    /** Its subtitles (WebVTT, the steps' captions in the page's language), when the build publishes them. */
    captionUrl?: string;
  };
  /** The questions and answers; an answer is the small HTML a FAQ answer may hold. */
  faq: readonly { question: string; answer: string }[];
  /**
   * The tool working in the page itself (docs/live-tools.md), when the page carries it: the section's line under its
   * heading. A `WebApplication` at the section (`#try`), free, with the action of using it there.
   */
  live?: { description: string };
}

/** A length in seconds as ISO 8601: `PT22S`, `PT1M54S`. */
export const isoDuration = (seconds: number) =>
  seconds >= 60 ? `PT${Math.floor(seconds / 60)}M${seconds % 60}S` : `PT${seconds}S`;

/**
 * A film's date as Google wants it in `uploadDate` and in the video sitemap's `<video:publication_date>`: ISO 8601
 * with a time and its zone. A day (YYYY-MM-DD) becomes its midnight in UTC, `2026-12-11T00:00:00+00:00`, the same
 * whatever the build machine's zone; a date and time with its zone stays as it is. Anything else (empty, a time
 * without a zone, a day that is no day) is `undefined`, and the film is left out: a VideoObject needs its date. The
 * page dates (`dateModified`, `<lastmod>`) stay days: Google takes a day there.
 */
export function isoDateTime(value: string | undefined): string | undefined {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})(T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d))?$/.exec(
      value ?? '',
    );
  if (!match) return undefined;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return undefined;
  return match[4] ? value : `${match[1]}-${match[2]}-${match[3]}T00:00:00+00:00`;
}

import type { FilmLd } from './promoVideo.ts';

type Node = Record<string, unknown>;

/** A film's VideoObject: our file and subtitles, or YouTube's frame and page. */
function filmNode(film: FilmLd, id: string, organization: string): Node {
  return {
    '@type': 'VideoObject',
    '@id': id,
    name: film.name,
    description: film.description,
    thumbnailUrl: [film.thumbnailUrl],
    ...(film.contentUrl ? { contentUrl: film.contentUrl, encodingFormat: 'video/mp4' } : {}),
    ...(film.embedUrl ? { embedUrl: film.embedUrl } : {}),
    ...(film.url ? { url: film.url } : {}),
    duration: isoDuration(film.seconds),
    uploadDate: film.uploadDate,
    inLanguage: film.inLanguage,
    ...(film.captionUrl
      ? {
          caption: {
            '@type': 'MediaObject',
            contentUrl: film.captionUrl,
            encodingFormat: 'text/vtt',
            inLanguage: film.inLanguage,
          },
        }
      : {}),
    ...(film.clips?.length
      ? {
          hasPart: film.clips.map(clip => ({
            '@type': 'Clip',
            name: clip.name,
            startOffset: clip.start,
            endOffset: clip.end,
            url: clip.url,
          })),
        }
      : {}),
    publisher: { '@id': organization },
  };
}

export function pageGraph(input: LdJsonInput): { '@context': string; '@graph': Node[] } {
  const website = `${input.siteUrl}#website`;
  const organization = `${input.siteUrl}#organization`;
  const webpage = `${input.url}#webpage`;
  const breadcrumb = `${input.url}#breadcrumb`;
  const software = `${input.siteUrl}#software`;
  const withBreadcrumbs = input.breadcrumbs.length > 1;
  const tool = input.tool;
  const app = `${input.url}#app`;
  const video = `${input.url}#video`;
  const films = (input.films ?? []).map(film => ({ film, id: `${input.url}#${film.anchor}` }));

  const graph: Node[] = [
    // The page first: an audit takes the first node whose `url` is the page as the page's own.
    {
      '@type': 'WebPage',
      '@id': webpage,
      url: input.url,
      name: input.name,
      description: input.description,
      inLanguage: input.locale,
      dateModified: input.modified,
      isPartOf: { '@id': website },
      publisher: { '@id': organization },
      primaryImageOfPage: { '@type': 'ImageObject', url: input.image },
      ...(withBreadcrumbs ? { breadcrumb: { '@id': breadcrumb } } : {}),
      ...(input.software ? { about: { '@id': software } } : {}),
      ...((tool ?? input.firefox) ? { about: { '@id': app } } : {}),
      ...(tool?.video || input.software?.video || input.video ? { video: { '@id': video } } : {}),
      ...(films.length > 0 ? { video: films.map(({ id }) => ({ '@id': id })) } : {}),
    },
    {
      '@type': 'WebSite',
      '@id': website,
      url: input.siteUrl,
      name: input.siteName,
      inLanguage: [...input.locales],
      publisher: { '@id': organization },
    },
    {
      '@type': 'Organization',
      '@id': organization,
      name: input.siteName,
      url: input.siteUrl,
      logo: { '@type': 'ImageObject', ...input.logo },
    },
  ];
  if (withBreadcrumbs) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': breadcrumb,
      itemListElement: input.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    });
  }
  if (input.software) {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': software,
      name: input.software.name,
      description: input.software.description,
      applicationCategory: 'BrowserApplication',
      operatingSystem: browsers(input),
      url: input.siteUrl,
      ...installs(input),
      image: input.image,
      publisher: { '@id': organization },
      ...(input.software.video ? { subjectOf: { '@id': video } } : {}),
    });
    if (input.software.video) graph.push(filmNode(input.software.video, video, organization));
  }
  if (input.firefox) {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': app,
      name: input.firefox.name,
      description: input.firefox.description,
      applicationCategory: 'BrowserApplication',
      operatingSystem: 'Firefox',
      softwareRequirements: FIREFOX_REQUIRED,
      url: input.url,
      ...(input.firefoxInstallUrl ? { installUrl: input.firefoxInstallUrl } : {}),
      inLanguage: input.locale,
      publisher: { '@id': organization },
    });
  }
  if (input.video) graph.push(filmNode(input.video, video, organization));
  for (const { film, id } of films) graph.push(filmNode(film, id, organization));
  if (tool) {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': app,
      name: tool.name,
      description: tool.description,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: browsers(input),
      url: input.url,
      ...installs(input),
      inLanguage: input.locale,
      publisher: { '@id': organization },
      ...(tool.video ? { subjectOf: { '@id': video } } : {}),
    });
    if (tool.video) {
      graph.push({
        '@type': 'VideoObject',
        '@id': video,
        name: tool.video.name,
        description: tool.video.description,
        thumbnailUrl: [tool.video.thumbnailUrl],
        contentUrl: tool.video.contentUrl,
        encodingFormat: 'video/mp4',
        duration: isoDuration(tool.video.seconds),
        uploadDate: tool.video.uploadDate,
        inLanguage: input.locale,
        // schema.org: subtitles as a MediaObject with their format.
        ...(tool.video.captionUrl
          ? {
              caption: {
                '@type': 'MediaObject',
                contentUrl: tool.video.captionUrl,
                encodingFormat: 'text/vtt',
                inLanguage: input.locale,
              },
            }
          : {}),
        publisher: { '@id': organization },
      });
    }
    if (tool.live) {
      graph.push({
        '@type': 'WebApplication',
        '@id': `${input.url}#web-app`,
        name: tool.name,
        description: tool.live.description,
        applicationCategory: 'DeveloperApplication',
        browserRequirements: 'Requires JavaScript.',
        url: `${input.url}#try`,
        inLanguage: input.locale,
        isAccessibleForFree: true,
        isPartOf: { '@id': webpage },
        publisher: { '@id': organization },
        potentialAction: { '@type': 'UseAction', target: `${input.url}#try` },
      });
    }
    if (tool.faq.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${input.url}#faq`,
        inLanguage: input.locale,
        isPartOf: { '@id': webpage },
        mainEntity: tool.faq.map(entry => ({
          '@type': 'Question',
          name: entry.question,
          acceptedAnswer: { '@type': 'Answer', text: entry.answer },
        })),
      });
    }
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/**
 * The graph as the text of a `<script type="application/ld+json">`: `<` is
 * escaped so that no string can close the element.
 */
export function ldJsonText(graph: object): string {
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}

/**
 * The locale-neutral paths from the home page down to `path`, each one a
 * page of the site: `pro/checkout/` → `''`, `pro/`, `pro/checkout/`. A level
 * that is no page (`isPage` false) is skipped.
 */
export function breadcrumbPaths(path: string, isPage: (path: string) => boolean): string[] {
  const segments = path.split('/').filter(Boolean);
  const levels = segments.map((_, index) => `${segments.slice(0, index + 1).join('/')}/`);
  return ['', ...levels.filter(level => isPage(level))];
}
