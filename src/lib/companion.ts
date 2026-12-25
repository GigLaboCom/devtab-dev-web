/**
 * The companion's release the site offers: its version and the archives of
 * its GitHub release (`devtab-<version>-<system>-<processor>`). The number is
 * written once, `companion` in config/versions.json, which the API's letters
 * read too (api/src/versions.rs): the home page's download section takes it
 * from here, and the install page's Markdown names it
 * `{{COMPANION_VERSION}}` (src/lib/docs/placeholders.ts), never by its number
 * (tests/versions.test.ts). A release of the companion changes that file and
 * nothing else, once the release is out, not before: the links must lead to
 * files that exist.
 *
 * Pure (no Astro): the tests read it too.
 */
import versions from '../../config/versions.json' with { type: 'json' };
import { repos } from './repos.ts';

export const companionVersion: string = versions.companion;

const release = `${repos.companion}/releases/download/v${companionVersion}`;

export interface CompanionArchive {
  /** The processor, as its maker writes it: not translated. */
  readonly processor: string;
  readonly href: string;
}

export interface CompanionSystem {
  /** The id of the section of the install page (`/docs/companion/install/#macos`). */
  readonly id: 'macos' | 'linux' | 'windows';
  readonly name: string;
  /** Not signed and tried less: the page says so. */
  readonly preview: boolean;
  readonly archives: readonly CompanionArchive[];
}

const archive = (system: string, processor: string, extension = 'tar.gz'): CompanionArchive => ({
  processor,
  href: `${release}/devtab-${companionVersion}-${system}.${extension}`,
});

export const companionSystems: readonly CompanionSystem[] = [
  {
    id: 'macos',
    name: 'macOS',
    preview: false,
    archives: [archive('macos-arm64', 'Apple silicon'), archive('macos-x86_64', 'Intel')],
  },
  {
    id: 'linux',
    name: 'Linux',
    preview: false,
    archives: [archive('linux-x86_64', 'x86_64'), archive('linux-arm64', 'arm64')],
  },
  { id: 'windows', name: 'Windows', preview: true, archives: [archive('windows-x86_64', 'x86_64', 'zip')] },
];

/** The checksums of every archive. */
export const companionChecksums = `${release}/SHA256SUMS`;

/**
 * The script of the companion's latest release, where the site's
 * `/install.sh` sends `curl` (src/pages/install.sh.ts). The companion's
 * release workflow writes it into every release, its version and its
 * archives' SHA-256 built in, and moves `latest` only once every file of the
 * release is there; so the site never changes with a release.
 */
export const companionLatestScript = `${repos.companion}/releases/latest/download/install.sh`;

/**
 * The one command on macOS and Linux, at the product's address, the same in
 * every build (as the extension's `CEB_LINK_INSTALL_SCRIPT`): the home page
 * shows it, and tests/docs.test.ts holds the install page's to it.
 */
export const installCommand = 'curl -fsSL https://devtab.dev/install.sh | sh';
