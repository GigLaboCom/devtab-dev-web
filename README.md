<p align="center">
  <a href="https://devtab.dev"><img src="src/brand/icon-128.svg" width="96" height="96" alt="DevTab.Dev logo"></a>
</p>

<h1 align="center">DevTab.Dev</h1>

<p align="center">
  <b>Developer tools in every new tab, and offline.</b><br>
  The website of the DevTab.Dev extension for Chrome, Edge and Firefox, <a href="https://devtab.dev">devtab.dev</a>, and its backend.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/devtabdev/mnfcfkpleneokhfpkimoogljdhighhfn"><b>Add to Chrome</b></a>
  &nbsp;·&nbsp;
  <a href="https://microsoftedge.microsoft.com/addons/detail/lkegjfaeaokdejijbkjlmmmifkmopcll"><b>Add to Edge</b></a>
  &nbsp;·&nbsp;
  <a href="https://addons.mozilla.org/firefox/addon/devtab-dev/"><b>Add to Firefox</b></a>
  &nbsp;·&nbsp;
  <a href="https://devtab.dev">Website</a>
  &nbsp;·&nbsp;
  <a href="https://devtab.dev/docs/">Docs</a>
  &nbsp;·&nbsp;
  <a href="https://devtab.dev/tools/">Tools</a>
  &nbsp;·&nbsp;
  <a href="https://devtab.dev/pro/">Pro</a>
</p>

<p align="center">
  <img src="src/assets/screens/step-2-tools.jpg" width="820" alt="DevTab.Dev in a new tab: the list of tools and the JWT tool">
</p>

## What DevTab.Dev is

A Chrome extension that turns the new tab into a developer workspace:

- **40+ tools, one tab away**, offline: nothing you type, paste or open is sent anywhere, and no account is needed.
- **Compare code** side by side in a real editor.
- **Your projects and a terminal** in the browser, with the free [companion app](https://devtab.dev/docs/companion/)
  for macOS and Linux (Windows as a preview): review what changed in your git repositories before you commit.
- **Free, with [Pro](https://devtab.dev/pro/) when you need more**: tool history, saved options, editor profiles and
  terminal sessions that keep running. Try it free for 7 days, no card needed.

## What is in this repository

- **The site**, [devtab.dev](https://devtab.dev), in six languages: the home page, a page for every tool, the
  documentation, the plans and the legal pages, with a Markdown version of each page and
  [`/llms.txt`](https://devtab.dev/llms.txt) for agents. Astro, prerendered, with a small Node server for the pages
  that need an account.
- **The backend**, `api/`: licences, the plans, payments through Stripe and sign-in on Supabase, in Rust.

## How the pieces fit

| Repository                                                                 | What it is                                                                           |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [devtab-dev-extension](https://github.com/GigLaboCom/devtab-dev-extension) | The Chrome extension: the start page, the tools, Compare code, Projects and Terminal |
| [devtab-dev-server](https://github.com/GigLaboCom/devtab-dev-server)       | The companion: gives the extension your repositories and a terminal                  |
| **devtab-dev-web** (this one)                                              | The website and its backend for accounts, licences and plans                         |

## Development

Node (`.nvmrc`), pnpm 12 and [gitleaks](https://github.com/gitleaks/gitleaks); for the backend also Rust, Docker and
the Supabase CLI.

```bash
script/install-hooks                 # once per clone: the git hooks
pnpm install --frozen-lockfile
pnpm dev                             # http://localhost:4321
pnpm check                           # type check, lint, format, build, tests: before every commit
script/check-all                     # all that CI checks, the backend included
```

The rest is in [`docs/`](docs/development.md): [development](docs/development.md) (requirements, commands, layout),
[localisation](docs/localisation.md), [the site's server](docs/server.md) (plans, buying, signing in, deploying),
[the pages](docs/pages.md) (styling, legal pages, analytics, search engines, documentation, tool pages and [live tools](docs/live-tools.md)) and
[the backend](docs/backend.md).

## Licence, privacy, support

- **Source available** under the [Fair Core License 1.0, ALv2 Future License](LICENSE.md) (`FCL-1.0-ALv2`), the same
  as the extension: read, build, use and change the code for anything but a competing product; each version becomes
  Apache 2.0 two years after it is published. It is not an open source licence. The name DevTab.Dev, its icons and
  the site's texts and images are not licensed.
- **Privacy:** what the extension, the companion and the site collect — [devtab.dev/privacy](https://devtab.dev/privacy/).
- **Help:** [Support](https://devtab.dev/support/), [Troubleshooting](https://devtab.dev/docs/troubleshooting/) and
  the [FAQ](https://devtab.dev/docs/faq/).
