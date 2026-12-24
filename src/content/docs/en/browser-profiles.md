---
title: Browser profiles
section: Using DevTab.Dev
description: Keep work and home apart in DevTab.Dev — each browser profile has its own projects and scratches, with one companion on your computer for all of them.
---

If you use DevTab.Dev in two browser profiles, such as "Work" and "Home", or in two browsers, each has **its own
projects and scratches**. A folder you add in one does not appear in the other. You install the
[companion](/docs/companion/) once: it serves them all.

This needs a companion newer than 0.2.0. With 0.2.0 every browser profile shows the same projects, and the same scratches
from the disk.

## What is separate and what is shared

| Each browser profile has its own | All profiles share                                            |
| -------------------------------- | ------------------------------------------------------------- |
| list of projects                 | whether a project is read-only or writable, and may be pushed |
| scratches                        | [trusted folders](/docs/projects/#trusted-folders)            |
| shells opened on its pages       | the [local history](/docs/projects/#local-history) of files   |
|                                  | the [terminal's position](/docs/terminal/#allow-the-terminal) |

This keeps things apart for you; it is not a lock. All the profiles are yours, on your computer, and one is not protected
from another.

The editor profiles of [Pro](/docs/pro/) are something else: they are sets of editor settings.

## After the update

Nothing disappears. Every browser profile the companion knew keeps everything it showed, and from then on what you add in
one stays there. To empty a profile of what it does not need, see
[Take something out of a profile](#take-something-out-of-a-profile).

## A new profile

When DevTab.Dev first connects to the companion in another browser profile, Projects asks **Which browser profile is
this?**

- **New profile** starts with no projects. The scratches already in that browser stay.
- **Continue as Work · 3 projects** takes over a profile the companion knows: choose it after you installed DevTab.Dev
  again or moved to another browser. Both then show the same projects and scratches.

Until you answer, that page shows no projects.

## Name your profiles

The companion names a profile `DevTabDev-` and four characters until you give it a name. In that browser profile, open
**Settings → Projects & Companion → Browser profile** and type it in **Name of this profile**. The other profiles are
listed below it. Or, for any of them, in a terminal:

```sh
devtab profile list
devtab profile rename DevTabDev-3f2a Work
```

`devtab profile list` shows each profile with the number of its projects and scratches, and whether its page is
connected now. To find out which one is yours, open DevTab.Dev in one browser profile only and look for `connected`.

## Choose where a folder goes

A folder you add on the page goes to that page's profile. **Add a folder…** also lists the **Folders of other
profiles**: one click adds such a folder here too. From the companion's menu bar icon, **Add Project To** names the
profiles to choose from. In a terminal you can name the profile, or several:

```sh
cd ~/code/app
devtab add --profile Work
devtab add --profile Work --profile Home
```

Without `--profile` it goes to the profile whose page was active last, and the command says which one that is. To always
use the same one:

```sh
devtab profile use Work
devtab profile use --none    # back to the one active last
```

Adding a folder that another profile has already does not make a second project: both show the same one, with the same
history. `devtab list` shows all projects and the profiles that have them.

## Take something out of a profile

Removing a project or deleting a scratch on the page takes it out of **that profile only**, as long as another profile
has it. When no other profile has it, the project leaves the companion (its files stay on your disk) and the scratch is
deleted.

| Command                        | What it does                                                  |
| ------------------------------ | ------------------------------------------------------------- |
| `devtab remove --profile Work` | takes the current folder's project out of Work                |
| `devtab remove`                | removes it from every profile                                 |
| `devtab profile clear Home`    | takes out of Home everything that another profile has as well |

`devtab profile clear` deletes nothing: what only that profile has stays in it, and the command names it. A project comes
back with `devtab add --profile Home`. **A scratch you took out of a profile cannot be put back into it yet**; it stays in
the profiles that still have it.
