---
title: The companion
section: Companion
description: What the DevTab.Dev companion is, what it lets the extension do, how it keeps your computer safe, and the devtab commands you will use most.
---

The companion is a small program for macOS and Linux (Windows as a preview) that runs on your computer, as you. It
gives the extension what a browser cannot reach on its own: your git repositories and a terminal. It is free, and
its source is public on [GitHub](https://github.com/GigLaboCom/devtab-dev-server) under the FCL-1.0-ALv2 licence.

[Install the companion](/docs/companion/install/): on macOS and Linux with
[one command](/docs/companion/install/#one-command), on Windows by hand.

## What it gives the extension

- **Projects**: the file tree, files, search, git status and diffs, the git log and blame, and a local history of
  your files. In a writable project also saving, creating and renaming files, commits, push, fetch, fast-forward
  pull and branches. See [Projects](/docs/projects/).
- **A terminal**: your login shell in browser tabs, with sessions that go on when you reload the page and, with
  [Pro](/docs/pro/), after you close the tab. See
  [Terminal](/docs/terminal/).
- **Scratches on disk**: scratch files kept as files, if you choose so.
- **Opening files**: `devtab open <file>` opens one file in the extension; clicking a path in the terminal opens it in
  the editor or in your file manager.

## How it keeps your computer safe

- **Only the extension can reach it.** The browser starts the companion's relay only for the extension ids its host
  file allows, and the relay checks the id a second time.
- **No network port.** It talks to the browser through native messaging and to its own command over sockets only
  your account can open. On the network there are only your git's push and fetch and, from 0.2.0, a daily
  check for a newer companion ([what it sends](/privacy/)), which `devtab update mode off` stops.
- **Nothing shows by itself.** The extension sees only the projects you added, and only reads them unless you made
  them writable.
- **Never `.git`, never secrets.** It does not show or change what is inside `.git`, and never writes files that look
  like secrets (`.env`, keys).
- **A copy before every write.** Before it changes a file it keeps a snapshot, for five working days.
- **The terminal is off until you allow it.** See [Terminal](/docs/terminal/#allow-the-terminal).

## Disconnect the companion

The browser's permission to talk to the companion can be taken back at any time: **Settings → Projects & Companion →
Connection → Take the permission back**. It takes effect at once, without a question. The projects are hidden from the
page; nothing on your disk changes, and the companion itself keeps running, with what runs in its terminals.

{{FILM:disconnect-the-companion}}

**Connect the companion** in **Projects** brings the same projects back. Chrome usually gives the permission back without
asking a second time.

## The menu bar icon

`devtab init` puts the companion's icon in the menu bar on a Mac and in the tray on Linux. From it you see whether
the companion runs, switch the terminal's position and quit. `devtab menubar off` takes it away;
`devtab menubar on` brings it back.

From version 0.3.0 the icon also adds a project without a terminal: **Add Project…** opens your system's
window to choose the folder. With several [browser profiles](/docs/browser-profiles/) it is **Add Project To**, with
their names. The window that **Choose a folder…** on the page asks for is shown by this program too, so it must be
running.

## Commands you will use

| Command                      | What it does                                                             |
| ---------------------------- | ------------------------------------------------------------------------ |
| `devtab init`                | sets the companion up once (safe to run again)                           |
| `devtab status`              | whether it runs, and how many projects it has                            |
| `devtab doctor`              | checks the install and says what to fix                                  |
| `devtab add` / `add --write` | adds the current folder as a read-only or writable project               |
| `devtab list`                | lists your projects                                                      |
| `devtab remove`              | removes a project (its files stay)                                       |
| `devtab profile list`        | lists your [browser profiles](/docs/browser-profiles/) and what each has |
| `devtab trust <folder>`      | trusts a folder of projects: projects added inside it are writable       |
| `devtab terminal allow`      | lets the extension open shells                                           |
| `devtab open <file>`         | opens a file in the extension                                            |
| `devtab pause` / `resume`    | stops and restarts every write from the page                             |
| `devtab start` / `stop`      | starts or stops the companion                                            |
| `devtab log tail`            | follows the companion's debug log                                        |
| `devtab uninstall`           | removes the companion (macOS, Linux; your projects list stays)           |

`devtab help <command>` explains each one.

## Where it keeps its files

| System  | Programs                                        | State (settings, logs, snapshots, scratches) |
| ------- | ----------------------------------------------- | -------------------------------------------- |
| macOS   | `~/Library/Application Support/DevTab.Dev/bin/` | `~/Library/Application Support/DevTab.Dev/`  |
| Linux   | `~/.local/share/devtab/bin/`                    | `~/.local/share/devtab/`                     |
| Windows | `%LOCALAPPDATA%\DevTab.Dev\bin\`                | `%LOCALAPPDATA%\DevTab.Dev\`                 |
