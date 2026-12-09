/**
 * Analytics and the cookie consent (src/lib/analytics.ts), from the
 * sources: what the build takes as a GA4 id, what the first script tells
 * gtag before it loads, and that the consent script is valid script. The
 * pages of a build with an id are checked by site.test.ts and
 * server.test.ts as any build's are.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analytics,
  analyticsSrc,
  consentScript,
  GA_HOSTS,
  gaId,
  gtagBootstrap,
  gtagSrc,
  gtmId,
  gtmSrc,
} from '../src/lib/analytics.ts';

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

test('the build takes a Tag Manager container id, none when it is empty, and refuses anything else', () => {
  assert.equal(gtmId(''), undefined);
  assert.equal(gtmId(' GTM-5DFCTFDH '), 'GTM-5DFCTFDH');
  for (const wrong of ['G-ABC123XYZ9', 'gtm-5dfctfdh', 'GTM-', 'GTM-ABC', 'GTM-ABCDEFGHIJKLM', "GTM-AB'CD"]) {
    assert.throws(() => gtmId(wrong), /PUBLIC_GTM_ID/, wrong);
  }
});

test('either id turns analytics on; with a container, gtm.js loads and starts after the consent default', () => {
  assert.equal(analytics('', ''), undefined);
  assert.deepEqual(analytics('G-ABC123XYZ9', ''), { ga: 'G-ABC123XYZ9' });
  assert.deepEqual(analytics('', 'GTM-5DFCTFDH'), { gtm: 'GTM-5DFCTFDH' });
  assert.equal(analyticsSrc({ ga: 'G-ABC123XYZ9' }), gtagSrc('G-ABC123XYZ9'));
  assert.equal(analyticsSrc({ gtm: 'GTM-5DFCTFDH', ga: 'G-ABC123XYZ9' }), gtmSrc('GTM-5DFCTFDH'));
  assert.equal(gtmSrc('GTM-5DFCTFDH'), 'https://www.googletagmanager.com/gtm.js?id=GTM-5DFCTFDH');

  const only = gtagBootstrap({ gtm: 'GTM-5DFCTFDH' });
  assert.doesNotThrow(() => new Function(only));
  assert.doesNotMatch(only, /'config'/);
  assert.match(only, /'gtm\.start': new Date\(\)\.getTime\(\), event: 'gtm\.js'/);
  assert.ok(only.indexOf("'consent', 'default'") < only.indexOf('gtm.start'), 'the default before the container');

  const both = gtagBootstrap({ ga: 'G-ABC123XYZ9', gtm: 'GTM-5DFCTFDH' });
  assert.doesNotThrow(() => new Function(both));
  assert.match(both, /gtag\('config', "G-ABC123XYZ9"\);\nwindow\.dataLayer\.push\(\{ 'gtm\.start'/);
  assert.equal(gtagBootstrap('G-ABC123XYZ9'), gtagBootstrap({ ga: 'G-ABC123XYZ9' }));
});
