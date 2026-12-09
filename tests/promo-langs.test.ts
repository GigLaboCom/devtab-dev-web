/**
 * The promo film by the page's language (src/lib/promoVideo.ts): English from
 * git while there is no file host; the language's own files on the host once
 * it exists and lists them; English for a language the host does not have.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROMO_FILM, PROMO_HOST, promoFor, type HostedPromo } from '../src/lib/promoVideo.ts';

const de: HostedPromo = {
  film: { url: 'promo.de.0123456789.mp4', bytes: 1 },
  vtt: { url: 'promo.de.0123456789.vtt', bytes: 1 },
  poster: 'promo.de.0123456789.jpg',
  clips: {
    projects: { url: 'projects.de.0123456789.mp4', bytes: 1 },
    tools: { url: 'tools.de.0123456789.mp4', bytes: 1 },
  },
};

test('without a host every language gets the English files from git', () => {
  assert.equal(PROMO_HOST, null);
  for (const locale of ['en', 'ru', 'de', 'es', 'fr', 'pt-BR'] as const) {
    const p = promoFor(locale);
    assert.equal(p.mp4, PROMO_FILM.mp4.url);
    assert.equal(p.language, 'en');
  }
});

test('with a host a language it has gets its own film, subtitles, poster and clips', () => {
  const p = promoFor('de', 'https://files.example/promo/', { de });
  assert.equal(p.mp4, 'https://files.example/promo/promo.de.0123456789.mp4');
  assert.equal(p.vtt, 'https://files.example/promo/promo.de.0123456789.vtt');
  assert.equal(p.clips.tools, 'https://files.example/promo/tools.de.0123456789.mp4');
  assert.equal(p.language, 'de');
  assert.equal(p.trackLabel, 'Deutsch');
});

test('with a host a language it lacks falls back to English', () => {
  const p = promoFor('fr', 'https://files.example/promo/', { de });
  assert.equal(p.mp4, PROMO_FILM.mp4.url);
  assert.equal(p.language, 'en');
});
