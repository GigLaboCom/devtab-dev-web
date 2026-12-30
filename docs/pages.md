# The pages

Styling, icons, the legal pages, analytics and cookies, search engines and agents, the
documentation and the tool pages, and the site's address. Back to [development](development.md).

## Styling

Tailwind CSS v4 through its Vite plugin (`src/styles/global.css`). Colours,
radius and type faces come from one file, `src/styles/tokens.css`, under
shadcn/ui's names; components name tokens through utilities
(`bg-background`, `text-muted-foreground`) and never a colour value.

The look is a "Tech Forward" layout in the colours of the owner's mark
(`src/brand/icon-128.svg`): the mark's dark tile for the dark theme's
ground and surfaces, its border's cyan → green → lime for emphasis and the
main action, Inter for text and JetBrains Mono for the technical voice
(labels, code). The neon hues read on dark (12:1 and more) and not on light
(1.1 to 1.4:1), so the light theme gives each a deep shade of the same hue
for text, links and buttons (`--hue-cyan`, `--hue-green`, `--hue-lime`, 5:1
and more against its ground) and keeps the neon (`--brand-*`) for glows and
the icon; buttons carry dark text on the dark theme's neon and white text
on the light theme's deep shades (`--action-foreground`). The faces are self-hosted from `@fontsource-variable`
(imported by `BaseLayout.astro`, so Vite bundles the files): nothing loads
from another host. The style's shared pieces (buttons, the section's label
and title, windows, cards, icon chips, the backgrounds, the entrance) are
classes in `global.css`'s components layer. Motion is CSS only: the hero
fades in, and sections rise into view by a scroll-driven animation where the
browser has one; `prefers-reduced-motion` turns it all off.

The home page's copy is `landing` in the catalogues; its Markdown twin says
the same sections, and /llms.txt its facts. Its pictures are the product's
captures, `src/assets/screens/*.jpg`, made by the extension's
`scripts/promo/capture.mjs` on its demo data; the plan of the promotion
assets is `store/promo-assets.md` in the docs repository.

### Pictures

A page's pictures live in `src/assets/` (the home page's captures in
`screens/`, the documentation's in `docs/`, which its Markdown names as
`/images/docs/…`), never in `public/`. Astro's image service makes them
WebP when the site is built (`image` in `astro.config.mjs`, with sharp, a
development dependency: the server never resizes anything), at the widths
their box needs at one and two pixels per CSS pixel, with `srcset`, `sizes`,
`width` and `height` (`src/lib/zoom.ts`); the quality and the encoder's
settings are `src/lib/images.ts`, and a PNG kept at its own size is
lossless (`src/lib/imageService.ts`). A picture shown smaller than it is
links its whole WebP, and `src/components/ZoomDialog.astro` opens it in a
dialog: the page's picture at once, scaled up, then the whole one when it
has loaded; the home page's looping clips open large the same way. Without
script the link opens the file. `tests/site.test.ts` checks that every
picture is WebP with its size and that every candidate exists.

A film's poster is one file (`poster` has no `srcset`): WebP, twice the
widest box it is shown in, named after its content's hash, made with
`node script/poster.ts <source> <name>`; the home page's English one is in
`public/media/promo/`, the other languages' are on the file host.

### Code font

A visitor chooses the font and the size of code in the header ("Aa",
`src/components/CodeFontSwitch.astro`, beside the theme switch; below 640
pixels in the phone menu, the fonts in a `<select>`). Free, by the
owner's word (D94); the visitor's computer's own fonts are for later.
`src/lib/codeFont.ts` lists the fonts — JetBrains Mono (the default), IBM
Plex Mono, Fira Code, Source Code Pro, Cascadia Code and Hack, each under an
open licence and with Cyrillic, self-hosted from `@fontsource` and
`hack-font` — and the sizes, in steps: 12, 13 (the default), 14, 16 and 18
pixels. Every face is declared on every page; the browser downloads only
the one in use. Their licences are `public/licenses/fonts.txt`, linked from
the footer beside the third-party notices.

- The choice is kept in `localStorage['devtab-code-font']`
  (`{"family":"fira-code","size":14}`; no key with the defaults), never sent
  anywhere, analytics included, and listed on the cookie policy. The theme's
  script in `<head>` (`src/lib/themeScript.ts`, allowed by its hash) reads it
  before the first paint and sets `data-code-font` and `data-code-size` on
  `<html>` (none with the defaults); junk in the key reads as the defaults.
  A change in another tab comes through the `storage` event.
- `global.css` turns the attributes into `--code-font`, `--code-size` and
  `--code-leading`, read through `font-code` and `text-code` (and by every
  `code`, `pre`, `kbd` and `samp`): the documentation's code, the tool
  pages' examples and inline code, the live tool's example, and the live
  tools' frames, whose `--font-mono` and `--text-code` it sets. `font-mono`
  stays the site's own face for its small labels, which are not code.
- The editors of Text Diff and the scratches (wasm, their own frame) are handed the choice when they mount and on
  every change (`codeFont`, `setCodeFont`; `codeChoiceOn` in `src/lib/codeFont.ts`): they draw the font from the
  bundle's own TTF, fetched only when chosen; with the defaults they keep the one inside their module.
- No layout shift: the room each live tool takes is measured for every size
  step and the tallest of the fonts (`script/live-heights.ts`).

## Icons

