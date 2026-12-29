// @ts-check
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { defaultLocale, locales } from './src/i18n/config.ts';
import { createHash } from 'node:crypto';
import { siteUrl } from './src/lib/site.ts';
import { analytics, consentScript, GA_HOSTS, gtagBootstrap } from './src/lib/analytics.ts';
import { CLOUDFLARE_CSP } from './src/lib/cloudflare.ts';
import { themeScript } from './src/lib/themeScript.ts';
import { heroScript, heroSwapScript } from './src/lib/heroExperiment.ts';
import { request as httpRequest } from 'node:http';
import {
  copyFileSync,
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { brotliCompressSync, constants as zlib, gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { readHostedMedia, readToolMedia, TOOL_MEDIA_HOST } from './src/lib/tools/media.ts';
import { WEBP } from './src/lib/images.ts';
import { toolPagesWith } from './src/lib/tools/pages.ts';
import { filmPlaces, placedFilms, readFilmFolder } from './src/lib/docs/filmMedia.ts';
import { PROMO_FILM, PROMO_HOST } from './src/lib/promoVideo.ts';
// The media host: the promo film's other languages (src/lib/promoVideo.ts) and the tool pages' videos and posters
// (src/lib/tools/media.ts), for `img-src` and `media-src` only.
const mediaHosts = [...new Set([PROMO_HOST, TOOL_MEDIA_HOST].flatMap(host => (host ? [new URL(host).origin] : [])))];
import { docsYoutubeIds, youtubeFrameHosts } from './src/lib/youtube.ts';

/** @returns {`sha256-${string}`} */
const sha256 = (/** @type {string} */ text) => `sha256-${createHash('sha256').update(text).digest('base64')}`;
// The analytics of this build (PUBLIC_GA_ID, PUBLIC_GTM_ID), or none: src/lib/analytics.ts.
const ga = analytics();
// `astro dev`: Vite injects <style> tags and its client's scripts, which a policy of hashes would block, so the
// development server sends no policy (tests/dev.test.ts); a build and `astro preview` keep it.
const devServer = process.argv.includes('dev');
// The hosts of films' frames: YouTube's when the promo film or a docs page has an id (src/lib/youtube.ts), else none.
const frameHosts = youtubeFrameHosts([
  PROMO_FILM.youtube,
  ...docsYoutubeIds(fileURLToPath(new URL('./src/content/docs', import.meta.url))),
]);
// The tool pages' videos and pictures this build publishes (src/lib/tools/media.ts): the files found in the folder
// DEVTAB_TOOL_MEDIA names, copied into the build when it is done (the development server serves them from where they
// are); without it, those of tool-media/manifest.json, on the media host (subtitles in public/media/tools/), which
// script/tool-media-sync.ts writes. The pages get only the public half (addresses and sizes).
const toolIds = toolPagesWith(true).map(page => page.id);
const toolMedia = process.env.DEVTAB_TOOL_MEDIA
  ? readToolMedia(process.env.DEVTAB_TOOL_MEDIA, toolIds)
  : {
      manifest: readHostedMedia(fileURLToPath(new URL('./tool-media/manifest.json', import.meta.url)), toolIds),
      copies: [],
    };

// The guide's films (src/lib/docs/films.ts): those of manual-media/manifest.json, on the media host, which
// script/manual-media-sync.ts writes; or, to look at them before they are there, those of the folder
// DEVTAB_MANUAL_MEDIA names, copied into the build as the tools' are.
const manualMedia = process.env.DEVTAB_MANUAL_MEDIA
  ? readFilmFolder(process.env.DEVTAB_MANUAL_MEDIA, new Date().toISOString().slice(0, 10))
  : { films: undefined, copies: [] };
const manualFilms = manualMedia.films && placedFilms(manualMedia.films, filmPlaces(import.meta.dirname));
const mediaCopies = [...toolMedia.copies, ...manualMedia.copies];

/** @type {import('astro').AstroIntegration} */
const mediaFiles = {
  name: 'media-folders',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use((request, response, next) => {
        const copy = mediaCopies.find(file => request.url === `/${file.to}`);
        if (!copy) return next();
        const types = { mp4: 'video/mp4', vtt: 'text/vtt', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' };
        response.setHeader(
          'Content-Type',
          types[/** @type {keyof types} */ (copy.to.split('.').pop())] ?? 'application/octet-stream',
        );
        createReadStream(copy.from).pipe(response);
      });
    },
    'astro:build:done': ({ dir, logger }) => {
      for (const copy of mediaCopies) {
        const to = fileURLToPath(new URL(copy.to, dir));
        mkdirSync(dirname(to), { recursive: true });
        copyFileSync(copy.from, to);
      }
      if (mediaCopies.length > 0) logger.info(`${mediaCopies.length} media file(s) published`);
    },
  },
};

// The review editor's wasm of Text Diff's live comparison (public/live/assets/review_wasm_bg-<hash>.wasm, ~21.8 MB;
// docs/live-tools.md, «Кеш и сжатие»): written beside itself compressed, `.br` (brotli at its best, ~5.1 MB) and `.gz`
// (~7.6 MB), when the site is built, never committed. The server sends the one the browser accepts, with the wasm's
// own type (patches/@astrojs__node: `precompressed`), so it travels compressed from the site itself, not only through
// Cloudflare, which does not keep a .wasm at its edge by default. Brotli at its best takes about 40 s for this file:
// the copies are kept by the file's SHA-256 in node_modules/.cache/, so a second build (pnpm check builds twice)
// takes them from there.
const PRECOMPRESS_CACHE = fileURLToPath(new URL('./node_modules/.cache/devtab-precompress/', import.meta.url));
/** @type {import('astro').AstroIntegration} */
const precompressWasm = {
  name: 'precompress-wasm',
  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const live = fileURLToPath(new URL('live/', dir));
      if (!existsSync(live)) return;
      /** @type {(folder: string) => string[]} */
      const wasm = folder =>
        readdirSync(folder, { withFileTypes: true }).flatMap(entry =>
          entry.isDirectory()
            ? wasm(join(folder, entry.name))
            : entry.name.endsWith('.wasm')
              ? [join(folder, entry.name)]
              : [],
        );
      for (const file of wasm(live)) {
        const bytes = readFileSync(file);
        const digest = createHash('sha256').update(bytes).digest('hex');
        for (const [suffix, compress] of /** @type {const} */ ([
          [
            '.br',
            () =>
              brotliCompressSync(bytes, {
                params: {
                  [zlib.BROTLI_PARAM_QUALITY]: zlib.BROTLI_MAX_QUALITY,
                  [zlib.BROTLI_PARAM_SIZE_HINT]: bytes.length,
                },
              }),
          ],
          ['.gz', () => gzipSync(bytes, { level: 9 })],
        ])) {
          const cached = join(PRECOMPRESS_CACHE, `${digest}${suffix}`);
          if (!existsSync(cached)) {
            mkdirSync(PRECOMPRESS_CACHE, { recursive: true });
            writeFileSync(cached, compress());
          }
          copyFileSync(cached, `${file}${suffix}`);
        }
        logger.info(`${file.slice(live.length)}: .br and .gz written beside it`);
      }
    },
  },
};

