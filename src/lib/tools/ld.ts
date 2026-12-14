/**
 * What a tool page gives its structured data (src/lib/ldjson.ts, `ToolLd`),
 * read from the same model the page renders (src/lib/tools/page.ts), so that
 * the JSON-LD says only what the page shows:
 *
 * - the tool as an application: the page's own heading and the line under it;
 * - its video, when this build publishes the film and its poster: the tour's
 *   title (the video's caption), its steps' captions (the list "step by step"
 *   under it), the poster, the file, its length as the caption rounds it, and
 *   the page's date in this language as the day it was put up (midnight
 *   UTC, `isoDateTime`; no film without a date), and its subtitles in this
 *   language when the build publishes them;
 * - the tool working in the page, when the page carries it: the line under
 *   the section's heading;
 * - its questions and answers, as the `{#faq}` section writes them: the
 *   answer as the small HTML a FAQ answer may hold (paragraphs, lists, links,
 *   emphasis), the code and the names of controls as their text.
 *
 * Pure, no Astro import: the tests run it too.
 */
import { isoDateTime, type ToolLd } from '../ldjson.ts';
import { inlineText, type Block, type Inline, type ToolPageModel } from './page.ts';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A line as FAQ-answer HTML: links absolute, emphasis kept, code and control names as their words. */
function inlineHtml(pieces: readonly Inline[], absolute: (href: string) => string): string {
  return pieces
    .map(piece =>
      piece.t === 'link'
        ? `<a href="${escapeHtml(absolute(piece.href))}">${escapeHtml(piece.text)}</a>`
        : piece.t === 'strong' || piece.t === 'name'
          ? `<strong>${escapeHtml(piece.text)}</strong>`
          : piece.t === 'em'
            ? `<em>${escapeHtml(piece.text)}</em>`
            : escapeHtml(piece.text),
    )
    .join('');
}

/** An answer's blocks as HTML; only paragraphs and lists stand in an answer. */
export function answerHtml(blocks: readonly Block[], absolute: (href: string) => string): string {
  return blocks
    .map(block => {
      if (block.t === 'paragraph') return `<p>${inlineHtml(block.content, absolute)}</p>`;
      if (block.t === 'list') {
        const tag = block.ordered ? 'ol' : 'ul';
        return `<${tag}>${block.items.map(item => `<li>${inlineHtml(item.content, absolute)}</li>`).join('')}</${tag}>`;
      }
      throw new Error(`a ${block.t} in an answer: only paragraphs and lists`);
    })
    .join('');
}

/** The words of HTML as a reader sees them: the tags taken away, the entities read. */
export const htmlText = (html: string) =>
  html
    .replace(/<\/(p|li)>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

export interface ToolLdInput {
  readonly model: ToolPageModel;
  /** The site's origin with a trailing slash: the page's paths and media are made absolute against it. */
  readonly origin: string;
  /** YYYY-MM-DD: the page's date in this language. */
  readonly modified: string;
  /** The line under "Try it here", when the page carries the tool working (src/components/tools/LiveTool.astro). */
  readonly live?: string;
}

export function toolLd({ model, origin, modified, live }: ToolLdInput): ToolLd {
  const absolute = (href: string) => new URL(href, origin).href;
  const demo = model.blocks.find(block => block.t === 'video');
  const film = demo?.t === 'video' ? demo : undefined;
  const poster = film?.video?.poster;
  const uploadDate = isoDateTime(modified);
  return {
    name: model.heading,
    description: model.summary,
    ...(film?.video && poster && uploadDate
      ? {
          video: {
            name: film.title,
            description: film.captions.join(' '),
            thumbnailUrl: absolute(poster.url),
            contentUrl: absolute(film.video.mp4.url),
            seconds: film.seconds,
            uploadDate,
            ...(film.video.vtt ? { captionUrl: absolute(film.video.vtt.url) } : {}),
          },
        }
      : {}),
    ...(live ? { live: { description: live } } : {}),
    faq: model.faq.map(entry => ({
      question: inlineText(entry.question),
      answer: answerHtml(entry.answer, absolute),
    })),
  };
}
