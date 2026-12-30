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

{{FILM:add-a-project}}

Each browser profile has its own projects: see [Browser profiles](/docs/browser-profiles/).

A project is a git repository on a local disk. Your home folder, the folders above it and sensitive folders
(`~/.ssh`, `~/.config`, `~/Library` and the like) cannot be projects.

### Read-only and writable

- **Read-only**: the tree, files, search, status, diffs and history. The default.
- **Writable**: also saving, creating and renaming files, commits, rolling back, push, pull and branches. The
  companion keeps a copy of a file before every write and never writes `.git` or secrets.

The page can only ask to make a project writable; you allow it outside the browser. **Make writable…** in the project's
bar gives the command to run in a terminal, `devtab add --write` in the project's folder, and the page changes by itself
once it has run. **Make read only** in the same bar, or `devtab read-only`, takes it back at once.

{{FILM:make-a-project-writable}}

### Trusted folders

A trusted folder is a folder of your projects, such as `~/work`. A project you add inside it is writable at once,
without being asked each time:

```sh
devtab trust ~/work --name Work
```

The page groups projects by these names. `devtab trust --list` lists them, `devtab untrust ~/work` forgets one.

{{FILM:trust-a-folder}}

### Remove a project

**Remove…** at the end of the project's bar takes the project off the page, with its mark, links and settings. While
**Also remove … from this profile** is ticked, its folder leaves this [browser profile](/docs/browser-profiles/) too. The
files on your disk are not touched, and a profile that has the same folder keeps it. To bring the project back, add its
folder again.

{{FILM:remove-a-project}}

## Files and the editor

The **Files** panel (⇧⌘1) shows the tree. **Go to file** (⌥⇧⌘O on macOS, Ctrl+Shift+Y elsewhere) opens a file by
name, **Find in files** (⌥⇧⌘F, Ctrl+Shift+F) searches the project.

{{FILM:browse-the-files}}

### Edit a file

In a [writable](#read-only-and-writable) project, type in the open file: it is saved a second after you stop, or at once
with **Save now** (⌘S, Ctrl+S). **Undo** and **Redo** are above the text.

{{FILM:edit-a-file}}

On Windows a file deleted on the page goes to the Recycle Bin. On macOS and Linux the page cannot delete files yet: delete
them in Finder, in your file manager or in a terminal.

### Editor settings

**Settings → Editor** has the editor's own settings (font size, indentation, line wrapping, spaces and tabs, line numbers),
and:

- **Code navigation**: Off or **By name (index)** — **Go to declaration** (⌘B, Ctrl+B), **Back to where I was** and
  **File structure** (⌘F12, Ctrl+F12).
- **Code completion**: Off or **Words and project names**.

**Settings → Projects & Companion → Open files and scratches in** chooses between the last active DevTab.Dev tab and a new
tab.

## Changes and commits

The **Commit** panel (⇧⌘2) lists your changes, and **Next change** and **Previous change** move through the differences of a
file. **Discard changes…** puts the checked files, or one file from its own menu, back as they were in the last commit; on
macOS and Linux a new file stays on your disk. To compare two texts outside a project, use **Compare code**
([Text Diff](/tools/compare-code/)).

{{FILM:see-what-changed}}

### Commit

Check the files to commit, write the message and press **Commit** (⌘Enter, Ctrl+Enter). A commit runs the repository's
hooks with the environment the companion took from your login shell.

{{FILM:commit-changes}}

### Undo a commit

**Undo last commit** takes the last commit back: its changes are in the list again and its message in the field, and the
files stay as they are. **Undo** stands beside the commit you just made; later it is **Undo last commit…** in the menu of
the arrow beside **Commit**. A commit that is already pushed, a merge and the repository's first commit cannot be undone
this way.

{{FILM:undo-a-commit}}

## Fetch, pull, push and branches

- **Check for new commits** fetches from the remote, once pushes to it are allowed.
- **Pull** brings them in, as a fast-forward only.
- **Push** sends the current branch to its remote. The first push to a remote has to be allowed outside the browser: the
  page gives the command, `devtab push-allow` in the project's folder; run it in a terminal and push again.
  `devtab push-forget` takes the permission back.
- The branches menu checks out another branch and shows the changes in a branch.

## Git log and blame

The **Git log** panel shows the history of the repository, a commit's files and their differences. **Blame** shows
who last changed each line, and **History of these lines** follows a selection back through the commits.

## Local history

The **History** panel (⇧⌘9) shows the local history of a file: its versions as the companion kept them, for five working
days unless you choose another term with `devtab history keep`. Open a version to read it, compare it with the one before
or with the file as it is now, and copy its text.

{{FILM:see-earlier-versions-of-a-file}}

### Restore a version

With [Pro](/docs/pro/), **Restore…** beside a version puts the file back as it was then, in one action: it shows the
difference first, and the version it replaces stays in the history. **Undo restore** takes it back. On Free, copy the
version's text and paste it.

{{FILM:restore-an-earlier-version}}

Pro also puts a label on a moment of the project's history and shows what changed since, and follows a file's history
across a rename or a move made on the page.

## Scratches

A scratch is a quick file that belongs to no project: **New scratch file** (⌥⇧⌘N on macOS, Ctrl+Shift+Insert
elsewhere). Scratches are kept in your browser profile; they can also be synced to the disk through the companion or
with Chrome sync (in Edge its own sync<!-- firefox -->, in Firefox Firefox Sync<!-- /firefox -->). On the disk, too, each [browser profile](/docs/browser-profiles/) has its own.

{{FILM:start-a-scratch}}

## Free and Pro

Projects are free. [Pro](/docs/pro/) adds restoring a file from its local history in one action (on Free, copy the
version's text and paste it), labels in that history, editing files opened from your computer outside your projects (they
open read-only on Free), a project's `.editorconfig`, and editor profiles.
