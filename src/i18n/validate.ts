/**
 * The catalogue check, shared by the build (`index.ts` throws on a problem,
 * so a missing translation fails `astro build` and `astro dev`) and by
 * `tests/i18n.test.ts`. Plain TypeScript without Astro or Vite, so Node runs
 * it directly.
 */

type Tree = { [key: string]: string | Tree };

/** Every leaf of a catalogue as `dotted.key → string`. */
export function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const leaves = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') leaves.set(path, value);
    else for (const [leaf, text] of flatten(value, path)) leaves.set(leaf, text);
  }
  return leaves;
}

/** The marks of a text's passages for Firefox (src/lib/firefox.ts), in any order: a language may turn a sentence round. */
const marks = (text: string) => [...text.matchAll(/<!-- .*? -->/g)].map(match => match[0]).sort();

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();

/**
 * Names every language writes as they are: the product, its plans, and the
 * names of other products. A translation keeps each one its source string
 * has (`Pro plans` → `Planes Pro`).
 */
export const keptTerms = ['DevTab.Dev', 'Pro', 'Team', 'Chrome', 'Google', 'Firefox', 'Mozilla'] as const;

/** The kept terms a string has, each as a word of its own. */
const termsOf = (text: string) =>
  keptTerms.filter(term => new RegExp(`(^|[^\\p{L}])${term.replace('.', '\\.')}($|[^\\p{L}])`, 'u').test(text));

/**
 * What is wrong with the list of implemented locales: a code that is not
 * one of the supported ones (Chrome's, `config.ts`), a code listed twice,
 * and a default that is not English, which every fallback ends in.
 */
export function localeProblems(locales: readonly string[], supported: readonly string[]): string[] {
  const problems: string[] = [];
  if (locales[0] !== 'en') problems.push(`the default locale is ${locales[0]}, not en`);
  locales.forEach((locale, index) => {
    if (!supported.includes(locale)) problems.push(`${locale}: not a supported locale (src/i18n/config.ts)`);
    if (locales.indexOf(locale) !== index) problems.push(`${locale}: listed twice`);
  });
  return problems;
}

/**
 * What is wrong with the catalogues, one line per problem: a locale without
 * a catalogue or a catalogue without a locale, a key the source has and a
 * translation lacks (or the other way round), an empty string, a
 * `{placeholder}` that differs from the source's, a mark of a passage for
 * Firefox that differs (`marks`), and a kept term (`keptTerms`) the source
 * has and the translation lost.
 */
export function catalogueProblems(
  catalogues: Record<string, object>,
  locales: readonly string[],
  source: string,
): string[] {
  const problems: string[] = [];
  for (const locale of locales) {
    if (!catalogues[locale]) problems.push(`${locale}: no catalogue (src/i18n/messages/${locale}.ts)`);
  }
  for (const locale of Object.keys(catalogues)) {
    if (!locales.includes(locale)) problems.push(`${locale}: a catalogue for a locale not in src/i18n/config.ts`);
  }
  const reference = flatten(catalogues[source] as Tree);
  for (const locale of locales) {
    if (!catalogues[locale]) continue;
    const leaves = flatten(catalogues[locale] as Tree);
    for (const [key, text] of reference) {
      const translated = leaves.get(key);
      if (translated === undefined) problems.push(`${locale}: missing ${key}`);
      else if (!translated.trim()) problems.push(`${locale}: empty ${key}`);
      else if (placeholders(translated).join() !== placeholders(text).join()) {
        problems.push(
          `${locale}: ${key} has placeholders {${placeholders(translated)}}, ${source} has {${placeholders(text)}}`,
        );
      } else if (marks(translated).join() !== marks(text).join()) {
        problems.push(
          `${locale}: ${key} marks its passages ${marks(translated).join(' ') || 'nowhere'}, not as ${source} does (src/lib/firefox.ts)`,
        );
      } else {
        const lost = termsOf(text).filter(term => !termsOf(translated).includes(term));
        if (lost.length > 0) problems.push(`${locale}: ${key} drops ${lost.join(', ')}, which every language keeps`);
      }
    }
    for (const key of leaves.keys()) {
      if (!reference.has(key)) problems.push(`${locale}: ${key} is not in ${source}`);
    }
  }
  return problems;
}
