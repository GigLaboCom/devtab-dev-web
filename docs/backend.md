# The backend (`api/`)

The site's backend: licences, plans, payments, mail, the contracts with the extension,
its commands, migrations, configuration and image. Back to [development](development.md).

## Backend (`api/`)

`devtab-api` is the site's backend: one Rust binary (axum, tokio, sqlx) with
two listeners. The public one (`:8080`) answers `/api/healthz`,
`/api/readyz` and the extension's endpoints: the licence's `POST /v1/activate`,
`/v1/refresh` and `/v1/deactivate`, and the plans' catalogue, `GET /v1/plans`;
and the site's form after the extension is removed,
`POST /api/v1/forms/uninstall-feedback` ("The feedback after removal");
the internal one (`127.0.0.1:8081` in development) answers `/internal/healthz`,
`/internal/plans` and `/internal/me` and is meant only for the site's own
pages, never published. It reads its configuration from `DEVTAB_*` variables
and keeps its data in Postgres 17, schema `app`, as the role `devtab_api`.
The site's server calls the internal listener for the pages it renders
(`/pro/`), as the signed-in person when there is one.

The backend stands on [Supabase](https://supabase.com): its Postgres holds the
API's data, and Supabase Auth holds the users, so both are managed the same
way. Locally that is the Supabase CLI's stack in Docker
(`supabase/config.toml`). The API connects to Postgres directly, as
`devtab_api`; schema `app` is not exposed through Supabase's Data API, and
its roles (`anon`, `authenticated`, `service_role`) have no privilege in it.
No hosted Supabase project is linked to this repository yet.

Every error answers
`{"error":"<kebab-case code>","message":"<English text>"}`.

### Licences

A user is a user of Supabase Auth: a trigger on `auth.users` gives each one a
row in `app.users`. A licence belongs to a user (or, issued free of charge, to
nobody), has a plan, a number of seats and a key; the extension activates an
installation with the key and keeps it going with the installation's secret
and the signed token the server returns.

- **Kinds**: `subscription` (from a purchase), `complimentary` (`admin
licence comp`), `trial` ("The trial"), `one_time` (not sold yet).
- **Key**: `DTD-XXXX-XXXX-XXXX-XXXX-XXXX`, 100 random bits in Crockford base32,
  shown once and stored only as the SHA-256 of its canonical form (upper
  case, no spaces or hyphens, `O` read as `0`, `I` and `L` as `1`). A licence
  id is `lic_` and 26 characters of 16 random bytes; an installation's secret
  is 32 random bytes in base64url, stored as its SHA-256.
- **Token**: a compact JWS signed with ES256 (deterministic ECDSA), header
  `{"alg":"ES256","kid":…,"typ":"devtab-licence"}`. Its dates follow one rule:
  with `end` the end of what was paid (plus 14 days for a subscription's
  payment retries), `exp = min(iat + 30 d, end)`, `chk = min(iat + 7 d, exp)`,
  `warn = max(exp − 7 d, chk)`; past `end` the token says `ended`.
- **Seats**: activating takes a seat while the licence has one free and fewer
  than 3 × seats new activations in 30 days; activating the same installation
  again only replaces its secret. An installation not seen for 60 days loses
  its seat (the scheduler, hourly, under a Postgres advisory lock) and gets
  it back at its next check if one is free.
- **Signing keys**: the extension bakes only root public keys; the keys
  that sign tokens come from `GET /v1/keys`, a list signed by a root key the
  API never holds (Supabase-style JWKS with an offline root of trust;
  `api/src/licence/keylist.rs`). The list is a compact JWS (`typ:
devtab-keys`, kid `root-…`) whose payload names each signing key
  (`p1`, `p2`, …) with its JWK, its status (`current`, `standby`,
  `retired`; exactly one current) and an optional `notAfter`, plus
  `issued` and `expires`. A token key is trusted at time t when it is not
  retired and t is before its `notAfter`, if any; a retired or removed
  key's tokens are refused. The private signing key is a file on the server
  (`DEVTAB_SIGNING_KEY_FILE`, id `DEVTAB_SIGNING_KID`) and the signed list
  another (`DEVTAB_KEY_LIST_FILE`), never in the repository, the
  environment, the database or CI. The trusted roots are
  `config/root-keys.json`, built into the binary and empty until the
  owner's offline ceremony. `serve` (and `admin keys check`) refuses to
  start unless the list verifies against the roots, has not expired (it
  warns when fewer than 30 days remain), and names the signing key
  `current` with its own public key and before its `notAfter`;
  `--emergency-key` also lets a `standby` key sign. In `dev` the API also
  trusts a developer's test roots (`DEVTAB_DEV_ROOT_KEYS_FILE`, only
  `root-test-…`): `script/api-dev` makes a test key, a test root and a list
  in the ignored `.state/signing/`. `staging` and `prod` refuse that
  setting, any `test-` key, any test root and a list naming a test key.
  Tests make their keys in memory.

  A rotation, with the root offline:

  1. `devtab-api admin keys generate --kid p2 --out <p2.pem>` on the
     server: the new key's public entry goes into `config/key-plan.json`
     as `standby` (with the current `p1` and any retired keys).
  2. `devtab-api admin keys draft --plan config/key-plan.json [--days 365]
--out <draft.json>`: adds `issued` and `expires`, checks every rule.
  3. On the offline machine: `script/licence-root sign <draft.json> --root
<root-1.pem> --kid root-1 --out <keys.jws>`, then `script/licence-root
verify <keys.jws> --roots config/root-keys.json`.
  4. The server gets the new `DEVTAB_KEY_LIST_FILE`; once installations
     have fetched the list with `p2`, a later list makes `p2` current
     (`DEVTAB_SIGNING_KEY_FILE`/`KID` switch to it) and `p1` standby, then
     retired.

  The root itself: `script/licence-root init --kid root-1 --out
<root-1.pem>` on the offline machine prints the public entry for
  `config/root-keys.json`, `contract/licence-v1/production-roots.json` and
  the extension. Lists expire (365 days by default): sign a new one before.

### Plans

The plans' catalogue is data: `config/plans.toml` holds the plans (id, kind,
billing period, seats, order, whether available, the end of a limited offer),
the texts of each plan's card (English required, the site's other languages optional) and each
plan's prices as a provider and its price id or lookup key. `devtab-api admin plans sync`
makes `app.plans`, `app.plan_texts` and `app.plan_prices` what the file says
for the plans it lists, and writes the catalogue's version (`<date>.<n>`) into
`app.settings`:

- It holds every text to the extension's rules, so that the server never
  sends what the extension would skip: lengths in Unicode code points after
  trimming (name 1–32, summary 140, 0–8 lines of what a plan includes of
  1–100 each, price note 60, badge 24), no control or text-direction
  characters, at most six available plans (counting those not in the file),
  English texts for every plan, and an answer within 32 KB.
- Amounts are never typed in: the sync reads each price's id, amount and
  currency from its provider (`PaymentProvider::resolve`, `api/src/payments/`)
  and stores them; a recurring price must bill as often as its plan. `fake`,
  for development and tests, has its prices stated in the file next to their
  ids; Stripe's are named by lookup key (or id) and read from Stripe
  ("Payments (Stripe)" below). The endpoints only read the stored rows.
- A real price uses a currency code of ISO 4217 that browsers know
  (`api/src/plans/currency.rs`); XTS, the code ISO 4217 reserves for tests,
  belongs to the fake provider alone and is served only in `dev`, as only the
  extension's test and development builds accept it. `DEVTAB_PAYMENTS=fake`
  is refused in `prod`; in `staging` its prices are not served, so no paid plan
  is offered.
- It prints the changes and asks first; texts of a language the file no longer
  has are deleted, prices it no longer has are deactivated (kept for the
  purchases that will refer to them). One `app.admin_audit` row per applied
  sync.

`GET /v1/plans` answers the catalogue in the format the extension reads (its
plan model, format `v` 1): the version, `maxAge` (`DEVTAB_PLANS_MAX_AGE`), the
site's manage address, and at most six plans in the order of their cards —
those that are available, whose offer has not ended and that can be sold now
(a paid plan needs an active price of the provider `DEVTAB_PAYMENTS` names, in
a currency this environment serves). `?locale=` names the language of the texts
(one of the site's six tags; English without it, for an unknown one, and where
a plan has no texts in it); nothing about the person asking, no seats. Any
origin may read it (`Access-Control-Allow-Origin:
*`, never credentials, errors included; a preflight gets 204); it carries
`Cache-Control: no-cache` and an `ETag` of its body, so of its language too,
and answers 304 to a matching `If-None-Match`. It answers only on `DEVTAB_LICENCE_HOST`, closes for
maintenance like the other `/v1/*`, and allows 60 requests a minute per client
address (`DEVTAB_RATE_PLANS_PER_IP`). With nothing available, its list is
empty: the extension reads that as no usable answer (`empty`) and keeps the
list it had.

