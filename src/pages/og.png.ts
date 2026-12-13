/**
 * The site's share card, `/og.png`: the English home card (src/lib/og/),
 * for a page of no language (the 404) and for anyone who links the site's
 * card itself. Drawn when the site is built.
 */
import type { APIRoute } from 'astro';
import { CARD_TYPE, SITE_CARD_FILE } from '../lib/og/files';
import { cardPng } from '../lib/og/renderer';

export const GET: APIRoute = async () => {
  const png = await cardPng(SITE_CARD_FILE);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': CARD_TYPE } });
};
