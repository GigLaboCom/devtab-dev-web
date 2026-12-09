---
title: Troubleshooting
section: Help
description: Fix common DevTab.Dev problems — the companion not found or not running, projects missing, the terminal off, git hooks failing, Pro not activating.
---

Start with the companion's own check, in a terminal:

```sh
devtab doctor
```

Every line that is not `ok` says what to do. The cases below are the common ones.

## Projects says the companion is not connected

1. Check that the companion is installed and runs: `devtab status`. If it says
   `the companion is not running`, run `devtab start` (or `devtab init` if you never ran it).
2. Check that the extension may reach it: `devtab doctor` lists the browser host files and the extension ids they
   allow. The id must be the one of your extension build — the store build's is `{{STORE_EXTENSION_ID}}`; an unpacked
   build has its own, shown on `chrome://extensions`. To fix it:

```sh
devtab init --extension-id <the id>
```

3. Press **Connect the companion** in Projects and allow Chrome's native messaging permission.

## On Linux the browser cannot start the companion

Browsers installed from Flatpak or Snap cannot start programs on your computer; Ubuntu's own Chromium is a Snap.
Install Chrome, Chromium, Brave, Edge or Vivaldi from its deb or rpm package, then run `devtab init` again so that it
writes the host file for that browser.

## A project does not show

Projects show only after you add them: `devtab add` in the project's folder, or **Add project** on the page. A
project must be a git repository on a local disk, outside your home folder itself and sensitive folders such as
`~/.ssh` or `~/Library`. `devtab list` shows what the companion has.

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

Plain GNOME needs the AppIndicator extension to show tray icons. A desktop without `graphical-session.target` does not
start the tray program at login.

## Pro does not activate

- Check the key: `DTD-` and five groups of four characters.
- **Seat limit**: the licence is active in three browsers already. Free one in **Settings → Pro** of another browser
  or on [Manage licences and subscription](/pro/manage/).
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
