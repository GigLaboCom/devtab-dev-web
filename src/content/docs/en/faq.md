---
title: Frequently asked questions
nav: FAQ
section: Help
description: Answers about DevTab.Dev — browsers, offline use, whether you need the companion or an account, Windows support, the free plan and where your data goes.
---

## Which browsers does DevTab.Dev work in?

Google Chrome 116 or later, from the {{STORE_LISTING}}; Microsoft Edge 116 or later, from
{{EDGE_LISTING}}<!-- firefox -->; and Firefox 153 or later, from {{FIREFOX_LISTING}}<!-- /firefox -->. Brave, Opera and
Vivaldi install it from the Chrome Web Store too.

The companion can connect to Chrome, Chromium, Brave and Microsoft Edge on macOS, and also Vivaldi on Linux.<!-- firefox --> In Firefox it
depends on where your Firefox comes from: [DevTab.Dev for Firefox](/firefox/#companion).<!-- /firefox -->

## Do I need the companion?

Only for [Projects](/docs/projects/) and the [Terminal](/docs/terminal/). The tools, the code comparison, the history
and the settings work without it.

## Is the companion available for Windows?

As a preview: every release has a build for Windows, which is not signed yet. There is no one command for Windows yet:
you install it by hand. The extension itself works in Chrome<!-- firefox -->, Edge and Firefox<!-- /firefox --> on Windows. See
[Install the companion](/docs/companion/install/#windows).

## Does it work offline?

Yes. Every tool runs in your browser and works without a connection; Projects and the terminal talk only to the
companion on your computer. Pro checks its licence about once a week and keeps working offline for 30 days.

## Do I need an account?

No, not for the free plan. The free trial of Pro and managing a purchase need an account of this site. You can buy
Pro without signing in: the licence goes to the account of the e-mail address you pay with, and if there is none yet,
we e-mail you a link to open it.

## What is free, and what is Pro?

Everything in this guide is free, without a time limit, except the features listed on [Pro](/docs/pro/). No tool is
locked on the free plan.

## How many computers can I use Pro on?

Three browsers per licence at once. <!-- until-firefox -->A Chrome profile<!-- /until-firefox --><!-- firefox -->Each profile of a browser<!-- /firefox --> counts as one browser. See
[Three browsers per licence](/docs/pro/#three-browsers-per-licence).

## Does DevTab.Dev see my code or what I paste?

No. Tools run in your browser, your projects stay on your computer, and the extension has no analytics. See
[Privacy and data](/docs/privacy-and-data/).

## Why does the companion need my projects to be added?

So that the extension sees only what you chose. It never looks for repositories by itself, and reads a project
without changing it unless you made it writable.

## Do my browser profiles share projects?

Not since companion 0.3.0: each browser profile has its own projects and scratches, and one companion serves
them all. See [Browser profiles](/docs/browser-profiles/).

## What is new in my version?

**Settings → About → What’s new in this version** opens the notes of your version on GitHub. After an update one line
on the start page leads there too, until you close it. The companion's notes are with its
[releases](https://github.com/GigLaboCom/devtab-dev-server/releases); `devtab --version` prints the version you have.

## Is DevTab.Dev open source?

Yes, all of it is public on GitHub: the [extension](https://github.com/GigLaboCom/devtab-dev-extension), the
[companion](https://github.com/GigLaboCom/devtab-dev-server) and this [website](https://github.com/GigLaboCom/devtab-dev-web).
The licence is FCL-1.0-ALv2: each release becomes Apache 2.0 two years after it is published.

## Which languages does it speak?

English, Deutsch, Español, Français, Português (Brasil) and Русский. This guide is in English for now.