`GET /internal/plans?locale=<one of the site's six>` answers the same for the site's pages, with
the texts of that language (English where a plan has none, as each plan's
`locale` says), every plan whose offer has not ended, and whether each can be
bought now (`available`).

What `config/plans.toml` holds now: Free, Monthly and Annually (`free`,
`pro-monthly`, `pro-annual`, three seats each) with the placeholder texts of
the extension's plans specification, the fake provider's prices XTS 11.11 and
XTS 111.10, and no plan available: their final wording and prices are not
decided, so `GET /v1/plans` answers an empty list.

### Signed-in people

The API keeps no session: a route of the internal listener that needs a
signed-in person takes the `CurrentUser` extractor (`api/src/auth/`), which
reads `Authorization: Bearer <Supabase access token>` and checks it there,
against the project's JWKS (`<DEVTAB_SUPABASE_URL>/auth/v1/.well-known/jwks.json`):

- a key of the set signed it, with ES256 or RS256 and the key's own
  algorithm; a shared HS256 secret is never accepted, so the project signs
  with an asymmetric key (locally an ES256 key of this machine, below);
- `iss` is the project's (`<DEVTAB_SUPABASE_URL>/auth/v1`, or
  `DEVTAB_JWT_ISSUER`), `aud` is `authenticated`, `exp` has not passed by the
  API's clock (30 seconds of leeway), `sub` is a UUID, the session is not
  anonymous;
- the set is kept for five minutes; a token with a `kid` the set lacks fetches
  it again, at most every 30 seconds; when it cannot be fetched the keys
  already kept still work, and with none that matches the answer is 503, not
  401;
- the person is the token's `sub` and nothing else (not an id from the body,
  the query or a header, not a role from the token), and must have an
  `app.users` row (the trigger on `auth.users` makes it), read again every
  minute: none is 401, `blocked` is 403.

No header, or a token that does not pass: 401 `unauthorized` with
`WWW-Authenticate: Bearer`. Without `DEVTAB_SUPABASE_URL` (allowed in `dev`
only) these routes answer 503. So far one route needs a person:
`GET /internal/me`, `{"user": "<uuid>", "email": "<the account's address>"}`,
never cached; the account pages of a later stage add to it.

### Payments (Stripe)

The payment provider is chosen when deploying: `DEVTAB_PAYMENTS=stripe` with
the settings under "Configuration" (`deploy/api.env.example` lists them all).
Nothing about an account is in the code: no key, price, product, webhook
address or host of anyone. What differs between deployments is a setting, and
each secret is a file the setting names.

- **Mode.** `DEVTAB_PAYMENTS_ENV` is `sandbox` or `live` (prod: live only);
  the key must be of that mode, and a webhook event of the other mode is
  refused.
- **Seller.** With Managed Payments (`DEVTAB_STRIPE_MANAGED_PAYMENTS=true`,
  the default) Stripe sells as merchant of record and handles the tax; the
  checkout passes `managed_payments[enabled]` and nothing about tax. With
  `false` the account sells, and `DEVTAB_STRIPE_AUTOMATIC_TAX=true` turns on
  Stripe Tax for the checkout.
- **Checkout.** A subscription Checkout Session for one price of the stored
  catalogue, tied to our checkout by `client_reference_id` and metadata on the
  session and its subscription, with an idempotency key. `hosted` (the
  default) sends the buyer to Stripe's page; `embedded` answers the session's
  client secret, the publishable key (`DEVTAB_STRIPE_PUBLISHABLE_KEY`) and the
  API version for Stripe.js. A request may choose for itself (`ui`:
  `hosted` or `embedded`): the site's forms ask for the page when the
  browser runs no script, so the hosted page stays the fallback.
