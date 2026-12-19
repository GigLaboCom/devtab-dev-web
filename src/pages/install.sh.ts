/**
 * `/install.sh`: the companion in one command on macOS and Linux,
 * `curl -fsSL https://devtab.dev/install.sh | sh`. The answer is a plain 302
 * to the script of the companion's latest release (src/lib/companion.ts),
 * with no body: the shell gets GitHub's file of the release, as published,
 * never a page of the site, and a `curl` without `-L` pipes nothing into it.
 * The address it names never changes with a release, so a cache may keep the
 * answer a few minutes. HEAD gets the same (Astro answers it with GET).
 */
import type { APIRoute } from 'astro';
import { companionLatestScript } from '../lib/companion.ts';

export const prerender = false;

export const GET: APIRoute = () =>
  new Response(null, {
    status: 302,
    headers: { Location: companionLatestScript, 'Cache-Control': 'public, max-age=300' },
  });
