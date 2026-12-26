---
title: Terminal
section: Using DevTab.Dev
description: Use your shell in browser tabs with DevTab.Dev — allow the terminal in the companion, tabs and split panes, clicking paths and links, and settings.
---

The **Terminal** place opens shells on your computer in the extension's tabs. It needs the
[companion](/docs/companion/install/): the shells run there, not in the browser, so closing the tab leaves the
program running and the page shows it again later.

## Allow the terminal

The companion keeps one setting for the terminal, **Terminal on this computer**:

| Position   | What the extension can do                                                |
| ---------- | ------------------------------------------------------------------------ |
| Off        | nothing. The default until you choose another                            |
| Watch only | show the sessions you start yourself with `devtab run`; it types nothing |
| Allowed    | open shells as you, in any folder, and type into them                    |

Change it in a terminal of your own:

```sh
devtab terminal allow    # or: devtab terminal watch, devtab terminal off
```

or from the companion's menu bar icon. With [Pro](/docs/pro/) you can also allow it from the Terminal page itself.

A shell the extension opens is your login shell, started in your home folder or in the folder of a project.

## Tabs and panes

Open several terminals as tabs, split a pane right or down, zoom a pane to the whole page and back, detach a pane to
a tab of its own, and reopen a terminal you closed. **Terminal sessions** lists what runs in the companion. Every
action has a key, listed in **Settings → Shortcuts**.

## Clicking paths and links

While the terminal is allowed, ⌘-click on macOS (Ctrl-click on Windows and Linux) on a path or an address in the
output opens it:

- a file of one of your projects opens in the extension's editor, at the line and column after the path
  (`src/main.rs:12:5`);
- another file opens read-only; secrets and files that run by themselves (such as `~/.zshrc`) never open;
- a folder opens in Finder or your file manager;
- an image opens in a tab of the extension (PNG, JPEG, GIF, WebP, AVIF, BMP, ICO, up to 5 MiB);
- a web address opens in a new <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->browser<!-- /firefox --> tab, or in your system's default browser.

**Settings → Terminal → Clicking a file path** chooses what the click does: **Open it in the editor**, **Show it in
Finder** (your file manager on Linux) or **Open it with the default app**. **Open web addresses in** chooses between
a new <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->browser<!-- /firefox --> tab and the system's default browser. With the terminal on **Watch only**, only web addresses open.

## Settings

**Settings → Terminal** has the terminal's own settings: what the right mouse button does, copying on select, the
Option key on a Mac, the font size and the minimum contrast, how links are found, notifications when a command
finishes, and shell integration, which the companion can add to the shells it starts.

## Free and Pro

The terminal itself is free. [Pro](/docs/pro/) adds layouts, keeping sessions after you close them, restoring them
after a closed tab, notifications, and allowing the terminal from its page.

## Limits

At most 20 sessions at once. The companion keeps the last 4 MiB of each session's output, and 256 KiB of a finished
one for 30 minutes.
