# Grafana: the hero's variants and the site's own events

`devtab-site-hero.json` is a Grafana dashboard over the site's own events
(docs/pages.md, "Hero experiments and the site's own events"): the lines the
site's server writes for `POST /e/`, marked `"evt":"devtab_site"`, which the
cluster's log collector takes from the site pod's output to VictoriaLogs.
`make-dashboard.py` writes it; change the script, not the JSON, and run

```bash
python3 ops/grafana/make-dashboard.py ops/grafana/devtab-site-hero.json
pnpm exec prettier --write ops/grafana
```

after adding a variant (its `VARIANTS` list mirrors `heroVariants` in
`src/lib/heroExperiment.ts`), an event or a field.

## Import

1. Grafana → Dashboards → New → Import → upload `devtab-site-hero.json`.
2. Keep the uid `devtab-site-hero` (a second import replaces the first).
3. After the import, pick the data source in the **Logs** variable at the
   top: the VictoriaLogs data source that sees every source (type
   `victoriametrics-logs-datasource`; the dashboard's default is the one
   named `VictoriaLogs`, uid `vmlogs`). A per-source "lens" such as
   `Logs - hetzner-k8s` works too.
4. Save the dashboard with that choice as its default.

It needs the VictoriaLogs data source plugin
(`victoriametrics-logs-datasource`) and VictoriaLogs v1.24 or later
(`extract_regexp`, `unpack_json`, `stats … if (…)`, `math`).

## The variables

| Variable  | Default                         | What it does                                                                                     |
| --------- | ------------------------------- | ------------------------------------------------------------------------------------------------ |
| Logs      | `VictoriaLogs`                  | the data source                                                                                  |
| Stream    | `{namespace="site-devtab-dev"}` | the stream filter of the site pod's logs; change it if the namespace changes                     |
| Variant   | All                             | the hero's variants; `none`: a visitor never shown one (other languages, no script)              |
| Language  | All                             | the page's language                                                                              |
| Device    | All                             | desktop, phone, tablet                                                                           |
| Leave out | `-utm_source:=test`             | a LogsQL filter added to every panel: the owner's and the tests' own visits; empty it to see all |

Every query starts the same way. Each log line is the container runtime's
line (`<time> stdout F <json>`), so the JSON is cut out first:

```
{namespace="site-devtab-dev"} "devtab_site"
  | extract_regexp "(?P<ev>[{].*[}])" | unpack_json from ev
  | filter evt:=devtab_site v:in($variant) lang:in($lang) device:in($device) -utm_source:=test
```

## The panels

- **Variants**: home views, store clicks, click-through (clicks per 100 home
  views), events; the main table by variant (views, clicks, CTR, the hero
  button's own clicks and CTR); home views and store clicks per day by
  variant; store clicks by place (`utm_medium` of the store link) and
  variant; store clicks by page.
- **Behaviour on the home page**: scroll depth (25/50/75/100 %), sections
  reached, the film (play, half, end), tool links pressed, each per 100 home
  views by variant.
- **Removals**: how often the page after removal was opened, by browser and
  operating system, and per day by browser. Not every removal: the person may
  close the page before it loads, or have no network. `-`: an event from
  before the site named the browser.
- **Audience**: by campaign (`utm_source`, `utm_medium`, `utm_campaign`,
  `utm_content`), referring sites, country, language, device; events per
  day by kind; the raw lines.

Tables come from the `stats` query type: each stat is a series with its name
in `__name__`, which the panels' transformations ("Labels to fields" on
`__name__`, "Merge", "Organize") turn into columns. The dashboard was tried
on Grafana 13.0.1 with the plugin and VictoriaLogs v1.24.0, on synthetic
lines pushed as the collector pushes them.

## Reading it

Installs are not here: they are in the Chrome Web Store's developer
dashboard (Analytics → acquisition by UTM), where `utm_campaign` is the
variant and `utm_medium` the button's place. Decide by installs per
variant there, and use this dashboard for the why: clicks per view, how far
each variant is read. With a small audience run two variants at a time and
wait for about a hundred store clicks per variant before reading a
difference.
