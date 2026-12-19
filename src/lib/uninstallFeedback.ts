/**
 * The form on /uninstalled/, the page Chrome opens after the extension is
 * removed: its questions and the ids of their answers are data,
 * `config/uninstall-feedback.json`, which the API checks a body against
 * (api/src/feedback.rs) and which the page shows in the visitor's language
 * (the catalogues' `pages.uninstalled.form`; tests/uninstall-feedback.test.ts
 * keeps the two in step). The browser posts the answers as JSON to the API,
 * `POST /api/v1/forms/uninstall-feedback`, on the site's own origin; the API
 * checks Cloudflare Turnstile's token and mails the answers to the admins.
 *
 * The form is shown only when the deployment gives Turnstile's site key,
 * `DEVTAB_TURNSTILE_SITE_KEY` (public: every visitor's page carries it; the
 * secret key is the API's, in a file). Without it the API could not check the
 * token, and the page stays as it was: the thanks and the links.
 *
 * Pure: the page and the tests read it.
 */
import data from '../../config/uninstall-feedback.json' with { type: 'json' };

export interface FeedbackQuestion {
  readonly id: string;
  readonly multiple: boolean;
  readonly question: string;
  readonly answers: readonly { readonly id: string; readonly label: string }[];
}

/** The questions, in the form's order, with their English words. */
export const feedbackQuestions: readonly FeedbackQuestion[] = data.questions;

/** The longest comment, in characters, and the longest address. */
export const commentMax: number = data.commentMax;
export const emailMax: number = data.emailMax;

/** The English words of the comment's and the address's fields. */
export const feedbackFields = { comment: data.comment, email: data.email } as const;

/** Where the browser posts the answers (the API, under the site's `/api`). */
export const FEEDBACK_PATH = '/api/v1/forms/uninstall-feedback';

/**
 * Turnstile's site key from DEVTAB_TURNSTILE_SITE_KEY, read when the server
 * runs; undefined when unset or not one (letters, digits, `-` and `_`).
 */
export function turnstileSiteKey(raw: string | undefined = process.env.DEVTAB_TURNSTILE_SITE_KEY): string | undefined {
  const key = raw?.trim();
  return key && /^[0-9A-Za-z_-]{8,100}$/.test(key) ? key : undefined;
}

/** The widget's language for a locale of the site: Turnstile writes `pt-br` in lower case. */
export function turnstileLanguage(locale: string): string {
  return locale.toLowerCase();
}
