---
title: Browser profiles
section: Using DevTab.Dev
description: Keep work and home apart in DevTab.Dev — each browser profile has its own projects and scratches, with one companion on your computer for all of them.
---

If you use DevTab.Dev in two browser profiles, such as "Work" and "Home", or in two browsers, each has **its own
projects and scratches**. A folder you add in one does not appear in the other. You install the
[companion](/docs/companion/) once: it serves them all.

This needs companion 0.3.0. With 0.2.0 every browser profile shows the same projects, and the same scratches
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

When DevTab.Dev first connects to the companion in another browser, or in another profile of the same one, Projects asks
**Should this browser have its own projects?** The name this browser is going to have, such as "Firefox", stands above the
answers, and you can type another.

- **New profile** gives it its own projects, none to begin with. The scratches already in that browser stay. Not sure?
  Choose this one: a folder from another browser is added later with one click.
- **Continue**, beside another browser, takes over what that one has: choose it after you installed DevTab.Dev again or
  moved to another browser. Both then show the same projects and scratches, under the same name. Each browser in the list
  shows its projects and when it was last open.

Until you answer, that page shows no projects. You are asked once, and the answer cannot be changed later; the name can.

The list says which browser each one is, such as "Chrome · Work", from companion 0.3.1 and extension 0.3.2 on. Older
versions ask **Which browser profile is this?** and show the names alone.

## Name your profiles

Until you give it a name, a profile is called as its browser: `Chrome`, or `Chrome-3f2a` when there is a `Chrome` already.
One made before companion 0.3.1 keeps its name, `DevTabDev-` and four characters. On the Projects page the name stands
beside the companion's version, with **Rename**; it is also in **Settings → Projects & Companion → Browser profile**, with
your other browsers listed below it. Or, for any of them, in a terminal:

```sh
devtab profile list
devtab profile rename Chrome-3f2a Work
```

`devtab profile list` shows each profile with its browser, the number of its projects and scratches, and whether its page
is connected now.

## Choose where a folder goes

A folder you add on the page goes to that page's profile. **Add a folder…** also lists the **Folders of other
profiles**: one click adds such a folder here too. From the companion's menu bar icon, **Add Project To** names the
profiles to choose from. In a terminal you can name the profile, or several:

```sh
cd ~/code/app
devtab add --profile Work
devtab add --profile Work --profile Home
```

{{FILM:open-a-project-in-another-profile}}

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
