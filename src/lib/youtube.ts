/**
 * Films on YouTube, embedded as VoxWrite does (voxwrite-web's
 * components/mdx/YouTube.tsx) with two changes: the privacy-enhanced host
 * (youtube-nocookie.com), and a facade: our own poster and a play button,
 * the frame only after the click (src/components/YouTube.astro). Before the
 * click the page asks nothing of YouTube, so it needs no consent; the
 * policy allows the frame's host only in a build where some film has an id
 * (`youtubeFrameHosts`). Pure Node: astro.config.mjs and the tests use it.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const YOUTUBE_FRAME_HOST = 'https://www.youtube-nocookie.com';

/** An id as YouTube writes them: 11 letters, digits, `-` and `_`. */
export const isYoutubeId = (id: unknown): id is string => typeof id === 'string' && /^[\w-]{11}$/.test(id);

/** The frame's address: no related films of other channels, inline on phones; `autoplay` after the facade's click. */
export const youtubeEmbedUrl = (id: string, autoplay = false) =>
  `${YOUTUBE_FRAME_HOST}/embed/${id}?rel=0&playsinline=1${autoplay ? '&autoplay=1' : ''}`;

export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** YouTube's own poster, for the structured data only (the page shows ours). */
export const youtubeThumbnailUrl = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

/** The `youtube:` of a docs page's front matter, if it has one. */
export function frontMatterYoutube(markdown: string): string | undefined {
  const front = /^---\n([\s\S]*?)\n---/.exec(markdown)?.[1] ?? '';
  const id = /^youtube:\s*['"]?([\w-]+)['"]?\s*$/m.exec(front)?.[1];
  return isYoutubeId(id) ? id : undefined;
}

/** Every film id the docs' Markdown names (src/content/docs/<locale>/<id>.md). */
export function docsYoutubeIds(docsDir: string): string[] {
  if (!existsSync(docsDir)) return [];
  return readdirSync(docsDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .flatMap(locale =>
      readdirSync(join(docsDir, locale.name))
        .filter(name => name.endsWith('.md'))
        .map(name => frontMatterYoutube(readFileSync(join(docsDir, locale.name, name), 'utf8'))),
    )
    .filter(isYoutubeId);
}

/** The policy's `frame-src` hosts: YouTube's privacy-enhanced host when some film has an id, else none. */
export const youtubeFrameHosts = (ids: readonly (string | null | undefined)[]) =>
  ids.some(isYoutubeId) ? [YOUTUBE_FRAME_HOST] : [];
