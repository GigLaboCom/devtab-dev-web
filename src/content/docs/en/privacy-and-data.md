---
title: Privacy and data
section: Account
description: What DevTab.Dev keeps on your computer, what reaches our server and when, the permissions the extension asks for, and how the companion stays local.
---

The short version: your work stays on your computer. The extension has no analytics and sends nothing about what
you do. The only requests it makes to our server are for Pro. The legal text is the
[privacy policy](/privacy/).

## What stays on your computer

- The extension's settings, shortcuts, scratches and the history of your tools, in your browser profile.
- Everything you paste into a tool: tools run in the browser and work offline.
- Your projects, files and terminal sessions: they never leave your computer. The companion opens no network port;
  only your git talks to your remotes when you push or fetch.

If you turn on Chrome sync for scratches, Chrome syncs them with your Google account like other extension data.

## What reaches our server

Only for Pro, and only these:

- **Activating a licence and the weekly check**: the licence key, a random number that identifies this installation
  of the extension, and a secret that proves it. No name, no e-mail address, nothing about your work.
- **The list of plans** on the Pro page: nothing about you.

Our server sees your IP address when the extension connects, as every server does, and does not store it.

Buying Pro, signing in and the free trial happen on this site; what they keep is in the [privacy policy](/privacy/).

## Permissions

At install the extension asks for two permissions:

| Permission | Why                                                                 |
| ---------- | ------------------------------------------------------------------- |
| storage    | to keep its own settings and data in your browser                   |
| search     | to search with your browser's own search engine from the start page |

Others are asked for only when you turn on what needs them, and you can refuse:

| Permission        | Asked when you turn on                               |
| ----------------- | ---------------------------------------------------- |
| top sites         | the start page's Most visited row                    |
| history, sessions | the Recently opened and Recently closed rows         |
| tabs, favicon     | the rows that show tabs and site icons               |
| native messaging  | Connect the companion, for Projects and the terminal |

The extension asks for no access to the websites you visit, injects nothing into them and loads no code from the
network.

## The companion

The companion answers only the extension ids its host file allows, keeps its settings, logs and snapshots in its
own folder on your computer, and keeps no paths or file contents in its journal. Its debug log is off unless you
turn it on (the **Diagnostics** setting in the extension, or `devtab log`). More on
[the companion](/docs/companion/#how-it-keeps-your-computer-safe).
