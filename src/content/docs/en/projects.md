---
title: Projects
section: Using DevTab.Dev
description: Open your git repositories in DevTab.Dev — add projects, read-only and writable, the editor, changes and commits, fetch, pull, branches, log and blame.
---

The **Projects** place shows your git repositories: their files, an editor, your changes, commits and the git log.
It needs the [companion](/docs/companion/install/). Without it, Projects shows no
projects, only the way to connect it: press **Connect the companion** once it is installed.

While the companion is not connected — stopped, not installed, its permission taken back, or reconnecting for more
than a few seconds — the projects that are only its folder are hidden, here and in the toolbar menu, and one line says
**Companion not connected** in their place, with the way to connect it. They come back as they were when it connects.
A project with links or settings of its own stays, its folder marked as needing the companion. (From version 0.2.1.)

## Add a project

Nothing appears by itself: a project shows only after you add it. There are three ways:

- **On the page**: **Add a folder…**, then **Choose a folder…**. The companion shows your system's window to choose one;
  if you do not see it, look behind the browser. This needs the companion's menu bar icon to be running. **Add a folder
  by its path…** does without the window.
- **From the companion's icon** in the menu bar: **Add Project…**.
- **In a terminal**:

  ```sh
  cd ~/code/app
  devtab add            # read-only
  devtab add --write    # writable
  ```

Choosing a folder in the window needs companion 0.3.0. A folder chosen there is read-only, unless it lies in
a [trusted folder](#trusted-folders).

Each browser profile has its own projects: see [Browser profiles](/docs/browser-profiles/).

A project is a git repository on a local disk. Your home folder, the folders above it and sensitive folders
(`~/.ssh`, `~/.config`, `~/Library` and the like) cannot be projects.

### Read-only and writable

- **Read-only**: the tree, files, search, status, diffs and history. The default.
- **Writable**: also saving, creating and renaming files, commits, rolling back, push, pull and branches. The
  companion keeps a copy of a file before every write and never writes `.git` or secrets.

### Trusted folders

A trusted folder is a folder of your projects, such as `~/work`. A project you add inside it is writable at once,
without being asked each time:

```sh
devtab trust ~/work --name Work
```

The page groups projects by these names. `devtab trust --list` lists them, `devtab untrust ~/work` forgets one.

## Files and the editor

The **Files** panel (⇧⌘1) shows the tree. **Go to file** (⌥⇧⌘O on macOS, Ctrl+Shift+Y elsewhere) opens a file by
name, **Find in files** (⌥⇧⌘F, Ctrl+Shift+F) searches the project. Deleting a file moves it to the Trash.

In **Settings → Projects & Companion**:

- **Code navigation**: Off or **By name (index)** — **Go to declaration** (⌘B, Ctrl+B), **Back to where I was** and
  **File structure** (⌘F12, Ctrl+F12).
- **Code completion**: Off or **Words and project names**.
- **Open files and scratches in**: the last active DevTab.Dev tab, or a new tab.

The editor's own settings (font size, indentation, line wrapping, spaces and tabs, line numbers) are in
**Settings → Editor**.

## Changes and commits

The **Commit** panel (⇧⌘2) lists your changes. Check the files to commit, write the message and press **Commit**
(⌘Enter, Ctrl+Enter). A commit runs the repository's hooks with the environment the companion took from your login
shell. **Undo last commit** takes the last commit back; rolling back a file discards its changes.

**Next change** and **Previous change** move through the differences of a file. To compare two texts outside a
project, use **Compare code** ([Text Diff](/tools/compare-code/)).

## Fetch, pull, push and branches

- **Check for new commits** fetches from the remote.
- **Pull** brings them in, as a fast-forward only.
- **Push** sends the current branch to its remote. The first push of a project asks you to allow it.
- The branches menu checks out another branch and shows the changes in a branch.

## Git log and blame

The **Git log** panel shows the history of the repository, a commit's files and their differences. **Blame** shows
who last changed each line, and **History of these lines** follows a selection back through the commits.

## Local history

The **History** panel (⇧⌘9) shows the local history of a file: its versions as the companion kept them, for five working
days unless you choose another term with `devtab history keep`. Open a version to read it, compare it with the one before
or with the file as it is now, and copy its text.

With [Pro](/docs/pro/) you can also restore a version in one action, put a label on a moment of the project's history and
see what changed since, and follow a file's history across a rename or a move made on the page.

## Scratches

A scratch is a quick file that belongs to no project: **New scratch file** (⌥⇧⌘N on macOS, Ctrl+Shift+Insert
elsewhere). Scratches are kept in your browser profile; they can also be synced to the disk through the companion or
with Chrome sync<!-- firefox --> (Firefox Sync in Firefox)<!-- /firefox -->. On the disk, too, each [browser profile](/docs/browser-profiles/) has its own.

## Free and Pro

Projects are free. [Pro](/docs/pro/) adds restoring a file from its local history in one action (on Free, copy the
version's text and paste it), labels in that history, editing files opened from your computer outside your projects (they
open read-only on Free), a project's `.editorconfig`, and editor profiles.
