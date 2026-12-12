/**
 * The tool pages' data for the build and the server: the extension's export
 * of each documented tool (`tool-docs/v1/<id>.json`), every tool's title
 * (`tool-docs/v1/tools.json`), and the media this build publishes (the
 * public half of what `astro.config.mjs` found in `DEVTAB_TOOL_MEDIA`,
 * src/lib/tools/media.ts). `toolModel` builds a page's blocks once per tool
 * and language, for the page and its Markdown twin alike.
 */
import { getRelativeLocaleUrl } from 'astro:i18n';
import index from '../../../tool-docs/v1/tools.json' with { type: 'json' };
import { messages, type Locale } from '../../i18n';
import type { ToolExport, ToolsIndex } from './docs';
import { liveAssets, type LiveAssets, type LiveManifest } from './live';
import type { MediaManifest } from './media';
import { toolPage, type ToolPageModel } from './page';
import { mayLink, toolIndex, toolListed, toolPages, type ToolPageEntry } from './pages';

const files = import.meta.glob<ToolExport>(['../../../tool-docs/v1/*.json', '!../../../tool-docs/v1/tools.json'], {
  eager: true,
  import: 'default',
});

/** The export of each documented tool, by id. */
export const toolDocs: Readonly<Record<string, ToolExport>> = Object.fromEntries(
  Object.values(files).map(doc => [doc.tool, doc]),
);

/** Every tool's order, title and summary, for the links between pages. */
export const toolsIndex = index as ToolsIndex;

/** The live tools' bundle (tool-web/manifest.json, script/tool-web-sync.ts), when the site has one. */
const liveManifest = Object.values(
  import.meta.glob<LiveManifest>('../../../tool-web/manifest.json', { eager: true, import: 'default' }),
)[0];

/** The bundle's addresses for a tool it carries (docs/live-tools.md); undefined: the page shows no live tool. */
export const toolLive = (id: string): LiveAssets | undefined => liveAssets(liveManifest, id);

/** What this build publishes of the media (none without `DEVTAB_TOOL_MEDIA`). */
export const toolMedia: MediaManifest = JSON.parse(import.meta.env.DEVTAB_TOOL_MEDIA_MANIFEST || '{}') as MediaManifest;

const models = new Map<string, ToolPageModel>();

/** A tool page's blocks in a language it is written in. */
export function toolModel(page: ToolPageEntry, locale: Locale): ToolPageModel {
  const key = `${page.id}/${locale}`;
  let model = models.get(key);
  if (!model) {
    const doc = toolDocs[page.id];
    if (!doc)
      throw new Error(`No tool-docs/v1/${page.id}.json for the page ${page.path}: run script/tool-docs-sync.ts`);
    const draft = page.drafts.includes(locale);
    const list = toolIndex && toolIndex.locales.includes(locale) && (draft || !toolIndex.drafts.includes(locale));
    model = toolPage({
      doc,
      locale,
      index: toolsIndex,
      words: messages(locale).tools,
      pageOf: id => {
        const other = toolPages.find(entry => entry.id === id);
        return other && mayLink(draft, other, locale) ? getRelativeLocaleUrl(locale, other.path) : undefined;
      },
      listPath: list && toolIndex ? getRelativeLocaleUrl(locale, toolIndex.path) : undefined,
      listed: list ? toolListed(page.id, locale) : false,
      media: toolMedia[page.id],
    });
    models.set(key, model);
  }
  return model;
}
