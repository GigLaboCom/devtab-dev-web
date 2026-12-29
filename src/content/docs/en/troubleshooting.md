---
title: Troubleshooting
section: Help
description: Fix common DevTab.Dev problems — the companion not found or not running, projects missing, the terminal off, git hooks failing, Pro not activating.
---

When the extension does not do what you expect, [reload it](#first-reload-the-extension) first. For the companion,
start with its own check, in a terminal:

```sh
devtab doctor
```

Every line that is not `ok` says what to do. The cases below are the common ones.

## First: reload the extension

If something in the extension is unclear or looks stuck — **Connect the companion** changed nothing, the toolbar menu
shows no projects, a page does not answer — start it again:

1. Open `chrome://extensions`<!-- firefox -->, or `about:addons` in Firefox,<!-- /firefox --> and find DevTab.Dev.
2. Switch it off, then on again. A build you loaded unpacked, in **Developer mode**, also has a reload button ↻ that
   does the same.
3. Open a new tab, or Projects again.

If it still does not work, quit <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->the browser<!-- /firefox --> and start it again.

Your settings, projects, history and scratches stay: they are stored, and so do the permissions you allowed; the
companion keeps running. <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->The browser<!-- /firefox --> closes the extension's open pages, so save open files first. Once it is on again, a
new tab opens DevTab.Dev. What it forgets: the master password of the tools' history, if you set one (enter it
again), and which of your tab groups belong to projects (the groups stay). The terminal comes back as after closing
its tab: the same sessions in Pro, new shells in the free edition.

## Projects says the companion is not connected

1. Check that the companion is installed and runs: `devtab status`. If it says
   `the companion is not running`, run `devtab start` (or `devtab init` if you never ran it).
2. Check that the extension may reach it: `devtab doctor` lists the browser host files and the extension ids they
   allow. The id must be the one of your extension build — the store build's is `{{STORE_EXTENSION_ID}}`; an unpacked
   build has its own, shown on `chrome://extensions`. To fix it<!-- firefox --> (in Firefox `devtab init` alone)<!-- /firefox -->:

```sh
devtab init --extension-id <the id>
```

3. Press **Connect the companion** in Projects and allow <!-- until-firefox -->Chrome's native messaging permission<!-- /until-firefox --><!-- firefox -->what the browser asks<!-- /firefox -->.
4. **You allowed it, and it still says not connected** (or that this browser has not allowed the extension to talk
   to the companion): [reload the extension](#first-reload-the-extension). Chrome gives the new permission to the
   extension's background part only when that part starts again. From version 0.2.0 the extension restarts itself
   after you allow it.

<!-- firefox -->

In Firefox the companion must be version 0.3.0 or later (`devtab --version`), and Firefox must not come from a Flatpak or
the Microsoft Store: [which Firefox reaches it](/firefox/#companion).

<!-- /firefox -->

## The one command stops, or `devtab` is not found

- **`devtab: command not found`** right after the [one command](/docs/companion/install/#one-command): it added
  `~/.local/bin` to your `PATH` for new terminals. Open a new terminal, or run
  `export PATH="$HOME/.local/bin:$PATH"` in this one.
- **It stops and says this release needs glibc 2.39**: the release's programs need Ubuntu 24.04, Debian 13,
  Fedora 40 or a newer system. On an older one, build the companion from source:
  [Install the companion](/docs/companion/install/#linux).
- **It stops on Windows**: there is no one command there yet. Install the companion
  [by hand](/docs/companion/install/#windows).

## On Linux the browser cannot start the companion

Chrome, Chromium, Brave, Edge and Vivaldi installed from Flatpak or Snap cannot start programs on your computer;
Ubuntu's own Chromium is a Snap. Install one of them from its deb or rpm package, then run `devtab init` again so that
it writes the host file for that browser.

<!-- firefox -->

Firefox from Ubuntu's Snap can: your system asks once, "Allow Firefox to start WebExtension backend?". If you answered no,
or Ubuntu 24.04 closed the question after 25 seconds, the page says that the companion did not start. Run `devtab doctor`: it
prints the command that makes the system ask again. Run that, press **Check again** on the page and choose Allow. Firefox from
a Flatpak cannot start it: use the Snap, or Mozilla's deb or rpm package.

<!-- /firefox -->

## A project does not show

Projects show only after you add them: `devtab add` in the project's folder, or **Add a folder…** on the page. A
project must be a git repository on a local disk, outside your home folder itself and sensitive folders such as
`~/.ssh` or `~/Library`. `devtab list` shows what the companion has. A project that `devtab list` shows but the page
or the toolbar menu does not: [reload the extension](#first-reload-the-extension).

From companion 0.3.0 each browser profile has its own projects. `devtab list` names the profiles that have a
project; `devtab add --profile <name>` in its folder adds it to another. See
[Browser profiles](/docs/browser-profiles/).

**Companion not connected** in the toolbar menu or in Projects, in place of projects: the companion is not
connected, so the projects that are only its folder are hidden until it is (from version 0.2.1). Connect it as in
[Projects says the companion is not connected](#projects-says-the-companion-is-not-connected); they come back as
they were. A project whose folder the companion no longer lists leaves the list: in Projects, **Undo** brings it back,
without the folder.

## I cannot save or commit

The project is read-only. Make it writable in its folder:

```sh
devtab add --write
```

or trust its parent folder with `devtab trust`. If writing stopped everywhere, it may be paused: `devtab resume`.

## The extension stopped asking the companion

After you decline its requests three times, the companion stops accepting new requests from the page. Run
`devtab resume-requests`.

## The terminal does not open

The terminal is off until you allow it: `devtab terminal allow`, or the companion's menu bar icon. See
[Terminal](/docs/terminal/#allow-the-terminal). A path in the output opens only while the terminal is allowed.

## A git hook fails with "command not found"

Hooks run with the environment the companion took from your login shell when you ran `devtab init`. Check it and add
the missing folder:

```sh
devtab doctor --commit .
devtab env path-add <folder>
```

## No tray icon on Linux

Plain GNOME needs the AppIndicator extension to show tray icons. If the icon still does not
appear, `devtab menubar status` says why.

## Pro does not activate

- Check the key: `DTD-` and five groups of four characters.
- **Seat limit**: the licence is active in three browsers already. Free one with **Deactivate in this
  browser** on the extension's **Pro** page in another browser.
- No connection: activation needs our server once; afterwards Pro works offline for 30 days.

## Collect a log for a report

Turn the companion's debug log on, reproduce the problem, and attach the log to your report:

```sh
devtab log level debug   # more detail
devtab log tail -f       # follow it while you reproduce the problem
devtab log path          # the folder of the log files
devtab log level --reset # back to the default levels
```

The extension can send its own errors to that log too: the **Diagnostics** setting. Then see [Support](/support/).
