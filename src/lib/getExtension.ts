/**
 * The words the store button's script needs (src/scripts/get-extension.ts),
 * in the page's language: they ride on the button as `data-get-words`, since
 * the script is one bundle for every language.
 */
import { messages, type Locale } from '../i18n';

export function getWords(locale: Locale): string {
  const get = messages(locale).site.get;
  return JSON.stringify({
    addTo: get.addTo,
    forChrome: get.forChrome,
    notIn: get.notIn,
    phone: get.phone,
    phoneNote: get.phoneNote,
    copied: get.copied,
    edgeNote: get.edgeNote,
    browserToo: get.browserToo,
  });
}
