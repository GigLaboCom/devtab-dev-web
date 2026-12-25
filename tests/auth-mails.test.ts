/**
 * The comparison of Supabase Auth's letters with a hosted project's
 * (script/auth-mails.ts), against a stand-in for Supabase's Management API:
 * what is the same, what differs and where, and that neither the token nor
 * another setting of the project is ever in what it says.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createServer, type IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, test } from 'node:test';
import { authMails, ourMails } from '../script/auth-mails.ts';

const REF = 'abcdefghijklmnopqrst';
const TOKEN = 'sbp_the-token';
const SECRET = 'the-smtp-password';

let answer: { status: number; body: string };
let asked: Pick<IncomingMessage, 'method' | 'url' | 'headers'>[] = [];
const server = createServer((request, response) => {
  asked.push(request);
  response.writeHead(answer.status, { 'content-type': 'application/json' }).end(answer.body);
});
await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
after(() => server.close());
const api = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

/** The project's settings with our letters, changed by `edit`. */
const project = (edit: Record<string, unknown> = {}) => ({
  smtp_pass: SECRET,
  mailer_subjects_email_change: 'Not one of ours',
  ...Object.fromEntries(
    ourMails().flatMap(({ kind, subject, body }) => [
      [`mailer_subjects_${kind}`, subject],
      [`mailer_templates_${kind}_content`, body],
    ]),
  ),
  ...edit,
});

const compare = async (body: unknown, status = 200) => {
  asked = [];
  answer = { status, body: typeof body === 'string' ? body : JSON.stringify(body) };
  const { code, lines } = await authMails(REF, TOKEN, api);
  const text = lines.join('\n');
  assert.ok(!text.includes(TOKEN) && !text.includes(SECRET), text);
  return { code, text };
};

test('our letters are the four of supabase/config.toml, with their subjects and bodies', () => {
  const mails = ourMails();
  assert.deepEqual(
    mails.map(({ kind, file }) => [kind, file]),
    [
      ['magic_link', 'supabase/templates/sign_in.html'],
      ['confirmation', 'supabase/templates/sign_in.html'],
      ['recovery', 'supabase/templates/recovery.html'],
      ['invite', 'supabase/templates/invite.html'],
    ],
  );
  for (const { subject, body } of mails) {
    assert.match(subject, /^(?:DevTab\.Dev: )?\{\{.*eq \$l "ru".*\}\}/);
    assert.match(body, /<!doctype html>/i);
  }
});

test('the same letters: one request that only reads, with the token in its header', async () => {
  const { code, text } = await compare(project());
  assert.equal(code, 0, text);
  assert.equal(text.match(/^same /gm)?.length, 4);
  assert.deepEqual(
    asked.map(({ method, url, headers }) => [method, url, headers.authorization]),
    [['GET', `/v1/projects/${REF}/config/auth`, `Bearer ${TOKEN}`]],
  );
});

test("the line ends of a form in a browser are not a difference; the letter's text is", async () => {
  const [, , recovery] = ourMails();
  const form = recovery.body.replaceAll('\n', '\r\n').trimEnd();
  assert.equal((await compare(project({ mailer_templates_recovery_content: form }))).code, 0);

  const edited = await compare(
    project({
      mailer_subjects_invite: 'You are invited',
      mailer_templates_recovery_content: form.replace('</body>', '<p>By hand</p></body>'),
    }),
  );
  assert.equal(edited.code, 1, edited.text);
  assert.match(edited.text, /^same {5}magic_link\nsame {5}confirmation\ndiffers {2}recovery\n {2}body \(supabase/m);
  assert.match(edited.text, /^ {4}-.*<p>By hand<\/p><\/body>$/m);
  assert.match(
    edited.text,
    /^differs {2}invite\n {2}subject \(supabase\/config\.toml\)\n {4}-You are invited\n {4}\+/m,
  );
  assert.match(edited.text, /^2 not ours/m);
});

test('what cannot be compared is not called a difference, and the answer is not repeated', async () => {
  for (const status of [401, 404, 500]) {
    const { code, text } = await compare({ message: `no ${SECRET}` }, status);
    assert.equal(code, 2);
    assert.match(text, new RegExp(`HTTP ${status}`));
  }
  assert.equal((await compare(`{"smtp_pass":"${SECRET}"`)).code, 2);
  assert.equal((await compare({ smtp_pass: SECRET })).code, 2);
  assert.equal((await compare(project({ mailer_subjects_invite: null }))).code, 2);
  server.closeAllConnections();
  assert.equal((await authMails(REF, TOKEN, 'http://127.0.0.1:1')).code, 2);
});

test('without a token or a ref nothing is asked', () => {
  const run = (args: string[], env: Record<string, string>) =>
    spawnSync(process.execPath, [new URL('../script/auth-mails.ts', import.meta.url).pathname, ...args], {
      env: { PATH: process.env.PATH, ...env },
      encoding: 'utf8',
    });
  const noToken = run([REF], {});
  assert.equal(noToken.status, 2);
  assert.match(noToken.stderr, /SUPABASE_ACCESS_TOKEN is not in the environment/);
  // The token given where the ref belongs is not repeated.
  const mistaken = run([TOKEN], { SUPABASE_ACCESS_TOKEN: TOKEN });
  assert.equal(mistaken.status, 2);
  assert.match(mistaken.stderr, /name the project by its ref/);
  assert.ok(!`${mistaken.stdout}${mistaken.stderr}`.includes(TOKEN));
});
