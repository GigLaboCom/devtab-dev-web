/**
 * The pages' share cards, `/og/<path>.<locale>.png` (src/lib/og/): drawn
 * when the site is built, one per page with a card of its own in each
 * language it is written in, and served as static files with the site's
 * other assets.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { shareCards, type CardEntry } from '../../lib/og/cards';
import { CARD_TYPE } from '../../lib/og/files';
import { cardPng } from '../../lib/og/renderer';

export const getStaticPaths = (() =>
  shareCards()
    .filter(card => card.file.startsWith('og/'))
    .map(card => ({
      params: { card: card.file.slice('og/'.length, -'.png'.length) },
      props: { card },
    }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { card } = props as { card: CardEntry };
  const png = await cardPng(card.file);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': CARD_TYPE } });
};
