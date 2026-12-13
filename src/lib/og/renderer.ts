/**
 * The build's drawing of the share cards (src/lib/og/render.ts): the first
 * card asked for starts every card of the build, a few at a time (sharp
 * rasterises on its own threads while Satori lays out the next), and each
 * endpoint takes its own when it is ready, so the cards cost the build
 * about a third of drawing them one by one. The fonts and pictures are
 * read from the repository, the folder the site is built in. Only the
 * prerendered endpoints import this, so the server never loads Satori or
 * sharp.
 */
import { availableParallelism } from 'node:os';
import { shareCards } from './cards';
import { createRenderer } from './render';

let drawn: Map<string, Promise<Buffer>> | undefined;

function drawAll(): Map<string, Promise<Buffer>> {
  const renderer = createRenderer(process.cwd());
  const cards = shareCards();
  const results = new Map<string, Promise<Buffer>>();
  const settle = new Map<string, { resolve: (png: Buffer) => void; reject: (error: unknown) => void }>();
  for (const card of cards) {
    const png = new Promise<Buffer>((resolve, reject) => {
      settle.set(card.file, { resolve, reject });
    });
    // A card that fails fails its own endpoint, when that one asks for it; not the process before then.
    png.catch(() => undefined);
    results.set(card.file, png);
  }
  let next = 0;
  const worker = async () => {
    while (next < cards.length) {
      const card = cards[next++];
      const its = settle.get(card.file);
      try {
        its?.resolve(await renderer.render(card.spec));
      } catch (error) {
        its?.reject(error);
      }
    }
  };
  for (let i = 0; i < Math.max(2, Math.min(6, availableParallelism())); i++) void worker();
  return results;
}

/** The PNG of a card of the build (`file` as `shareCards` names it). */
export function cardPng(file: string): Promise<Buffer> {
  drawn ??= drawAll();
  const png = drawn.get(file);
  if (!png) throw new Error(`No share card ${file} in this build`);
  return png;
}
