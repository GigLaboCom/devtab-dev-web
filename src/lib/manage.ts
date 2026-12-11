/**
 * /pro/manage/, on the site's server: the signed-in person's licences (from
 * `GET /internal/me`) and the ways into the provider's customer portal: its
 * front page (`POST /internal/manage/portal`), where a subscription is
 * cancelled, resumed, switched or paid, and its page that confirms a switch
 * to another plan (`POST /internal/manage/switch`). The API builds the
 * portal's return address (`/pro/manage/` in the page's language) itself.
 *
 * A person's paid plan (`paidPlan`) is changed, never bought on top: a
 * subscription becomes another one in the portal, and the lifetime plan at
 * the checkout, for its price less the unused part of the subscription.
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

/** What of a plan's card tells a personal plan from a team's. */
type PlanKind = { id: string; minMembers?: number | null };

/**
 * The paid personal plan the person has now: a lifetime licence first, else
 * the newest subscription. A trial, a complimentary licence and a team's are
 * none (as the API's `live_plan_of`).
 */
export function paidPlan(licences: readonly OwnedLicence[], plans: readonly PlanKind[]): OwnedLicence | null {
  const teams = new Set(plans.filter(plan => plan.minMembers != null).map(plan => plan.id));
  const paid = (kind: string) =>
    licences.find(licence => licence.status === 'active' && licence.kind === kind && !teams.has(licence.plan));
  return paid('one_time') ?? paid('subscription') ?? null;
}

/** What opening the portal came to. */
export type PortalResult =
  | { ok: true; url: string }
  | {
      ok: false;
      error: 'not-found' | 'no-provider' | 'same-plan' | 'not-subscription' | 'signed-out' | 'unavailable';
    };

/** A portal session for the person's licence `lid`, returning to `/pro/manage/` in `locale`. */
export async function openPortal(locals: App.Locals, lid: string, locale: string): Promise<PortalResult> {
  return open(locals, '/internal/manage/portal', { lid, locale });
}

/** The portal's page that confirms a switch of the person's subscription `lid` to `plan`. */
export async function openSwitch(locals: App.Locals, lid: string, plan: string, locale: string): Promise<PortalResult> {
  return open(locals, '/internal/manage/switch', { lid, plan, locale });
}

async function open(locals: App.Locals, path: string, request: Record<string, string>): Promise<PortalResult> {
  const { status, body } = await apiFromServer<{ url?: string; error?: string }>(locals, path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (status === 200 && typeof body?.url === 'string' && body.url.startsWith('https://')) {
    return { ok: true, url: body.url };
  }
  if (status === 401) return { ok: false, error: 'signed-out' };
  if (status === 404) return { ok: false, error: 'not-found' };
  const refused = (['no-provider', 'same-plan', 'not-subscription'] as const).find(code => code === body?.error);
  if (refused) return { ok: false, error: refused };
  console.error(`POST ${path} answered ${status} ${body?.error ?? ''}`);
  return { ok: false, error: 'unavailable' };
}
