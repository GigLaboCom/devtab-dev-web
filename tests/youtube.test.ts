/**
 * The two modes of a film (src/lib/youtube.ts, src/lib/promoVideo.ts):
 * without a YouTube id, our own file, poster and subtitles and no frame host
 * in the policy; with one, YouTube's privacy-enhanced frame behind a facade,
 * its poster and page in the structured data, and its host in `frame-src`.
 * The built site is the first mode (no id yet): tests/seo.ts and
 * tests/tools.test.ts check it; the second is checked here from the same
 * functions the build uses.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pageGraph } from '../src/lib/ldjson.ts';
import { PROMO_FILM, promoLd } from '../src/lib/promoVideo.ts';
import {
  docsYoutubeIds,
  frontMatterYoutube,
  isYoutubeId,
  youtubeEmbedUrl,
  youtubeFrameHosts,
} from '../src/lib/youtube.ts';

const origin = 'https://devtab.dev/';
const ID = 'Y2szg375h2o';

test('without an id the promo film is our file, poster and subtitles, and no frame host is allowed', () => {
  const film = promoLd(origin, null);
  assert.equal(film.contentUrl, new URL(PROMO_FILM.mp4.url, origin).href);
  assert.equal(film.thumbnailUrl, new URL(PROMO_FILM.poster.url, origin).href);
  assert.equal(film.captionUrl, new URL(PROMO_FILM.vtt.url, origin).href);
  assert.equal(film.embedUrl, undefined);
  assert.deepEqual(youtubeFrameHosts([null, undefined]), []);
});

test('with an id the promo film is YouTube’s: nocookie frame, its poster and page, and its host in frame-src', () => {
  const film = promoLd(origin, ID);
  assert.equal(film.embedUrl, `https://www.youtube-nocookie.com/embed/${ID}?rel=0&playsinline=1`);
  assert.equal(film.thumbnailUrl, `https://i.ytimg.com/vi/${ID}/maxresdefault.jpg`);
  assert.equal(film.url, `https://www.youtube.com/watch?v=${ID}`);
  assert.equal(film.contentUrl, undefined);
  assert.equal(film.captionUrl, undefined);
  assert.deepEqual(youtubeFrameHosts([ID]), ['https://www.youtube-nocookie.com']);
  assert.match(youtubeEmbedUrl(ID, true), /autoplay=1/);
});

test('the VideoObject follows the mode: contentUrl for our file, embedUrl for YouTube', () => {
  const graph = (video: ReturnType<typeof promoLd>) =>
    pageGraph({
      locale: 'en',
      locales: ['en'],
      siteUrl: origin,
      siteName: 'DevTab.Dev',
      url: origin,
      name: 'Home',
      description: 'd',
      modified: '2026-12-09',
      image: `${origin}card.png`,
      logo: { url: `${origin}logo.png`, width: 1, height: 1 },
      breadcrumbs: [],
      software: { name: 'DevTab.Dev', description: 'd', video },
    })['@graph'].find(node => node['@type'] === 'VideoObject');
  const own = graph(promoLd(origin, null));
  assert.equal(own?.contentUrl, new URL(PROMO_FILM.mp4.url, origin).href);
  assert.equal(own?.embedUrl, undefined);
  const yt = graph(promoLd(origin, ID));
  assert.equal(yt?.contentUrl, undefined);
  assert.match(String(yt?.embedUrl), /^https:\/\/www\.youtube-nocookie\.com\/embed\//);
});

test('a docs page names its film in front matter; only valid ids count', () => {
  assert.equal(frontMatterYoutube(`---\ntitle: T\nyoutube: ${ID}\n---\nText`), ID);
  assert.equal(frontMatterYoutube('---\ntitle: T\nyoutube: nope\n---\n'), undefined);
  assert.equal(frontMatterYoutube('---\ntitle: T\n---\nyoutube: Y2szg375h2o'), undefined);
  assert.equal(isYoutubeId(ID), true);
  const dir = mkdtempSync(join(tmpdir(), 'docs-'));
  mkdirSync(join(dir, 'en'));
  writeFileSync(join(dir, 'en', 'a.md'), `---\ntitle: A\nyoutube: '${ID}'\n---\n`);
  writeFileSync(join(dir, 'en', 'b.md'), '---\ntitle: B\n---\n');
  assert.deepEqual(docsYoutubeIds(dir), [ID]);
});

test('this build has no film on YouTube yet, so the docs name none', () => {
  assert.equal(PROMO_FILM.youtube, null);
  assert.deepEqual(docsYoutubeIds(join(import.meta.dirname, '../src/content/docs')), []);
});
