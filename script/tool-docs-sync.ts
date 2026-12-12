/**
 * The extension's tool documentation, brought to the site with its
 * checksums, as `script/contract-sync` brings the contracts: nothing is
 * imported from the extension's repository at build or test time, these
 * copies are all there is, refreshed by hand with this script.
 *
 *   node script/tool-docs-sync.ts <path to a clone of the extension>
 *       runs the clone's `scripts/tool-docs.mjs --out=<a temporary folder>`
 *       (it writes nowhere else) and takes what it wrote
 *   node script/tool-docs-sync.ts --from=<folder>
 *       takes an export already written (the clone's `tool-docs/v1/`)
 *   node script/tool-docs-sync.ts --check
 *       compares the copies with their records; exit 1 on a difference
 *
 * What it writes, under `tool-docs/`:
 *
 * - `v1/<id>.json`: the export of every tool that has pages (`docs.pages`),
 *   byte for byte: its facts, its catalogues in every language, its tours and
 *   its pages (front matter and Markdown);
 * - `v1/tools.json`: every tool's order, title and summary in every language,
 *   for the links between pages (a page names its related tools);
 * - `pages.json`: each tool page's address and, in each language it is
 *   written in, the hash of what the page shows, the day that hash last
 *   changed (the page's `modified`: the day of the sync that brought the
 *   change, never the build's) and whether the page is a draft;
 * - `SOURCES.sha256`: the checksums of all of the above.
 *
 * The site reads only these files (src/lib/tools/). Decision D74 of the
 * developer documents; docs/pages.md, "Tool pages".
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { matchLocale } from '../src/i18n/config.ts';
import { pageHash, type ToolExport } from '../src/lib/tools/docs.ts';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'tool-docs');
const copies = join(out, 'v1');
const record = join(out, 'SOURCES.sha256');
const GENERATOR = /^devtab tool-docs v1\b/;

const sha256 = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex');
const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
const fail = (message: string): never => {
  console.error(`tool-docs-sync: ${message}`);
  process.exit(1);
};

/** Every file the record covers, relative to `tool-docs/`, sorted. */
function recorded(): string[] {
  const files = existsSync(copies)
    ? readdirSync(copies)
        .filter(name => name.endsWith('.json'))
        .map(name => `v1/${name}`)
    : [];
  return [...files, ...(existsSync(join(out, 'pages.json')) ? ['pages.json'] : [])].sort();
}

function check(): void {
  if (!existsSync(record))
    fail('tool-docs/SOURCES.sha256 is missing; run node script/tool-docs-sync.ts <extension clone>');
  const lines = readFileSync(record, 'utf8').trim().split('\n');
  const listed = new Map(lines.map(line => [line.slice(66), line.slice(0, 64)]));
  const problems: string[] = [];
  for (const file of recorded()) {
    const sum = listed.get(file);
    if (!sum) problems.push(`${file} is not in SOURCES.sha256`);
    else if (sum !== sha256(readFileSync(join(out, file)))) problems.push(`${file} differs from its checksum`);
  }
  for (const file of listed.keys()) if (!recorded().includes(file)) problems.push(`${file} is recorded but missing`);
  if (problems.length > 0) fail(problems.join('\n  '));
  console.log(`tool-docs-sync: ${listed.size} file(s) agree with tool-docs/SOURCES.sha256`);
}

function take(from: string): void {
  const names = readdirSync(from).filter(name => name.endsWith('.json'));
  if (names.length === 0) fail(`no <id>.json in ${from}`);
  const exports = names.map(name => {
    const bytes = readFileSync(join(from, name));
    const data = JSON.parse(bytes.toString('utf8')) as ToolExport;
    if (!GENERATOR.test(data.generator ?? '') || data.version !== 1) {
      fail(`${name} is not an export of scripts/tool-docs.mjs, version 1 (generator: ${data.generator})`);
    }
    if (`${data.tool}.json` !== name) fail(`${name} names the tool ${data.tool}`);
    return { name, bytes, data };
  });
  const documented = exports.filter(({ data }) => Object.keys(data.docs?.pages ?? {}).length > 0);

  mkdirSync(copies, { recursive: true });
  for (const name of readdirSync(copies)) rmSync(join(copies, name));
  for (const { name, bytes } of documented) writeFileSync(join(copies, name), bytes);

  const sorted = [...exports].sort((a, b) => a.data.tool.localeCompare(b.data.tool));
  writeFileSync(
    join(copies, 'tools.json'),
    json({
      generator: 'script/tool-docs-sync.ts',
      from: exports[0].data.from,
      tools: Object.fromEntries(
        sorted.map(({ data }) => [data.tool, { order: data.order, title: data.title, summary: data.summary }]),
      ),
    }),
  );

  const titles = Object.fromEntries(exports.map(({ data }) => [data.tool, data.title]));
  const before = existsSync(join(out, 'pages.json'))
    ? (JSON.parse(readFileSync(join(out, 'pages.json'), 'utf8')) as PagesRecord)
    : { tools: {} };
  const day = today();
  const pages: PagesRecord = { tools: {} };
  for (const { data } of [...documented].sort((a, b) => a.data.order - b.data.order)) {
    const locales: PagesRecord['tools'][string]['locales'] = {};
    for (const code of Object.keys(data.docs?.pages ?? {}).sort()) {
      const locale = matchLocale(code);
      if (!locale) fail(`${data.tool}: a page in ${code}, which the site does not speak`);
      const hash = pageHash(data, code, titles);
      const old = before.tools[data.tool]?.locales[locale as string];
      // Hugo's `lastmod`, when the page gives one, else the day of the sync that brought the change.
      const lastmod = data.docs?.pages[code]?.front.lastmod;
      locales[locale as string] = {
        hash,
        modified: lastmod ?? (old?.hash === hash ? old.modified : day),
        // Hugo's `draft`: the page is built only by a build that asks for drafts (src/lib/tools/pages.ts).
        draft: data.docs?.pages[code]?.front.draft === true,
      };
    }
    pages.tools[data.tool] = { slug: data.docs?.pages.en?.front.slug ?? data.tool, order: data.order, locales };
  }
  writeFileSync(join(out, 'pages.json'), json(pages));

  writeFileSync(
    record,
    recorded()
      .map(file => `${sha256(readFileSync(join(out, file)))}  ${file}\n`)
      .join(''),
  );
  console.log(
    `tool-docs-sync: ${documented.length} documented tool(s) of ${exports.length} → tool-docs/ (${documented
      .map(({ data }) => data.tool)
      .join(', ')})`,
  );
}

interface PagesRecord {
  tools: Record<
    string,
    { slug: string; order: number; locales: Record<string, { hash: string; modified: string; draft: boolean }> }
  >;
}

const { values, positionals } = parseArgs({
  options: { from: { type: 'string' }, check: { type: 'boolean' } },
  allowPositionals: true,
});

if (values.check) check();
else if (values.from) take(resolve(values.from));
else {
  const clone = positionals[0] ?? process.env.DEVTAB_EXTENSION_DIR;
  if (!clone) fail('give the path to a clone of the extension, or --from=<export folder>, or --check');
  const temporary = mkdtempSync(join(tmpdir(), 'tool-docs-sync-'));
  try {
    execFileSync(process.execPath, ['scripts/tool-docs.mjs', `--out=${temporary}`], {
      cwd: resolve(clone as string),
      stdio: 'inherit',
    });
    take(temporary);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
