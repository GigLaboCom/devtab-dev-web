---
title: Getting started
section: Start
description: Install DevTab.Dev in Chrome, Edge or Firefox, meet the start page, the sidebar and the search, and learn the default keyboard shortcuts.
---

## Install the extension

Install DevTab.Dev from your browser's own store:

- **Google Chrome** 116 or later: {{STORE_LISTING}}. Brave, Opera and Vivaldi install it from there too.
- **Microsoft Edge** 116 or later: {{EDGE_LISTING}}.<!-- firefox -->
- **Firefox** 153 or later: {{FIREFOX_LISTING}}.<!-- /firefox -->

<!-- until-store -->

It is not in the store yet: it will be there soon.

<!-- /until-store -->

After the install, every new tab opens DevTab.Dev (not in incognito <!-- firefox -->or private <!-- /firefox -->windows). <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->The browser<!-- /firefox --> may ask
whether to keep the new tab page the extension set: keep it to use DevTab.Dev.

{{FILM:install-the-extension}}

<!-- firefox -->

What else is different in Firefox, and which Firefox reaches the companion: [DevTab.Dev for Firefox](/firefox/).

<!-- /firefox -->

The extension asks for only two permissions at install: storage for its own settings and search, to send what
you type in the start page's field to your browser's search engine. Everything else is asked for when you first
use the feature that needs it — see [Privacy and data](/docs/privacy-and-data/#permissions).

## The start page

The start page has one field, **Find a tool or search the web**: type a tool's name to open it, or anything else
to search with your browser's own search engine. Paste text into the empty field and the tool that recognises it opens
with the text in it (a [JSON](/tools/json/) document, a [JWT](/tools/jwt/), a [Unix timestamp](/tools/unix-time/)).
**Open a tool for pasted text** in **Settings → Start page** turns that off.

Below the field, rows you can turn on or off in **Settings → Start page**: My shortcuts, Tools, Most visited,
Recently opened, Recently closed. The rows that read your browser (most visited sites, recently closed tabs)
ask <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->it<!-- /firefox --> for permission the first time.

**Settings → General → A new tab opens** chooses between the start page and the last tool you opened.

## The sidebar

The sidebar on the left leads to every place of the extension: **Start page**, **Compare code**, **Tools**,
**Projects**, **Terminal**, **History**, **Settings** and **Pro**. **Toggle sidebar** (⌘\\) collapses it to a strip
of icons; the **Sidebar** setting keeps it expanded or collapsed.

The toolbar button of the extension opens a short menu with the same places and a new tab.

## Find anything

**Find a tool or section** opens with ⌘K on macOS and Ctrl+K on Windows and Linux, on every page of the
extension: type a tool's or a section's name, or paste text to find the tool for it. The key can be changed in
**Settings**.

{{FILM:find-anything}}

## Keyboard shortcuts

Every key works only on the extension's own pages, and every one can be changed or turned off in
**Settings → Shortcuts**.

| Action            | macOS  | Windows and Linux |
| ----------------- | ------ | ----------------- |
| Start page        | ⇧⌘K    | Ctrl+Shift+K      |
| Projects          | ⌥⇧⌘L   | Ctrl+Shift+L      |
| Terminal          | ⌥⇧⌘T   | Ctrl+Shift+\`     |
| History           | ⌥⇧⌘H   | Ctrl+Shift+H      |
| Toggle sidebar    | ⌘\\    | Ctrl+\\           |
| Find in files     | ⌥⇧⌘F   | Ctrl+Shift+F      |
| Go to file        | ⌥⇧⌘O   | Ctrl+Shift+Y      |
| Commit            | ⌘Enter | Ctrl+Enter        |
| Go to declaration | ⌘B     | Ctrl+B            |
| File structure    | ⌘F12   | Ctrl+F12          |
| New scratch file  | ⌥⇧⌘N   | Ctrl+Shift+Insert |

## Languages

The extension speaks English, Deutsch, Español, Français, Português (Brasil) and Русский. It follows your
browser's language; **Settings → General** changes it.

## Next

[Install the companion](/docs/companion/install/) to open your projects and a terminal (on macOS and Linux it is
[one command](/docs/companion/install/#one-command)), or go straight to the [tools](/docs/tools/).
