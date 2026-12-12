/**
 * Which pages of the guide (/docs/, src/lib/docs/pages.ts) a tool page
 * points to, "In the guide": one to three, from the tool's facts, so a new
 * tool gets its links by itself.
 *
 * - every tool: Tools, how to open a tool, its history, free and Pro;
 * - a tool that handles secrets (its history has secret kinds: a token, a
 *   password, a key): Privacy and data;
 * - a tool that writes a history: Pro, which keeps it;
 * - a tool named in GUIDE_MORE: the pages named there, before the others.
 *
 * The other way, the guide's Markdown links the tool pages
 * (src/content/docs/<locale>/*.md; Tools lists them all by category with
 * `{{TOOLS_BY_CATEGORY}}`, src/lib/docs/placeholders.ts).
 *
 * Pure: the pages, the twins and the tests read it.
 */
import type { ToolExport } from './docs.ts';

export type GuideTopic = 'tools' | 'privacy' | 'pro' | 'projects';

/** The guide's page of each topic (src/lib/docs/pages.ts, `id`). */
export const GUIDE_PAGES: Readonly<Record<GuideTopic, string>> = {
  tools: 'tools',
  privacy: 'privacy-and-data',
  pro: 'pro',
  projects: 'projects',
};

/** Tools whose page should lead to a page of the guide their facts do not name. */
export const GUIDE_MORE: Readonly<Record<string, readonly GuideTopic[]>> = {
  // Text Diff opens Compare, the extension's page that also shows a project's changes.
  'text-diff': ['projects'],
};

/** At most this many links: the most relevant pages, not every page. */
export const GUIDE_LINKS = 3;

export function guideTopics(doc: Pick<ToolExport, 'tool' | 'history'>): readonly GuideTopic[] {
  const topics: GuideTopic[] = [
    'tools',
    ...(GUIDE_MORE[doc.tool] ?? []),
    ...(doc.history && doc.history.secretKinds.length > 0 ? (['privacy'] as const) : []),
    ...(doc.history && doc.history.kinds.length > 0 ? (['pro'] as const) : []),
  ];
  return [...new Set(topics)].slice(0, GUIDE_LINKS);
}
