# The site's server

The pages the server renders (plans, trial, buying, signing in), running and deploying
the site, its image and its content security policy. Back to [development](development.md).

## The server

`astro.config.mjs` keeps `output: 'static'` and adds the Node adapter
(`@astrojs/node`, standalone): every page is prerendered as before, into
`dist/client/`, which still works as plain static files; a page that needs
the server says `export const prerender = false`. `dist/server/entry.mjs` is
the server: it serves `dist/client/` and renders those pages. It also
answers `/llms.txt` and the Markdown twins (see
[Search engines and agents](pages.md#search-engines-and-agents)), for the headers
they need, which the adapter cannot give a static file, and `/install.sh`
(below).

### The companion in one command

`curl -fsSL https://devtab.dev/install.sh | sh` installs the companion on
macOS and Linux. The script is not the site's: the companion's release
workflow writes an `install.sh` into every release, its version and its
archives' SHA-256 built in, and publishes the release, which moves GitHub's
`latest`, only once every file is there. The site's `/install.sh`
(`src/pages/install.sh.ts`) answers a plain `302` to
`<the companion's repository>/releases/latest/download/install.sh`
(`companionLatestScript` in `src/lib/companion.ts`, built on
`src/lib/repos.ts`), with no body and `Cache-Control: public, max-age=300`:
the address it names is the same for every release, so nothing on the site
changes with one. HEAD gets the same; any other method, or `/install.sh/`,
is not found. The shell runs GitHub's file as the release published it, and
`curl -f` stops on an error answer instead of piping a page into the shell.
A version of its own is the release's file,
`…/releases/download/v<version>/install.sh`, which the install page shows.

Cloudflare in front must let `curl` through on this path: a challenge
answers 403, which `curl -f` refuses, so the command fails rather than run
anything; `curl -sSI https://devtab.dev/install.sh` after a deployment shows
the 302.

### The versions

Each version is written in one place, and everything else reads it there:

| Version                 | Its one place                         | Who reads it                                                                                                                 |
| ----------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| The companion's release | `companion` in `config/versions.json` | the download links, the home page, the install page (`src/lib/companion.ts`); a letter that names it (`api/src/versions.rs`) |
| The site's release      | its tag, `v…`                         | the image's tags                                                                                                             |
| The API's release       | its tag, `api-v…`                     | the image's tags; the binary (`DEVTAB_BUILD_VERSION`), and from it the letters' marks and headers (docs/backend.md, "Mail")  |

`package.json` and `api/Cargo.toml` say `0.0.0`: a number there would be a
second place. `tests/versions.test.ts` fails when the companion's version
is written anywhere else, when a letter writes a version by hand, or when
the API's image is not told its tag.

**The companion's.** The steps by hand and the downloads name one release
of it. The install page's Markdown names it `{{COMPANION_VERSION}}` (its
downloads' addresses `{{COMPANION_RELEASES}}`, `src/lib/docs/placeholders.ts`),
which the build fills in on the page and the server in its twin; a letter
would name it `%COMPANION_VERSION%`. **Releasing the companion means
changing that one line of `config/versions.json`**, once the release is out
(the links must lead to files that exist), and checking the `warn` lines the
install page lists under "Check the install". The one command needs nothing:
`/install.sh` always leads to the latest release. A file, not a build input:
the version is the same for every deployment, as the store's listing and the
repositories' addresses (`src/lib/store.ts`, `src/lib/repos.ts`), and the
build's inputs are what differs between deployments.

**Whether it is the latest one is asked every day**
(`.github/workflows/released.yml`) and before the site's image is built
(`image.yml`), by `node script/companion-release.ts`: it reads the
companion's latest release on GitHub, asks for each file the site links to,
and says what to change in `config/versions.json`. A link that leads nowhere
fails at once, in a pull request that changes the version too: such a change
waits until the release is out. A newer release fails from its second day on;
on its first the run only warns, so that a site's release of something else
goes out. The check reads `main`, not the running site: after the change the
site still has to be released.

A documentation page that says since when something is there ("from version
0.2.1", "needs companion" and a number) writes the number: that stays true
when a newer version comes out, and must not follow the current one. The
test knows such a phrase by the word before the number: from, since, needs,
before, with.

```bash
pnpm build
HOST=127.0.0.1 PORT=4321 pnpm start   # http://127.0.0.1:4321
```

The server's pages are listed in `src/lib/serverPages.ts` (path, and
whether search engines index the page: the sitemap lists the indexed ones,
the others carry `noindex`), written once in `src/pages/[...locale]/` like
the others, with `export const prerender = false`, and their locale comes
from the address (`localeOfParam`): an unknown prefix is the site's 404. They
call the API's internal listener from the server, never from the browser, at
`DEVTAB_API_INTERNAL_URL` (default `http://127.0.0.1:8081`, the API's
internal listener in development), through `src/lib/api/client.ts`, whose
bodies are typed by `src/lib/api/schema.gen.ts`. The server sends their
content security policy as a header. Only the site's own host and the
loopback addresses are believed in a request's `Host` header
(`security.allowedDomains`): the forms' origin check and the sign-in mail's
link back are built from it.

### The plans page

`/pro/` (and `/ru/pro/`) shows the cards of `GET /internal/plans` in the
page's language: name, badge, price and period, summary, price note, what a
plan includes. The plans' texts are data (`config/plans.toml`, backend.md,
"Plans"), and a plan without texts in the page's language shows its English
ones, marked with their `lang`. A paid plan that can be bought now links to
`/pro/checkout/?plan=<id>`; one that cannot says "Soon", and while no paid
plan can be bought the page says that purchases are not open yet. Nothing on
the page depends on the visitor, so it carries `Cache-Control: public,
max-age=300`; when the API cannot be reached it answers 503 with
`no-store`. With the repository's catalogue no plan is available, so every
paid plan says "Soon"; the fake provider's XTS prices show only in `dev`.
Its Markdown twin (`/pro/index.md`, `/pro.md`) reads the same answer and
says the same (see [Search engines and agents](pages.md#search-engines-and-agents)).

### The free trial

Where the deployment offers a trial (`trialDays` of `GET /internal/plans`;
the API's `DEVTAB_TRIAL_DAYS`), `/pro/` says how many days it lasts and
links to `/pro/trial/`. Signed out, that page links to signing in and back
(a trial belongs to an account, one per inbox); signed in, one form starts
it, posting to the page itself (origin checked, counted with the sign-in
attempts), and the answer shows its end, its key once and the step to
connect the extension. Without a trial the page says none is offered.

### The form after removal

`/uninstalled/` is the page Chrome opens after the extension is removed. It
thanks, links the extension's Issues, the store and the companion's Remove
section, and, when the deployment sets Turnstile's site key
(`DEVTAB_TURNSTILE_SITE_KEY`), asks why: the questions and the ids of their
answers are `config/uninstall-feedback.json`, which the API checks a body
against; their words in each language are the catalogues'
(`pages.uninstalled.form`), the English ones the admins' mail's
(`tests/uninstall-feedback.test.ts`). Every question is optional; at least
one choice or the comment must be given. Without the site key the page has
no form and no script, as before.

The page's script (`src/components/UninstallFeedback.astro`) renders
Cloudflare Turnstile in the page's language and theme, reads the extension's
version and the operating system from the address (`?v=` and `?os=`, which
the extension adds; a value that is not a version, or a system the file does
not name, is dropped), and posts the answers as JSON to the API on the
site's own origin, `POST /api/v1/forms/uninstall-feedback` (docs/backend.md,
"The feedback after removal"); the status line says what the API answered
(no answer, the check failed, too many attempts, unavailable, not sent, no
network) and the thanks replaces the form once it was accepted. Without
JavaScript the button stays disabled and a line says why; the Issues link
above still works. The page stays the same for everyone (cached five
minutes, not indexed, no cookie): the version is read in the browser only.

What a deployment sets: the site key on the site, the secret key on the API
(`DEVTAB_TURNSTILE_SECRET_FILE`), both of one Turnstile widget for the site's
host; the admins (listmonk's list `DEVTAB_MAIL_LISTMONK_ADMIN_LIST_ID`, else
`DEVTAB_MAIL_ADMINS`, else `DEVTAB_MAIL_OWNER`); listmonk
with the `admin-uninstall-feedback` template (`devtab-api admin mail
templates --apply`, docs/backend.md, "The letters in the panel"). Locally,
Cloudflare's test keys pass every check (site `1x00000000000000000000AA`,
secret `1x0000000000000000000000000000000AA`), and the API's `log` provider
logs the mail instead of sending it.

### Buying

`/pro/checkout/?plan=<id>` buys a plan that is on sale, with or without an
account. Signed in, one form buys for the account. Signed out, where the
deployment sells without an account (`DEVTAB_GUEST_CHECKOUT=true`, on the
site and on the API), a form buys without one, next to a link to sign in
first and come back; without the setting, only that link (and the guest form
answers 404). A team plan asks for its size (from its smallest team to
1000; the provider's page lets the buyer change it). The form posts to the
page itself (Astro's origin check and the `Origin` again, counted with the
sign-in attempts of the client address, `DEVTAB_RATE_SIGN_IN_PER_IP`), and
the API starts the checkout ("The purchase", below). The answer is the same
page saying "on to the payment", which moves on to the provider's page by a
`<meta http-equiv="refresh">` and a link: a form's redirect to another host
would need that host in the policy's `form-action`, which names no other
host. The site shows only the provider's hosted page; the embedded form
would need Stripe.js.

A guest checkout's answer carries a secret, which the site keeps in an
`HttpOnly`, `SameSite=Lax` cookie of that browser (`devtab-checkout`, a day,
with the checkout's id), never in an address or a page.

`/pro/thanks/?ref=<checkout>` is where the provider returns the buyer. It
asks the API as the signed-in person when the checkout is theirs, otherwise
as the browser holding the guest checkout's secret, and shows: "being
confirmed" until the provider's event has been processed (reloading asks
again); the key the first time anyone asks, this browser or the account,
then its last four characters; for the account's owner, the step to connect
the extension (`/pro/connect/`); for a guest, either "check your mail to
open your account" (a new account was invited) or "sign in with the address
you paid with" (the address had one). Both pages are personal: never cached,
never indexed.

### Signing in

`/sign-in/` (and `/ru/sign-in/`) signs a person in to an account of the site,
which Supabase Auth keeps. The methods are the owner's choice; which of
them a deployment offers is its setting, `DEVTAB_SIGN_IN_METHODS`
(comma-separated; unset: `email`):

| Method     | What the person does                                                      | Pages and endpoints                                                                       |
| ---------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `email`    | gets a mail with a sign-in link and a one-time code                       | `/sign-in/`; `POST /auth/sign-in/`                                                        |
| `password` | signs in with an address and a password; signs up; resets a lost password | `/sign-in/`, `/sign-up/`, `/forgot-password/`, `/reset-password/`; `POST /auth/password/` |
| `google`   | continues with a Google account                                           | a link on `/sign-in/` and `/sign-up/`; `GET /auth/google/`                                |

A method left out is not shown, and its pages and endpoints answer 404; with
none that the site knows, the page says that sign-in is not available. No
captcha. Everything works without client-side JavaScript: plain forms post
to the endpoints, which call Supabase Auth from the server and answer 303,
an error coming back as `?error=<code>`, which the page words.

1. The e-mail form: Supabase Auth sends one mail
   (`supabase/templates/sign_in.html`) with a link and a one-time code. The
   address waits for the code in an `HttpOnly` cookie of the site
   (`devtab-sign-in`, an hour).
2. The link works in the browser that asked (its PKCE verifier is a cookie of
   that browser) and comes back to `/auth/callback/`, which exchanges its code
   for the session; opened elsewhere it comes back with "enter the code
   instead". The code works anywhere: the code form checks it.
3. A password: signing up asks Supabase Auth for the account, which sends
   the same mail to confirm the address (its link back to `/auth/callback/`,
   its code on the sign-in page, as above); until then the password does not
   sign in. A forgotten password: `/forgot-password/` sends a reset mail
   (`supabase/templates/recovery.html`) with a link back to
   `/auth/callback/?via=recovery` and a code that page takes (its address
   waits in `devtab-reset-address`). Either one starts a session and marks
   it, by its id, in `devtab-reset` (an hour): only that session may set the
   new password on `/reset-password/`; any other sees "ask for a new
   e-mail". Passwords are checked by Supabase Auth (its length and
   character rules); the site asks for the new one twice and never logs it.
4. The invite of a purchase made without an account
   (`supabase/templates/invite.html`, "Buying" above, "The purchase" below)
   links to `/auth/callback/?token_hash=…&type=invite` on the project's Site
   URL. The callback verifies the hash (`verifyOtp`, no PKCE: the API asked
   for the invite, not this browser), which confirms the address and starts
   the session, and then decides where to go from the account's metadata:
   the purchase's `/pro/thanks/`, in the purchase's language. The link names
   no landing. The invited person has no password: where the deployment
   offers passwords, the thanks page offers setting one, in the session the
   invite started (the `devtab-reset` mark, as after a reset mail), and
   nothing asks for it. A used or expired link comes back to the sign-in
   page with `?error=invite`.
5. Google: a link (not a form: the policy's `form-action 'self'` would stop a
   form's redirect to Google) to `/auth/google/`, which asks Supabase Auth
   for the provider's address with a PKCE verifier in a cookie and answers
   303 there; Google comes back through Supabase Auth to
   `/auth/callback/?via=google`, with the page's language and `next`. It
   starts only from the site's own pages (`Sec-Fetch-Site`). No script, font
   or image comes from Google: the button is text and an outline of the
   letter.
6. The session lives in cookies that `@supabase/ssr` manages, `HttpOnly` and
   `SameSite=Lax` (no script reads them). `src/middleware.ts` reads it only
   on the pages that need it (those of `serverPages` marked `session`, and
   `/auth/*`), verifying the token with `getClaims()` against the project's
   keys and refreshing it; the cacheable pages never touch it, so no
   session cookie is set on a response a cache may keep. A page reads the
   person as `locals.auth`, and `src/lib/api/client.ts` passes their access
   token to the API as `Authorization: Bearer …`.
7. Signed in, the page shows who and offers signing out
   (`POST /auth/signout/`). `?next=<path of this site>` sends a signed-in
   person there, and the forms and links carry it through every method;
   anything but a path of this site is dropped. The account's own page comes
   later.

Astro's origin check refuses a form posted from another site. Each client
address may try 10 times an hour, all methods together
(`DEVTAB_RATE_SIGN_IN_PER_IP`, counted in the server's memory, before
Supabase Auth's own limits). The pages are never cached and never indexed.
The site holds no secret: only the project's address and its publishable
key, which anyone may see.

#### What a deployment sets in Supabase

The site only chooses among the methods; Supabase Auth must allow the ones
it offers. Locally `supabase/config.toml` does; a hosted project sets the
same in its dashboard (Authentication), and nothing of it is in the site's
environment:

- **Redirect URLs**: the site's `https://<site>/auth/callback/**`, so that
  the mails' links and Google come back to it.
- **E-mail** (`email`, `password`): sign-ups on, "Confirm email" on (a
  password signs in only once its address is confirmed), the code's length
  6, and the four mail templates of `supabase/templates/` (magic link and
  confirmation: `sign_in.html`; reset password: `recovery.html`; invite user:
  `invite.html`) with their subjects. The Site URL is the site's address: the
  invite mail's button is built on it. After a change of a template or a
  subject, paste it into the dashboard, and see that the project has it
  ("Whether the project sends our mails", below).
- **Buying without an account** (`DEVTAB_GUEST_CHECKOUT=true`): the API holds
  the project's secret key (`sb_secret_…`, or the legacy `service_role` key)
  in a file (`DEVTAB_SUPABASE_SECRET_KEY_FILE`), with which it invites the
  buyers who have no account. The site never holds it.
- **Sender**: Auth's mails go out through the project's SMTP server, which
  says who sends them, its address and name: locally `[auth.email.smtp]`,
  off (every mail goes to the mail catcher) unless
  `SUPABASE_AUTH_EMAIL_SMTP_ENABLED=true` and the server's
  `SUPABASE_AUTH_EMAIL_SMTP_HOST`, `_PORT`, `_USER`, `_PASS`, the sender's
  address `_ADMIN_EMAIL` (for example `no-reply@example.invalid`) and name
  `_SENDER_NAME` are in the environment; hosted, Authentication, SMTP.
- **Google** (`google`): the Google provider on, with the client id and
  secret of an OAuth client of a Google Cloud project, whose authorised
  redirect URI is the project's `<Supabase URL>/auth/v1/callback`. Locally
  `[auth.external.google]`, off unless
  `SUPABASE_AUTH_EXTERNAL_GOOGLE_ENABLED=true`,
  `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and
  `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` are in the environment of
  `script/auth-up`; hosted, Authentication, Providers. The client id and
  secret are never in this repository or the site's environment.

**Whether the project sends our mails.** The templates and the subjects are
pasted into the dashboard by hand, and anybody with access can edit them
there. This compares the project's four with the repository's and shows the
lines that differ (`-` the project's, `+` ours):

```sh
read -rs SUPABASE_ACCESS_TOKEN && export SUPABASE_ACCESS_TOKEN   # pasted, so not in the shell's history
node script/auth-mails.ts <project ref>                          # exit 0: ours; 1: some differ; 2: not compared
unset SUPABASE_ACCESS_TOKEN
```

It sends one `GET` to Supabase's Management API and changes nothing. The
token is a personal access token (Dashboard, Account, Access Tokens); it goes
into no file of the repository, and the script never prints it, nor any
other setting of the project, which the same answer carries. No workflow
runs this: it would need the token.

### Run it locally

The site's server against the API, without sign-in:

```bash
script/db-up && script/api-dev      # the API, its internal listener on 127.0.0.1:8081
pnpm build && script/site-server    # http://127.0.0.1:4321
```

#### The API under `/api`, as in production (D86)

The API serves its public routes under `/api`: `/api/healthz`, `/api/readyz`
and the extension's `/api/v1/*` (activate, refresh, relink, deactivate,
plans, keys). In production the ingress routes `devtab.dev/api/*` to the API
as is, nothing stripped. The bare `/v1/*` still answers as a temporary alias
for builds that call it; it goes when no released extension does.

Locally the site's origin serves `/api/*` too, so the extension's local build
(`licence:local`) and pages call `http://127.0.0.1:4321/api/*`, which
`connect-src 'self'` already allows:

```bash
script/api-dev                                             # :8080; with DEVTAB_PAYMENTS_*_FILE: Stripe's sandbox
DEVTAB_BUILD_DRAFTS=1 pnpm dev --host 127.0.0.1 --port 4321  # hot reload; /api/* → :8080
# or the built site: pnpm build && script/site-server       # /api/* → :8080 as well
curl http://127.0.0.1:4321/api/v1/plans
```

`pnpm dev` proxies through the `api-dev-proxy` integration in
`astro.config.mjs` (development server only; it takes `/api/*` ahead of
Astro's trailing slash rule). `script/site-server` puts a small proxy
(`script/lib/api-proxy.mjs`) on the port and runs the site's server on the
next one; `DEVTAB_API_PROXY=0` runs the site's server alone. Both send `/api/*`
to `DEVTAB_API_DEV_URL` (default `http://127.0.0.1:8080`). The production
server has no proxy: the ingress does it.

With sign-in, the full local stack: `script/auth-up` starts Postgres, Auth,
the gateway (http://127.0.0.1:54332) and the mail catcher, Mailpit
(http://127.0.0.1:54334), where every sign-in mail lands; nothing leaves the
machine. `script/site-server` then reads the stack's publishable key from
`supabase status` and passes it on; nothing writes it into a file.

```bash
script/auth-up                      # the stack's containers; the first start pulls two images
script/api-dev                      # checks access tokens against the stack's JWKS
pnpm build && script/site-server    # http://127.0.0.1:4321/sign-in/; mails at http://127.0.0.1:54334
node script/e2e-sign-in.ts          # sign in by the code, the link and a password, end to end
supabase --workdir . stop           # stop the stack when done: its ports are on every interface
```

`script/site-server` offers the e-mail and passwords
(`DEVTAB_SIGN_IN_METHODS=email,password` unless set), which the local stack
serves on its own; Google needs a client (above).
`script/e2e-sign-in.ts` starts and stops nothing: it posts the forms, reads
the mail from Mailpit, signs in by its code, checks that the API accepts the
session's access token (and refuses none or a forged one), signs out, then
signs in by the link in the same browser and shows that the link fails in
another. When the site offers passwords it then signs up with one, confirms
the address by the mail's code, signs in with the password, and resets it
by the code and by the link of a reset mail. It prints tokens and codes
masked and leaves its three `…@example.invalid` accounts in the local
database.

### The site's configuration

The server reads it when it runs; every value is public.

| Variable                          | Default                 | Note                                                           |
| --------------------------------- | ----------------------- | -------------------------------------------------------------- |
| `HOST`, `PORT`                    | `localhost`, `4321`     | where the server listens (`@astrojs/node`)                     |
| `DEVTAB_API_INTERNAL_URL`         | `http://127.0.0.1:8081` | the API's internal listener                                    |
| `DEVTAB_SUPABASE_URL`             | none                    | the Supabase project, as the browser reaches it; with the key  |
| `DEVTAB_SUPABASE_PUBLISHABLE_KEY` | none                    | its publishable key; without both, sign-in is off              |
| `DEVTAB_RATE_SIGN_IN_PER_IP`      | `10`                    | sign-in attempts an hour, by client address                    |
| `DEVTAB_RATE_EVENTS_PER_IP`       | `600`                   | the site's own events an hour, by client address (`/e/`)       |
| `DEVTAB_SIGN_IN_METHODS`          | `email`                 | the sign-in methods offered: `email`, `password`, `google`     |
| `DEVTAB_EXTENSION_IDS`            | none                    | the extension builds `/pro/connect/` talks to, comma-separated |
| `DEVTAB_GUEST_CHECKOUT`           | none (off)              | `true`: anyone may buy without an account (the API's too)      |
| `DEVTAB_STRIPE_CHECKOUT_UI`       | none (Stripe's page)    | `embedded`: Stripe's form in a modal on /pro/, /pro/checkout/  |
| `DEVTAB_TURNSTILE_SITE_KEY`       | none (no form)          | Turnstile's site key: the form on `/uninstalled/`              |

### Deploying the site

A deployment runs the site's server (`node dist/server/entry.mjs`, with
`deploy/web.env.example`'s values) and sends every request to it. Serving
`dist/client/` alone, from a CDN or a web server, is not enough: besides
the server's pages (`/pro/` and signing in, buying, the trial), the server
answers `/llms.txt` and every Markdown twin (`<page>/index.md`,
`<page>.md`), which are not files of the build, and the plans page's twin
reads the API like the page. A static host in front may serve
`dist/client/` itself and pass the rest to the server, but then it must
pass every address ending in `.md`, `/llms.txt` and `/install.sh` too.

A reverse proxy or CDN in front of the server must keep the headers these
answers carry, unchanged:

- `Link` (a twin's `rel="canonical"` to its page, which keeps the twin out
  of search results, and `rel="describedby"` to `/llms.txt`);
- `Access-Control-Allow-Origin: *` on `/llms.txt` and the twins (an agent
  in a browser reads them from another origin);
- `Cache-Control` as the server sends it (an hour and
  `stale-while-revalidate` for `/llms.txt` and the twins, five minutes for
  `/pro/` and its twin and for `/install.sh`, `no-store` for the personal
  pages and for an answer without the API), and `Content-Type`,
  `Content-Language`, `Content-Disposition` and `X-Content-Type-Options`;
- the `Location` of `/install.sh`, as a plain `302` with no page of its own.

It must not add `X-Robots-Tag: noindex` to them, nor rewrite `.md`
addresses to pages.

### The site's image

`Dockerfile` builds the site and its server into one image (Node, port
4321, `node dist/server/entry.mjs`). `.github/workflows/image.yml` publishes
it as `ghcr.io/giglabocom/devtab-dev-web`, for linux/arm64 only (the cluster is arm64), on a native arm runner,
with OCI labels, provenance and an SBOM, **only from a version tag**:

```sh
git tag -a v0.1.0 -m "Site v0.1.0" && git push origin v0.1.0
```

It first scans the history for secrets, runs `pnpm check` and asks whether the
companion's downloads the site names are there ("The versions"); the image is
tagged `0.1.0`, `0.1`, `0`, `latest` and `sha-<commit>`. Branches and pull
requests only build it, without pushing (`ci.yml`, job `image`). The
package's visibility is set public once, in the package's settings on
GitHub, after its first publish.

The build's values are the repository's **Actions variables** (Settings →
Secrets and variables → Actions → Variables), given to the build as build
arguments; none is in the repository. All are public (every page carries
them), so none is a secret:

| Variable                      | Required | Becomes                                                |
| ----------------------------- | -------- | ------------------------------------------------------ |
| `SITE_URL`                    | yes      | the canonical address (pages, sitemap, robots.txt)     |
| `PUBLIC_GA_ID`                | no       | the GA4 measurement id; unset: no analytics, no banner |
| `PUBLIC_GTM_ID`               | no       | the Google Tag Manager container id (`GTM-…`)          |
| `PUBLIC_LEGAL_NAME`           | yes      | the provider's name on the legal pages                 |
| `PUBLIC_LEGAL_ADDRESS`        | no       | its postal address, lines separated by `;`             |
| `PUBLIC_LEGAL_REPRESENTATIVE` | no       | who represents the provider                            |
| `PUBLIC_LEGAL_EMAIL`          | yes      | the legal pages' contact address                       |
| `DEVTAB_BUILD_DRAFTS`         | no       | `1`: the draft tool pages are built too                |

Without a required one the workflow fails before it builds: the legal pages
would show its placeholder. (The postal address shows only in a legal notice,
which is down for now.)

The extension's listing and id in the Chrome Web Store are in the
repository, in `src/lib/store.ts`; the listing is public since 2026-12-12.
Every "Add to Chrome" (five on the home page) leads there, the documentation
links it, and the home page's and the tool pages' structured data name it as
`installUrl`. Set back to `null`, the site says the extension is coming to the
store and has no "Add to Chrome" button.

The server's values (["The site's configuration"](#the-sites-configuration):
the API's address, the Supabase project and its publishable key, the
extension ids…) are not baked in: the deployment sets them as environment
variables, from its own configuration and sealed secrets.

To try the image locally:

```sh
docker build -t devtab-web --build-arg SITE_URL=https://devtab.dev .
docker run --rm -p 4321:4321 devtab-web
```

## Content security policy

Every page carries a content security policy (`security.csp` in
`astro.config.mjs`), which Astro writes into a `<meta http-equiv>` tag:
`default-src 'self'`, `form-action 'self'`, `object-src 'none'`,
`base-uri 'self'`, and for scripts and styles `'self'` plus the hashes of
Astro's own. Nothing loads from another host and forms post only to the site.
A build given a GA4 or a Tag Manager id is the one exception: its policy adds Google's hosts
to `script-src`, `connect-src` and `img-src`, and the hashes of the two
analytics scripts ([Analytics and cookies](pages.md#analytics-and-cookies)).
A `style` attribute or a page's own script in its markup would be blocked:
style with Tailwind classes. So would a `data:` URL: the build inlines no
font, picture or other file as one (`vite.build.assetsInlineLimit` in
`astro.config.mjs`; small scripts and stylesheets may still go into the page,
allowed by their hashes), and the policy does not allow `data:`. `pnpm test`
checks every page's policy and that the build has no `data:` URL.

**Cloudflare Turnstile** on `/uninstalled/` adds no host: the policy names
`https://challenges.cloudflare.com` in `script-src` and `frame-src` on every
page already (`CLOUDFLARE_CSP` in `src/lib/cloudflare.ts`, Cloudflare's
challenges), which is what Turnstile needs. The page loads its script
(`api.js?render=explicit`) only with the form, and posts the answers to the
site's own `/api`, which `connect-src 'self'` allows. Turnstile's script is the
one third-party script besides analytics, by the owner's word (2026-12-19).

**Stripe's embedded checkout** is the other exception, and only on /pro/ and
/pro/checkout/ of a server run with `DEVTAB_STRIPE_CHECKOUT_UI=embedded`
(`src/components/EmbeddedCheckout.astro`, the hosts in `STRIPE_CSP` of
`src/lib/checkout.ts`, after https://docs.stripe.com/security/guide). Those
two pages add, and no other page has:

| Directive     | Added                                                                                                      | Why                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `script-src`  | `'self'` `https://js.stripe.com` `https://*.js.stripe.com`                                                 | Stripe.js, loaded by the modal's script; `'self'` stays for the site's |
| `frame-src`   | `https://js.stripe.com` `https://*.js.stripe.com` `https://checkout.stripe.com` `https://hooks.stripe.com` | the form's frames, and 3D Secure's                                     |
| `connect-src` | `'self'` `https://api.stripe.com` `https://checkout.stripe.com`                                            | Stripe.js's calls                                                      |
| `img-src`     | `'self'` `https://*.stripe.com`                                                                            | card brands and Stripe's pictures outside the frames                   |

`form-action` stays `'self'`: the modal posts to /pro/checkout/ on the site
(`Accept: application/json`), and the forms posted without script still move
to Stripe's page by a refresh and a link. The frames Stripe opens inside its
own frames (hCaptcha, Link, `m.stripe.network`) are under Stripe's policy,
not ours. The server sends the policy as a header on these server-rendered
pages.

**A 303 to Stripe's portal** (not applied): /pro/manage/ moves to the portal
the same way, by a page with a refresh and a link, because a form's redirect
to another host needs that host in `form-action`. Answering the form with a
real 303 to `billing.stripe.com` would need `form-action 'self'
https://billing.stripe.com` on /pro/manage/ (Chrome checks every hop of a
form's redirects against `form-action`); a hosted checkout answered with a
303 likewise `https://checkout.stripe.com` on /pro/checkout/. Nothing else
changes: the portal is a top-level page, not a frame.
