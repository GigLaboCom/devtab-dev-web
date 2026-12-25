/**
 * The check that the site names the companion's latest release and that its
 * links lead to files (script/companion-release.ts), against a stand-in for
 * GitHub: what it says in each case, that it stops nothing for a release of
 * the same day, and that the token goes to the API alone. The workflows that
 * run it are held to it too.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { companionFiles, companionRelease } from '../script/companion-release.ts';
import { companionVersion } from '../src/lib/companion.ts';

const NOW = Date.parse('2030-01-10T12:00:00Z');
const hoursAgo = (hours: number) => new Date(NOW - hours * 60 * 60 * 1000).toISOString();

interface Asked {
  readonly url: string;
  readonly method: string;
  readonly authorization: string | null;
}

/** GitHub with `latest` published `hours` ago; `gone`: the links that answer 404; `status`: the API's. */
const github = (latest: string, hours: number, { gone = [] as string[], status = 200 } = {}) => {
  const asked: Asked[] = [];
  const answer = (async (input: string, init: RequestInit = {}) => {
    const { method = 'GET' } = init;
    asked.push({ url: input, method, authorization: new Headers(init.headers).get('authorization') });
    if (!input.startsWith('https://api.github.com/')) {
      return new Response(null, { status: gone.some(name => input.endsWith(name)) ? 404 : 302 });
    }
    return Response.json({ tag_name: `v${latest}`, published_at: hoursAgo(hours) }, { status });
  }) as typeof fetch;
  return { asked, fetch: answer };
};

const files = ['https://github.com/a/b/releases/download/v1.9.0/one.tar.gz', 'https://github.com/a/b/SHA256SUMS'];
const ask = (stand: ReturnType<typeof github>, named = '1.9.0') =>
  companionRelease({ named, files, token: 'tok3n', now: NOW, fetch: stand.fetch, pause: 0 });

test('the latest release with its files is in order, and the token goes to the API alone', async () => {
  const stand = github('1.9.0', 1000);
  assert.equal((await ask(stand)).state, 'ok');
  assert.deepEqual(
    stand.asked.map(({ method, authorization }) => [method, authorization]),
    [
      ['GET', 'Bearer tok3n'],
      ['HEAD', null],
      ['HEAD', null],
    ],
  );
  assert.equal(stand.asked[0].url, 'https://api.github.com/repos/GigLaboCom/devtab-dev-server/releases/latest');
});

test('a newer release stops nothing on its first day, then does, and the words name the change', async () => {
  const change = 'change "companion" in config/versions.json from "1.9.0" to "1.10.0"';
  const fresh = await ask(github('1.10.0', 0.1));
  assert.equal(fresh.state, 'late');
  assert.ok(fresh.says.includes(change), fresh.says);
  const old = await ask(github('1.10.0', 25));
  assert.equal(old.state, 'wrong');
  assert.ok(old.says.includes(change), old.says);
});

test('a link that leads nowhere is wrong at any time', async () => {
  const early = await ask(github('1.8.2', 1000, { gone: ['one.tar.gz', 'SHA256SUMS'] }));
  assert.equal(early.state, 'wrong');
  assert.match(early.says, /one\.tar\.gz, .*SHA256SUMS\. It is not out: the latest is 1\.8\.2\. Wait until/);
  const lacking = await ask(github('1.9.0', 0.1, { gone: ['one.tar.gz'] }));
  assert.equal(lacking.state, 'wrong');
  assert.match(lacking.says, /one\.tar\.gz\. It is the latest release: put the files into it/);
  const withdrawn = await ask(github('1.10.0', 0.1, { gone: ['one.tar.gz'] }));
  assert.equal(withdrawn.state, 'wrong');
  assert.match(withdrawn.says, /The latest is 1\.10\.0: change "companion"/);
});

test('a version whose files are there but which is not the latest is wrong: /install.sh installs another', async () => {
  const { state, says } = await ask(github('1.8.2', 1));
  assert.equal(state, 'wrong');
  assert.match(says, /latest release is 1\.8\.2, which \/install\.sh installs/);
});

test('GitHub out of order is told apart from a wrong version, after three tries', async () => {
  const stand = github('1.9.0', 1, { status: 503 });
  const { state, says } = await ask(stand);
  assert.equal(state, 'wrong');
  assert.match(says, /^GitHub did not answer, .*run this again\. .*HTTP 503$/);
  assert.equal(stand.asked.length, 3);
  assert.match((await ask(github('nightly', 1))).says, /no release v1\.2\.3/);
});

test('the check asks for every file the site links to, and the image waits for it', () => {
  assert.equal(companionFiles.length, 6);
  for (const file of companionFiles) assert.ok(file.includes(`/v${companionVersion}/`), file);
  const workflow = (name: string) => readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), 'utf8');
  for (const name of ['image.yml', 'released.yml']) {
    assert.match(workflow(name), /^ +run: node script\/companion-release\.ts$/m, name);
  }
  assert.match(workflow('image.yml'), /^ {2}image:\n {4}name: image\n {4}needs: \[secrets, site, companion\]$/m);
});
