---
title: Install the companion
section: Companion
description: Install the DevTab.Dev companion with one command on macOS and Linux, or by hand on any system; connect it with devtab init, check, update and remove it.
---

The companion is a free program that gives the extension your projects and a terminal. It runs on your computer,
as you, and opens no network port. [What it is and what it does](/docs/companion/).

<!-- The one command: /install.sh is the site's 302 to the install.sh of the companion's latest release
(src/pages/install.sh.ts), which the companion's release workflow writes from packaging/install.sh.in with the
version and the archives' SHA-256 built in. tests/docs.test.ts holds the command here to src/lib/companion.ts. -->

## One command

On macOS and Linux, run this in a terminal:

```sh
curl -fsSL https://devtab.dev/install.sh | sh
```

It installs the companion for your account, without `sudo`, checks the download's SHA-256 checksum and runs
`devtab init --yes`, which lets the extension reach it and asks nothing. The programs go where the steps
[by hand](#by-hand) put them; if `~/.local/bin` is not on your `PATH`, the script adds it in your shell's startup file,
in one line marked `# DevTab.Dev`, and the command `devtab` works in a new terminal. Then go back to the extension:
[Connect the extension](#connect-the-extension). To make a folder of projects writable, run `devtab trust <folder>` later
(see [Projects](/docs/projects/#add-a-project)).

{{FILM:install-the-companion}}

On Linux the script needs glibc 2.39 or newer (Ubuntu 24.04, Debian 13, Fedora 40 or later) and stops with a message
on an older system. Read [Before you start](#before-you-start) first: the browser must come from a deb or rpm package<!-- firefox -->
(Firefox may come from Ubuntu's Snap too)<!-- /firefox -->, and the tray icon needs one library.

To read the script before you run it:

```sh
curl -fsSL https://devtab.dev/install.sh -o install.sh
less install.sh
sh install.sh
```

`sh install.sh --help` lists its options. If you use another build of the extension (an unpacked one, for
development), give the script that build's id, from `chrome://extensions` with **Developer mode** on:

```sh
curl -fsSL https://devtab.dev/install.sh | sh -s -- --extension-id <the id>
```

`https://devtab.dev/install.sh` always gives the script of the latest release. To install a given version, take that
release's own script: `{{COMPANION_RELEASES}}/download/v<version>/install.sh`.

To remove the companion:

```sh
devtab uninstall
```

On Windows the companion is a preview, with no one command yet: install it [by hand](#windows).

## By hand

<!-- The release assets are those of the companion's release workflow: devtab-<version>-<os>-<arch>.tar.gz, .zip on
Windows, and SHA256SUMS. The steps unpack the archive where the one command's script and packaging/install-dev.sh put
the programs. The commands were checked on Ubuntu 26.04 and Windows 10 with v0.1.0 (devtab-dev-docs,
store/assets/docs-shots/FINDINGS.md). The version is {{COMPANION_VERSION}}, `companion` of config/versions.json,
and the releases' address {{COMPANION_RELEASES}} (src/lib/docs/placeholders.ts): a release changes that one line, and
tests/docs.test.ts fails on a version written here. With each release, check the `warn` lines of "Check the install"
too. -->

The companion is published on its [Releases page on GitHub](https://github.com/GigLaboCom/devtab-dev-server/releases)
as one archive per system, `devtab-<version>-<system>-<processor>`, with a `SHA256SUMS` file to check them. The
commands below use version {{COMPANION_VERSION}}; for a later release change only the `v=` line. You can also build it
from its source.

`devtab init` lets the extension from the {{STORE_LISTING}} and from {{EDGE_LISTING}} reach the companion; its id
is `{{STORE_EXTENSION_ID}}` in the first and `{{EDGE_EXTENSION_ID}}` in the second. If you use another build of the extension (an unpacked one, for development), copy its id
from `chrome://extensions` with **Developer mode** on, 32 letters from a to p, and give it to the command:
`devtab init --extension-id <the id>`.

<!-- firefox -->

In Firefox there is no id to give: `devtab init` lets the extension from {{FIREFOX_LISTING}} in when it finds Firefox. Install
Firefox and start it once before that, or run `devtab init` again after.

<!-- /firefox -->

## macOS

The companion runs on Macs with Apple silicon or Intel processors.

### Install from the release

1. Download the archive for your Mac:
   [`devtab-{{COMPANION_VERSION}}-macos-arm64.tar.gz`]({{COMPANION_RELEASES}}/download/v{{COMPANION_VERSION}}/devtab-{{COMPANION_VERSION}}-macos-arm64.tar.gz)
   for Apple silicon,
   [`devtab-{{COMPANION_VERSION}}-macos-x86_64.tar.gz`]({{COMPANION_RELEASES}}/download/v{{COMPANION_VERSION}}/devtab-{{COMPANION_VERSION}}-macos-x86_64.tar.gz)
   for Intel. Download [`SHA256SUMS`]({{COMPANION_RELEASES}}/download/v{{COMPANION_VERSION}}/SHA256SUMS) too.
2. In Terminal, go to the folder the browser saved them in, check the archive, unpack it, put its programs in the
   companion's folder and make the `devtab` command reachable (on Intel write `x86_64` instead of `arm64`):

```sh
cd ~/Downloads
v={{COMPANION_VERSION}}
a=macos-arm64
shasum -a 256 --ignore-missing -c SHA256SUMS
tar -xzf devtab-$v-$a.tar.gz
mkdir -p ~/Library/Application\ Support/DevTab.Dev ~/.local/bin
cp -R devtab-$v-$a/bin ~/Library/Application\ Support/DevTab.Dev/
ln -sf ~/Library/Application\ Support/DevTab.Dev/bin/devtab ~/.local/bin/devtab
```

The check must print `devtab-{{COMPANION_VERSION}}-macos-arm64.tar.gz: OK`. `--ignore-missing` skips the lines of `SHA256SUMS` for
the archives you did not download; without it they show as failed. If your archive does not say `OK`, do not use it.

3. Set it up:

```sh
devtab init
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
devtab init
```

`install-dev.sh` copies the programs to `~/Library/Application Support/DevTab.Dev/bin/` and links
`~/.local/bin/devtab` to the command. `--dry-run` shows what it would do.

### What `devtab init` does on a Mac

1. Starts the companion now and at every login (`~/Library/LaunchAgents/dev.devtab.companion.plist`).
2. Puts its icon in the menu bar (`--no-menubar` skips it).
3. Lets the extension reach it in each browser it finds: Google Chrome, Chrome Beta and Canary, Chromium, Brave<!-- until-firefox --> and
   Microsoft Edge<!-- /until-firefox --><!-- firefox -->, Microsoft
   Edge and Firefox<!-- /firefox -->.
4. Takes `PATH` and your language from your login shell, so that git hooks run as in your terminal.
5. Asks whether to trust a folder of projects, such as `~/work` (Enter skips) — see
   [Projects](/docs/projects/#add-a-project).
6. Inside a git repository, offers to add it read-only.
7. Prints the companion's state.

Running it again is safe: it loads nothing twice. `devtab init --yes` asks nothing; `--dry-run` only prints.

## Linux

The companion runs on x86_64 and arm64, with `systemd --user`, on GNOME or KDE, X11 or Wayland. Chrome, Chromium,
Brave, Edge and Vivaldi are supported when installed from deb or rpm packages. **From Flatpak or Snap they cannot
start the companion** — and Ubuntu's own Chromium is a Snap: use Google Chrome's deb package there.

<!-- firefox -->

Firefox works from Mozilla's deb or rpm package and from the Snap that Ubuntu comes with. From the Snap your system asks
once, the first time: "Allow Firefox to start WebExtension backend?" with the name "DevTab.Dev companion". Choose Allow.
Ubuntu 24.04 waits 25 seconds and then keeps a no; after a no `devtab doctor` prints the command that makes the system
ask again. Firefox from a Flatpak cannot start the companion.

<!-- /firefox -->

### Before you start

- **A browser from a deb or rpm package.** Ubuntu's own Chromium is a Snap. Install
  [Google Chrome](https://www.google.com/chrome/) from its deb package<!-- firefox -->, or take the Firefox that Ubuntu has,<!-- /firefox --> and open
  it once before `devtab init`, so that `init` finds it. If you install the browser later, run `devtab init` again.
- **The tray icon's library.** On a stock Ubuntu desktop the tray icon does not start without `libxkbcommon-x11`:
  `init` then leaves the icon out and names the package. Install it first:

```sh
sudo apt install libxkbcommon-x11-0   # Ubuntu, Debian
sudo dnf install libxkbcommon-x11     # Fedora
```

### Install from the release

1. Download the archive for your machine:
   [`devtab-{{COMPANION_VERSION}}-linux-x86_64.tar.gz`]({{COMPANION_RELEASES}}/download/v{{COMPANION_VERSION}}/devtab-{{COMPANION_VERSION}}-linux-x86_64.tar.gz)
   or [`devtab-{{COMPANION_VERSION}}-linux-arm64.tar.gz`]({{COMPANION_RELEASES}}/download/v{{COMPANION_VERSION}}/devtab-{{COMPANION_VERSION}}-linux-arm64.tar.gz).
   Download [`SHA256SUMS`]({{COMPANION_RELEASES}}/download/v{{COMPANION_VERSION}}/SHA256SUMS) too.
2. In a terminal, go to the folder the browser saved them in, check the archive and unpack it into the companion's
   folder (on arm64 write `linux-arm64`):

```sh
cd ~/Downloads
v={{COMPANION_VERSION}}
a=linux-x86_64
sha256sum --check --ignore-missing SHA256SUMS
tar -xzf devtab-$v-$a.tar.gz
mkdir -p ~/.local/share/devtab ~/.local/bin
cp -R devtab-$v-$a/bin ~/.local/share/devtab/
ln -sf ~/.local/share/devtab/bin/devtab ~/.local/bin/devtab
```

The check must print `devtab-{{COMPANION_VERSION}}-linux-x86_64.tar.gz: OK`. `--ignore-missing` skips the lines of `SHA256SUMS` for
the archives you did not download; without it they show as `FAILED open or read`. If your archive does not say `OK`,
do not use it.

3. Make `devtab` reachable in this terminal, then set it up:

```sh
source ~/.profile
devtab init
```

On Ubuntu and Debian, `~/.profile` adds `~/.local/bin` to `PATH` only if the folder existed when you logged in, so on
a fresh account `devtab` is «command not found» until you run `source ~/.profile` or log in again (a new terminal
window is not enough). Elsewhere, add `~/.local/bin` to your `PATH`, or call the command by its full path:
`~/.local/bin/devtab init …`.

![A terminal on Ubuntu: cd ~/Downloads, sha256sum prints OK for the archive, the tar, mkdir, cp and ln lines, source ~/.profile, devtab init and devtab status showing the companion started by systemd](/images/docs/linux/install-terminal.png)

<!-- TODO(smpio): Linux packages (deb, rpm) and screenshots. -->

### Install from source

You need Rust ([rustup](https://rustup.rs/) picks the version the repository asks for), a C compiler and `git`. The
tray icon is a desktop program and needs the desktop's development packages too:

```sh
# Ubuntu, Debian
sudo apt install build-essential git pkg-config libfontconfig-dev libxcb1-dev libxkbcommon-dev libxkbcommon-x11-dev
# Fedora
sudo dnf install gcc gcc-c++ git pkgconf-pkg-config fontconfig-devel libxcb-devel libxkbcommon-devel libxkbcommon-x11-devel
# Arch
sudo pacman -S --needed base-devel git pkgconf fontconfig libxcb libxkbcommon libxkbcommon-x11
```

The Ubuntu line is the one that builds on a bare Ubuntu 24.04. If a package is missing, `install-dev.sh` says which
before it builds anything. Without the tray icon only the compiler and `git` are needed: add `--no-menubar`.

```sh
git clone https://github.com/GigLaboCom/devtab-dev-server.git
cd devtab-dev-server
packaging/install-dev.sh
devtab init
```

The programs go to `~/.local/share/devtab/bin`. `--no-menubar` leaves out the tray icon.

### What `devtab init` does on Linux

It enables a user service for the companion, `~/.config/systemd/user/dev.devtab.companion.service`, starts the tray
icon at login with `~/.config/autostart/dev.devtab.menubar.desktop` (`devtab menubar autostart off` stops that), and
writes the browser host file `~/.config/<browser>/NativeMessagingHosts/dev.devtab.companion.json` for each browser it
finds. The other steps are the same as on a Mac.

Optional desktop integration: `devtab integrate on open-with` adds the companion to your file manager's **Open With**
menu, and `devtab integrate on url` lets `devtab://` links open in the extension.

On plain GNOME the tray icon needs the AppIndicator extension (Ubuntu has it on). If there is no icon,
`devtab menubar status` says why: when it names a missing library, install it (see
[Before you start](#before-you-start)) and run `devtab menubar on`.

## Windows

The Windows companion is a preview: a release has it as `devtab-<version>-windows-x86_64.zip`. It needs no
administrator rights.

The Windows build is not signed yet: the companion has no code-signing certificate for Windows for now. So check
that the file is the one we published, and unblock it before you unpack it.

### Install from the release

1. Download
   [`devtab-{{COMPANION_VERSION}}-windows-x86_64.zip`]({{COMPANION_RELEASES}}/download/v{{COMPANION_VERSION}}/devtab-{{COMPANION_VERSION}}-windows-x86_64.zip)
   and [`SHA256SUMS`]({{COMPANION_RELEASES}}/download/v{{COMPANION_VERSION}}/SHA256SUMS). Chrome or Edge may say the file is not
   commonly downloaded, or may not: if they do, open the downloads list and choose **Keep**.
2. **Check the file.** Open PowerShell and run:

```powershell
cd $env:USERPROFILE\Downloads
$v = "{{COMPANION_VERSION}}"
$zip = "devtab-$v-windows-x86_64.zip"
$hash = (Get-FileHash $zip -Algorithm SHA256).Hash
$line = Select-String -SimpleMatch $zip SHA256SUMS
if ($line -and $line.Line.Split(" ")[0] -eq $hash) { "OK" } else { "MISMATCH: do not use this file" }
```

It must print `OK`. (`-eq` ignores case: `Get-FileHash` prints the hash in capitals, `SHA256SUMS` in small letters.)

3. **Unblock it.** Right-click the zip, choose **Properties**, tick **Unblock** and press **OK**. In PowerShell the
   same is `Unblock-File $zip`.

![The zip's Properties window in Explorer, with the Unblock box ticked under Security](/images/docs/windows/unblock.png)

4. **Unpack it.** Right-click the zip and choose **Extract All…**, keeping the folder it proposes. Explorer puts the
   archive's folder inside a folder of the same name, so the programs end up in
   `Downloads\devtab-{{COMPANION_VERSION}}-windows-x86_64\devtab-{{COMPANION_VERSION}}-windows-x86_64\bin`.
5. **Copy the programs and set it up**, in the same PowerShell window:

```powershell
New-Item -ItemType Directory -Force $env:LOCALAPPDATA\DevTab.Dev | Out-Null
Copy-Item -Recurse .\devtab-$v-windows-x86_64\devtab-$v-windows-x86_64\bin $env:LOCALAPPDATA\DevTab.Dev\
cd $env:LOCALAPPDATA\DevTab.Dev\bin
.\devtab.exe init
```

`devtab.exe` is not on your `PATH`: run it from this folder as `.\devtab.exe`, or from anywhere as
`& $env:LOCALAPPDATA\DevTab.Dev\bin\devtab.exe`.

![Windows PowerShell: Get-FileHash and the zip's line in SHA256SUMS with the same hash, the copy to LOCALAPPDATA, devtab.exe init and devtab.exe status showing the companion started by Task Scheduler](/images/docs/windows/install-powershell.png)

The companion then starts at login as a scheduled task of your account, and the extension can reach it in Chrome,
Chromium, Brave<!-- until-firefox --> and Edge<!-- /until-firefox --><!-- firefox -->, Edge and Firefox. A Firefox from the Microsoft Store does not reach it: use Mozilla's own
installer<!-- /firefox -->.

Git hooks run with the environment Windows gives your account at login. The tray icon is in the notification area (under
the **^** arrow if Windows hides it), and starts at login too; switch that off in Task Manager's **Startup apps**, or
with `.\devtab.exe menubar autostart off`.

### SmartScreen: when it appears

SmartScreen («Windows protected your PC») checks programs that carry the mark of a file from the internet and are
started from Explorer.

- If you unblocked the zip before unpacking it, as above, the programs carry no mark and **you will not see
  SmartScreen**.
- If you did not, **Extract All** copies the mark onto every program. Starting one from PowerShell still shows nothing,
  but double-clicking it in Explorer shows the blue window. Press **More info**, check that the program is the one
  you started and the publisher is unknown, then press **Run anyway**.

![SmartScreen's blue window: Windows protected your PC, with More info and Don't run](/images/docs/windows/smartscreen-1.png)

![SmartScreen after More info: Application devtab.exe, Publisher Unknown publisher, and the Run anyway button](/images/docs/windows/smartscreen-2.png)

You do not need to double-click the programs at all: `devtab.exe` is a command, and started from Explorer with
nothing to do it opens a console window that closes at once. Run it from PowerShell.

## Check the install

```sh
devtab status
devtab doctor
```

On Windows, in PowerShell:

```powershell
& $env:LOCALAPPDATA\DevTab.Dev\bin\devtab.exe status
& $env:LOCALAPPDATA\DevTab.Dev\bin\devtab.exe doctor
```

`devtab doctor` checks the companion, the browser host files and the extension ids they allow, the programs and the
permissions of the companion's folders. Every line that is not `ok` says what to do. A fresh
install also shows a few `warn` lines that need nothing from you: `relay check` and `open-with helper check`
(«development build»), `confirmation window` («not in this version»), on Linux `deletions` (no Trash), and
`development extension id` when you gave `--extension-id`.

## Connect the extension

Open **Projects** in the extension and press **Connect the companion**: <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->the browser<!-- /firefox --> asks to let the extension
talk to a program on your computer (the native messaging permission).

{{FILM:connect-the-companion}}

To take that permission back later, see [Disconnect the companion](/docs/companion/#disconnect-the-companion).

## Update

If you installed the companion with the [one command](#one-command), it updates itself: `devtab update status` shows
how that is set, and running the command again installs the latest version at once.

Otherwise, unpack the new release over the old programs (the same `cp` as above), or run `packaging/install-dev.sh` again in an
updated source folder, then `devtab init` again. A running companion
restarts on the new version.

On Linux, stop the programs before the `cp`: choose Quit in the tray icon's menu, which stops the companion and the
tray program, or run `devtab stop` where there is no tray icon. `cp` cannot write over a program that is running and
stops with `Text file busy`. `install-dev.sh` needs no stop, because it replaces the files instead of writing into them.

## Remove

On macOS and Linux, `devtab uninstall` removes the companion however you installed it: with the
[one command](#one-command), by hand or from source.

```sh
devtab uninstall          # keeps your projects list and local history
devtab uninstall --purge  # removes the companion's state folder too
```

It also takes out the line marked `# DevTab.Dev` that the script added to your shell's startup file. `--dry-run`
shows what it would remove. Your projects' own files are never touched.

A version that has no `devtab uninstall` yet, from a source install:

```sh
packaging/uninstall-dev.sh  # keeps your projects list and local history
packaging/uninstall-dev.sh --purge  # removes the companion's state folder too
```

By hand on a Mac, for such a version: `devtab menubar off`, `devtab install-host --remove`,
`launchctl bootout gui/$(id -u)/dev.devtab.companion`, then delete `~/Library/LaunchAgents/dev.devtab.companion.plist`,
`~/.local/bin/devtab` and `~/Library/Application Support/DevTab.Dev/`.

By hand on Linux, for such a version, in this order (the first command needs the companion running):

```sh
devtab integrate off all
devtab menubar off
devtab install-host --remove
devtab stop
systemctl --user disable --now dev.devtab.companion.service
rm -f ~/.config/systemd/user/dev.devtab.companion.service
systemctl --user daemon-reload
rm ~/.local/bin/devtab
rm -rf ~/.local/share/devtab
```

The last line also deletes your projects list and the local history; leave it out to keep them (the programs are in
its `bin` folder: `rm -rf ~/.local/share/devtab/bin` removes only those). If `devtab integrate off all` says the
companion is not running, run `devtab start` first.

By hand on Windows, in PowerShell (no administrator rights needed):

```powershell
cd $env:LOCALAPPDATA\DevTab.Dev\bin
.\devtab.exe menubar off
.\devtab.exe install-host --remove
.\devtab.exe stop
schtasks /delete /tn "\DevTab.Dev\dev.devtab.companion" /f
cd $env:USERPROFILE
Remove-Item -Recurse -Force $env:LOCALAPPDATA\DevTab.Dev
```

This removes the scheduled task, the tray icon, the browser registrations, the programs, your projects list and the local history.
An empty **DevTab.Dev** folder may stay in Task Scheduler; you can delete it there.