The favicons, the app icons (Android, iOS, Windows), the Safari pinned-tab
mask, the web app manifest and `browserconfig.xml` are drawn from the owner's
DevTab.Dev mark, three drawings in `src/brand/`, byte for byte the
extension's `extension/icons-src/`: `icon-16.svg` (16 and 32 px, the SVG
favicon; its edges on the 16 px grid), `icon-48.svg` (48 px and the
header's logo, `public/logo.svg`: the master without its small accents and
its glow) and `icon-128.svg` (the master, 96 px and up). `src/brand/tile.ts`
builds the drawings from them (the master full bleed on its dark ground for
iOS, Windows and Android's maskable icon, the wide Windows tile, and the
sign alone in white, `public/logo-white.svg`, and in black, Safari's mask),
`src/brand/icons.ts` says which file is rendered from which drawing at which
size, and
`src/components/HeadIcons.astro` writes the head's tags for them.

```bash
pnpm icons              # into public/
pnpm icons --out <dir>  # somewhere else, to preview a change
```

The output is committed, so the build needs no sharp for them; run `pnpm icons`
after changing the art or the list, and commit what it wrote. The share
cards are drawn by the build instead ("Share cards", below).
`tests/icons.test.ts` fails when a listed file is missing, has the wrong
size or no longer matches the sources.

## Legal pages

`/terms/`, `/privacy/` and `/cookies/` (`src/lib/legal.ts`), linked from the footer's "Legal" column and from each other. Their texts
are working ones, after the owner's other product's pages, fitted to this
product's facts (the specifications' privacy facts, the plans from the API,
the trial without a card, licences, Stripe), and await the owner; the
refunds are an open decision. They live in the catalogues as sections of
paragraphs and lists (`pages.terms`, `pages.privacy`),
`src/components/LegalDocument.astro` renders them, and the twins carry them
too.

Who provides the site is the deployment's, never committed: the build reads
`PUBLIC_LEGAL_NAME`, `PUBLIC_LEGAL_ADDRESS` (lines separated by `;`),
`PUBLIC_LEGAL_REPRESENTATIVE` and `PUBLIC_LEGAL_EMAIL`
(`src/lib/operator.ts`, `deploy/web.env.example`); the texts name them as
`{operator}`, `{email}` and `{site}`. Unset, each shows its variable in
brackets, so a build without them is plainly not one to publish.

## Analytics and cookies

Google Analytics 4 with Consent Mode v2 and a cookie banner, the logic the
owner's design gallery uses (`src/lib/analytics.ts` says it all):

- **The id is a build value**, `PUBLIC_GA_ID` (a GA4 measurement id,
  `G-…`), like `SITE_URL`: the pages are prerendered, so it is written into
  them when the site is built, and a change needs a new build. Unset or
  empty, the site has no analytics, no banner and no script but the
  theme's, and its policy names no other host; a malformed id fails the
  build.

  ```bash
  PUBLIC_GA_ID=G-XXXXXXXXXX pnpm build     # and the tests with the same value
  ```

- **Google Tag Manager**: `PUBLIC_GTM_ID` (`GTM-` and 4 to 12 letters or
  digits; malformed fails the build), set for production as the Actions
  variable of the same name. Either id turns analytics, the banner and
  the policy's Google hosts on. With a container the first script, after
  the same consent default, starts it as Google's snippet does
  (`gtm.start`) and gtm.js loads instead of gtag.js; the consent updates
  are unchanged, so tags in the container honour Consent Mode. Configure
  GA4 inside the container: with both ids set, gtag also configures the
  GA4 id itself, and a GA4 tag for the same id in the container would
  count every page twice. The policy allows only Google's tag and analytics
  hosts and the two scripts' hashes: Custom HTML tags, other vendors' tags
  and GTM's preview mode are blocked, and would need their hosts and hashes
  added to `astro.config.mjs` (and `GA_HOSTS`). No `<noscript>` iframe: it
  would need `frame-src`.

- **Before gtag.js loads**, every storage but security is `denied`
  (`gtag('consent', 'default', …)`): until the visitor chooses, GA4 gets only
  cookieless pings.
- **The banner asks only in the EU.** The consent script asks
  `/api-shared/ip` on the site's own host (the shared service the cluster's
  ingress routes there, as for the owner's other sites; it answers
  `{"isEu": …}`) and keeps the answer for the session. Outside the EU it
  grants everything without asking (`auto_grant`); when the answer cannot be
  had, as on a local run, it asks.
- **The choice** is kept in localStorage (`devtab-consent`, with a version)
  and applied to gtag on every page; `cookie_consent` events record it. The
  footer's "Cookie settings" reopens the banner; the cookie policy page,
  `/cookies/`, lists what the site stores (`pages.cookies.items`; the GA row
  only with analytics) and carries the same choices.
- The categories are the gallery's: essential (always), analytics,
  marketing and personalisation, mapped to Consent Mode's storages; the site
  sets nothing of the last two now, and the policy says so.

`tests/analytics.test.ts` checks the id, the first script and that the
consent script is valid; the build's tests (`site.test.ts`,
`server.test.ts`) allow Google's hosts and the analytics scripts only when
`PUBLIC_GA_ID` is set.

## Hero experiments and the site's own events

By the owner's word (2026-12-12): Google Analytics waits for consent and
cannot be relied on, so the site counts on its own server what it needs to
compare variants of the home page's hero, and the Chrome Web Store's report
of installs by UTM parameters says which variant brings installs.

