/**
 * The home page's hero experiment (src/lib/heroExperiment.ts): the head's
 * script picks a variant, keeps it, takes one a link forces, and survives
 * junk in storage and in the address; the stylesheet has a rule for every
 * variant; the English home page carries them all and the script, the other
 * languages neither.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { locales } from '../src/i18n/config.ts';
import {
  activeHeroVariants,
  currentVariant,
  defaultHeroVariant,
  HERO_KEY,
  heroExperimentLocales,
  heroScript,
  heroVariants,
  isHeroVariant,
  NO_VARIANT,
  storeHref,
} from '../src/lib/heroExperiment.ts';
import { tags } from './html.ts';

const dist = new URL('../dist/client/', import.meta.url).pathname;
const CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface Run {
  hero: string | null;
  kept: string | null;
}

/** Runs the head's script in a page of `search`, with `kept` in storage (or storage that throws), at `random`. */
function run({ search = '', kept = null as string | null, storage = true, random = 0, userAgent = CHROME } = {}): Run {
  const store = new Map<string, string>(kept === null ? [] : [[HERO_KEY, kept]]);
  const attributes = new Map<string, string>();
  const refuse = () => {
    throw new Error('SecurityError');
  };
  runInNewContext(heroScript, {
    location: { search },
    URLSearchParams,
    navigator: { userAgent },
    Math: Object.assign(Object.create(Math) as Math, { random: () => random }),
    localStorage: storage
      ? {
          getItem: (key: string) => store.get(key) ?? null,
          setItem: (key: string, value: string) => store.set(key, value),
        }
      : { getItem: refuse, setItem: refuse },
    document: { documentElement: { setAttribute: (name: string, value: string) => attributes.set(name, value) } },
  });
  return { hero: attributes.get('data-hero') ?? null, kept: store.get(HERO_KEY) ?? null };
}

test('a new visitor gets an active variant at random, and keeps it', () => {
  const picks = activeHeroVariants.map((_, i) => run({ random: (i + 0.5) / activeHeroVariants.length }));
  assert.deepEqual(
    picks.map(pick => pick.hero),
    [...activeHeroVariants],
  );
  for (const pick of picks) assert.equal(pick.kept, pick.hero);
  assert.ok(activeHeroVariants.length >= 1 && activeHeroVariants.every(isHeroVariant));
});

test('a kept variant is shown again; a kept one that is not active, or junk, is picked anew', () => {
  for (const variant of activeHeroVariants)
    assert.deepEqual(run({ kept: variant, random: 0.99 }), { hero: variant, kept: variant });
  for (const junk of ['', 'nope', '{"v":1}', 'projects ', '__proto__', 'constructor']) {
    const pick = run({ kept: junk, random: 0 });
    assert.equal(pick.hero, activeHeroVariants[0], junk);
    assert.equal(pick.kept, activeHeroVariants[0], junk);
  }
});

test('a link forces any variant by utm_content or v, and the forced one is kept', () => {
  for (const variant of heroVariants) {
    assert.deepEqual(run({ search: `?utm_source=x&utm_content=${variant}`, kept: 'projects' }), {
      hero: variant,
      kept: variant,
    });
    assert.deepEqual(run({ search: `?v=${variant}` }), { hero: variant, kept: variant });
  }
  // utm_content that is not a variant (a post's own label) is no force.
  assert.deepEqual(run({ search: '?utm_content=launch-post&v=junk', kept: 'agent' }), { hero: 'agent', kept: 'agent' });
  assert.deepEqual(run({ search: '?%E0%A4%A', kept: 'inside' }), { hero: 'inside', kept: 'inside' });
});

test('without storage the script still picks, for this page only; a crawler gets the default', () => {
  assert.deepEqual(run({ storage: false, random: 0 }), { hero: activeHeroVariants[0], kept: null });
  assert.deepEqual(run({ storage: false, search: '?v=agent' }), { hero: 'agent', kept: null });
  for (const userAgent of ['Googlebot/2.1 (+http://www.google.com/bot.html)', 'Mozilla/5.0 HeadlessChrome/131']) {
    assert.deepEqual(run({ userAgent }), { hero: null, kept: null }, userAgent);
  }
  assert.equal(defaultHeroVariant, heroVariants[0]);
});

test('the variant a page stands for: its own, else the kept one, else none', () => {
  const root = (hero: string | null) => ({ getAttribute: () => hero });
  assert.equal(currentVariant(root('inside'), 'agent'), 'inside');
  assert.equal(currentVariant(root(null), 'agent'), 'agent');
  assert.equal(currentVariant(root('junk'), 'junk'), NO_VARIANT);
  assert.equal(currentVariant(root(null), null), NO_VARIANT);
});

test('a store link names the site, the place and the campaign, and keeps its own address', () => {
  const url = new URL(storeHref('https://chromewebstore.google.com/detail/x/abc', 'hero', 'agent'));
  assert.equal(url.origin + url.pathname, 'https://chromewebstore.google.com/detail/x/abc');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    utm_source: 'devtab.dev',
    utm_medium: 'hero',
    utm_campaign: 'agent',
  });
});

test('the stylesheet shows one variant for each choice, and the default without one', () => {
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.ok(css.includes(`:root:not([data-hero]) [data-hero-v]:not([data-hero-v='${defaultHeroVariant}'])`));
  for (const variant of heroVariants)
    assert.ok(
      css.includes(`:root[data-hero='${variant}'] [data-hero-v]:not([data-hero-v='${variant}'])`),
      `no rule for ${variant}`,
    );
});

test('the English home page carries every variant and the script; the other languages keep their hero', () => {
  for (const locale of locales) {
    const prefix = locale === 'en' ? '' : `${locale.toLowerCase()}/`;
    const html = readFileSync(join(dist, prefix, 'index.html'), 'utf8');
    const runs = heroExperimentLocales.includes(locale);
    const variants = tags(html, 'span').flatMap(span => (span.has('data-hero-v') ? [span.get('data-hero-v')] : []));
    const script = tags(html, 'script').some(tag => tag.has('data-hero-script'));
    assert.equal(script, runs, `${locale}: the head's script`);
    if (runs) {
      // Each variant in the title and in the line under it.
      for (const variant of heroVariants)
        assert.equal(variants.filter(id => id === variant).length, 2, `${locale}: ${variant}`);
      // Without the script's choice, the first variant shows: the default is first.
      assert.equal(defaultHeroVariant, 'projects-git-terminal');
      assert.ok(html.includes(heroScript), `${locale}: the script as hashed`);
    } else assert.deepEqual(variants, [], locale);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${locale}: one h1`);
  }
});
