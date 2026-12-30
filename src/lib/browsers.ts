/**
 * The browser and the operating system a user agent names, for the one event
 * that counts removals by them (src/lib/events.ts): the page after removal
 * opens in the browser the extension was removed from, so what that browser
 * says of itself in every request is enough. The extension puts neither in the
 * address from Firefox, and no version of it names the browser. Read and
 * dropped: the event keeps the two words alone. The API reads the form's
 * request the same way (api/src/feedback.rs, `browser_of` and `system_of`).
 */
import type { System } from './systems.ts';

/** The browsers with a store of ours, and every other one as `other`. Brave and Vivaldi call themselves Chrome. */
export const browsers = ['chrome', 'edge', 'firefox', 'other'] as const;
export type Browser = (typeof browsers)[number];

export function browserOf(userAgent: string): Browser {
  if (/\bEdg(?:A|iOS)?\//.test(userAgent)) return 'edge';
  if (/\b(?:OPR|SamsungBrowser|YaBrowser)\//.test(userAgent)) return 'other';
  if (/\bFirefox\//.test(userAgent)) return 'firefox';
  return /\bChrome\//.test(userAgent) ? 'chrome' : 'other';
}

export function systemOf(userAgent: string): System | undefined {
  if (/Android|iPhone|iPad|iPod/.test(userAgent)) return undefined;
  if (/Windows NT/.test(userAgent)) return 'win';
  if (/Macintosh/.test(userAgent)) return 'mac';
  if (/\bCrOS\b/.test(userAgent)) return 'cros';
  return /\bLinux\b/.test(userAgent) ? 'linux' : undefined;
}
