/**
 * The built site's server (dist/server/entry.mjs, after `pnpm build`) for
 * the tests that read what it answers rather than a file of dist/client/
 * (/llms.txt and the Markdown twins). Started on a free port of 127.0.0.1
 * with `PATH` and `env` alone, and ready when it says it listens: no
 * polling and no deadline of its own, so a slow machine is only slower.
 * Stopped when the test file ends.
 *
 * `startPlansApi` stands in for the API's internal listener where these
 * tests need it (the plans page's twin reads `GET /internal/plans`): the
 * catalogue of tests/fixtures/internal-plans.json, in the language asked
 * for, its plans' texts in English.
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { createServer, type AddressInfo } from 'node:net';
import { after } from 'node:test';
import type { SiteCatalogue } from '../src/lib/api/client.ts';

/** Starts the built server (of `dist/`, or of another build's folder); its address (`http://127.0.0.1:<port>`). */
export async function startBuiltServer(env: Record<string, string> = {}, folder = 'dist'): Promise<string> {
  const entry = new URL(`../${folder}/server/entry.mjs`, import.meta.url).pathname;
  const probe = createServer();
  await new Promise<void>(resolve => probe.listen(0, '127.0.0.1', resolve));
  const { port } = probe.address() as AddressInfo;
  await new Promise(resolve => probe.close(resolve));

  const server = spawn(process.execPath, [entry], {
    env: { PATH: process.env.PATH, HOST: '127.0.0.1', PORT: String(port), ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  after(() => server.kill());
  const address = `http://127.0.0.1:${port}`;
  await new Promise<void>((resolve, reject) => {
    let output = '';
    let listening = false;
    const read = (chunk: string) => {
      if (listening) return;
      output += chunk;
      if (output.includes(`Server listening on ${address}`)) {
        listening = true;
        resolve();
      }
    };
    server.stdout.setEncoding('utf8').on('data', read);
    server.stderr.setEncoding('utf8').on('data', read);
    server.once('error', reject);
    server.once('exit', code => {
      if (!listening)
        reject(new Error(`the built server exited (${code}) before listening: run pnpm build first\n${output}`));
    });
  });
  return address;
}

/** The catalogue of `GET /internal/plans` in the tests: three plans, texts in English, none available. */
export const plansFixture = JSON.parse(
  readFileSync(new URL('./fixtures/internal-plans.json', import.meta.url), 'utf8'),
) as SiteCatalogue;

/**
 * A stub of the API's internal listener that answers `GET /internal/plans`
 * from `state` (set by each test), and 503 to anything else or while `down`;
 * its address for DEVTAB_API_INTERNAL_URL. Stopped when the test file ends.
 */
export async function startPlansApi(state: { down: boolean; catalogue: SiteCatalogue }): Promise<string> {
  const api = createHttpServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://stub.invalid');
    if (url.pathname !== '/internal/plans' || state.down) {
      response.writeHead(503, { 'content-type': 'application/json' });
      response.end('{"error":"unavailable","message":"service unavailable"}');
      return;
    }
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ ...state.catalogue, locale: url.searchParams.get('locale') }));
  });
  await new Promise<void>(resolve => api.listen(0, '127.0.0.1', resolve));
  after(() => api.close());
  return `http://127.0.0.1:${(api.address() as AddressInfo).port}`;
}