// Development only (`astro dev`): the API is reached through the site's own origin, as in production, where the
// ingress routes devtab.dev/api/* to the API (D86). The API serves its public routes under /api itself, so nothing is
// stripped; pages and the extension's local build call 127.0.0.1:4321/api/*, which `connect-src 'self'` covers.
// DEVTAB_API_DEV_URL points it elsewhere (default: script/api-dev's public listener). The built site's local server
// does the same (script/site-server, script/lib/api-proxy.mjs); production needs no proxy.
/** @type {import('astro').AstroIntegration} */
const apiDevProxy = {
  name: 'api-dev-proxy',
  hooks: {
    'astro:server:setup': ({ server }) => {
      const api = new URL(process.env.DEVTAB_API_DEV_URL || 'http://127.0.0.1:8080');
      const httpServer = server.httpServer;
      if (!httpServer) return;
      // Ahead of every other listener: Astro's trailing slash rule answers 404 to /api/v1/plans before the middleware
      // stack sees it, so the proxy takes /api/* off the server itself and hands everything else on.
      const others = httpServer.listeners('request');
      httpServer.removeAllListeners('request');
      httpServer.on('request', (/** @type {import('node:http').IncomingMessage} */ incoming, outgoing) => {
        if (!incoming.url?.startsWith('/api/')) {
          for (const listener of others) listener.call(httpServer, incoming, outgoing);
          return;
        }
        const forwarded = httpRequest(
          {
            hostname: api.hostname,
            port: api.port,
            method: incoming.method,
            path: incoming.url,
            headers: incoming.headers,
          },
          answer => {
            outgoing.writeHead(answer.statusCode ?? 502, answer.headers);
            answer.pipe(outgoing);
          },
        );
        forwarded.on('error', () => {
          if (!outgoing.headersSent) outgoing.writeHead(502, { 'Content-Type': 'text/plain' });
          outgoing.end(`The API at ${api.origin} does not answer (script/api-dev).`);
        });
        incoming.pipe(forwarded);
      });
    },
  },
};

