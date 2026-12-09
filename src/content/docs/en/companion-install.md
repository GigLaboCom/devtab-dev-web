---
title: Install the companion
section: Companion
description: Install the DevTab.Dev companion on macOS, Linux or Windows, connect it to the extension with devtab init, check it, update it and remove it.
---

The companion is a free program that gives the extension your projects and a terminal. It runs on your computer,
as you, and opens no network port. [What it is and what it does](/docs/companion/).

<!-- PLACEHOLDER(release-assets): the names are those of the companion's release workflow (script/package:
devtab-<version>-<os>-<arch>.tar.gz, .zip on Windows, and SHA256SUMS). No release is tagged yet, and there is no
installer: the steps unpack the archive where packaging/install-dev.sh puts the programs. Replace them when an
installer exists. -->

The companion is published on its [Releases page on GitHub](https://github.com/GigLaboCom/devtab-dev-server/releases)
as one archive per system, `devtab-<version>-<system>-<processor>`, with a `SHA256SUMS` file to check them. You can
also build it from its source.

The extension's id that the companion must allow is that of the Chrome Web Store build:

```sh
{{STORE_EXTENSION_ID}}
```

If you use another build of the extension (an unpacked one, for development), copy its id from
`chrome://extensions` with **Developer mode** on: 32 letters from a to p.

## macOS

The companion runs on Macs with Apple silicon or Intel processors.

### Install from the release

1. Download the archive for your Mac from the
   [Releases page](https://github.com/GigLaboCom/devtab-dev-server/releases): `devtab-<version>-macos-arm64.tar.gz`
   for Apple silicon, `devtab-<version>-macos-x86_64.tar.gz` for Intel.
2. Unpack it and put its programs in the companion's folder, then make the `devtab` command reachable:

```sh
tar -xzf devtab-<version>-macos-arm64.tar.gz
mkdir -p ~/Library/Application\ Support/DevTab.Dev ~/.local/bin
cp -R devtab-<version>-macos-arm64/bin ~/Library/Application\ Support/DevTab.Dev/
ln -sf ~/Library/Application\ Support/DevTab.Dev/bin/devtab ~/.local/bin/devtab
```

3. Set it up, in Terminal:

```sh
devtab init --extension-id {{STORE_EXTENSION_ID}}
```

Add `~/.local/bin` to your `PATH` if `devtab` is not found.

The macOS programs are signed and notarized by Apple, so macOS opens them without a Gatekeeper warning.

<!-- TODO(smpio): screenshots of the download and of devtab init on macOS; a signed installer (pkg) when there is one. -->

### Install from source

You need git and Rust (`cargo`, from [rustup](https://rustup.rs)). The first build fetches and builds the server the
companion runs, which takes several minutes.

```sh
git clone https://github.com/GigLaboCom/devtab-dev-server.git
cd devtab-dev-server
packaging/install-dev.sh
devtab init --extension-id {{STORE_EXTENSION_ID}}
```

`install-dev.sh` copies the programs to `~/Library/Application Support/DevTab.Dev/bin/` and links
`~/.local/bin/devtab` to the command. `--dry-run` shows what it would do.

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

### Install from the release

1. Download the archive for your machine from the
   [Releases page](https://github.com/GigLaboCom/devtab-dev-server/releases): `devtab-<version>-linux-x86_64.tar.gz`
   or `devtab-<version>-linux-arm64.tar.gz`.
2. Unpack it into the companion's folder and set it up:

```sh
tar -xzf devtab-<version>-linux-x86_64.tar.gz
mkdir -p ~/.local/share/devtab ~/.local/bin
cp -R devtab-<version>-linux-x86_64/bin ~/.local/share/devtab/
ln -sf ~/.local/share/devtab/bin/devtab ~/.local/bin/devtab
devtab init --extension-id {{STORE_EXTENSION_ID}}
```

<!-- TODO(smpio): Linux packages (deb, rpm) and screenshots. -->

### Install from source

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

The Windows companion is a preview: a release has it as `devtab-<version>-windows-x86_64.zip`. It needs no
administrator rights.

<!-- TODO(smpio): replace the placeholder pictures in public/images/docs/windows/ with real screenshots (same names). -->

### Windows shows a SmartScreen warning

The Windows build is not signed yet: the companion has no code-signing certificate for Windows for now. Windows and
your browser therefore warn about it. Check that the file is the one we published, then let it run.

**Check the file.** In PowerShell, in the folder you downloaded it to:

```powershell
Get-FileHash .\devtab-<version>-windows-x86_64.zip -Algorithm SHA256
```

Compare the hash with the line for that file in `SHA256SUMS` on the
[Releases page](https://github.com/GigLaboCom/devtab-dev-server/releases). If they differ, do not run it.

**The browser's download warning.** Chrome or Edge may say the file is not commonly downloaded: open the downloads
list and choose **Keep**.

![The browser's download warning with its Keep choice](/images/docs/windows/download-keep.png)

**Unblock the archive.** Right-click the zip, choose **Properties**, tick **Unblock** and press **OK**, then unpack it.

**Windows protected your PC.** When a program of the companion first runs, SmartScreen shows a blue window. Press
**More info**, check that the publisher is unknown and the name is the program you started, then press
**Run anyway**.

![SmartScreen's blue window: Windows protected your PC](/images/docs/windows/smartscreen-1.png)

![SmartScreen after More info, with the Run anyway button](/images/docs/windows/smartscreen-2.png)

### Install from the release

1. Download the archive from the [Releases page](https://github.com/GigLaboCom/devtab-dev-server/releases), check it
   and unblock it as above, and unpack it.
2. Copy its `bin` folder to `%LOCALAPPDATA%\DevTab.Dev\`.
3. In PowerShell, from that `bin` folder:

```powershell
.\devtab.exe init --extension-id {{STORE_EXTENSION_ID}}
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

Unpack the new release over the old programs (the same `cp` as above), or run `packaging/install-dev.sh` again in an
updated source folder, then `devtab init` again. A running companion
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
