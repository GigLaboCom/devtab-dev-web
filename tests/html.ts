/** Small readers of built HTML, shared by the tests of the static and the server's pages. */

export const decode = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

/**
 * Every `<name …>` tag of a page, as a map of its attributes. A quoted value may hold `>` (the SQL in the live SQL tool's
 * example, `data-live-steps`): the tag ends at the first `>` outside quotes.
 */
export function tags(html: string, name: string): Map<string, string>[] {
  return [...html.matchAll(new RegExp(`<${name}\\b((?:[^>"']|"[^"]*"|'[^']*')*)>`, 'gi'))].map(
    ([, attributes]) =>
      new Map([...attributes.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(([, key, value = '']) => [key, decode(value)])),
  );
}

/**
 * A page's text without its markup, the markup's whitespace collapsed. The
 * no-break spaces a language writes (French before `?`, a price's
 * thousands) are text and stay, as the catalogue and `Intl` have them.
 */
export const text = (html: string) =>
  decode(
    html
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[ \t\n\r\f\v]+/g, ' ')
      .trim(),
  );
