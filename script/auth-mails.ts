/**
 * Whether the letters Supabase Auth sends for a hosted project are ours: the
 * bodies in supabase/templates/ and their subjects in supabase/config.toml
 * against the project's. They are pasted into its dashboard by hand, and
 * nothing else tells when that was forgotten, or when somebody edited one
 * there. It only reads, one request; it can change nothing.
 *
 *   node script/auth-mails.ts <project ref>     with SUPABASE_ACCESS_TOKEN in the environment (docs/server.md)
 *
 * The ref is the first part of the project's address, `<ref>.supabase.co`.
 * The token is an access token of an account that sees the project
 * (Dashboard, Account, Access Tokens): it is read from the environment only,
 * never from the arguments, which other programs see, goes to
 * api.supabase.com alone, and is never printed. The answer carries the
 * project's other Auth settings too, some of them secrets: only the letters'
 * fields are taken from it, and nothing else of it is printed, whatever it
 * says.
 *
 * Exit 0: all ours; 1: some differ, their lines shown (`-` the project's, `+`
 * ours); 2: could not compare.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

export interface AuthMail {
  /** The letter, as supabase/config.toml and the Management API both name it (`magic_link`). */
  readonly kind: string;
  readonly subject: string;
  readonly body: string;
  /** Where the body is, from the repository's root. */
  readonly file: string;
}

/** Every `[auth.email.template.<kind>]` of supabase/config.toml: its subject, and the body its `content_path` names. */
export function ourMails(): AuthMail[] {
  const config = readFileSync(join(root, 'supabase/config.toml'), 'utf8');
  return [...config.matchAll(/^\[auth\.email\.template\.(\w+)\]\n((?:(?!\[).*\n)*)/gm)].map(([, kind, section]) => {
    const value = (name: string): string => {
      // A basic string of TOML, on one line, escapes as JSON's does.
      const text = new RegExp(`^${name} = (".*")$`, 'm').exec(section)?.[1];
      if (text === undefined) throw new Error(`supabase/config.toml: no ${name} of ${kind}`);
      return JSON.parse(text) as string;
    };
    const file = value('content_path').replace(/^\.\//, '');
    return { kind, subject: value('subject'), body: readFileSync(join(root, file), 'utf8'), file };
  });
}

/** A text as it is compared: a form in a browser may change the line ends and drop the last one. */
const plain = (text: string) => `${text.replaceAll('\r\n', '\n').trimEnd()}\n`;

/** The lines that differ, `-` the project's and `+` ours; undefined when the two are the same. */
function difference(theirs: string, ours: string): string[] | undefined {
  if (plain(theirs) === plain(ours)) return undefined;
  const folder = mkdtempSync(join(tmpdir(), 'devtab-auth-mails-'));
  try {
    const [a, b] = [join(folder, 'theirs'), join(folder, 'ours')];
    writeFileSync(a, plain(theirs));
    writeFileSync(b, plain(ours));
    const { stdout } = spawnSync('diff', ['-U0', a, b], { encoding: 'utf8' });
    // Its first two lines name the files.
    return (stdout ?? '')
      .split('\n')
      .slice(2)
      .filter(line => /^[-+]/.test(line));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

export interface Comparison {
  readonly code: 0 | 1 | 2;
  readonly lines: readonly string[];
}

const failed = (why: string): Comparison => ({ code: 2, lines: [`auth-mails: ${why}`] });

/** Compares; `api` is another address than Supabase's in the tests alone, so that no setting sends the token elsewhere. */
export async function authMails(
  ref: string | undefined,
  token: string | undefined,
  api = 'https://api.supabase.com',
): Promise<Comparison> {
  if (!ref || !/^[a-z0-9]{20}$/.test(ref)) {
    return failed('name the project by its ref, the 20 letters before .supabase.co in its address');
  }
  if (!token) return failed('SUPABASE_ACCESS_TOKEN is not in the environment');

  let answer: unknown;
  try {
    const response = await fetch(`${api}/v1/projects/${ref}/config/auth`, {
      headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      const why =
        response.status === 401 || response.status === 403 || response.status === 404
          ? 'the token is not valid, or its account does not see this project'
          : 'try again later';
      return failed(`Supabase answered HTTP ${response.status}: ${why}`);
    }
    answer = await response.json();
  } catch {
    // Not the error's own words: it may quote the request or the answer.
    return failed('no answer from Supabase that can be read');
  }

  const settings = new Map(Object.entries(answer && typeof answer === 'object' ? answer : {}));
  const lines: string[] = [];
  let differ = 0;
  for (const { kind, subject, body, file } of ourMails()) {
    const theirs = {
      subject: settings.get(`mailer_subjects_${kind}`),
      body: settings.get(`mailer_templates_${kind}_content`),
    };
    if (typeof theirs.subject !== 'string' || typeof theirs.body !== 'string') {
      return failed(`the answer has no subject or body of ${kind}: has the Management API changed?`);
    }
    const [subjects, bodies] = [difference(theirs.subject, subject), difference(theirs.body, body)];
    if (!subjects && !bodies) {
      lines.push(`same     ${kind}`);
      continue;
    }
    differ++;
    lines.push(`differs  ${kind}`);
    if (subjects) lines.push('  subject (supabase/config.toml)', ...subjects.map(line => `    ${line}`));
    if (bodies) lines.push(`  body (${file})`, ...bodies.map(line => `    ${line}`));
  }
  if (differ === 0) return { code: 0, lines: [...lines, 'The project sends our letters.'] };
  return {
    code: 1,
    lines: [
      ...lines,
      `${differ} not ours: \`-\` is the project's line, \`+\` ours. If ours is right, paste it in the dashboard ` +
        '(Authentication, Emails); an edit worth keeping goes into supabase/ first.',
    ],
  };
}

if (import.meta.main) {
  const { code, lines } = await authMails(process.argv[2], process.env.SUPABASE_ACCESS_TOKEN);
  for (const line of lines) (code === 2 ? console.error : console.log)(line);
  process.exitCode = code;
}
