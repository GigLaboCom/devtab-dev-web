/**
 * Analytics and the cookie consent (src/lib/analytics.ts), from the
 * sources: what the build takes as a GA4 id, what the first script tells
 * gtag before it loads, and that the consent script is valid script. The
 * pages of a build with an id are checked by site.test.ts and
 * server.test.ts as any build's are.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { consentScript, GA_HOSTS, gaId, gtagBootstrap, gtagSrc } from '../src/lib/analytics.ts';

test('the build takes a GA4 measurement id, none when it is empty, and refuses anything else', () => {
  assert.equal(gaId(''), undefined);
  assert.equal(gaId('  '), undefined);
  assert.equal(gaId(' G-ABC123XYZ9 '), 'G-ABC123XYZ9');
  for (const wrong of ['UA-12345-1', 'g-abc123', 'G-', 'G-ABC 123', "G-ABC';alert(1)//", 'GTM-ABC1234']) {
    assert.throws(() => gaId(wrong), /PUBLIC_GA_ID/, wrong);
  }
});

test('before gtag.js loads, every storage but security is denied, and the id is configured', () => {
  const script = gtagBootstrap('G-ABC123XYZ9');
  assert.match(script, /gtag\('consent', 'default', \{/);
  for (const storage of [
    'ad_storage',
    'ad_user_data',
    'ad_personalization',
    'analytics_storage',
    'functionality_storage',
    'personalization_storage',
  ]) {
    assert.match(script, new RegExp(`${storage}: 'denied'`), storage);
  }
  assert.match(script, /security_storage: 'granted'/);
  assert.ok(script.indexOf("'consent', 'default'") < script.indexOf("'config'"), 'the default before the config');
  assert.match(script, /gtag\('config', "G-ABC123XYZ9"\);/);
  assert.equal(gtagSrc('G-ABC123XYZ9'), 'https://www.googletagmanager.com/gtag/js?id=G-ABC123XYZ9');
  assert.doesNotThrow(() => new Function(script));
});

test('the consent script is valid script, asks the region on the site itself and keeps the choice', () => {
  assert.doesNotThrow(() => new Function(consentScript));
  assert.match(consentScript, /fetch\('\/api-shared\/ip'/);
  assert.match(consentScript, /devtab-consent/);
  assert.doesNotMatch(consentScript, /https?:\/\//, 'nothing from another host');
});

test('analytics names only https hosts of Google', () => {
  for (const host of [...GA_HOSTS.script, ...GA_HOSTS.connect, ...GA_HOSTS.img]) {
    assert.match(host, /^https:\/\/\*\.(googletagmanager|google-analytics|analytics\.google)\.com$/);
  }
});
