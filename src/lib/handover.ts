/**
 * Handing a licence to the installed extension from a page of this site, in
 * the browser: /pro/connect/ and /pro/thanks/ (right after a purchase, without
 * a click — as VoxWrite does after a payment). The extension lists this site
 * in `externally_connectable`, so only these pages can talk to it, and its
 * worker checks the sender's origin and each message's shape again
 * (extension: src/background/licence/external.ts).
 *
 * - account: `{type: "devtab:hello"}` → `{inst}`; `/auth/connect/` makes an
 *   activation of the signed-in person's licence for that installation;
 *   `{type: "devtab:licence", lid, token, secret}` → `{ok}`.
 * - key (a guest who has just been shown the key): `{type: "devtab:key", key}`
 *   → `{ok}`; the worker activates it as if it had been pasted. An extension
 *   that already has a licence refuses it (`has-licence`).
 *
 * The outcome names the page's state: connected, noExtension (not installed,
 * or an older build that does not answer), or why it failed.
 */

type Answer = { inst?: unknown; ok?: unknown; reason?: unknown } | undefined;

export type HandoverState = 'connected' | 'noExtension' | 'noLicence' | 'seats' | 'inactive' | 'hasLicence' | 'failed';

// chrome.runtime exists on a page only when an installed extension lists this
// site in externally_connectable.
const runtime = (): { sendMessage?: unknown; lastError?: unknown } | undefined =>
  (globalThis as { chrome?: { runtime?: { sendMessage?: unknown; lastError?: unknown } } }).chrome?.runtime;

const send = (id: string, message: object): Promise<Answer> =>
  new Promise(resolve => {
    const api = runtime();
    const sendMessage = api?.sendMessage as
      ((id: string, message: object, reply: (answer: Answer) => void) => void) | undefined;
    if (!sendMessage) return resolve(undefined);
    try {
      sendMessage(id, message, answer => {
        // Reading lastError keeps Chrome from logging an unanswered message.
        resolve(api?.lastError ? undefined : answer);
      });
    } catch {
      resolve(undefined);
    }
  });

const errors: Record<string, HandoverState> = {
  'no-licence': 'noLicence',
  'seat-limit': 'seats',
  'licence-inactive': 'inactive',
  'key-blocked': 'inactive',
  'has-licence': 'hasLicence',
};

/** Whether any extension can be reached from this page at all. */
export const extensionReachable = (): boolean => typeof runtime()?.sendMessage === 'function';

/** The signed-in person's licence, through an activation made by /auth/connect/. */
export async function handOverAccount(ids: readonly string[]): Promise<HandoverState> {
  for (const id of ids) {
    const hello = await send(id, { type: 'devtab:hello' });
    if (typeof hello?.inst !== 'string') continue;
    const response = await fetch('/auth/connect/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ inst: hello.inst }),
    }).catch(() => null);
    const body = (await response?.json().catch(() => null)) as Record<string, unknown> | null;
    if (!response?.ok || !body) return errors[String(body?.error)] ?? 'failed';
    const kept = await send(id, { type: 'devtab:licence', lid: body.lid, token: body.token, secret: body.secret });
    return kept?.ok === true ? 'connected' : 'failed';
  }
  return 'noExtension';
}

/** A key the page has just shown (a guest purchase): the extension activates it. */
export async function handOverKey(ids: readonly string[], key: string): Promise<HandoverState> {
  for (const id of ids) {
    const hello = await send(id, { type: 'devtab:hello' });
    if (typeof hello?.inst !== 'string') continue;
    const kept = await send(id, { type: 'devtab:key', key });
    if (kept?.ok === true) return 'connected';
    return errors[String(kept?.reason)] ?? 'failed';
  }
  return 'noExtension';
}

/**
 * Any signed-in page with the extension present (as VoxWrite repeats it on
 * every signed-in page): when the extension says it has no Pro (`pro:
 * false` in its hello; an older build that does not say is left alone), hand
 * the account's licence over. `skip` when nothing was tried; the account
 * without a usable licence is `noLicence`, quietly.
 */
export async function autoConnect(ids: readonly string[]): Promise<HandoverState | 'skip'> {
  for (const id of ids) {
    const hello = await send(id, { type: 'devtab:hello' });
    if (typeof hello?.inst !== 'string') continue;
    if ((hello as { pro?: unknown }).pro !== false) return 'skip';
    return handOverAccount([id]);
  }
  return 'skip';
}
