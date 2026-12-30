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
- Everything you paste into a tool: tools run in the browser and work offline. So do the tools on this site's
  [tool pages](/tools/).
- Your projects, files and terminal sessions: they never leave your computer. The companion opens no network port;
  only your git talks to your remotes when you push or fetch. From 0.2.0 the companion also asks once a day whether a
  newer version of itself exists; the request says nothing about you, your projects or your computer.

With the companion connected, scratches are also kept as files on your computer, unless you turn that off. If you turn
on Chrome sync for them, Chrome syncs them with your Google account. In Microsoft Edge it is Edge's own sync, with your
Microsoft account.<!-- firefox --> In Firefox it is Firefox Sync, with your Mozilla account.<!-- /firefox -->

## What reaches our server

Only for Pro, and only these:

- **Activating a licence**: the licence key and a random number that identifies this installation of the extension.<!-- firefox -->
  Firefox asks you before it lets the extension send them.<!-- /firefox -->
- **The weekly check**: the licence's number, the installation's number and a secret that proves it. No name, no e-mail
  address, nothing about your work. The extension also downloads the public keys it checks the answer with.
- **The list of plans** on the Pro page: at most the language the extension is shown in.

Our server sees your IP address when the extension connects, as every server does, and does not store it.

Buying Pro, signing in and the free trial happen on this site; what they keep is in the [privacy policy](/privacy/).

## When you remove the extension

The browser opens a page of this site. Its address carries the extension's version number and your operating system
(`?v=0.2.0&os=mac`), and nothing else<!-- firefox -->; from Firefox it carries neither<!-- /firefox -->. The page may ask why you removed it; every question is optional, and no answer is
sent unless you press **Send**.

- **What is counted without the form**: that the page was opened, in which language and country, by which browser
  (Chrome, Edge, Firefox or another) and on which operating system, which every browser tells the sites it opens. No
  IP address, cookie or identifier.
- **What the form sends**: your answers, your comment, the e-mail address if you leave one, the page's language, the
  extension's version, your operating system, your browser's name and version, your IP address and the time.
- **To whom**: an e-mail to the people who make DevTab.Dev, through our mail service. Your address is used only to
  answer you: it becomes the mail's reply address and joins no mailing list. Nothing is mailed to you.
- **The check that you are not a bot**: Cloudflare Turnstile, in a frame of Cloudflare on the page. Our server
  confirms its answer with Cloudflare and passes on your IP address.
- **What is kept**: no database holds the answers; they exist only as those e-mails, for which no period is set yet.
  Our server's log keeps a number for the request and how many e-mails were sent, never your answers, address or IP
  address.

## Permissions

At install the extension asks for two permissions:

| Permission | Why                                                                 |
| ---------- | ------------------------------------------------------------------- |
| storage    | to keep its own settings and data in your browser                   |
| search     | to search with your browser's own search engine from the start page |

Others are asked for only when you turn on what needs them, and you can refuse:

| Permission        | Asked when you turn on                                                 |
| ----------------- | ---------------------------------------------------------------------- |
| top sites         | the start page's Most visited row                                      |
| history, sessions | the Recently opened and Recently closed rows                           |
| tabs              | the Recently closed row, or a list of your open tabs for a new project |
| favicon           | site icons on the start page                                           |
| tab groups        | a tab group for each project's tabs                                    |
| active tab        | saving the tab you are on to a project from the toolbar menu           |
| native messaging  | Connect the companion, for Projects and the terminal                   |

<!-- firefox -->

Firefox has no permission for site icons: the tiles show letters there. Its search sends what you type to the search engine
of Firefox.

<!-- /firefox -->

Of your tabs the extension reads titles and addresses only: of the tab you pressed its toolbar button on, or of the tabs
you asked it to list. It keeps the ones you choose, in your browser.

The extension asks for no access to the websites you visit, injects nothing into them and loads no code from the
network.

## The companion

The companion answers only the extension ids its host file allows, keeps its settings, logs and snapshots in its
own folder on your computer, and keeps no paths or file contents in its journal. To tell your
[browser profiles](/docs/browser-profiles/) apart it uses a random number the extension made in each and,
from version 0.3.1 on, which browser it is, such as Chrome or Firefox; it does not know your browser account or what
the browser calls the profile. Both stay on your computer. Its debug log is off unless you
turn it on (the **Diagnostics** setting in the extension, or `devtab log`). More on
[the companion](/docs/companion/#how-it-keeps-your-computer-safe).
