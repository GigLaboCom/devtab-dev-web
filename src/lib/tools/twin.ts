/**
 * The Markdown twin of a tool page: the same blocks as the page
 * (src/lib/tools/page.ts) as plain Markdown, framed as every twin is
 * (src/lib/twins.ts): front matter, one `#` heading, the lines saying what
 * it is, then the page, then links to the page, its other languages and
 * /llms.txt. Every link is absolute. The framing is English, for agents; the
 * page's own words are its language's. A draft says so under the heading.
 *
 * Pure, no Astro import: the route passes the addresses.
 */
import { cell, plain, twinUrl } from '../twins.ts';
import type { ToolListModel } from './list.ts';
import type { MediaFile } from './media.ts';
import { inlineText, type Block, type Inline, type ToolPageModel, type ToolWords } from './page.ts';

export interface ToolTwinInput {
  readonly model: ToolPageModel;
  readonly words: ToolWords;
  /** The page's own absolute URL. */
  readonly pageUrl: string;
  /** The site's origin with a trailing slash: the page's links and media are site paths. */
  readonly origin: string;
  /** YYYY-MM-DD, the page's date in this language. */
  readonly modified: string;
  /** The page's other languages: their own names and their pages' absolute URLs. */
  readonly others: readonly { readonly locale: string; readonly name: string; readonly url: string }[];
  /** The address of /llms.txt. */
  readonly llms: string;
}

