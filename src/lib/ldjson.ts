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
 *   (`BrowserApplication`) application by name and description only.
 *
 * Only what is true and shown: no price, offer, rating or review (the plans'
 * prices come from the API and the home page's copy is a placeholder), no
 * FAQ or how-to. Pure, no Astro import, so that the tests run it too.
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
  /** On the home page: the extension the site is about. */
  software?: { name: string; description: string };
}

type Node = Record<string, unknown>;

export function pageGraph(input: LdJsonInput): { '@context': string; '@graph': Node[] } {
  const website = `${input.siteUrl}#website`;
  const organization = `${input.siteUrl}#organization`;
  const webpage = `${input.url}#webpage`;
  const breadcrumb = `${input.url}#breadcrumb`;
  const software = `${input.siteUrl}#software`;
  const withBreadcrumbs = input.breadcrumbs.length > 1;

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
      operatingSystem: 'Chrome',
      url: input.siteUrl,
      image: input.image,
      publisher: { '@id': organization },
    });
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
