/**
 * The tool pages' data for the build and the server: the extension's export
 * of each documented tool (`tool-docs/v1/<id>.json`), every tool's title
 * (`tool-docs/v1/tools.json`), and the media this build publishes (the
 * public half of what `astro.config.mjs` read from tool-media/manifest.json
 * or found in `DEVTAB_TOOL_MEDIA`, src/lib/tools/media.ts). `toolModel` builds a page's blocks once per tool
 * and language, for the page and its Markdown twin alike.
 */
import { getRelativeLocaleUrl } from 'astro:i18n';
import index from '../../../tool-docs/v1/tools.json' with { type: 'json' };
import { messages, type Locale } from '../../i18n';
import type { ToolExport, ToolsIndex } from './docs';
import {
  compareAssets,
  liveAssets,
  scratchesAssets,
  type CompareAssets,
  type LiveAssets,
  type LiveManifest,
  type ScratchesAssets,
} from './live';
import type { MediaManifest } from './media';
import { toolPage, type ToolPageModel } from './page';
import { mayLink, toolIndex, toolIndexWith, toolListed, toolPages, toolPagesWith, type ToolPageEntry } from './pages';
import { toolList } from './list';
import type { DocsToolCategory } from '../docs/placeholders';
import { docsPages } from '../docs/pages';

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
/** The comparison on Text Diff's page (docs/live-tools.md, «Text Diff»); undefined on every other page. */
export const toolCompare = (id: string): CompareAssets | undefined => compareAssets(liveManifest, id);
/** The scratches of the scratches page, when the bundle carries them. */
export const scratches: ScratchesAssets | undefined = scratchesAssets(liveManifest);

/** What this build publishes of the media (tool-media/manifest.json, or the folder `DEVTAB_TOOL_MEDIA` names). */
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
    const list = toolIndex !== undefined && toolIndex.locales.includes(locale);
    model = toolPage({
      doc,
      locale,
      index: toolsIndex,
      words: messages(locale).tools,
      pageOf: id => {
        const other = toolPages.find(entry => entry.id === id);
        return other && mayLink(other, locale) ? getRelativeLocaleUrl(locale, other.path) : undefined;
      },
      listPath: list && toolIndex ? getRelativeLocaleUrl(locale, toolIndex.path) : undefined,
      listed: list ? toolListed(page.id, locale) : false,
      media: toolMedia[page.id],
      // The guide's pages in this language where they are written, else in theirs (English only for now).
      guideOf: id => {
        const doc = docsPages.find(entry => entry.id === id);
        const its = doc && (doc.locales.includes(locale) ? locale : doc.locales[0]);
        return doc && its ? { href: getRelativeLocaleUrl(its, doc.path) } : undefined;
      },
    });
    models.set(key, model);
  }
  return model;
}

/**
 * Every documented tool by category in a language, for the guide's list of tools (`{{TOOLS_BY_CATEGORY}}`,
 * src/lib/docs/placeholders.ts): drafts too, for the guide names every tool; a link to a page this build does not
 * make is left as its text there.
 */
export function toolsByCategory(locale: Locale): readonly DocsToolCategory[] {
  const entry = toolIndexWith(toolPagesWith(true));
  if (!entry || !entry.locales.includes(locale)) return [];
  return toolList({
    entry,
    locale,
    words: messages(locale).tools,
    docOf: id => toolDocs[id],
    hrefOf: page => getRelativeLocaleUrl(locale, page.path),
  }).categories.map(category => ({ id: category.id, name: category.name, items: category.items }));
}