export function toolTwin(input: ToolTwinInput): string {
  const { model, words, origin } = input;
  const absolute = (href: string) => new URL(href, origin).href;
  const line = (pieces: readonly Inline[]) =>
    pieces
      .map(piece =>
        piece.t === 'name' || piece.t === 'strong'
          ? `**${plain(piece.text)}**`
          : piece.t === 'em'
            ? `*${plain(piece.text)}*`
            : piece.t === 'code'
              ? `\`${piece.text.replace(/`/g, "'")}\``
              : piece.t === 'link'
                ? `[${plain(piece.text)}](${absolute(piece.href)})`
                : plain(piece.text),
      )
      .join('');
  const file = (media: MediaFile | undefined) => (media ? absolute(media.url) : undefined);

  const render = (block: Block): string[] => {
    switch (block.t) {
      case 'heading':
        return [`${'#'.repeat(block.level)} ${line(block.content)}`];
      case 'paragraph':
        return [line(block.content)];
      case 'list':
        return block.items.flatMap((item, i) => {
          const marker = block.ordered ? `${i + 1}.` : '-';
          const indent = ' '.repeat(marker.length + 1);
          // A step's worked example (src/lib/tools/page.ts): its input and its result as code under the step.
          const parts = item.example
            ? [item.example.input, item.example.result].filter(part => part !== undefined)
            : [];
          return [
            `${marker} ${line(item.content)}`,
            ...parts.flatMap(part => {
              const fence = '`'.repeat(Math.max(3, ...[...part.text.matchAll(/`+/g)].map(run => run[0].length + 1)));
              return [
                '',
                `${indent}${plain(part.label)}:`,
                '',
                `${indent}${fence}`,
                ...part.text.split('\n').map(text => (text ? `${indent}${text}` : '')),
                `${indent}${fence}`,
              ];
            }),
          ];
        });
      case 'settings': {
        const head = words.settingsTable;
        return [
          `| ${[head.setting, head.does, head.values, head.default].map(cell).join(' | ')} |`,
          '| --- | --- | --- | --- |',
          ...block.rows.map(
            row =>
              `| ${[`**${cell(row.label)}**`, line(row.does).replace(/\n/g, ' '), cell(row.values.join(', ')), cell(row.default)].join(' | ')} |`,
          ),
        ];
      }
      case 'limits':
        return block.items.map(item => `- ${plain(item)}`);
      case 'facts':
        return block.paragraphs.flatMap((paragraph, i) => (i === 0 ? [plain(paragraph)] : ['', plain(paragraph)]));
      case 'related':
        return block.items.map(
          item =>
            `- ${item.href ? `[${plain(item.title)}](${absolute(item.href)})` : plain(item.title)}${item.reason ? `: ${plain(item.reason)}` : ''}`,
        );
      case 'guide':
        return [
          `## ${plain(block.heading)}`,
          '',
          ...block.items.map(item => `- [${plain(item.title)}](${absolute(item.href)}): ${plain(item.reason)}`),
        ];
      case 'video': {
        const video = block.video;
        if (!video) return [plain(block.caption), '', plain(words.videoPending)];
        return [
          `${plain(block.caption)} ${file(video.mp4)}`,
          ...(video.vtt ? ['', `${plain(words.subtitles)}: ${file(video.vtt)}`] : []),
          ...(video.poster ? ['', `![${plain(block.title)}](${file(video.poster)})`] : []),
        ];
      }
      case 'category':
        return [
          `${plain(block.before)}${block.href ? `[${plain(block.name)}](${absolute(block.href)})` : plain(block.name)}${plain(block.after)}${block.allHref ? ` · [${plain(block.all)}](${absolute(block.allHref)})` : ''}`,
        ];
      case 'shot':
        return block.file
          ? [`![${plain(block.caption)}](${file(block.file)})`]
          : [plain(block.caption), '', plain(words.shotPending)];
    }
  };

  // The page's own `#` heading is the twin's; the framing goes right under it.
  const [first, ...rest] = model.blocks;
  const heading = first?.t === 'heading' && first.level === 1 ? inlineText(first.content) : model.title;
  const body = first?.t === 'heading' && first.level === 1 ? rest : model.blocks;
  return [
    '---',
    `title: ${JSON.stringify(model.title)}`,
    `description: ${JSON.stringify(model.description)}`,
    `canonical: ${input.pageUrl}`,
    `locale: ${model.locale}`,
    `modified: ${input.modified}`,
    ...(model.draft ? ['draft: true'] : []),
    '---',
    '',
    `# ${plain(heading)}`,
    '',
    `> Markdown version of ${input.pageUrl}: the same page, as plain text, for agents.`,
    `> The map of the whole site: ${input.llms}`,
    ...(model.draft ? ['', `*${plain(words.draft)}: ${plain(words.draftNote)}*`] : []),
    '',
    plain(model.description),
    ...body.flatMap(block => ['', ...render(block)]),
    '',
    '## Related',
    '',
    `- This page: ${input.pageUrl}`,
    ...input.others.map(other => `- ${plain(other.name)} (${other.locale}): ${twinUrl(other.url)}`),
    `- The site for agents: ${input.llms}`,
    '',
  ].join('\n');
}

export interface ToolListTwinInput {
  readonly model: ToolListModel;
  readonly words: ToolWords;
  readonly pageUrl: string;
  readonly origin: string;
  readonly modified: string;
  readonly others: readonly { readonly locale: string; readonly name: string; readonly url: string }[];
  readonly llms: string;
}

/** The Markdown twin of the list of tools (src/lib/tools/list.ts): the same sections, links and lines as the page. */
export function toolListTwin(input: ToolListTwinInput): string {
  const { model, words, origin } = input;
  const absolute = (href: string) => new URL(href, origin).href;
  return [
    '---',
    `title: ${JSON.stringify(model.title)}`,
    `description: ${JSON.stringify(model.description)}`,
    `canonical: ${input.pageUrl}`,
    `locale: ${model.locale}`,
    `modified: ${input.modified}`,
    ...(model.draft ? ['draft: true'] : []),
    '---',
    '',
    `# ${plain(model.heading)}`,
    '',
    `> Markdown version of ${input.pageUrl}: the same page, as plain text, for agents.`,
    `> The map of the whole site: ${input.llms}`,
    ...(model.draft ? ['', `*${plain(words.draft)}: ${plain(words.draftNote)}*`] : []),
    '',
    plain(model.lead),
    ...model.categories.flatMap(category => [
      '',
      `## ${plain(category.name)}`,
      '',
      ...category.items.map(item => `- [${plain(item.title)}](${absolute(item.href)}): ${plain(item.summary)}`),
    ]),
    '',
    '## Related',
    '',
    `- This page: ${input.pageUrl}`,
    ...input.others.map(other => `- ${plain(other.name)} (${other.locale}): ${twinUrl(other.url)}`),
    `- The site for agents: ${input.llms}`,
    '',
  ].join('\n');
}
