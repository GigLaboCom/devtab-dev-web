/**
 * The development server (`astro dev`) sends no content security policy: Vite's
 * <style> tags and client scripts would break under the build's policy of hashes.
 */
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { test } from 'node:test';

test('astro dev serves pages without a content security policy', { timeout: 120_000 }, async () => {
  const port = 4300 + Math.floor(Math.random() * 300);
  const astro = new URL('../node_modules/astro/bin/astro.mjs', import.meta.url).pathname;
  const dev = spawn(process.execPath, [astro, 'dev', '--port', String(port), '--host', '127.0.0.1'], {
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    stdio: 'ignore',
  });
  try {
    let response: Response | undefined;
    for (let attempt = 0; attempt < 600 && !response; attempt += 1) {
      try {
        response = await fetch(`http://127.0.0.1:${port}/`);
      } catch {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    assert.ok(response, 'astro dev did not start');
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-security-policy'), null);
    assert.ok(!/http-equiv="content-security-policy"/i.test(await response.text()), 'no meta policy either');
  } finally {
    dev.kill();
    // Without a terminal, astro dev runs its server as a background process of its own: stop that too.
    spawnSync(process.execPath, [astro, 'dev', 'stop'], { stdio: 'ignore' });
  }
});
