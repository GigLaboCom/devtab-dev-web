/**
 * The extension's version as the address of /uninstalled/ carries it (`?v=`,
 * added by the extension when it is removed): Chrome's own form, one to four
 * numbers with dots (`1`, `0.2.0`, `10.4.1.7`), at most 32 characters, as the
 * API takes it (api/src/feedback.rs, `is_version`). Anything else is dropped,
 * never sent. A module of its own, so that the form's script does not carry
 * the questions file.
 */
export function isVersion(text: string): boolean {
  return text.length <= 32 && /^\d+(\.\d+){0,3}$/.test(text);
}