- **Variants** (`src/lib/heroExperiment.ts`): the English home page carries
  the default variant's title and line in its HTML, one heading for whoever
  reads the text, and the other variants' as data beside them
  (`landing.heroVariants` in the catalogues; the other languages keep
  `landing.hero`, the list of languages is `heroExperimentLocales`). A
  script in its `<head>` (`heroScript`) picks one before the first paint
  and sets `data-hero` on `<html>`; a second right after the hero
  (`heroSwapScript`) puts that variant's words in while the page is parsed.
  Both are allowed by their hashes like the theme's. Nothing moves, and the
  page stays one cacheable file. `?utm_content=<id>` or `?v=<id>` forces any variant;
  otherwise the one kept in localStorage (`devtab-hero`) if it is still in
  `activeHeroVariants`, else one of those at random, then kept. No cookie.
  Crawlers and browsers without script see the first variant,
  `projects-git-terminal` (the owner's words).
  Fewer active variants answer sooner on a small audience: two at a time is
  the practical number.
- **Store links** (`storeHref`): every "Add to Chrome" carries
  `utm_source=devtab.dev`, `utm_medium=<place>` (`hero`, `band`, `plans`,
  `cta`, `header`, `toast`, `tool`, `firefox`, `docs`, `footer`; also its
  `data-place`) and `utm_campaign`, `none` in the HTML and the visitor's
  variant once `src/scripts/get-extension.ts` runs: the page's own, else the
  kept one. Links to Firefox Add-ons carry the same three
  ([Firefox](#firefox)), and so do those to Microsoft Edge Add-ons; the
  `cta` event names the place, not the store: each store's own report counts
  its visits.
- **The three stores side by side** (`src/lib/storeLinks.ts`): a button leads
  to the visitor's own browser's store; every page's footer and the home
  page's last call to action also link the Chrome Web Store, Microsoft Edge
  Add-ons and Firefox Add-ons by name, for whoever reads the page in one
  browser and wants the extension in another. The home page's twin and
  /llms.txt list them too. These are plain links: no event, and `none` as
  their campaign.
- **Events** (`src/lib/events.ts`, `src/scripts/site-events.ts`,
  `src/components/SiteEvents.astro`): every page but an isolated one sends
  `navigator.sendBeacon('/e/', …)` for `view`, `cta` (a store button, with
  its place), `scroll` (25, 50, 75, 100 %), `section` (the home page's
  `data-section`), `tool` (a tool's link on the home page, `data-tool`) and
  `film` (the hero's film: `play`, `half`, `end`). Each names the variant,
  the page, its language, the referring site's host and the link's `utm_*`
  (kept for the tab's session in sessionStorage, `devtab-visit`). The `view`
  of `/uninstalled/` alone also names the operating system the extension put
  in the address (`os`: `mac`, `win`, `linux`, `cros`; `src/lib/systems.ts`);
  the server adds the browser (`browser`: `chrome`, `edge`, `firefox`,
  `other`) and, where the address has no system, as from Firefox, the system,
  both from the user agent (`src/lib/browsers.ts`), so that removals are
  counted by browser and system without the form. An
  automated browser (`navigator.webdriver`) sends nothing unless its link
  says `utm_source=test`.
- **The endpoint** (`src/pages/e.ts`, `POST /e/`): a strict schema, at most
  2 KB, the site's own origin only, `DEVTAB_RATE_EVENTS_PER_IP` events an
  hour by address (600; the address is held in memory, never written),
  robots dropped (their user agent, or Cloudflare's `cf-verified-bot` and
  `cf-bot-score` where the zone sends them). A valid event is one JSON line
  on standard output, `"evt":"devtab_site"` first, with the country
  (`cf-ipcountry`) and the kind of device added; no IP address, cookie,
  user or session id, user agent or full referring address. Answer 204.

  ```json
  {
    "evt": "devtab_site",
    "e": "cta",
    "v": "agent",
    "path": "/",
    "lang": "en",
    "ref": "news.ycombinator.com",
    "utm_source": "hn",
    "utm_medium": "-",
    "utm_campaign": "launch",
    "utm_content": "agent",
    "utm_term": "-",
    "country": "DE",
    "device": "desktop",
    "place": "hero",
    "depth": "-",
    "section": "-",
    "tool": "-",
    "film": "-",
    "os": "-"
  }
  ```

- **Reading them**: the cluster's log collector takes the pod's output to
  the logs database; `ops/grafana/` has the dashboard and how to import it.
- **Privacy**: the privacy policy ("Analytics and cookies") and the cookie
  policy (`pages.cookies.items.hero`) say what is counted and stored, in
  every language.

`tests/hero.test.ts` runs the head's script (picks, forces, keeps, survives
junk and no storage, a crawler's default) and checks the stylesheet and the
pages; `tests/events.test.ts` the schema and the built server's endpoint;
`site.test.ts` the store links' parameters on every page.

## Search engines and agents

What search engines and AI agents read is built from the same data as the
pages, so it cannot drift from them: the page lists (`src/lib/pages.ts`,
`src/lib/serverPages.ts`) and the catalogues. `src/lib/seo.ts` lists the
indexed pages once: the prerendered ones and the server's with
`index: true`; the others carry `noindex` and appear in none of this.

- **Dates.** Every page has one `modified` day in its list. The sitemap's
  `<lastmod>` and the structured data's `dateModified` both read it. It
  moves when the page's visible text does (its markup or any catalogue
  string of it), never with the build: a date that changes on every
  deploy makes search engines ignore every date of the site.
- **Titles and descriptions.** The `<title>` is the page's title and
  ` · DevTab.Dev`, at most 60 characters and about 580 pixels of Google's Arial; the description 120 to 160
  characters; both unique in their locale, and `og:title` and
  `og:description` the same (`TITLE_MAX_CHARS`, `TITLE_MAX_PIXELS`,
  `DESCRIPTION_MIN_CHARS`, `DESCRIPTION_MAX_CHARS`). A few descriptions
  are shorter and await the owner's texts: those pages are listed in
  `shortDescriptionsAwaitingOwner`, not padded. The home page's description
  is the extension's own from the Chrome Web Store in every language (a word
  or two longer in Spanish and Portuguese, for the 120 characters).
- **Structured data** (`src/lib/ldjson.ts`): one JSON-LD `@graph` on every
  page but the 404, in its language: the `WebPage` (the catalogue's title
  and description, the page's date, its share card), the `WebSite` and the
  `Organization` that publishes it (the 512-pixel icon as its logo), the
  breadcrumb down the path, and on the home page the extension as a
  `SoftwareApplication` (`BrowserApplication`, Chrome, and Firefox once it is
  in Firefox Add-ons); on a tool page the
  tool, its film and its questions (see [Tool pages](#tool-pages)). No price,
  offer, rating or review: the prices come from the API and no static
  page shows one. A `<script type="application/ld+json">` is data, not a
  script: the content security policy does not apply to it.
- **Sitemap and robots.** `/sitemap.xml` lists every indexed page in every
  locale with its `<lastmod>` and its alternates (every locale and
  `x-default`), then `/llms.txt`; never a `noindex` page, the 404 or a
  twin. `/robots.txt` allows everything (a blocked page could never show
  its `noindex`), names the sitemap, and /llms.txt in a comment.
- **`/llms.txt`** (llmstxt.org, `src/lib/llms.ts`): the map of the site
  for agents, in English, answered by the site's server: plain text, CORS
  open (an agent in a browser reads it from another origin), cached for an
  hour, never `noindex`. Its page lists are generated (every indexed page
  in every locale, by its catalogue's title and description, its date and
  its twin); its framing (what the site is, the facts it states, what is
  not listed) is curated, comes before the lists (llmstxt.org v2.1: `##`
  sections are lists of links), and is dated by `framingModified`. Every
  page links it (`<link rel="describedby">`). There is no
  `/llms-full.txt`: the proposal does not define one.
- **Markdown twins** (`src/lib/twins.ts`): every indexed page in every
  locale as plain Markdown at `<page>/index.md` and `<page>.md` (the home
  page also at `/index.md` and `/.md`), answered by the site's server from
  the catalogues and the build's values, as the pages are built (front
  matter, one heading, the description, the page's body, links to its
  page, its other languages and /llms.txt; every link absolute). Served as
  `text/markdown; charset=utf-8`, `inline`, in the page's language, with
  `Link: <page>; rel="canonical", </llms.txt>; rel="describedby"`,
  `nosniff`, CORS open and the cache of /llms.txt; not `noindex` (an agent
  that honours it would refuse the file): the canonical link keeps a twin
  out of search results instead. Any other address ending with `.md`
  answers a plain-text 404. The home page's twin has the page's sections
  and then lists the site's pages. The plans page's is live:
  it reads `GET /internal/plans` on each request, as the page does, and
  shows what the page shows (purchases open or not, the trial, each plan
  with its price, period, steps, texts and way to buy), cached as the page
  (`public, max-age=300`), or 503 with `no-store` when the API cannot be
  reached; a plan without texts in its language keeps its English ones,
  and the twin says so. Each indexed page links its
  twin (`<link rel="alternate" type="text/markdown">`). The page addresses
  do not answer `Accept: text/markdown`: the server sends a prerendered
  page before any code of the site runs.
- **Share cards.** The picture a link shows in a post or a chat (Open
  Graph, X), 1200 × 630 PNG, drawn when the site is built
  (`src/lib/og/`): Satori lays a card out and sets its text in the site's
  Inter and JetBrains Mono (`@fontsource/*`, as shapes, so every machine
  draws the same), sharp rasterises it; nothing is fetched. Three
  templates on the dark theme's ground with the mark's glow, the tile and
  the wordmark:
  - **home**: the hero's default line (`landing.heroVariants`, the
    default of `src/lib/heroExperiment.ts`) and its badge, beside the
    product: the Projects window with a diff and the Commit panel, the
    terminal over it, in the card's language (`src/assets/og/product.<locale>.jpg`);
  - **feature**: Text Diff's page, the tool's name and the page's heading
    beside the side-by-side diff (`review.<locale>.jpg`);
  - **page**: a tool page (its category, the tool's name, its summary),
    the list of tools, the guide and support (the section, title and
    description of the page), Pro, the scratches and `/firefox/`.

  Which page shows which: `src/lib/og/files.ts`. A page with a card of its
  own shows `/og/<path>.<locale>.png` (`/og/tools/json.ru.png`), any other
  page its language's home card (`/og/home.<locale>.png`), the 404
  `/og.png` (the English home card). The head carries `og:image` (absolute),
  its type, size and alternative text (the card's words), and
  `twitter:card` `summary_large_image`, `twitter:image`,
  `twitter:image:alt`; the structured data names the same image. The
  server sends the cards with `Cache-Control: public, max-age=86400,
stale-while-revalidate=604800` (`patches/`): their names stay when
  their words change. The cards' words are the pages' own, never written
  for a card. The product's pictures are cut from the store's captures in
  the developer documents (`store/assets/<lang>/site/hero-1600x1000.png`,
  `store/assets/<lang>/store/02-projects-review-1280x800.png`) and
  committed: `node script/og-pictures.ts --from <documents>/store/assets`
  after the captures change. The build draws about 300 cards in some 12
  seconds (all at once, a few at a time); `tests/og.test.ts` checks every
  page's tags and every card's size, and keeps one card of each template
  as a picture in `tests/fixtures/og/` (`UPDATE_OG_SNAPSHOTS=1` after a
  change of the drawing, once you have looked at it).

- **Tool pages** (below, "Tool pages") follow the same rules from their
  own data: each is listed in the sitemap, /llms.txt (`## Tools`) and has a
  twin only in the languages it is written in, with alternates among those
  languages only.

The project's skills (`.claude/skills/`) say how to keep each of these:
`generate-ldjson`, `llms-txt-update`, `md-page-twins`, `og-image`, and
`seo-page-checklist` for a page added, changed or removed. On a deployed
site, an SEO audit checks the same from outside.

## Documentation

The user's guide at `/docs/` and the support page `/support/`, in English
only for now: a language gets a page only where its text is written, and
lists only those languages as alternates (as the tool pages). The addresses
are fixed: the extension links them.

- Each page is a Markdown file, `src/content/docs/<locale>/<id>.md`, with
  front matter: `title` (the `<title>`, the heading, the sidebar's name),
  `description` (120 to 160 characters), `section` (the sidebar's group)
  and an optional shorter `nav` name. Edit the text there.
- `src/lib/docs/pages.ts` lists the pages in the sidebar's order (previous
  and next follow it), with each page's address, languages and `modified`
  day: bump it when the page's text changes (a film moves it by itself). The sitemap, /llms.txt, the
  Markdown twins (the file as written, with absolute links) and the tests
  read it.
- `{{STORE_EXTENSION_ID}}` in the text is the Chrome Web Store id of the
  extension, set once in `src/lib/store.ts` (`storeExtensionId`); until the
  store gives it, the pages show `STORE_EXTENSION_ID_PENDING`.
  `{{EDGE_EXTENSION_ID}}` is the id in Microsoft Edge Add-ons, read from the
  listing's address there (`edgeStoreUrl`), and `{{EDGE_LISTING}}` a link to
  it.
- `{{TOOLS_BY_CATEGORY}}`, a paragraph of its own (Tools has it), is the
  list of every tool by category, from the tools' data (`toolsByCategory`
  in `src/lib/tools/data.ts`, the same model as `/tools/`): a new tool is
  listed by itself, on the page and in its twin. The other pages link the
  tools they name with their own words (`[JSON](/tools/json/)`).
- A link to a tool page is a link whenever this build makes that page, a
  draft or not (`linkableToolPaths`); a tool page the build does not make
  (a draft in a build without `DEVTAB_BUILD_DRAFTS=1`) is shown as its
  text. A link out of the site opens apart with
  `rel="nofollow noopener"`. HTML comments in the Markdown are notes for
  the editors (`TODO(smpio)`, `PLACEHOLDER(...)`): they never show and the
  twins leave them out.
- The words around the pages (the header's and footer's link, the sidebar's
  name, previous and next) are the catalogues' `docs` strings.
- The English text is a working draft awaiting the owner, like the other
  texts of the site; no code highlighting (it would need `style`
  attributes, which the policy blocks).

### The guide's films

Short screen films, one job each ("Add a project"), stand inside the pages
of the guide, and `/docs/videos/`, the Video guide, lists them all in order
(`src/lib/docs/films.ts`).

- **Putting one on a page.** A paragraph of its own under the heading of the
  job, with some of the page's own words before it:

  ```markdown
  {{FILM:add-a-project}}
  ```

  The page shows the browser's player there (`src/components/docs/DocsFilm.astro`:
  poster, no autoplay, `preload="none"`, subtitles), the title, the length,
  the steps in words, and links to the films that come next and that take the
  job back. The twin has the title, the length and the steps as Markdown.

- **What is shown is what there is.** A film shows once
  `manual-media/manifest.json` has it. The mark of one that is not there
  yet leaves nothing on the page, and `pnpm test` names it; without any film
  there is no Video guide, and what stands between `<!-- films -->` and
  `<!-- /films -->` (the links to it) is left out.
- **One film, one address.** A mark stands once in the whole guide. That page
  has the player, the film's VideoObject (with its steps as `Clip`s when it
  lasts 30 seconds or more: `?film=<id>&t=<second>` opens the page at that
  moment) and its entry in the sitemap; the Video guide has pictures and links
  only, so the two do not compete for the film in a search.
- **Dates.** A film moves the date of its page and of the Video guide to the
  day it was put up, by itself.
- **The files** are on the media host under `manual/<id>/`, the subtitles in
  `public/media/manual/`. One script writes them and the manifest, from a
  folder with a `media.json` (its fields and every check are in
  `src/lib/docs/filmMedia.ts`):

  ```bash
  node script/manual-media-sync.ts --from=<folder> --dry-run  # checks the folder and says what would be sent; touches nothing
  node script/manual-media-sync.ts --from=<folder>            # sends what the bucket lacks (aws, profile devtab-r2), checks every address, writes the subtitles and the manifest
  node script/manual-media-sync.ts --from=<folder> --only=<id>  # one film of the folder (repeat for more)
  node script/manual-media-sync.ts --remove=<id>              # takes a film off the site; its files stay on the host
  node script/manual-media-sync.ts --places                   # after a mark moved to another page
  node script/manual-media-sync.ts --check [--remote]         # the manifest against the subtitles and the marks (pnpm test); and every address on the host
  ```

  The films already out and not in the folder stay, so a folder may hold one
  wave. Commit `manual-media/` and `public/media/manual/` together.

- **Looking at films before they are out**: `DEVTAB_MANUAL_MEDIA=<folder>`
  makes a build (or `pnpm dev`) take them from the folder instead of the
  manifest. The drafts' build takes the stand-ins of
  `tests/fixtures/manual-media/`, whose "videos" are a line of text.

## Tool pages

One page per tool of the extension that has documentation, at
`/tools/<slug>/` (decision D74 of the developer documents). Its words are
not the site's: the extension keeps them next to the tool's code
(`packages/tools/ui/<id>/docs/page.md` and `page.<code>.md`, front matter in
Hugo's manner and Markdown), checks them there, and exports them with the
tool's facts (settings, defaults, limits, history, its catalogues) by
`scripts/tool-docs.mjs`. The site takes that export and nothing else from
the extension (it imports no code of it):

```bash
node script/tool-docs-sync.ts <clone of the extension>  # runs its export into a temporary folder, takes it
node script/tool-docs-sync.ts --from=<export folder>    # takes an export already written (tool-docs/v1/ there)
node script/tool-docs-sync.ts --check                   # the copies against tool-docs/SOURCES.sha256 (pnpm test does it)
```

It writes `tool-docs/v1/<id>.json` (the export of each tool that has pages,
byte for byte), `tool-docs/v1/tools.json` (every tool's title and summary,
for the links between pages), `tool-docs/pages.json` (each page's address
and, per language, the hash of what it shows and the day that hash last
changed, which is the page's `modified`: the day of the sync that brought a
change, or Hugo's `lastmod` when the page gives one, never the build's) and
`tool-docs/SOURCES.sha256`. Commit them together; never edit them by hand.

- **Languages.** A page exists in the languages its text is written in
  (`page.<code>.md`), and in no other: no English stand-in. Its alternates,
  sitemap entries, twin and /llms.txt lines are those languages only; the
  language switch sends the others to their home page.
- **What the page shows** (`src/lib/tools/page.ts`, rendered by
  `src/components/tools/` and, for the twin, `src/lib/tools/twin.ts`): the
  page's Markdown, with its references resolved in its language: the names
  of controls from the tool's catalogue, numbers from its code, the
  settings table (names, values and defaults from the code; the line "what
  it does" from the page), the limits, what stays on the computer, the new
  tab, related tools (a link where that tool has a page), the version it
  was checked with. The frame around them (the table's head, "On", a
  limit's sentence) is the site's catalogue, `tools`; a limit a page names
  needs its sentence in `tools.limits`, by the limit's name: a constant of
  the tool's logic (`MAX_INPUT`) or a field of its `LIMITS` object
  (`LIMITS.maxLines`). One name may be a limit of several tools, so its
  sentence says what any of them measures. An unresolved reference stops
  the build. `{{logic:…}}` is a string of the tool's logic, shown as code;
  a link out (`[words](https://…)`, first sources only, which the extension
  checks) opens in a new tab with `rel="nofollow noopener"`.
- **The tool pages and the guide lead to each other.** Under the category,
  "In the guide" links one to three pages of the guide
  (`src/lib/tools/guide.ts`, from the tool's facts, so a new tool needs
  nothing): Tools always; Privacy and data where the tool handles secrets
  (its history has secret kinds: a token, a password, a key); Pro where the tool writes
  a history; a page named for the tool in `GUIDE_MORE` (Text Diff →
  Projects). The words are `tools.guide`; the guide's page is in the
  visitor's language where it is written, else in English.
  The guide links back (above). `tests/cross-links.test.ts` holds both ways
  and fails on any internal link of either build, in any language, that
  leads nowhere.
- **Links between the tools, the list and the breadcrumbs.** The extension's
  `packages/tools/docs/links.yaml` gives every tool its category and 3 to 5
  related tools, each with the reason to go there in the page's language;
  the export carries them (`docs.links`). A page's "Related tools" shows
  each with its reason, and its foot names its category, a link to its
  section of `/tools/`. `/tools/` (`src/pages/[...locale]/tools/index.astro`,
  `src/lib/tools/list.ts`) lists the tool pages of a language by category
  (`tools.categories` names them in six languages), by each page's title
  and the tool's summary; it is built in each language that has a tool
  page, with its twin, sitemap entry and /llms.txt line, and dated by the
  newest of its own words (`toolIndexFramingModified`) and its pages. No
  page of a category of its own: a category is a section of the list
  (`/tools/#encoding`), so that a language with few pages gets no thin
  pages. Every tool page and the list show a breadcrumb (home › tools ›
  page), the same steps as their `BreadcrumbList`. Each title on the list
  links its page in the list's language. A tool whose page title is a
  search phrase may have the list's own name (`tools.index.names`, by tool
  id) and stand first in its category (`LISTED_FIRST`): Text Diff is
  "Text Diff — compare code" there, first in Text, while its page keeps
  "Diff checker: compare two texts side by side" as title and heading.
- **Links to the tool pages from the rest of the site.** A page links a tool
  page whenever this build makes it, a draft or not (`mayLink`,
  `linkableToolPaths` in `src/lib/tools/pages.ts` and
  `src/lib/docs/placeholders.ts`); a build without drafts makes none of the
  drafts, so there the same names stay text and nothing leads nowhere. The
  list shows every page the build makes in its language and carries the
  draft's mark only where all of them are drafts. The home page's strip of
  tools (`landing.tools.items`, their ids in `stripTools` of
  `src/pages/[...locale]/index.astro`, in the same order) links each name to
  its page in the page's language, and "Browse all 40+ tools"
  (`landing.tools.all`) under it links `/tools/`; the card "Compare code in
  your browser" under the review (`landing.compare`, section `compare`)
  links Text Diff's page at its comparison (`#try`); the header's menu (below
  1100 pixels) and the footer's Product column link `/tools/` as "Tools"
  (`tools.index.crumb`) on every page of a language that has the list. The
  header's bar has no room for it: Russian and Portuguese overflow there.
  `tests/cross-links.test.ts` holds all of it in both builds.
- **Questions and structured data.** A page's `## … {#faq}` section holds
  questions (`### …? {#faq.<id>}`) and their answers, shown as written. The
  page's JSON-LD adds the tool as a `SoftwareApplication`, its questions as
  a `FAQPage` and, when the build publishes the film with its poster, a
  `VideoObject` in the page's language, with its subtitles as a `caption`
  (`src/lib/tools/ld.ts`); the sitemap gives the same film as a video entry. No `HowTo`: Google no longer shows it.
- **Drafts.** A page with `draft: true` in its front matter is built only
  when the build is given `DEVTAB_BUILD_DRAFTS=1`, as Hugo's
  `--buildDrafts`. Without it the page is nowhere: no page (404), no twin,
  no line in the sitemap or /llms.txt, no link from any page.
  With it the page is built, listed (sitemap, /llms.txt, `/tools/`) and
  linked like any other, indexed too (no `noindex`), and shows the
  draft's mark at its top (its twin says so too). **No tool page is a
  draft since 2026-12-12**: the owner took every page's text as it is ("все
  перевел из драфта в паблишед"), and the extension's pages lost
  `draft: true` (its commit `d3553f76`). Both builds now make the same 264
  pages (44 tools × six languages) and the same `/tools/` in six languages,
  none with the mark. The switch stays for a page to come: the image's
  `DEVTAB_BUILD_DRAFTS` build argument (the repository's variable of the
  same name in CI) still builds drafts when set, and changes nothing while
  there is none. `pnpm check` builds both: `dist/` without drafts,
  `dist-drafts/` with them (`pnpm build:drafts`), and the tests read each
  (`tests/tools.test.ts` holds the published pages the same in both).
  To look at the drafts:

  ```bash
  DEVTAB_BUILD_DRAFTS=1 pnpm build && pnpm preview
  ```

- **Promo film.** The home page's hero is the 58 s promo film (sound,
  plays only when asked, English subtitles) and steps 2 and 3 loop silent
  clips of the tools and Projects, as VoxWrite's pages do; the files are in
  `public/media/promo/` (about 8 MB, budget 10 MB), the film has a
  VideoObject and a sitemap entry. With a YouTube id
  (`PROMO_FILM.youtube`, or `youtube:` in a docs page's front matter) the
  film is VoxWrite's YouTube embed behind a facade: our poster and a play
  button, the youtube-nocookie.com frame only after the click, and
  `frame-src` allows that host only in such a build (`src/lib/youtube.ts`).

- **Media.** The videos, posters and pictures of steps are made from the
  tours by the extension (its `media.json` lists them with their hashes)
  and are not in git: they live on the media host, the R2 bucket
  `devtab-dev-media` behind `https://media.devtab.dev/` (the promo films'
  host too), under `tools/<id>/<name>`, each named after its content's
  hash and sent with `Cache-Control: public, max-age=31536000, immutable`;
  nothing there is ever replaced. Their subtitles (about 100 KB in all) are
  in git, `public/media/tools/<id>/`, served by the site: a `<track>` from
  another host would need `crossorigin` on the video, and then the host
  would need CORS for the video too. `tool-media/manifest.json` lists
  them all (addresses, sizes, SHA-256, the films' build), and every build
  reads it: production builds need no folder and no key. One script
  writes all three from the folder the films are rendered into:

  ```bash
  node script/tool-media-sync.ts --from=<folder of the films>  # uploads what the bucket lacks (aws, profile devtab-r2), checks every address, writes the subtitles and the manifest
  node script/tool-media-sync.ts --check                       # the manifest against the subtitles and the pages (pnpm test does it)
  node script/tool-media-sync.ts --check --remote              # and every address on the host: 200, its type, size and caching
  ```

  It needs the AWS CLI profile `devtab-r2` (the bucket's endpoint and
  keys, outside the repository; `--profile`, `--bucket` name others).
  Commit `tool-media/` and `public/media/tools/` together. The `--check`
  fails when a page that shows a video has none in its language, so a new
  tour or language needs its films synced before it is merged.

  For development a build can take the films from a folder instead, which
  it copies under `/media/tools/<id>/` with the same names
  (`src/lib/tools/media.ts` says which names it reads; a file `media.json`
  gives another hash for stops the build):

  ```bash
  DEVTAB_BUILD_DRAFTS=1 DEVTAB_TOOL_MEDIA=<folder of the films> pnpm build && pnpm preview
  ```

  A page whose video or picture neither has shows a placeholder of the
  same size.

  The video is the browser's own player: a poster, no autoplay, no sound,
  the steps' captions as subtitles, and the same steps as text on the page.

## Live tools

A tool page whose tool the extension's live bundle carries shows the
working tool itself, the extension's own code, above its text: the
section "Try it here" (`src/components/tools/LiveTool.astro`). The design,
the table of all tools and the plan are in `docs/live-tools.md`.

- **The code** is built by the extension (`packages/tools/web`,
  `scripts/tool-web.mjs`) and brought here with its checksums, as the tool
  documentation is; the site imports nothing of the extension:

  ```bash
  node script/tool-web-sync.ts <clone of the extension>  # runs its scripts/tool-web.mjs into a temporary folder, takes it
  node script/tool-web-sync.ts --from=<bundle folder>     # takes a bundle already written
  node script/tool-web-sync.ts --check                    # the copies against tool-web/SOURCES.sha256 (pnpm test does it)
  ```

  It writes the files to `public/live/` (names carry their content's
  hash; the third-party notices at `licenses/THIRD-PARTY-NPM.txt`, linked
  under every live tool and from every page's footer), the manifest to
  `tool-web/manifest.json` (not served) and `tool-web/SOURCES.sha256`. The
  files of the bundle before stay one sync longer (`tool-web/previous.json`),
  so a page opened before a deploy still loads its tool. Commit them
  together; never edit them by hand. A bundle of another contract
  (`LIVE_CONTRACT`, `src/lib/tools/live.ts`) is refused. The bundle mounts
  every tool but Text Diff, whose own component only opens a page of the
  extension; Text Diff's page gets the comparison instead (below).

- **The page first.** Until the tool is there, and without script, the
  section shows a worked example as text: its input in a field and its
  result. `src/scripts/live-tool.ts` loads the bundle when the section
  comes near the screen and the browser is idle, or at once when the
  visitor touches the example; then the tool replaces the example, starting
  from it, in the page's language and light or dark mode. If anything
  fails, the example stays. With script, the box keeps the room the tool
  takes, so nothing under it moves: `src/styles/live-heights.css`, measured
  by `script/live-heights.ts` (run it on the drafts' preview after a sync or
  a change of the page's layout).
- **The policy.** A tool that needs more than the site's policy says so in
  `LIVE_NEEDS` (`src/lib/tools/live.ts`): `img-src blob:` for a picture it
  makes in the browser, `'wasm-unsafe-eval'` for WebAssembly on the page.
  Its page adds that to its own policy (`Astro.csp`); no other page does.
- **Isolation.** The tool lives in a frame of its own (`.dt-live`); its
  stylesheet is scoped to it by the extension's build, names no face (the
  site's show through) and styles nothing else. The policy does not change:
  every file comes from `/live/` on the site's own host, the workers too,
  which take their policy from their own response (none).
- **Worked examples.** Every step of a page's "step by step" whose step in
  the extension's tour pastes a text or checks a field's value shows them as
  code, on the page and in its twin (`src/lib/tools/page.ts`); the tours run
  in the extension, so the examples are checked there.
- **Structured data.** A page with the tool working in it has a
  `WebApplication` at `#try`, with a `UseAction` there.
- **Analytics**, with a build that has them: `live_tool_ready`,
  `live_tool_use` and `live_tool_copy`, each with `tool`.
- **Text Diff** (`/tools/compare-code/`) shows the extension's comparison:
  the editor of its Compare page (gpui-kit compiled to wasm, ~21.8 MB,
  ~5.1 MB with brotli), the bundle's second entry (`compare` of the
  manifest, `COMPARE_CONTRACT`; `src/components/tools/LiveCompare.astro`,
  `src/scripts/live-compare.ts`). It loads only when the visitor presses
  "Compare here" (the section says what that downloads), never on page
  load; a browser without WebAssembly and WebGL 2 or WebGPU is told so, and
  the store button stays. The editor runs in an `<iframe srcdoc>` under
  the page's own policy (`'wasm-unsafe-eval'`, LIVE_NEEDS). It opens over
  the whole window; «Collapse» (or Esc, or Back) puts it into the page's
  box, and «Hide» folds the box down to a strip with «Show», the
  comparison kept as it is (`docs/live-tools.md`, «Скрыть и показать»).
- **Caching.** The server sends every file of `/live/` but its licences
  with `Cache-Control: public, max-age=31536000, immutable` (their names
  carry their content's hash), as `/_astro/`; the build writes the wasm
  compressed beside itself (`.br`, `.gz`; `precompressWasm` in
  `astro.config.mjs`), and the server sends the one the request accepts,
  as `application/wasm`, with `Vary: Accept-Encoding`
  (`patches/@astrojs__node@11.1.12.patch`). A second visit takes the wasm
  from the browser's cache. `docs/live-tools.md`, «Text Diff».

## Firefox

The extension is in Firefox Add-ons, and the site has said so since
2026-12-29. Everything it says and does about Firefox hangs on one value in
`src/lib/store.ts`:

```ts
const FIREFOX_SINCE: string | null = '2026-12-29';
```

**How it was turned on**, once the listing at
<https://addons.mozilla.org/firefox/addon/devtab-dev/> is public: put the day
of the release there (`'2027-01-15'`: `YYYY-MM-DD`, not a future day), run
`pnpm check` and `pnpm test:layout`, release. Nothing else changes by hand.
Before that day compare the listing's name, its lowest Firefox version and
its data declaration with `/firefox/` and the privacy policy. To take it
back, `null` again.

What the day turns on:

- **The buttons.** Firefox on a computer gets "Add to Firefox" and the
  listing's address wherever Chrome gets "Add to Chrome": the hero, the
  header, the bands, the closing section, the toast, the tool pages, Text
  Diff and the scratches (`GetExtension.astro`, `SiteHeader.astro`,
  `GetToast.astro` carry the address as `data-firefox-href`,
  `src/scripts/get-extension.ts` puts it in). The HTML stays Chrome's for
  everyone, so a page is one cacheable file. The header has its button on
  every page, therefore every page then loads that script. While the switch
  is off, Firefox keeps the note that the extension is not there yet. Phones
  keep "Send me the link": the build is for computers. `?browser=firefox`
  shows Firefox's view in any browser.
- **`/firefox/`** (`src/pages/[...locale]/firefox/index.astro`), in all six
  languages: how to set it up, what works, what differs from Chrome, which
  Firefox reaches the companion. Its buttons are Firefox's for everyone
  (`store="firefox"`). It gets its card, its twin, its lines in the sitemap
  and /llms.txt, and its `SoftwareApplication` by the page list, as any page.
- **The links to it**: the home page's closing section and the store band of
  every tool page (`FirefoxLink.astro`), the footer's Product column, and the
  guide (Introduction, Getting started, Troubleshooting, Questions).
- **The words** that name one browser and then two: the passages below.
- **The structured data**: `operatingSystem` and `installUrl` name both
  browsers on the home page and the tool pages.
- **The dates** of the pages whose text it changes (`datedWithFirefox`):
  that day, unless a later edit is newer. A tool page keeps its own: a link
  under its text is no change of it.

**Passages.** A text that says something else once Firefox has the extension
holds both forms side by side, in a catalogue's string as in the guide's
Markdown (`src/lib/firefox.ts`):

```md
in the Chrome<!-- firefox --> or Firefox<!-- /firefox --> toolbar
<!-- until-firefox -->only now<!-- /until-firefox -->
```

- In a catalogue `{since}` inside a passage is that day, written in the
  language; a list's item that is one whole passage leaves the list while it
  is off. The check of the catalogues compares the marks of a translation
  with English's, so a language cannot lose one.
- In the guide `{{FIREFOX_LISTING}}` is a link to the listing. A paragraph,
  a list item or a table's row may be a passage of its own; a line never
  begins with a mark and goes on with words (Markdown takes it for HTML), a
  passage holds no heading, and the front matter has none.
- A page of the guide with a passage is listed in `docsWithFirefox`
  (`src/lib/docs/pages.ts`), which dates it.
- What is true of Firefox today as well is written plainly, without a
  passage.

**Both states are tested.** `pnpm build` is the site as released. The
drafts' build previews the listing (`DEVTAB_FIREFOX_PREVIEW=1`, set by
`pnpm build:drafts` alone; a test keeps it out of the image, the workflows
and the servers' settings), so `tests/firefox.test.ts` reads both on every run. To look at it:
`pnpm build:drafts && DEVTAB_OUT_DIR=dist-drafts pnpm preview`, then
`/firefox/` and `/?browser=firefox`.

**Mozilla's name.** Plain words only: "Add to Firefox", "for Firefox",
"Firefox Add-ons". No logo, no badge, never "Firefox DevTab.Dev", nothing
that reads as Mozilla's recommendation.

**After it is on**, by hand elsewhere: the "Add to Chrome" lines of this
repository's README, and the tool pages' words about "the Chrome extension",
which are the extension repository's (`packages/tools/ui/<id>/docs/`).

## Scratches

`/scratches/` (`src/pages/[...locale]/scratches/index.astro`, in all six
languages, linked from the footer's Product column) carries the extension's
scratch files: the list, New / Rename / Delete, and a scratch open in the
review editor, the extension's own components from the live bundle's third
entry (`scratches` of the manifest, `SCRATCHES_CONTRACT`;
`src/components/tools/LiveScratches.astro`, `src/scripts/live-scratches.ts`).
The design and the second stage are in `docs/live-tools.md`, «Scratches».

- **Kept in this browser only.** The scratches are in the browser's
  IndexedDB (`devtab-scratches`) for this site; nothing goes to the site's
  server or anyone else's. A second tab of the page follows the first
  (BroadcastChannel). The page says so above the box; the cookie policy
  lists the database as essential, the privacy policy has a paragraph.
- **Loading.** The page's text first; the box has its height from the
  start. «Open scratches» (with what the editor weighs) loads the bundle;
  a visitor whose browser keeps scratches of the site already, or who opens
  an address of one (`#/s_…`), gets them at once. The wasm — the file of
  Text Diff's page, one cache for both — loads only when a scratch opens.
  «Expand» lays them over the window, as every live tool; «Collapse» (or
  Esc, or Back) brings them back. «Hide» folds the box down to a strip
  with «Show», as on Text Diff's page; the scratches stay as they are, and
  the tab remembers it (`docs/live-tools.md`, «Скрыть и показать»).
- **Isolated.** Scratches may hold secrets, so the page runs nothing of
  anyone else's: BaseLayout's `isolated` (`src/lib/isolated.ts`) leaves out
  the analytics and Tag Manager whatever the build's ids, the consent
  banner, the footer's "Cookie settings" and the automatic hand-over to the
  extension, and adds a second content security policy as a `<meta>` before
  every script: `'self'` for every kind of resource, plus
  `'wasm-unsafe-eval'` for the editor. The browser enforces both policies,
  so Google's and Cloudflare's hosts, allowed by the site's policy, are
  blocked here. `tests/scratches.test.ts` holds it.

## Site address

`https://devtab.dev`, in `src/lib/site.ts`: canonical URLs, alternates,
`robots.txt`, the sitemap, the structured data, `/llms.txt` and the twins
use it. `SITE_URL=https://… pnpm build` builds
for another address; run the tests with the same `SITE_URL`.
