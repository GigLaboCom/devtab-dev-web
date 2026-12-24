/**
 * The operating systems the address of /uninstalled/ may name (`?os=`, added
 * by the extension beside its version, src/lib/extensionVersion.ts): Chrome's
 * own words for them, the ids of `systems` in config/uninstall-feedback.json,
 * which the API checks (tests/uninstall-feedback.test.ts keeps the two in
 * step). Anything else is dropped, never sent. A module of its own, so that
 * the pages' scripts do not carry the questions file.
 */
export const systems = ['mac', 'win', 'linux', 'cros'] as const;
export type System = (typeof systems)[number];

/** The path every language's page after removal ends with. */
export const REMOVED_PATH = '/uninstalled/';

/** The system a page's address names, or undefined. */
export function systemIn(search: string): System | undefined {
  const given = new URLSearchParams(search).get('os')?.trim();
  return systems.find(system => system === given);
}
