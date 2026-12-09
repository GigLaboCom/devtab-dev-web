---
title: Install the companion
section: Companion
description: Install the DevTab.Dev companion on macOS, Linux or Windows, connect it to the extension with devtab init, check it, update it and remove it.
---

The companion is a free program that gives the extension your projects and a terminal. It runs on your computer,
as you, and opens no network port. [What it is and what it does](/docs/companion/).

<!-- PLACEHOLDER(release-assets): the companion has no release yet. The file names below are the expected ones;
replace them with the names the release workflow publishes, and remove "(planned)". -->

Its packages are published on the companion's
[Releases page on GitHub](https://github.com/GigLaboCom/devtab-dev-server/releases). The first release is not out
yet: until it is, the companion is installed from its source, as each section below says.

The extension's id that the companion must allow is that of the Chrome Web Store build:

```sh
{{STORE_EXTENSION_ID}}
```

If you use another build of the extension (an unpacked one, for development), copy its id from
`chrome://extensions` with **Developer mode** on: 32 letters from a to p.

## macOS

The companion runs on Macs with Apple silicon.

### Install the package (planned)

1. Download `devtab-companion-<version>-macos-arm64.pkg` from the
   [Releases page](https://github.com/GigLaboCom/devtab-dev-server/releases).
2. Open it and follow the installer. It puts the `devtab` command in `/usr/local/bin`.
3. Open Terminal and run:

```sh
devtab init --extension-id {{STORE_EXTENSION_ID}}
```

<!-- TODO(smpio): screenshots of the macOS installer and of devtab init. -->

### Install from source (today)

You need git and Rust (`cargo`, from [rustup](https://rustup.rs)). The first build fetches and builds the server the
companion runs, which takes several minutes.

```sh
git clone https://github.com/GigLaboCom/devtab-dev-server.git
cd devtab-dev-server
packaging/install-dev.sh
devtab init --extension-id {{STORE_EXTENSION_ID}}
```

`install-dev.sh` copies the programs to `~/Library/Application Support/DevTab.Dev/bin/` and links
`~/.local/bin/devtab` to the command (add `~/.local/bin` to your `PATH` if it is not there). `--dry-run` shows what
it would do.

### What `devtab init` does on a Mac

1. Starts the companion now and at every login (`~/Library/LaunchAgents/dev.devtab.companion.plist`).
2. Puts its icon in the menu bar (`--no-menubar` skips it).
3. Lets the extension reach it in each browser it finds: Google Chrome, Chrome Beta and Canary, Chromium, Brave and
   Microsoft Edge.
4. Takes `PATH` and your language from your login shell, so that git hooks run as in your terminal.
5. Asks whether to trust a folder of projects, such as `~/work` (Enter skips) — see
   [Projects](/docs/projects/#add-a-project).
6. Inside a git repository, offers to add it read-only.
7. Prints the companion's state.

Running it again is safe: it loads nothing twice. `devtab init --yes` asks nothing; `--dry-run` only prints.

## Linux

The companion runs on x86_64 and arm64, with `systemd --user`, on GNOME or KDE, X11 or Wayland. Chrome, Chromium,
Brave, Edge and Vivaldi are supported when installed from deb or rpm packages. **Browsers from Flatpak or Snap
cannot start the companion** — and Ubuntu's own Chromium is a Snap: use Google Chrome's deb package there.

### Install the package (planned)

1. Download the archive for your machine from the
   [Releases page](https://github.com/GigLaboCom/devtab-dev-server/releases):
   `devtab-companion-<version>-linux-x86_64.tar.gz` or `devtab-companion-<version>-linux-arm64.tar.gz`.
2. Unpack it and run the install script it contains.
3. Run:

```sh
devtab init --extension-id {{STORE_EXTENSION_ID}}
```

<!-- TODO(smpio): Linux packaging and signing, the real asset names, and screenshots. -->

### Install from source (today)

```sh
git clone https://github.com/GigLaboCom/devtab-dev-server.git
cd devtab-dev-server
packaging/install-dev.sh
devtab init --extension-id {{STORE_EXTENSION_ID}}
```

The programs go to `~/.local/share/devtab/bin`. `--no-menubar` leaves out the tray icon.

### What `devtab init` does on Linux

It enables two user services, `dev.devtab.companion.service` (the companion) and `dev.devtab.menubar.service` (the
tray icon), in `~/.config/systemd/user/`, and writes the browser host file
`~/.config/<browser>/NativeMessagingHosts/dev.devtab.companion.json` for each browser it finds. The other steps are
the same as on a Mac.

Optional desktop integration: `devtab integrate on open-with` adds the companion to your file manager's **Open With**
menu, and `devtab integrate on url` lets `devtab://` links open in the extension.

On plain GNOME the tray icon needs the AppIndicator extension.

## Windows

The Windows companion is not released yet. Its install will need no administrator rights.

<!-- TODO(smpio): Windows build, Authenticode signing, installer name (expected devtab-companion-<version>-windows-x64.msi) and screenshots. -->

When it is out, the steps will be the same: download `devtab-companion-<version>-windows-x64.msi` (planned) from the
[Releases page](https://github.com/GigLaboCom/devtab-dev-server/releases), install it, then run in PowerShell:

```powershell
devtab init --extension-id {{STORE_EXTENSION_ID}}
```

The companion then starts at login as a scheduled task of your account, and the extension can reach it in Chrome,
Chromium, Brave and Edge.

## Check the install

```sh
devtab status
devtab doctor
```

`devtab doctor` checks the companion, the browser host files and the extension ids they allow, the programs and the
permissions of the companion's folders. Every line that is not `ok` says what to do.

Then open **Projects** in the extension and press **Connect the companion**: Chrome asks to let the extension talk
to a program on your computer (the native messaging permission).

## Update

Install the new package, or run `packaging/install-dev.sh` again in an updated source folder. A running companion
restarts on the new version; you do not need `devtab stop` first.

## Remove

From a source install:

```sh
packaging/uninstall-dev.sh  # keeps your projects list and local history
packaging/uninstall-dev.sh --purge  # removes the companion's state folder too
```

By hand on a Mac: `devtab menubar off`, `devtab install-host --remove`,
`launchctl bootout gui/$(id -u)/dev.devtab.companion`, then delete `~/Library/LaunchAgents/dev.devtab.companion.plist`,
`~/.local/bin/devtab` and `~/Library/Application Support/DevTab.Dev/`.

By hand on Linux: `devtab menubar off`, `systemctl --user disable --now dev.devtab.companion.service`, delete the unit
file, `systemctl --user daemon-reload`, `devtab install-host --remove`, `devtab integrate off all`.
