/**
 * The promo film by the page's language (src/lib/promoVideo.ts): English from
 * git while there is no file host; the language's own files on the host once
 * it exists and lists them; English for a language the host does not have.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARD_CLIPS, cardClipFor, PROMO_FILM, PROMO_HOST, promoFor, type HostedPromo } from '../src/lib/promoVideo.ts';

const de: HostedPromo = {
  film: { url: 'promo.de.0123456789.mp4', bytes: 1 },
  vtt: { url: 'promo.de.0123456789.vtt', bytes: 1 },
  poster: 'promo.de.0123456789.jpg',
  clips: {
    projects: { url: 'projects.de.0123456789.mp4', bytes: 1 },
    tools: { url: 'tools.de.0123456789.mp4', bytes: 1 },
  },
};

test('the host is media.devtab.dev and every language has its files there', () => {
  assert.equal(PROMO_HOST, 'https://media.devtab.dev/promo/');
  for (const locale of ['ru', 'de', 'es', 'fr', 'pt-BR'] as const) {
    const p = promoFor(locale);
    assert.equal(p.language, locale);
    assert.ok(p.mp4.startsWith('https://media.devtab.dev/promo/'));
    assert.match(p.vtt, /^\/media\/promo\/promo\.[a-zA-Z-]+\.[0-9a-f]{10}\.vtt$/);
  }
});

test('without a host every language gets the English files from git', () => {
  for (const locale of ['en', 'ru', 'de', 'es', 'fr', 'pt-BR'] as const) {
    const p = promoFor(locale, null);
    assert.equal(p.mp4, PROMO_FILM.mp4.url);
    assert.equal(p.language, 'en');
  }
});

test('with a host a language it has gets its own film, subtitles, poster and clips', () => {
  const p = promoFor('de', 'https://files.example/promo/', { de });
  assert.equal(p.mp4, 'https://files.example/promo/promo.de.0123456789.mp4');
  assert.equal(p.vtt, '/media/promo/promo.de.0123456789.vtt');
  assert.equal(p.clips.tools, 'https://files.example/promo/tools.de.0123456789.mp4');
  assert.equal(p.language, 'de');
  assert.equal(p.trackLabel, 'Deutsch');
});

test('with a host a language it lacks falls back to English', () => {
  const p = promoFor('fr', 'https://files.example/promo/', { de });
  assert.equal(p.mp4, PROMO_FILM.mp4.url);
  assert.equal(p.language, 'en');
});

test('the tool pages’ card clip: every language its own file and poster on the host, none without a host', () => {
  for (const locale of ['en', 'ru', 'de', 'es', 'fr', 'pt-BR'] as const) {
    const clip = cardClipFor(locale);
    assert.ok(clip);
    assert.equal(clip.mp4, `https://media.devtab.dev/promo/${CARD_CLIPS[locale].mp4.url}`);
    assert.match(clip.mp4, new RegExp(`/promo/card\\.${locale}\\.[0-9a-f]{10}\\.mp4$`));
    assert.match(clip.poster, new RegExp(`/promo/card\\.${locale}\\.[0-9a-f]{10}\\.webp$`));
    assert.equal(cardClipFor(locale, null), null);
  }
  assert.equal(
    cardClipFor('de', 'https://files.example/promo/', { en: CARD_CLIPS.en })?.mp4.includes('card.en.'),
    true,
  );
});
