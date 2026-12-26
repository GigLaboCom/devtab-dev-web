/**
 * Whether the companion's release the site names (`companion` in
 * config/versions.json) is the newest one published, and whether every file
 * the site links to is there. It only reads, and says what to change.
 *
 *   node script/companion-release.ts        exit 0: in order; 1: something to change, or GitHub did not answer
 *
 * A companion released less than a day ago is only told of, exit 0: the site
 * follows a release within the day, and work that has nothing to do with it
 * must not stop. A link that leads nowhere is an error at any time.
 *
 * Run by .github/workflows/released.yml every day and by a pull request that
 * changes the version, and by image.yml before the site's image is built
 * (docs/server.md, "The versions"). `GITHUB_TOKEN`, when set, goes to GitHub's
 * API alone: without one the API answers 60 times an hour an address, which
 * GitHub's runners share.
 */
import { setTimeout as wait } from 'node:timers/promises';
import { companionChecksums, companionSystems, companionVersion } from '../src/lib/companion.ts';
import { repos } from '../src/lib/repos.ts';

/** The files the site links to. */
export const companionFiles = [
  ...companionSystems.flatMap(system => system.archives.map(archive => archive.href)),
  companionChecksums,
];

const LATEST = `${repos.companion.replace('https://github.com/', 'https://api.github.com/repos/')}/releases/latest`;
const DAY = 24 * 60 * 60 * 1000;

export interface Verdict {
  /** `late`: a newer release is out, for less than a day. */
  readonly state: 'ok' | 'late' | 'wrong';
  readonly says: string;
}

export interface Question {
  /** The version the site names. */
  readonly named: string;
  readonly files: readonly string[];
  readonly token?: string;
  readonly now?: number;
  readonly fetch?: typeof fetch;
  /** Between two tries of a request that failed. */
  readonly pause?: number;
}

/** Whether version `a` is newer than `b`, both `1.2.3`. */
const isNewer = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true }) > 0;

export async function companionRelease(question: Question): Promise<Verdict> {
  const { named, files, token, now = Date.now(), pause = 5000 } = question;
  const get = question.fetch ?? fetch;

  /** The answer to a request, tried three times; one that says nothing of the thing asked for is an error. */
  const ask = async (url: string, init: RequestInit): Promise<Response> => {
    for (let tries = 1; ; tries++) {
      let why: string;
      try {
        const response = await get(url, { ...init, signal: AbortSignal.timeout(20_000) });
        if (response.status < 400 || response.status === 404) return response;
        why = `HTTP ${response.status}`;
      } catch (error) {
        why = error instanceof Error ? error.message : String(error);
      }
      if (tries === 3) throw new Error(`${url}: ${why}`);
      await wait(pause);
    }
  };

  let latest: string;
  let age: number;
  const missing: string[] = [];
  try {
    const response = await ask(LATEST, {
      headers: {
        accept: 'application/vnd.github+json',
        'user-agent': 'devtab-dev-web',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    });
    const release = (await response.json()) as { tag_name?: unknown; published_at?: unknown };
    const tag = /^v(\d+\.\d+\.\d+)$/.exec(String(release.tag_name));
    age = now - Date.parse(String(release.published_at));
    if (!tag || Number.isNaN(age)) throw new Error(`${LATEST}: no release v1.2.3 with its date in the answer`);
    latest = tag[1];
    for (const file of files) {
      // GitHub sends a file that is there on to its storage: that answer is enough.
      const { status } = await ask(file, { method: 'HEAD', redirect: 'manual' });
      if (status === 404) missing.push(file);
    }
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error);
    return {
      state: 'wrong',
      says: `GitHub did not answer, so nothing is known of the companion's version; run this again. ${why}`,
    };
  }

  const change = `change "companion" in config/versions.json from "${named}" to "${latest}"`;
  if (missing.length > 0) {
    const cure =
      latest === named
        ? 'It is the latest release: put the files into it, or take their links out of src/lib/companion.ts.'
        : isNewer(named, latest)
          ? `It is not out: the latest is ${latest}. Wait until it is published, or ${change}.`
          : `The latest is ${latest}: ${change}.`;
    return {
      state: 'wrong',
      says: `The site names the companion ${named}, and its links lead to files that are not there: ${missing.join(', ')}. ${cure}`,
    };
  }
  if (latest === named) {
    return {
      state: 'ok',
      says: `The site names the companion's latest release, ${named}, and its ${files.length} files are there.`,
    };
  }
  if (isNewer(named, latest)) {
    return {
      state: 'wrong',
      says: `The site names the companion ${named}, but GitHub's latest release is ${latest}, which /install.sh installs: make ${named} the latest there, or ${change}.`,
    };
  }
  const cure = `The companion ${latest} is out and the site still offers ${named}: ${change}, look through the install page's steps (docs/server.md, "The versions"), and release the site.`;
  return age < DAY
    ? { state: 'late', says: `${cure} It came out less than a day ago, so nothing stops yet.` }
    : { state: 'wrong', says: cure };
}

if (import.meta.main) {
  const { state, says } = await companionRelease({
    named: companionVersion,
    files: companionFiles,
    token: process.env.GITHUB_TOKEN,
  });
  // On GitHub the words stand on the run's own page, not only in its log.
  const level = { ok: 'notice', late: 'warning', wrong: 'error' }[state];
  console.log(process.env.GITHUB_ACTIONS ? `::${level} title=The companion's version::${says}` : says);
  if (state === 'wrong') process.exitCode = 1;
}