- **Webhooks.** `POST /api/webhooks/stripe` on the public listener (the
  site's host routes `/api/*` there; bodies up to 256 KB). The signature is
  checked on the raw body (`api/src/payments/stripe/webhook.rs`: `t` and every
  `v1`, HMAC-SHA256 with the destination's secret, the tolerance, the mode); a
  mismatch is 400 `signature`. A valid event is stored once in
  `app.provider_events` (a repeated delivery is answered 200 at once), a
  `process_event` job is queued in the same transaction, and the answer is 200
  before any processing.
- **API.** REST over rustls with the Mozilla roots built in, the version
  pinned by `DEVTAB_STRIPE_API_VERSION` (default `2026-11-18.endive`, nothing
  older than `2026-09-30.endive`), retries on 409, 429 and 5xx as Stripe
  advises, at most 1 MB read per answer.

What the operator creates at Stripe, once per mode (the sandbox, then live):

1. For Managed Payments: the application in the Dashboard (Settings › Managed
   Payments) and the product's eligible tax code.
2. A product with two recurring prices, monthly and yearly, each with a lookup
   key; the plans file names those keys (`config/plans.stripe.example.toml`).
3. The customer portal's configuration of this store: `devtab-api admin
stripe portal --file <plans file>` says what it would create or update,
   and with `--apply` does it and prints the
   `DEVTAB_STRIPE_PORTAL_CONFIGURATION` to set: switching between the personal
   subscription prices ("Changing plans", below), cancelling at the period's
   end, the payment method, invoices. The account's default configuration is
   never touched: other stores on the account may use it.
4. A webhook destination at `<DEVTAB_SITE_URL>/api/webhooks/stripe` with
   snapshot events of the API version above: `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`, `customer.subscription.created`,
   `.updated`, `.deleted`, `.paused`, `.resumed`, `invoice.paid`,
   `invoice.payment_failed`, `invoice.payment_action_required`,
   `charge.refunded`, `charge.dispute.created`, `charge.dispute.closed`. Its
   signing secret goes into the file `DEVTAB_PAYMENTS_WEBHOOK_SECRET_FILE`
   names.
5. A restricted key with write on Checkout Sessions, Customer portal,
   Subscriptions and Subscription schedules, and read on Prices, Invoices,
   Invoice payments, Charges, Disputes and Events; nothing else. It goes into
   the file `DEVTAB_PAYMENTS_API_KEY_FILE` names.

Then `devtab-api admin stripe check --file <plans file>` checks the settings
and both secrets as `serve` does and finds every Stripe price of the file;
`admin plans sync --file <plans file>` stores them. `serve` does not start
with a missing secret, a secret key, or a key of the other mode.

`admin plans sync` runs with the same payments settings as `serve`
(`DEVTAB_PAYMENTS`, `DEVTAB_PAYMENTS_ENV`, `DEVTAB_PAYMENTS_API_KEY_FILE`):
without them it reads no prices and stops with "no adapter". It prints the
changes and asks before writing, reading the answer from stdin while it
holds the catalogue's transaction; in a script or without a terminal, pass
`--yes`, or it waits.

### The purchase

**The modal.** With `DEVTAB_STRIPE_CHECKOUT_UI=embedded` on the site (the
same setting and value as the API's), /pro/'s personal plans (signed in, or
where guests may buy) and /pro/checkout/'s forms open Stripe's form in a
modal: the script posts the form's fields to /pro/checkout/ asking for JSON,
gets `{ embedded }` (client secret, publishable key, API version), loads
Stripe.js of that version's release (`js.stripe.com/<release>/stripe.js`)
and mounts the form; `{ redirect }` (the API gives Stripe's page) moves the
browser there instead. When the payment is through, Stripe moves the page to
/pro/thanks/?ref=…, which shows the key and the steps to connect the
extension. A `?promo=CODE` goes with the checkout as before. A team plan
goes to /pro/checkout/ first for its number of members. Without script, or
without the setting, the forms ask the API for Stripe's page (`"ui":
"hosted"`). The API must know `ui` before the site sends it: deploy the API
first.

A purchase is made signed in or, where the deployment allows it, without an
account (D35 of the specifications). A signed-in person starts a checkout of
a plan on sale (`POST /internal/checkouts {"plan", "locale", "members"}`: a
row in `app.checkouts`, then the provider's session, naming the account's
customer if it has one; the answer is the provider's page or its embedded
form; 404 `plan-unknown`, 409 `plan-unavailable`, 503
`payments-unavailable`; `"ui": "hosted"` or `"embedded"` overrides the API's
`DEVTAB_STRIPE_CHECKOUT_UI` for this checkout). The provider returns the buyer to
`<DEVTAB_SITE_URL>[/<locale>]/pro/thanks/?ref=<checkout>`, which reads
`GET /internal/checkouts/{id}`: `open`, `expired`, or `completed` with the
key the first time it is asked for within a day, and only to the person who
started it (anyone else gets 404); `key_hint` after that.

**Without an account** (a guest checkout; `DEVTAB_GUEST_CHECKOUT=true`):
`POST /internal/checkouts/guest` takes the same body and starts the same
checkout with no user and no customer, so Stripe asks the buyer for the
address and makes a customer (a subscription checkout always does). Its
answer adds `claim`, a secret for the browser that started it, of which the
checkout keeps only the SHA-256; `POST /internal/checkouts/{id}/claim
{"claim"}` answers the checkout as above, plus `account`: `invited` or
`existing` once paid. With the setting off the route answers 403
`guest-checkout-off`; on, but without the Supabase secret key, 503
`guest-checkout-unavailable`; a signed-in purchase works either way. The
site limits how often a client starts one. So a guest checkout needs both
`DEVTAB_GUEST_CHECKOUT=true` and `DEVTAB_SUPABASE_SECRET_KEY_FILE`.

When a guest checkout's subscription is paid, the worker gives it a buyer
before it issues the licence, inside the subscription's lock and the job's
transaction:

1. the address the buyer typed at Stripe, read from the Checkout Session
   (`customer_details.email`; the restricted key's write permission on
   Checkout Sessions reads it, no permission on Customers is needed);
2. the account with that exact address (trimmed, lower case), through
   `app.user_id_by_email`, the security definer function the API role
   already has; else the first account of the same canonical inbox
   (`app.users.email_canonical`, below);
3. only if there is none, an invite: `POST <Supabase Auth>/invite` with the
   project's secret key (`DEVTAB_SUPABASE_SECRET_KEY_FILE`; Auth's address is
   `<DEVTAB_SUPABASE_URL>/auth/v1` unless `DEVTAB_SUPABASE_AUTH_URL` names
   another), the address as typed, user metadata `{locale, app: "devtab",
source: "purchase", checkout, team}` and `redirect_to` the site's
   callback. Auth creates the user (the trigger makes its `app.users` row)
   and sends `supabase/templates/invite.html`.

Supabase Auth invites an unconfirmed address again each time it is asked, so
the lookups always come first, under an advisory lock on the inbox: a job
tried again after a failure (Auth down, an answer lost) finds the user the
first attempt made and invites nobody twice. The licence, the checkout
(`user_id`, `buyer`) and the customer then belong to that user, and so does
a team. A buyer who had an account gets no invite but a `licence-added`
mail; every other buyer gets the `welcome` mail ("Mail", below). A guest purchase cannot name the
account's customer, so a person may be the provider's customer more than
once. Without the secret key, a paid guest checkout waits (its job retries).

**One inbox, many spellings.** The trial without a card is once per inbox
("The trial", below), so the API knows each user's canonical inbox:
`app.canonical_email` (and `accounts::canonical_email` in the API, held to it
by a test) trims and lower-cases the address, drops a `+tag` on every domain,
and on gmail.com and googlemail.com drops the dots and makes the domain
gmail.com. A trigger on `auth.users` keeps `app.users.email_canonical`; the
account's own address stays as the person typed it, since they sign in with
it and mail goes to it.

Nothing changes a licence but a verified event. The queue's worker
(`api/src/jobs/worker.rs`) runs `process_event` (`api/src/payments/process.rs`):
for each subscription the event names, it reads the subscription's state at
the provider, never the event's body, and `reconcile`
(`api/src/payments/reconcile.rs`) decides:

- a licence is issued only from one of our checkouts, when the subscription is
  active and its current period paid, to the person who started the checkout:
  the provider's customer is tied to that account (a customer of another
  account, or a second one of the same, stops it), the key is kept in
  `app.key_reveals` for a day to be shown once, the checkout is completed;
- `paid_until` moves to the period's end only while the period's invoice is
  paid; the first overdue state sets `past_due_since`, a paid period clears
  it; cancelling at the period's end keeps the licence active; an ended or
  paused subscription ends it, and resumed and paid makes it active again;
- a full refund or a lost dispute revokes it (`refund`); a partial refund or
  an open dispute changes nothing; a revoked licence stays revoked;
- a price no plan has, or a paid subscription with no checkout of ours, stops
  the event for someone to look at.

Each subscription is handled under a transaction-scoped advisory lock, so two
events of one purchase processed at once issue one licence. A failed job is
tried again after 1, 5 and 30 minutes, 2, 6 and 24 hours, then given up and
logged as an error with its event marked `failed`; an error that retrying
cannot help is given up at once. A purchase ends the buyer's running trial.

### Changing plans

Someone with a paid personal plan changes it and buys no second one on top:
`POST /internal/checkouts` answers 409 `plan-owned`, and /pro/ shows "Your
plan" and "Switch to …" instead of "Choose …". A trial and a complimentary
licence are no plan; team plans are apart. Amounts are without tax.

| From → to                    | When                       | What is paid                            |
| ---------------------------- | -------------------------- | --------------------------------------- |
| monthly → annual             | at once, a new year        | the year less the unused part           |
| annual → monthly             | when the paid year is over | nothing now, nothing refunded           |
| monthly or annual → lifetime | at once                    | the lifetime price less the unused part |

/pro/manage/?plan=<id> (the extension's "Switch to …" and /pro/'s cards)
offers the switch and says what it means first.

- **Between subscriptions:** `POST /internal/manage/switch {"lid", "plan",
"locale"}` answers the address of Stripe's page that confirms it, in this
  store's portal configuration (503 `payments-unavailable` without
  `DEVTAB_STRIPE_PORTAL_CONFIGURATION`). Stripe shows the amount, takes the
  payment with its 3-D Secure, and schedules the shorter period; asking again
  while one is scheduled is fine. The webhook then moves the licence's plan.
  While a shorter period is scheduled, the subscription's schedule at Stripe
  names its price: the licence keeps that plan in `next_plan_id`,
  /pro/manage/ says when it starts, and the reminder of the yearly renewal is
  not sent.
- **To the lifetime plan:** the checkout charges a price made for this
  person: the lifetime price less the unused part of the period as of now
  (`payments/stripe/switch.rs`), kept in `app.checkouts.amount_minor`. The
  unused part counts what the period cost after discounts and refunds; a
  subscription that is overdue, unpaid or disputed has none. The price holds
  for 31 minutes, and a new checkout closes an earlier one. Once paid, the
  same licence becomes the lifetime one (its key and browsers stay) and a
  `cancel_subscription` job cancels the subscription, retried as any job: no
  refund, no further charge, and no "your subscription ended" mail. Whatever
  the old subscription's events still say changes nothing.
- **What cannot be refused:** a guest's address is known only once they have
  paid, and two open checkouts can both be paid. The second plan is then
  issued too, logged as a warning, and the owner's sale mail says so (its
  `note`).

### The trial

A trial without a card (D36): where `DEVTAB_TRIAL_DAYS` is set (7 to 14;
`serve` refuses any other value), a signed-in person starts one with
`POST /internal/trials {"locale"}` and gets its key once; `GET
/internal/plans` gives `trialDays` (null without a trial), and the site's
`/pro/trial/` starts it. Signed in only, so the address is confirmed.

- It is an ordinary licence of kind `trial`: the seats of
  `DEVTAB_TRIAL_PLAN`, a key, and its end in `paid_until`. The token reads it
  like a complimentary licence with an end (`paid` is the end, no `term`, so
  no payment grace; `renews: false`), so the extension activates, refreshes
  and expires it as any licence: past its end the token says `ended`,
  activation answers `licence-inactive`, connecting from the account skips
  it.
- Once per canonical inbox: `app.trial_inboxes` keeps the SHA-256 of
  `app.users.email_canonical` (never the address) and outlives the account,
  so another spelling of the same inbox, or a new account after deleting the
  old one, gets 409 `trial-used`. Someone who ever had a paid licence gets 409
  `trial-not-eligible`. Off: 403 `trial-off`.
- A purchase ends a running trial (its installations' next check says
  `ended`, and connecting from the account picks the paid licence).
- Its mails: `trial-started` at once, `trial-ending` the days of
  `DEVTAB_MAIL_TRIAL_REMIND_DAYS` before its end (3 and 1), `trial-ended` at
  its end; each is skipped if the trial is over or replaced by then.

### Mail

The API's own mails go through one interface (`api/src/mail/`, D37): a mail
of a kind, to an address, in a language, with the data its template needs.
Supabase Auth's mails (sign-in, password reset, the invite) stay Supabase's.

- **Queued, never sent inline.** What happens queues a `mail` job
  (`mail::queue`): the kind, the user or team member it goes to by id (never
  an address), the language and record ids, due when it should go, with a
  key that makes it once only (one mail per licence, kind and period, however
  many events ask).
- **Checked when due.** The worker reads the state again (`mail::compose`):
  a mail whose reason has gone is skipped (no trial reminder after a
  purchase, no "payment failed" once paid, no renewal reminder for a moved
  period or a cancelled subscription), the address is read now, and the data
  are built (`site_url`, `plans_url`, `connect_url`, `sign_in_url`,
  `manage_url`, `plan_name` in the mail's language, `key_hint`, `members`, `ends_on`,
  `days_left`). A provider's refusal gives the mail up at once; an outage
  retries it on the queue's schedule.
- **The kinds.** `trial-started`, `trial-ending`, `trial-ended` ("The
  trial"); `welcome` after a paid licence and `licence-added` for a guest
  buyer whose address had an account; `renewal-reminder`
  `DEVTAB_MAIL_RENEWAL_REMIND_DAYS` (7) before a yearly renewal;
  `payment-failed`, `subscription-cancelled` and `subscription-ended` when a
  subscription becomes overdue, stops renewing or ends; `team-invite` when an
  owner invites an address.
- **Providers**, chosen by `DEVTAB_MAIL`: unset or `none`, mail jobs wait in
  the queue and nothing else changes; `log` logs them (kind and language,
  never the address; refused in `prod`); `listmonk` sends them through
  listmonk's transactional API (`POST /api/tx`) with the template id of each
  kind and language (`DEVTAB_MAIL_LISTMONK_TEMPLATES`), HTTP basic auth with
  an API user and its token (a file), and the sender `DEVTAB_MAIL_FROM`. A
  kind without a template is refused when it is sent, and `serve` warns of
  the missing ones at start.
- **Who receives a listmonk mail.** listmonk's default mode sends only to
  its subscribers. With `DEVTAB_MAIL_LISTMONK_LIST_ID` the recipient first
  joins that (private) list, preconfirmed, and an existing subscriber is left
  as it is; without it the mail goes in `external` mode, which needs no
  subscriber but a listmonk that knows the mode (v6.2.0 does; v5.1.0 ignores
  it and refuses the address). Templates read only `{{ .Tx.Data.* }}`.
- **Templates.** `mail/listmonk/` holds a skeleton of every kind in each of
  the site's six languages (`<kind>.<locale>.html`, subjects in
  `templates.toml`; de, es, fr and pt-BR working translations of the English
  ones), whose texts await the owner, built into the binary. A link in a mail
  goes to the page in the mail's language (`plans::site_prefix`: `/pt-br/…`).
  `devtab-api admin mail templates` loads them into the instance ("The
  letters in the panel", below). A letter that names the companion's release
  writes `%COMPANION_VERSION%`, filled from `config/versions.json`
  (docs/server.md, "The versions"), never the number.
- **What a mail says of itself.** Three headers, the same for every
  recipient: `X-DevTab-Mail` (`welcome.en`), `X-DevTab-Mail-Version` (the
  release of the API that sent it) and `X-DevTab-Mail-Text` (the fingerprint
  of that letter's text in that release). And in its HTML's `<head>`, where no
  mail program shows it, the mark of the copy it was made of, with that
  copy's own release and fingerprint. The two fingerprints are the same when
  the letters were loaded after the release that changed them; when they
  differ, trust the mark for what the person read.
- **To the operator and the admins**, in English only: `owner-payment` on
  each sale and refund (queued, to `DEVTAB_MAIL_OWNER`), and
  `admin-uninstall-feedback`, the one kind that is not queued (next section).

#### The letters in the panel

The texts live twice: in `mail/listmonk/`, and in the listmonk instance that
sends them, where anybody with access can edit one. `devtab-api admin mail
templates` compares the two, by name (`DevTab.Dev: <kind> (<locale>)`), and
says of every letter (`api/src/mail/panel.rs`):

| The command says           | What it means                                                                   | `--apply`                      |
| -------------------------- | ------------------------------------------------------------------------------- | ------------------------------ |
| `up to date`               | our text, with its mark                                                         | nothing                        |
| `would update` / `updated` | nobody touched the copy, and our text has changed since                         | writes ours                    |
| `would mark` / `marked`    | our text, without its mark (loaded before there were marks)                     | writes the same text, marked   |
| `would create` / `created` | the panel has no such letter                                                    | creates it                     |
| `edited, kept`             | the copy is not the text we wrote: somebody edited it in the panel              | keeps it, unless `--overwrite` |
| `differs, kept`            | not our text, and no mark to say whether somebody edited it or ours has changed | keeps it, unless `--overwrite` |

Under a letter whose text differs stand the lines that do: `-` the panel's,
`+` ours. `--only <kind>.<locale>` (several: comma-separated) looks at and
writes these letters alone; `--overwrite` writes over the kept ones too, and
prints what it replaces. An edit worth keeping is copied into
`mail/listmonk/` first. When the panel has every letter, the command prints
`DEVTAB_MAIL_LISTMONK_TEMPLATES=…` for the deploy configuration, and names the
letters that setting sends with another template than the one of their name.

The mark is one line of the letter's `<head>`, made by the command and never
written by hand (`api/src/mail/mark.rs`):

```
<meta name="devtab-mail" content="welcome.en; version=0.1.0; text=1f2e3d4c5b6a7988">
```

`text` is the first 16 hexadecimal digits of the SHA-256 of the letter's key,
subject and body without the mark. The version is not in it: a new release
leaves an unchanged letter up to date, and its mark goes on naming the release
that wrote it. listmonk v6.2.0 keeps a template's body byte for byte and
passes the headers on (tried locally).

After an API release that changed a letter:

```sh
devtab-api admin mail templates           # what differs; changes nothing
devtab-api admin mail templates --apply
```

Whoever forgets is told: `serve` compares the letters once at its start and
warns in the log of those `--apply` would write (`stale`), those whose text in
the panel is not the one we wrote (`edited`), and those sent with another
template (`sent_with_another`).

### The feedback after removal

The page Chrome opens after the extension is removed, `/uninstalled/`, has a
form (docs/server.md, "The form after removal"); the browser posts it to
`POST /api/v1/forms/uninstall-feedback` (`api/src/http/forms.rs`), on the
public listener without the licence host's guard and without CORS: the site's
own origin, which the ingress routes to the API.

- **The questions** are data, `config/uninstall-feedback.json`, read by the
  API (`api/src/feedback.rs`) and the site: each question's id, whether it
  takes several answers, its English words and its answers' ids and English
  words, the comment's limit (5000 characters) and the address's (320), and
  the operating systems the page's address may name. The
  body has `reasons` and `comeback` (lists), `stage` and `usage` (one id
  each), `comment`, `email`, `version`, `os`, `locale` and `turnstile_token`, and
  no other field. Every question is optional; at least one choice or the
  comment must be given (an address or a version alone is no answer). An
  address must be one. A `version` that is not one to four numbers with dots
  is dropped, and so are an `os` the file does not name and a `locale` that is
  not one of the site's. The mail names the browser (Chrome, Edge or Firefox)
  from the user agent, and the system too when the body has no `os`, as from
  Firefox.
- **In order:** the client address's limit, `DEVTAB_RATE_FEEDBACK_PER_IP` (5)
  a minute, before the body is read (429 `rate-limited` with `Retry-After`);
  the body (400 `bad-request`); an answer (400 `no-answer`); Cloudflare
  Turnstile (`api/src/turnstile.rs`): no secret
  (`DEVTAB_TURNSTILE_SECRET_FILE`) or Cloudflare unreachable, 503
  `verification-unavailable`; no token, a refused one or one used in the last
  five minutes, 400 `verification-failed`; then the mails: no provider, no
  admin or none of their mails accepted, 502 `mail-unavailable`; else 204.
  The answers are checked before the token, so that a form without an answer
  keeps its token for the second try.
- **Turnstile** is checked on the server: `siteverify` with the token, the
  secret and the client address, two attempts of five seconds with one
  idempotency key (the second after an outage or a 5xx). A token is used
  once: those seen in the last five minutes are kept by their SHA-256 in the
  API's memory, like the rate limits (one instance; Cloudflare refuses a spent
  token itself, `timeout-or-duplicate`, so a second instance would lose only
  the shortcut); a token whose check could not be made is forgotten. A secret
  Cloudflare does not know (`invalid-input-secret`) is logged as an error and
  answered 503, the deployment's fault rather than the visitor's.
- **The admins' mail**, `admin-uninstall-feedback` (`api/src/mail/admins.rs`):
  one per admin (the members of listmonk's list
  `DEVTAB_MAIL_LISTMONK_ADMIN_LIST_ID`, read when the mail goes; not set, not
  readable or empty: `DEVTAB_MAIL_ADMINS`, else `DEVTAB_MAIL_OWNER`), all sent at
  once through the configured provider, in English. It is not queued: the
  queue keeps ids, never an address or a text, and the form must say whether
  it went. Subject `Uninstalled: <first reason> (+N more)`, or
  `Uninstalled: no reason given`; the body asks every question with its
  answers (`not given` when none), then the comment, the address, the
  version, the page's language, the request id, the client address, the
  browser (`User-Agent`) and the time. When the person left an address it is the mail's `Reply-To`
  (listmonk's `headers`); nothing is mailed to the person and they join no
  list. One admin's mail accepted is enough; a refusal is logged with the
  kind and the provider's reason.
- **Nothing is stored.** No table holds a feedback; the comment is in the
  mail only. The log has the request id (the request's span), how many admins
  were asked and how many mails accepted; never an answer, an address or the
  client address. The mail stays in the admins' mailboxes and in listmonk's
  own logs as long as they keep them (not set here).
- **The admins are configured addresses**, not a listmonk list: the
  interface is the provider's, and reading a list's members would need an API
  user that reads subscribers, one more call and one more way to fail. A list
  can be read later if the admins change often.

### Business events

A trial that starts or runs out, a sale, a renewal, a change of plan, a
cancellation, a failed payment and a refund each become one line on the
standard output, `BIZEVENT {json}` (`api/src/payments/biz.rs`), which Grafana
reads from the logs into the owner's chat and dashboard (the format and the
names: smblob-cluster's `docs/business-events.md`). It is a job of the queue,
`biz_event`, added in the transaction that makes it true. The line is written
bare, beside the JSON log: inside a JSON record its quotes are escaped and
Grafana's rule drops it. It says the plan and the licence's id, never the
buyer.

### Connecting the extension

The licence key stays the way in that always works; the usual way is the
extension's "Connect with your account" button. It opens `/pro/connect/`
(signed out: the sign-in page first, and back). The page's script asks the
extension, through `externally_connectable` (only the site the extension's
build names may talk to it, and no install warning), for its installation id;
`POST /auth/connect/` (the site's pages only, a signed-in person only) asks
`POST /internal/licences/connect` for an activation of the person's licence
for that installation: the same seat, secret and token as `POST /v1/activate`
with a key, the licence found by the account: the one this installation is
already on, else the longest-running usable one with a free seat (the person
never chooses; `no-licence`, or `seat-limit` when all are full). The page
hands the answer to the extension, which keeps it only when the token is
signed, active, for its own installation and the licence named. The
installation id comes from the extension, never from the address, so no other
site can make a page take a seat for an installation of its choosing.
`DEVTAB_EXTENSION_IDS` lists the extension builds the page talks to.

### Teams

A team plan (`min_members` in the plans file) is sold per member, on the site
only: `GET /v1/plans` leaves it out, so the extension's cards and contract stay
as they are; `GET /internal/plans` gives its `min_members`. The checkout takes
`members` (at least `min_members`, up to 1000) and lets the buyer change the
number on Stripe's page; later the owner changes it in Stripe's portal. The
licence keeps the number (`members`) and gets the plan's seats for each
member, and every subscription event brings both in line. A team plan's price
may be volume-tiered at Stripe (every member pays the step the whole team
reaches): `plans sync` keeps the steps, `GET /internal/plans` gives them as
`tiers`, and a tiered price on a personal plan is refused.

The buyer owns the team and is its first member. On
`/internal/licences/{lid}/members` they list, invite (`POST {"email"}`, up to
`members` − 1 addresses; `team-full` beyond, `not-a-team` for a personal
licence) and remove (`DELETE …/{email}`) members. An invited person signs in
with the address and connects from their account, as the owner does; the
browsers a member connected so are disconnected when they are removed. The
team's key works too, from the same seats.

### The internal API's types

The internal listener's routes and their bodies are described with `utoipa`
in the Rust code. `script/gen` writes that description,
`contract/internal-openapi.json` (`devtab-api openapi`), and the site's types
from it, `src/lib/api/schema.gen.ts` (`openapi-typescript`, a development
dependency of the site); both are committed and written by nothing else.
`script/gen --check`, in `script/check-all` and CI, fails when either is not
what the code gives. The site's API client (`src/lib/api/client.ts`) takes
its types from it; Prettier, ESLint and Tailwind skip the file.

### The contract with the extension

`contract/licence-v1/` is the machine-readable contract of the licence
endpoints: JSON Schemas of the request and answer bodies and of the token's
header and claims, `errors.json` (codes, HTTP statuses, which endpoint answers
which), the key list's schemas (`keys.response`, `keylist.header`,
`keylist.claims`), `production-roots.json` (the root public keys the
extension bakes; empty until the owner's ceremony) and
`server-vectors.json`: tokens this server signs, one per case of the issuing
rules and per revoke reason, plus broken ones, each with what the extension's
`verifyToken` and `evaluate` must say. They are signed by a test key made for
one run, whose public half is in the file and whose private half was never
stored. `cargo test --test contract` checks that every token verifies with
that public key and that its claims are what the code issues for its case;
after a change to the issuing rules,
`DEVTAB_WRITE_VECTORS=1 cargo test -p devtab-api --test contract server_vectors`
writes the file again with a new key. The same file has `roots`, a test
root made for the run, and `lists`: key lists it signed and broken ones,
each with the extension's outcome and the keys trusted at `now`; when the
extension's vectors carry `lists` too, `cargo test --test contract` runs
them through the Rust list check.

`contract/licence-v1/verifier/` and `extension-vectors.json` are byte copies
of the extension's side: its token check and state function
(`packages/licence/lib/{verify,state,base64url,types}.ts`), its test
vectors, and the contract's rules as code
(`scripts/mock-backend/contract.mjs`).
`script/contract-sync <path to a clone of the extension>` (or
`DEVTAB_EXTENSION_DIR=<path>`) refreshes them from the extension's newest
release (a tag `v1.2.3`; another one can be named after the path), records
it in `contract/extension-release` and their checksums in `SOURCES.sha256`;
nothing is imported from that repository otherwise. Only a release is
copied: what people run is what the server must keep to.
`pnpm test:contract` runs the backend's tokens and the extension's own
vectors through the copied check and state function, holds the issued claims
to the contract's issuing rules case by case, and the copies to their
checksums (`script/contract-sync --check` checks only the last). A checksum
says that nobody edited a copy, not that the extension still has the same
file, so the copies are also compared with the extension's repository on
GitHub: in `ci.yml` with the recorded release (`--check-release`), which
does not move, so that nothing the extension does later turns a pull request
here red; and once a day, in `released.yml`, with its newest release
(`--check-latest`), which fails when that one changed any of these files and
says what to run. The extension's modules import each other without file
extensions; the test resolves those with Node's own resolve hook
(`node:module`), so the copies stay as they are and no dependency is added.
`cargo test --test contract` runs the extension's vectors through the
server's check. The token's `term` and `renews` (a subscription's billing
period and whether it renews) are among the issued claims the vectors cover.

`contract/plans-v1/` is the contract of `GET /v1/plans`: the JSON Schema of
its answer, `server-catalogs.json` (answers this server builds from the
fixture catalogue `api/tests/fixtures/plans/three-plans.toml` and from
`config/plans.toml`, each with what the extension must make of it), and in
`reader/` byte copies of the extension's catalogue reader
(`extension/src/plans/{model,price}.ts`, `extension/src/shared/plansRecord.ts`),
which `script/contract-sync` copies with their checksums.
`pnpm test:contract` runs every answer through the extension's own
`parseCatalog`: a test or development build keeps every plan and drops none,
a production build drops the plans priced in XTS; the contract's
`catalogCheck` finds nothing the server should not have sent, and each answer
is within 32 KB. The reader uses TypeScript that Node's type stripping alone
does not take; the test's hooks (`node:module`) turn those copies into
JavaScript with Node's own `stripTypeScriptTypes`. After a change to the catalogue's format,
`DEVTAB_WRITE_VECTORS=1 cargo test -p devtab-api --test plans server_catalogs`
writes `server-catalogs.json` again.

### Requirements

- [rustup](https://rustup.rs); `rust-toolchain.toml` pins Rust 1.94.1 with
  rustfmt and clippy, and rustup installs it on first use.
- Docker, for the local Supabase stack.
- The [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started)
  2.54.11, the release CI pins (a package manager or a release binary, as
  its documentation says). The scripts run it with `SUPABASE_TELEMETRY_DISABLED=1`
  and `DO_NOT_TRACK=1`; this release collects no usage data, later ones read
  those variables.
- `psql` (from any Postgres 15 or newer client), with which `script/db-up`
  gives the API role its local password.
- cargo-deny: `cargo install cargo-deny --locked`.
- sqlx-cli 0.9.0, the release of the sqlx crate: `script/sqlx-prepare`
  installs it into the ignored `.state/tools/` on first use and leaves any
  other installed release alone.

### Commands

| Command                             | What it does                                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `script/db-up`                      | Starts the local Supabase Postgres alone (port 54330, database `postgres`) and prints the URLs                                             |
| `script/db-migrate`                 | Applies the migrations in `supabase/migrations/` that the local database does not have yet                                                 |
| `script/db-reset`                   | Recreates the local database and applies every migration from zero                                                                         |
| `script/api-dev`                    | Runs the API against the local database as `devtab_api`, signing with a local test key                                                     |
| `script/auth-up`                    | Starts the local stack for sign-in: Postgres, Auth, the gateway on 54332 and the mail catcher on 54334                                     |
| `script/site-server`                | Runs the built site's server on 127.0.0.1:4321 with the API and, when the stack runs, sign-in                                              |
| `node script/e2e-sign-in.ts`        | Signs in end to end against the running stack, API and site: the code and the link of a real local mail                                    |
| `script/local-stack`                | API + site with the site at http://127.0.0.1:4321 and Stripe's sandbox: the whole purchase loop on this machine                            |
| `node script/e2e-local-loop.mjs`    | That loop in Playwright with the local-licence extension build: buy, connect, manage, trial                                                |
| `script/sqlx-prepare`               | Writes the queries' offline data, `.sqlx/`, from the local database (`--check` compares)                                                   |
| `script/contract-sync <path>`       | Copies the extension's side of the contracts from its newest release (`--check`, `--check-release`, `--check-latest` compare)              |
| `script/gen`                        | Writes `contract/internal-openapi.json` and `src/lib/api/schema.gen.ts` (`--check` compares)                                               |
| `pnpm test:contract`                | The contract tests on the extension's side: tokens and catalogues through the copied modules                                               |
| `script/api-check`                  | fmt, clippy with `-D warnings`, the tests (with the database), the `.sqlx/` check, `cargo deny`                                            |
| `script/check-migrations`           | Fails when a migration of `origin/main` (or another base) was edited, renamed or deleted                                                   |
| `script/lint-sql` (`pnpm lint:sql`) | The migrations' style (sqruff) and safety on a live database (squawk); `--fix` (`pnpm format:sql`) rewrites the style                      |
| `script/check-all`                  | `pnpm check`, `script/gen --check`, `pnpm test:contract`, `script/check-migrations`, `script/lint-sql`, `script/api-check`: what CI checks |

```bash
script/db-up
script/api-dev                       # in another terminal:
curl -fsS localhost:8080/api/readyz  # {"status":"ok"}
```

On its first start the CLI creates the database and applies every migration;
`script/db-up` then gives `devtab_api` a password generated on this machine
into the ignored `.state/devtab_api.password`, and `script/api-dev` reads it
from there. Nothing secret is in the repository: the scripts read the
database's URL from `supabase status -o env`. `script/db-migrate` and
`script/db-reset` set the password again, since a reset creates the role
anew.

`DEVTAB_PUBLIC_ADDR`, `DEVTAB_INTERNAL_ADDR` move the listeners (for example
when 8080 or 8081 is taken); `devtab-api healthcheck` reads the same
`DEVTAB_PUBLIC_ADDR`. The database tests (`api/tests/db.rs`, `v1.rs`,
`admin.rs`, `jobs.rs`, `plans.rs`, and those of `auth.rs` that need people)
run when `DEVTAB_TEST_DATABASE_URL` names a database
with the migrations applied; `script/api-check` points it at the local one,
plain `cargo test` skips them with a note. They act as the API role and
remove what they create.

Stop the stack with `supabase stop`; its data stays in Docker volumes
(`supabase stop --no-backup` deletes them). The local stack uses ports
54330-54337, away from the CLI's defaults, so it runs next to another
Supabase project's stack. The CLI publishes them on every interface of the
machine, not only the loopback address, and the owner's password is the
CLI's well-known default: keep the machine's firewall on.

`script/db-up` starts Postgres alone, which is all the API's checks need.
`script/auth-up` adds what sign-in needs: Auth, the gateway and the mail
catcher (not Studio, the Data API or the other services). Auth allows
e-mail sign-in by link or one-time code and by password (a new address
confirmed by its mail first), with its mails `supabase/templates/sign_in.html`
and `recovery.html`; Google is configured but off unless the environment
turns it on (above, "What a deployment sets in Supabase"); no captcha. It signs access tokens with an ES256 key of this machine:
`supabase/config.toml` names `.state/supabase/signing-keys.json`, which
`script/lib/supabase.sh` makes on first use (`supabase gen signing-key`,
mode 600; the CLI refuses to start without the file) and which is never
committed; Auth publishes its public half in the JWKS. Run the CLI through
the scripts, or make that file first, on a fresh clone.

Nobody runs `supabase login`, `supabase link`, `supabase db push` or any
other command that talks to a hosted project by hand. The hosted database
gets its migrations one way only, automatically (owner, 2026-12-10): the
cluster runs the migrations image before each rollout of the API (below,
"Migrations on the hosted database").

Dependencies come from crates.io only (`deny.toml`), at versions published at
least two weeks before they are locked, transitive ones included: after
`cargo update`, check the new versions' dates and step back a patch where
needed (`cargo update -p <crate> --precise <version>`).

### Administration

`devtab-api admin …` on the server (in development: `cargo run -p devtab-api --
admin …` with `DEVTAB_DATABASE_URL` set, or the built binary). Every change is
recorded in `app.admin_audit` with the machine's user name, in the same
transaction; keys are printed once and never stored.

| Command                                                                        | What it does                                                                                                                            |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `licence comp --plan <id> [--user <e-mail>] [--until <date>] [--note "…"]`     | Issues a licence free of charge (to an account or to nobody); prints its key                                                            |
| `licence show <lid \| e-mail>`                                                 | A licence, or an account's licences: installations, recent admin actions                                                                |
| `licence block <lid> --reason "…"`                                             | Blocks the key; installations get `revoked: key-blocked` at their next check                                                            |
| `licence revoke <lid> --refund`                                                | Records a refund the provider did not report: `revoked: refund`                                                                         |
| `licence rotate-key <lid>`                                                     | A new key, printed once; installations activated with the old one keep working                                                          |
| `user block <e-mail>`, `user unblock <e-mail>`                                 | `app.users.status`; licences are not touched                                                                                            |
| `installation release <id>`                                                    | Frees a seat; that installation's next check gets `revoked: deactivated`                                                                |
| `plans sync [--file config/plans.toml] [--yes]`                                | Makes the catalogue the file's: plans, texts, prices read from the provider; prints the changes, asks first                             |
| `keys generate --kid <p1, p2, …> --out <file>`, `keys generate --test --out …` | An ES256 key pair: the private key into a new file, the public entry `{kid, jwk}` printed (`--entry-out <file>`: also into a file)      |
| `keys check`                                                                   | The server's key and key list against the trusted roots, as `serve` checks them                                                         |
| `keys draft [--plan config/key-plan.json] [--days 365] --out <file>`           | The payload of a new key list from a plan, issued now, checked by every rule, for `script/licence-root sign`                            |
| `keys show [<list file>]`                                                      | A key list (default `DEVTAB_KEY_LIST_FILE`) verified against the trusted roots: kids, status, `notAfter`, issued, expires               |
| `stripe check [--file config/plans.toml]`                                      | Stripe's settings and secrets as `serve` checks them; every Stripe price of the file found at Stripe; changes nothing                   |
| `mail templates [--apply] [--overwrite] [--only <kind>.<locale>,…]`            | How each letter in listmonk stands to ours; `--apply` writes what needs it and keeps what was edited there ("The letters in the panel") |

`devtab-api openapi` prints the internal listener's OpenAPI document (what
`script/gen` writes); it needs neither the database nor any setting.

`serve --emergency-key` also lets a key the list names `standby` sign, for
the day the current key leaks and the standby key takes over before a new
list is signed; it is logged and recorded in `app.admin_audit`.

`script/licence-root` (`init`, `sign`, `verify`) is the offline tool of the
root keys: a separate binary that needs no database, no network and no
setting of the API, and never runs as part of it.

### Queries and `.sqlx/`

Queries are `sqlx::query!`, checked against the schema when they compile.
Builds use the committed offline data in `.sqlx/` (`SQLX_OFFLINE=true` in
`script/api-check`, CI and later the image); with a database at hand,
`DATABASE_URL` makes the macros ask it instead. After changing a query or a
migration: `script/db-migrate`, then `script/sqlx-prepare`, and commit
`.sqlx/` with the change. `script/api-check` and CI fail when `.sqlx/` is out
of date.

### Migrations

`supabase/migrations/<timestamp>_<name>.sql`, applied in order by the
Supabase CLI and recorded in the database; `supabase migration new <name>`
creates the next file. They only go forward: an applied migration is never
edited or deleted. The CLI records a migration by its version alone and would
not notice an edited one, so `script/check-migrations [<base>]` (in
`script/check-all` and CI) fails when a file that the base (`origin/main`;
in CI the pull request's target or the commit before a push to `main`)
already has was edited, renamed or deleted, or when a new file does not sort
after the base's last one; uncommitted files count. Every object a migration
creates in `app` gets row level security, and nothing in `app` is granted to
the Data API's roles. So far:
the schema and the API role; `app.users` with its trigger on `auth.users` and
the two lookups by e-mail address; `app.plans`; licences, installations,
customers, the job queue and the admin record; the plans' texts and prices and
`app.settings` (the catalogue's version); purchases, provider events and keys
to reveal; team plans and members; guest checkouts (no user until paid, the
browser's secret's hash, the buyer) and each user's canonical inbox; the
mail jobs' keys, licences' languages and team members' ids; trials and the
inboxes that had one.

**Lint.** `script/lint-sql` (in `script/check-all` and CI's `sql` job) runs
two pinned Rust binaries that `script/sql-tools` downloads into the ignored
`.state/bin/`, checksums verified, no Python: sqruff checks the style
(`.sqruff`: the rules of voxwrite-web's SQLFluff setup — keywords and
literals upper case, identifiers and functions lower case, lines up to 240)
and squawk checks every migration after the baseline for operations that lock
or rewrite tables on a live database (`.squawk.toml`; the baseline is the 13
files written before the first hosted apply, which build the schema from
nothing). `script/lint-sql --fix` rewrites the style of files not yet applied
anywhere. Those 13 files were reformatted once on 2026-12-10, before any
hosted database had them; `script/check-migrations` lets through an edit that
changes only letter case and whitespace outside strings, and the schema they
build was compared byte for byte (`pg_dump -s -n app`) before and after.

### Migrations on the hosted database

`Dockerfile.migrations` makes `ghcr.io/giglabocom/devtab-dev-migrations`:
`supabase/migrations/`, the Supabase CLI (the release CI uses, checksum
verified), psql and `deploy/migrate.sh`. `.github/workflows/migrations-image.yml`
publishes it from the API's version tags (`api-v1.2.3` → `1.2.3`), so the
API and its schema share a tag. In the cluster it runs as a Job before the
API's Deployment on every sync (smblob-cluster,
`kubernetes/apps/devtab-dev/migrate-job.yaml`): `supabase db push --db-url
… --include-all` as the owner applies what the database lacks and records it
as the CLI does locally, then `alter role devtab_api password` with the
password of the API's own URL, so the role and the API's secret never
disagree and nobody sets the password by hand. Both URLs come from sealed
secrets (`devtab-db-migrate`: `DEVTAB_MIGRATION_DATABASE_URL`, the owner
through the session pooler, port 5432; `devtab-api-db`: the API's URL);
neither is printed. A failing Job fails the sync and the old API keeps
running.

### Configuration

| Variable                                  | Default                                              | Note                                                                  |
| ----------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------- |
| `DEVTAB_ENV`                              | `dev`                                                | `dev`, `staging` or `prod`                                            |
| `DEVTAB_PUBLIC_ADDR`                      | `0.0.0.0:8080`                                       |                                                                       |
| `DEVTAB_INTERNAL_ADDR`                    | `127.0.0.1:8081` in `dev`, `0.0.0.0:8081` otherwise  |                                                                       |
| `DEVTAB_DATABASE_URL`                     | none: required (`script/api-dev` sets the local one) | `postgres://` or `postgresql://`                                      |
| `DEVTAB_DB_MAX_CONNECTIONS`               | `10`                                                 | greater than 0                                                        |
| `DEVTAB_LOG`                              | `info`                                               | `tracing` directives                                                  |
| `DEVTAB_SIGNING_KEY_FILE`                 | none: `serve` needs it (`script/api-dev`: test key)  | the private key, PKCS#8 PEM                                           |
| `DEVTAB_SIGNING_KID`                      | none: `serve` needs it (`script/api-dev`: test key)  | its id: the key list's current key                                    |
| `DEVTAB_KEY_LIST_FILE`                    | none: `serve` needs it (`script/api-dev`: test list) | the key list signed by a root (compact JWS), served at `/v1/keys`     |
| `DEVTAB_DEV_ROOT_KEYS_FILE`               | none (`script/api-dev`: `.state/signing/`)           | `dev` only: a developer's test root public keys; refused otherwise    |
| `DEVTAB_LICENCE_HOST`                     | none: any host in `dev`; required otherwise          | `/v1/*` answers 404 on any other `Host`                               |
| `DEVTAB_EXTENSION_ORIGINS`                | none in `dev`; required otherwise                    | `chrome-extension://<id>`, comma-separated: CORS of `/v1/*`           |
| `DEVTAB_MAINTENANCE_UNTIL`                | none                                                 | RFC 3339; until then `/v1/*` answers 503 with `Retry-After`           |
| `DEVTAB_TOKEN_CHECK_DAYS`                 | `7`                                                  | `chk`                                                                 |
| `DEVTAB_TOKEN_WINDOW_DAYS`                | `30`                                                 | `exp`                                                                 |
| `DEVTAB_TOKEN_WARN_DAYS`                  | `7`                                                  | `warn` before `exp`                                                   |
| `DEVTAB_TOKEN_DUNNING_DAYS`               | `14`                                                 | a subscription's grace after its paid period                          |
| `DEVTAB_RELEASE_AFTER_DAYS`               | `60`                                                 | an installation not seen for this long loses its seat                 |
| `DEVTAB_ACTIVATION_CHURN`                 | `3`                                                  | new activations in 30 days, per seat                                  |
| `DEVTAB_RATE_ACTIVATE_PER_IP`             | `30`                                                 | requests an hour, by client address                                   |
| `DEVTAB_RATE_ACTIVATE_PER_KEY`            | `10`                                                 | requests an hour, by key                                              |
| `DEVTAB_RATE_REFRESH_PER_IP`              | `60`                                                 | requests an hour, by client address                                   |
| `DEVTAB_RATE_REFRESH_PER_INSTALLATION`    | `6`                                                  | requests an hour, by licence and installation                         |
| `DEVTAB_RATE_DEACTIVATE_PER_INSTALLATION` | `10`                                                 | requests an hour, by licence and installation                         |
| `DEVTAB_RATE_PLANS_PER_IP`                | `60`                                                 | `GET /v1/plans`: requests a minute, by client address                 |
| `DEVTAB_RATE_FEEDBACK_PER_IP`             | `5`                                                  | the form after removal: requests a minute, by client address          |
| `DEVTAB_SITE_URL`                         | `https://web.example.invalid` in `dev`               | `https://<host>`; `http://127.0.0.1:<port>` only in a sandbox         |
| `DEVTAB_PAYMENTS`                         | `fake` in `dev`; none otherwise                      | `fake` or `stripe`: whose prices are served; `fake` refused in `prod` |
| `DEVTAB_PAYMENTS_ENV`                     | none: required with `stripe`                         | `sandbox` or `live`; `prod` takes `live` only                         |
| `DEVTAB_PAYMENTS_API_KEY_FILE`            | none: required with `stripe`                         | the file of a restricted key of that mode, `rk_test_…`/`rk_live_…`    |
| `DEVTAB_PAYMENTS_WEBHOOK_SECRET_FILE`     | none: `serve` needs it with `stripe`                 | the file of the webhook destination's secret, `whsec_…`               |
| `DEVTAB_STRIPE_MANAGED_PAYMENTS`          | `true`                                               | Stripe sells as merchant of record                                    |
| `DEVTAB_STRIPE_AUTOMATIC_TAX`             | `false`                                              | Stripe Tax; only with Managed Payments off                            |
| `DEVTAB_STRIPE_CHECKOUT_UI`               | `hosted`                                             | `hosted` (Stripe's page) or `embedded` (Stripe's form on the site)    |
| `DEVTAB_STRIPE_PUBLISHABLE_KEY`           | none: required with `embedded`                       | `pk_test_…`/`pk_live_…` of the mode; public                           |
| `DEVTAB_STRIPE_API_VERSION`               | `2026-11-18.endive`                                  | not older than `2026-09-30.endive`; the webhook destination's too     |
| `DEVTAB_STRIPE_API_URL`                   | `https://api.stripe.com`                             | `https://<host>[:port]`; `http` to the loopback address in `dev` only |
| `DEVTAB_STRIPE_TIMEOUT`                   | `8`                                                  | seconds per attempt of a request, 1 to 60                             |
| `DEVTAB_STRIPE_WEBHOOK_TOLERANCE`         | `300`                                                | seconds a webhook's signature stays valid, 60 to 600                  |
| `DEVTAB_STRIPE_STORE`                     | `devtab`                                             | `metadata.store_id` on a shared account; others' events are skipped   |
| `DEVTAB_STRIPE_PORTAL_CONFIGURATION`      | none: no switching between subscriptions             | `bpc_…`, this store's portal (`admin stripe portal`)                  |
| `DEVTAB_STRIPE_PROMOTION_CODES`           | `true`                                               | a promotion code field on Stripe's page; `?promo=` applies one        |
| `DEVTAB_PLANS_MAX_AGE`                    | `86400`                                              | `maxAge` of `GET /v1/plans`, 3600 to 604800 seconds                   |
| `DEVTAB_SUPABASE_URL`                     | none in `dev`; required otherwise                    | the project (`script/api-dev`: http://127.0.0.1:54332): JWKS          |
| `DEVTAB_JWT_ISSUER`                       | `<DEVTAB_SUPABASE_URL>/auth/v1`                      | the access tokens' `iss`                                              |
| `DEVTAB_GUEST_CHECKOUT`                   | `false`                                              | `true`: a checkout may start without an account                       |
| `DEVTAB_SUPABASE_SECRET_KEY_FILE`         | none: guest checkouts refused without it             | the file of the project's secret key (`sb_secret_…`): invites buyers  |
| `DEVTAB_SUPABASE_AUTH_URL`                | `<DEVTAB_SUPABASE_URL>/auth/v1`                      | Supabase Auth as the API reaches it, ending in `/auth/v1`             |
| `DEVTAB_TRIAL_DAYS`                       | none: no trial                                       | 7 to 14: the trial without a card; any other value is refused         |
| `DEVTAB_TRIAL_PLAN`                       | none: required with the days                         | the plan whose seats a trial gives                                    |
| `DEVTAB_MAIL`                             | `none`: mail jobs wait                               | `none`, `log` (not in `prod`) or `listmonk`                           |
| `DEVTAB_MAIL_FROM`                        | the provider's default                               | the sender, `Name <address>`                                          |
| `DEVTAB_MAIL_LISTMONK_URL`                | none: required with `listmonk`                       | `https://<host>[:port]`; `http` to the loopback address in `dev` only |
| `DEVTAB_MAIL_LISTMONK_API_USER`           | none: required with `listmonk`                       | the API user                                                          |
| `DEVTAB_MAIL_LISTMONK_API_TOKEN_FILE`     | none: required with `listmonk`                       | the file of its token                                                 |
| `DEVTAB_MAIL_LISTMONK_TEMPLATES`          | none: every mail refused                             | `<kind>.<locale>=<id>,…`, as `admin mail templates --apply` prints    |
| `DEVTAB_MAIL_LISTMONK_LIST_ID`            | none: `external` mode                                | the list recipients join first                                        |
| `DEVTAB_MAIL_LISTMONK_ADMIN_LIST_ID`      | none: `DEVTAB_MAIL_ADMINS`, `DEVTAB_MAIL_OWNER`      | the list whose members are the admins (role `subscribers:get`)        |
| `DEVTAB_MAIL_TRIAL_REMIND_DAYS`           | `3,1`                                                | days before a trial's end, each fewer than the trial's days           |
| `DEVTAB_MAIL_RENEWAL_REMIND_DAYS`         | `7`                                                  | days before a yearly renewal, 1 to 60                                 |
| `DEVTAB_MAIL_OWNER`                       | none: no mails about sales                           | the operator's address: a mail on each sale and refund (English)      |
| `DEVTAB_MAIL_ADMINS`                      | `DEVTAB_MAIL_OWNER`; neither: the form answers 502   | the admins, comma-separated: the form after removal (English)         |
| `DEVTAB_TURNSTILE_SECRET_FILE`            | none: the form after removal answers 503             | the file of Cloudflare Turnstile's secret key                         |
| `DEVTAB_TURNSTILE_API_URL`                | `https://challenges.cloudflare.com`                  | `https://<host>[:port]`; `http` to the loopback address in `dev` only |

Logs are compact lines in `dev` and JSON lines in `staging` and `prod`. They
carry a licence id and the first four characters of an installation id;
never a key, a secret, a token, an e-mail address or a client address. The
client address (the last `X-Forwarded-For` entry, else the peer) lives only
in the rate limiters' memory.

### The API's image

`api/Dockerfile` builds `devtab-api` (release, `SQLX_OFFLINE`, queries
from `.sqlx/`) into `gcr.io/distroless/cc-debian12:nonroot`: no shell,
UID/GID 65532, `ENTRYPOINT devtab-api`, `CMD serve`, ports 8080 (public)
and 8081 (internal), working directory `/app` with `config/plans.toml` and
`config/key-plan.json` (the defaults of `admin plans …` and `admin keys …`).
`.github/workflows/api-image.yml` publishes it as
`ghcr.io/giglabocom/devtab-dev-api`, linux/arm64 only, on a native arm
runner, with OCI labels, provenance and an SBOM, **only from an API version
tag** — its own prefix, apart from the site's `v*`:

```sh
git tag -a api-v0.1.0 -m "API v0.1.0" && git push origin api-v0.1.0
```

It first scans the history for secrets and runs `cargo fmt` and `clippy`
(the tests with the database are `ci.yml`'s: tag a commit whose ci passed).
Every pull request and every push to `main` builds the same image, for the
same platform, without publishing it, and starts its binary (`ci.yml`, job
`api-image`): a file `api/Dockerfile` does not copy shows there. That job
keeps the layer of the compiled crates in GitHub's cache; the published image
does not use it.

The image is tagged `0.1.0`, `0.1`, `0`, `latest` and `sha-<commit>`, and the
binary is told the same number and commit (build arguments
`DEVTAB_BUILD_VERSION` and `DEVTAB_BUILD_SHA`; `devtab-api version`, the
`api started` line, the letters; `dev` in any other build): the tag is the one
place of the release's number. When the release changed a letter, load it
("The letters in the panel"). The package's visibility is set public once,
after its first publish, as for the site. Nothing is baked in but the binary
and those two files: settings are `DEVTAB_*` variables and secrets are files
(`*_FILE`), both the deployment's ([Configuration](#configuration)).

To try it locally:

```sh
docker build --platform linux/arm64 -f api/Dockerfile -t devtab-api .
docker run --rm devtab-api --help
```

### Layout

```
Cargo.toml, Cargo.lock    the Rust workspace, its lints and the release profile
rust-toolchain.toml       the pinned Rust toolchain
clippy.toml, deny.toml    clippy thresholds; licences, advisories and sources of dependencies
api/src/main.rs           the binary: serve, admin, healthcheck, version
api/src/config.rs         DEVTAB_* configuration, every problem reported at once
api/src/versions.rs       the versions the API names: its release (the tag), the companion's (config/versions.json)
api/src/clock.rs          the time decisions depend on, movable in tests
api/src/http/             routers, middleware, the error shape, /v1/*, the plans, the internal listener and its
                          OpenAPI description, CORS, rate limits, health checks
api/src/licence/          keys, secrets, the token and its signing, activation, refresh, seats
api/src/plans/            the plans file, its sync, currencies, the catalogue the endpoints answer
api/src/auth/             signed-in people: access tokens against the JWKS, the CurrentUser extractor
api/src/accounts.rs       Supabase Auth's admin API (inviting a guest purchase's buyer), the canonical inbox
api/src/trial.rs          the trial without a card
api/src/mail/             the mails: kinds, the queue, composing a due mail, the admins' mails sent at once, the
                          providers (listmonk, log), templates, their marks and how the panel's copies stand to them
api/src/feedback.rs       the form after the extension is removed: its questions, a body's check, the admins' mail
api/src/turnstile.rs      Cloudflare Turnstile checked on the server, the tokens seen
api/src/payments/         the payment provider's interface, the fake provider and Stripe (settings' secrets, REST
                          client, prices, checkout, portal, webhook signatures)
api/src/store/            the Postgres pool and the queries, a module for each of the tables
api/src/jobs/             the queue's worker (process_event, retries) and the scheduler with its task under an
                          advisory lock
api/src/admin.rs          the admin commands
api/tests/                HTTP, database, /v1/*, plans, sign-in, admin, scheduler, start-up and contract tests;
                          fixtures/plans/ (a test catalogue)
.sqlx/                    the queries' offline data (script/sqlx-prepare)
config/                   root-keys.json (the trusted root public keys), key-plan.json (the next key list's plan),
                          plans.toml (the plans' catalogue),
                          plans.stripe.example.toml (the shape of a deployment's plans file with Stripe prices),
                          uninstall-feedback.json (the form after removal: its questions and answers),
                          versions.json (the companion's release, shared with the site)
deploy/                   api.env.example and web.env.example: every setting, the defaults commented out
contract/licence-v1/      the licence contract: schemas, errors, vectors, the copied verifier, its test
contract/plans-v1/        the plans contract: the answer's schema, server catalogues, the copied reader, its test
contract/extension-release  the extension's release the two contracts' copies are from
contract/internal-openapi.json  the internal listener's OpenAPI document (script/gen)
supabase/config.toml      the local Supabase stack: ports, the Data API, Auth
mail/listmonk/            the API's mail templates for listmonk, a skeleton of every kind in the site's six languages
supabase/templates/       Auth's mails: sign-in or confirmation, password reset (link and code), the invite of a guest
                          purchase (the site's six languages)
supabase/migrations/      SQL migrations, forward only
script/                   db-up, db-migrate, db-reset, auth-up, api-dev, licence-root, site-server, api-check, check-all,
                          check-migrations, sqlx-prepare, contract-sync, gen, e2e-sign-in.ts, layout-check.ts,
                          auth-mails.ts (a hosted project's Auth mails against ours);
                          lib/supabase.sh
.github/workflows/ci.yml  CI: secret scan, the site and the contract tests, the contracts' copies against the
                          extension's release, the migrations check, the API and the generated files, sign-in end to
                          end, the images (built, not published)
.github/workflows/released.yml  once a day: the companion's latest release against config/versions.json, the
                          contracts' copies against the extension's newest release
```
