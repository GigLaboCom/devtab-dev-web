/**
 * /pro/manage/, on the site's server: the signed-in person's licences (from
 * `GET /internal/me`) and the way into the provider's customer portal
 * (`POST /internal/manage/portal`), where a subscription is cancelled,
 * resumed, switched or paid. The API builds the portal's return address
 * (`/pro/manage/` in the page's language) itself.
 */
import { apiFromServer } from './api/client.ts';
import type { components } from './api/schema.gen.ts';

export type Me = components['schemas']['Me'];
export type OwnedLicence = components['schemas']['OwnedLicence'];

/** The signed-in person with their licences, or null when the API cannot say. */
export async function me(locals: App.Locals): Promise<Me | null> {
  const { status, body } = await apiFromServer<Me>(locals, '/internal/me');
  if (status !== 200 || !body || !Array.isArray(body.licences)) {
    console.error(`GET /internal/me answered ${status}`);
    return null;
  }
  return body;
}

/** Whether the person holds Pro now: an active licence of any kind, a trial included. */
export function holdsPro(licences: readonly OwnedLicence[]): boolean {
  return licences.some(licence => licence.status === 'active');
}

/** What opening the portal came to. */
export type PortalResult =
  { ok: true; url: string } | { ok: false; error: 'not-found' | 'no-provider' | 'signed-out' | 'unavailable' };

/** A portal session for the person's licence `lid`, returning to `/pro/manage/` in `locale`. */
export async function openPortal(locals: App.Locals, lid: string, locale: string): Promise<PortalResult> {
  const { status, body } = await apiFromServer<{ url?: string; error?: string }>(locals, '/internal/manage/portal', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ lid, locale }),
  });
  if (status === 200 && typeof body?.url === 'string' && body.url.startsWith('https://')) {
    return { ok: true, url: body.url };
  }
  if (status === 401) return { ok: false, error: 'signed-out' };
  if (status === 404) return { ok: false, error: 'not-found' };
  if (body?.error === 'no-provider') return { ok: false, error: 'no-provider' };
  console.error(`POST /internal/manage/portal answered ${status} ${body?.error ?? ''}`);
  return { ok: false, error: 'unavailable' };
}