export default defineConfig({
  site: siteUrl,
  // Another folder for a second build (the drafts' build of `pnpm check`), dist otherwise.
  outDir: process.env.DEVTAB_OUT_DIR || './dist',
  // Pages are prerendered, as before; a page that needs the server says so
  // (`export const prerender = false`) and the Node server renders it.
  output: 'static',
  // The static pages' policy goes out as a header too (staticHeaders: dist/_headers.json, served by the Node server;
  // patches/ makes it match a page's path exactly), as the server's pages' does: a header can say what a meta tag
  // cannot (frame-ancestors), and Cloudflare reads only the header.
  adapter: node({ mode: 'standalone', staticHeaders: true }),
  // Directory URLs end with a slash (/ru/), as the files are written (ru/index.html).
  trailingSlash: 'always',
  build: { format: 'directory' },

  // The default locale at the root, every other one under its prefix (/ru/).
  // Astro writes a prefix in lower case (pt-BR under /pt-br/), and so do the
  // pages' paths (localePath).
  i18n: {
    defaultLocale,
    locales: [...locales],
    routing: { prefixDefaultLocale: false },
  },

  security: {
    // The hosts whose `Host` header the server believes when it builds a
    // request's address (the forms' origin check, the sign-in mail's link back):
    // the site's own and the loopback addresses of a local run. Any other host
    // is read as localhost.
    allowedDomains: [
      { hostname: new URL(siteUrl).hostname, protocol: 'https' },
      { hostname: '127.0.0.1', protocol: 'http' },
      { hostname: 'localhost', protocol: 'http' },
    ],
    // Astro hashes its own scripts and styles into the policy; nothing else
    // runs, nothing loads from another host, and forms post only to the site.
    csp: devServer
      ? false
      : {
          directives: [
            "default-src 'self'",
            "form-action 'self'",
            "object-src 'none'",
            "base-uri 'self'",
            // Only the site may frame its pages, as X-Frame-Options: SAMEORIGIN says (the cluster's middleware).
            "frame-ancestors 'self'",
            // Google's hosts with analytics on (GA4, Tag Manager or both); Cloudflare's always (src/lib/cloudflare.ts).
            // A container's Custom HTML tags or other vendors' tags are not allowed: they would need their hosts here.
            `connect-src 'self' ${[...(ga ? GA_HOSTS.connect : []), ...CLOUDFLARE_CSP.connect].join(' ')}`,
            ...(ga || mediaHosts.length
              ? [
                  /** @type {`img-src ${string}`} */ (
                    `img-src 'self' ${[...(ga ? GA_HOSTS.img : []), ...mediaHosts].join(' ')}`
                  ),
                ]
              : []),
            ...(mediaHosts.length
              ? [/** @type {`media-src ${string}`} */ (`media-src 'self' ${mediaHosts.join(' ')}`)]
              : []),
            // Cloudflare's challenge frame, and YouTube's privacy-enhanced frame only when some film has an id
            // (src/lib/youtube.ts); it loads after a click.
            `frame-src 'self' ${[...CLOUDFLARE_CSP.frame, ...frameHosts].join(' ')}`,
          ],
          // The theme's script in <head> is inline so that it runs before the first paint; it is allowed by its hash, and
          // so are the English home page's two, which pick the hero's variant and put its words in (src/lib/heroExperiment.ts).
          // With analytics on, so are gtag's queue and the consent script, and gtag.js may load from Google.
          scriptDirective: {
            resources: ["'self'", ...(ga ? GA_HOSTS.script : []), ...CLOUDFLARE_CSP.script],
            hashes: [
              sha256(themeScript),
              sha256(heroScript),
              sha256(heroSwapScript),
              ...(ga ? [sha256(gtagBootstrap(ga)), sha256(consentScript)] : []),
            ],
          },
        },
  },

  // The pictures of src/assets/ (the home page's captures, the documentation's): resized and encoded as WebP when
  // the site is built, only on prerendered pages, so the server never needs sharp (src/lib/images.ts, src/lib/zoom.ts);
  // a PNG kept at its own size losslessly (src/lib/imageService.ts).
  image: { service: { entrypoint: './src/lib/imageService.ts', config: { webp: WEBP } } },

  // No highlighting: it colours code with `style` attributes, which the policy blocks.
  markdown: { syntaxHighlight: false },

  integrations: [apiDevProxy, mediaFiles, precompressWasm],

  vite: {
    plugins: [tailwindcss()],
    build: {
      // No asset becomes a `data:` URL: the policy (`default-src 'self'`, no `data:`) would block it, as it blocked
      // the 2 KB Cyrillic-extended face of JetBrains Mono that Vite used to inline below its 4 KB limit. Every font,
      // picture and other file is served from the site instead. Scripts and stylesheets (.js, .css) keep the default:
      // Astro may still put a small one into the page itself, where the policy allows it by its hash.
      assetsInlineLimit: file => (/\.(?:m?js|css)$/.test(file) ? undefined : false),
    },
    define: {
      'import.meta.env.DEVTAB_TOOL_MEDIA_MANIFEST': JSON.stringify(JSON.stringify(toolMedia.manifest)),
      'import.meta.env.DEVTAB_MANUAL_MEDIA_MANIFEST': JSON.stringify(manualFilms ? JSON.stringify(manualFilms) : ''),
      // Whether this build makes the tool pages that are drafts (src/lib/tools/pages.ts), as Hugo's --buildDrafts.
      'import.meta.env.DEVTAB_BUILD_DRAFTS': JSON.stringify(process.env.DEVTAB_BUILD_DRAFTS ?? ''),
      // Whether this build previews what the site says once Firefox Add-ons has the extension (src/lib/store.ts).
      'import.meta.env.DEVTAB_FIREFOX_PREVIEW': JSON.stringify(process.env.DEVTAB_FIREFOX_PREVIEW ?? ''),
    },
  },
});
