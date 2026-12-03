/**
 * The built site's server (dist/server/entry.mjs, after `pnpm build`) for
 * the tests that read what it answers rather than a file of dist/client/
 * (/llms.txt and the Markdown twins). Started on a free port of 127.0.0.1
 * with `PATH` and `env` alone, and ready when it says it listens: no
 * polling and no deadline of its own, so a slow machine is only slower.
 * Stopped when the test file ends.
 */
import { spawn } from 'node:child_process';
import { createServer, type AddressInfo } from 'node:net';
import { after } from 'node:test';

const entry = new URL('../dist/server/entry.mjs', import.meta.url).pathname;

/** Starts the built server; its address (`http://127.0.0.1:<port>`). */
export async function startBuiltServer(env: Record<string, string> = {}): Promise<string> {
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
