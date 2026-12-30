# Writes ops/grafana/devtab-site-hero.json: the site's own events (src/lib/events.ts) in VictoriaLogs.
# python3 ops/grafana/make-dashboard.py ops/grafana/devtab-site-hero.json
import json, sys
DS = {"type": "victoriametrics-logs-datasource", "uid": "${ds}"}
VARIANTS = ['projects-git-terminal', 'projects', 'inside', 'actions', 'agent', 'none']
BASE = ('$selector "devtab_site" | extract_regexp "(?P<ev>[{].*[}])" | unpack_json from ev'
        ' | filter evt:=devtab_site v:in($variant) lang:in($lang) device:in($device) $exclude')
HOME = 'path:="/"'
panels = []
y = 0
pid = 0

def nid():
    global pid
    pid += 1
    return pid

def target(expr, qtype="stats", **extra):
    t = {"refId": "A", "datasource": DS, "editorMode": "code", "expr": f"{BASE} | {expr}", "queryType": qtype}
    t.update(extra)
    return t

def row(title):
    global y
    panels.append({"id": nid(), "type": "row", "title": title, "collapsed": False, "gridPos": {"h": 1, "w": 24, "x": 0, "y": y}, "panels": []})
    y += 1

def table(title, expr, x, w, h, desc, order=None, sort=None, percent=()):
    overrides = [{"matcher": {"id": "byName", "options": name}, "properties": [{"id": "unit", "value": "percent"}, {"id": "decimals", "value": 1}]} for name in percent]
    p = {"id": nid(), "type": "table", "title": title, "description": desc, "datasource": DS,
         "gridPos": {"h": h, "w": w, "x": x, "y": y},
         "targets": [target(expr)],
         # Each stat comes as a series of its own, its name in __name__: one column per stat, one row per group.
         "transformations": [
             {"id": "labelsToFields", "options": {"mode": "columns", "valueLabel": "__name__"}},
             {"id": "merge", "options": {}},
             {"id": "organize", "options": {"excludeByName": {"Time": True}, "indexByName": {n: i for i, n in enumerate(order or [])}}},
         ],
         "fieldConfig": {"defaults": {"custom": {"align": "auto"}}, "overrides": overrides},
         "options": {"showHeader": True, "cellHeight": "sm", "sortBy": [{"displayName": sort, "desc": True}] if sort else []}}
    panels.append(p)

def stat(title, expr, x, w, desc, unit="short"):
    panels.append({"id": nid(), "type": "stat", "title": title, "description": desc, "datasource": DS,
                   "gridPos": {"h": 4, "w": w, "x": x, "y": y}, "targets": [target(expr)],
                   "fieldConfig": {"defaults": {"unit": unit, "decimals": 1 if unit == "percent" else 0, "displayName": title}},
                   "options": {"reduceOptions": {"calcs": ["lastNotNull"], "fields": "", "values": False}, "colorMode": "none", "graphMode": "none", "textMode": "value"}})

def daily(title, expr, x, w, h, desc, legend):
    panels.append({"id": nid(), "type": "timeseries", "title": title, "description": desc, "datasource": DS,
                   "gridPos": {"h": h, "w": w, "x": x, "y": y}, "interval": "1d",
                   "targets": [target(expr, "statsRange", step="1d", legendFormat=legend)],
                   "fieldConfig": {"defaults": {"custom": {"drawStyle": "bars", "fillOpacity": 60, "stacking": {"mode": "normal", "group": "A"}, "lineWidth": 1}, "unit": "short"}},
                   "options": {"legend": {"displayMode": "table", "placement": "right", "calcs": ["sum"]}, "tooltip": {"mode": "multi", "sort": "desc"}}})

def pct(parts, of="views"):
    return ", ".join(f"round({p} / {of} * 100, 0.1) as {p}_pct" for p in parts)

# ── The answer ─────────────────────────────────────────────────────────────
row("Variants: which hero brings people to the store")
stat("Home views", f'filter e:=view {HOME} | stats count() as views', 0, 6, "Views of the English home page, where the experiment runs.")
stat("Store clicks", 'filter e:=cta | stats count() as clicks', 6, 6, "Presses on any \"Add to Chrome\" button, on any page.")
stat("Click-through", f'stats count() if (e:=view {HOME}) as views, count() if (e:=cta) as clicks | math round(clicks / views * 100, 0.1) as ctr | fields ctr', 12, 6,
     "Store clicks per 100 home views.", unit="percent")
stat("Events", 'stats count() as events', 18, 6, "Every event in the range, after the filters.")
y += 4
table("By variant: views, store clicks, click-through",
      f'stats by (v) count() if (e:=view {HOME}) as views, count() if (e:=cta) as clicks, count() if (e:=cta place:=hero) as hero_clicks'
      ' | math round(clicks / views * 100, 0.1) as ctr, round(hero_clicks / views * 100, 0.1) as hero_ctr',
      0, 24, 8,
      "The main table. views: home views with that variant; clicks: store clicks by visitors who were shown it (any page, any button); "
      "ctr: clicks per 100 views; hero_ctr: the hero's own button only. Installs come from the Chrome Web Store's report by utm_campaign "
      "(the variant): read both. With few views the difference between two variants is noise: wait for about 100 clicks per variant.",
      order=["v", "views", "clicks", "ctr", "hero_clicks", "hero_ctr"], sort="views", percent=("ctr", "hero_ctr"))
y += 8
daily("Home views per day, by variant", f'filter e:=view {HOME} | stats by (v) count() as views', 0, 12, 8,
      "Daily home views: each variant should get its share.", "{{v}}")
daily("Store clicks per day, by variant", 'filter e:=cta | stats by (v) count() as clicks', 12, 12, 8,
      "Daily store clicks by the variant the visitor was shown.", "{{v}}")
y += 8
table("Store clicks by place and variant", 'filter e:=cta | stats by (place, v) count() as clicks', 0, 12, 8,
      "Which button was pressed (utm_medium on the store link): hero, band, plans, cta, header, toast, tool, docs.",
      order=["place", "v", "clicks"], sort="clicks")
table("Store clicks by page", 'filter e:=cta | stats by (path) count() as clicks', 12, 12, 8,
      "Where the store clicks happen: the home pages and the tool pages.", order=["path", "clicks"], sort="clicks")
y += 8

# ── How the home page is read ──────────────────────────────────────────────
row("Behaviour on the home page")
table("Scroll depth by variant (% of home views)",
      f'filter {HOME} | stats by (v) count() if (e:=view) as views, count() if (e:=scroll depth:=25) as s25, count() if (e:=scroll depth:=50) as s50,'
      ' count() if (e:=scroll depth:=75) as s75, count() if (e:=scroll depth:=100) as s100'
      f' | math {pct(["s25", "s50", "s75", "s100"])} | fields v, views, s25_pct, s50_pct, s75_pct, s100_pct',
      0, 12, 8, "Share of home views that were read to 25, 50, 75 and 100 % of the page.",
      order=["v", "views", "s25_pct", "s50_pct", "s75_pct", "s100_pct"], sort="views", percent=("s25_pct", "s50_pct", "s75_pct", "s100_pct"))
SECTIONS = ['tools', 'features', 'how', 'review', 'compare', 'companion', 'plans', 'get']
table("Sections reached by variant (% of home views)",
      f'filter {HOME} | stats by (v) count() if (e:=view) as views, '
      + ", ".join(f"count() if (e:=section section:={s}) as {s}" for s in SECTIONS)
      + f' | math {pct(SECTIONS)} | fields v, views, ' + ", ".join(f"{s}_pct" for s in SECTIONS),
      12, 12, 8, "Share of home views in which each section came into view (30 % of it), in page order.",
      order=["v", "views"] + [f"{s}_pct" for s in SECTIONS], sort="views", percent=tuple(f"{s}_pct" for s in SECTIONS))
y += 8
table("The film by variant",
      f'filter {HOME} | stats by (v) count() if (e:=view) as views, count() if (e:=film film:=play) as play, count() if (e:=film film:=half) as half,'
      ' count() if (e:=film film:=end) as end | math round(play / views * 100, 0.1) as play_pct, round(end / views * 100, 0.1) as end_pct',
      0, 12, 8, "The hero's film: started, half seen, seen to the end; play_pct and end_pct per 100 home views.",
      order=["v", "views", "play", "half", "end", "play_pct", "end_pct"], sort="views", percent=("play_pct", "end_pct"))
table("Tool links pressed on the home page", 'filter e:=tool | stats by (tool) count() as clicks', 12, 12, 8,
      "The tools' strip (and \"all\", the link to every tool; \"text-diff-card\", the Text Diff card).", order=["tool", "clicks"], sort="clicks")
y += 8

# ── Who leaves ─────────────────────────────────────────────────────────────
row("Removals: the page Chrome opens after the extension is removed")
REMOVED = 'filter e:=view path:~"/uninstalled/$"'
table("Removals by browser and system", f'{REMOVED} | stats by (browser, os) count() as removals', 0, 8, 8,
      "Views of /uninstalled/ in every language, by the browser that opened it and its system; '-': counted before the site named the browser. "
      "A page opened by hand counts too.", order=["browser", "os", "removals"], sort="removals")
daily("Removals per day, by browser", f'{REMOVED} | stats by (browser) count() as removals', 8, 16, 8,
      "Daily views of /uninstalled/. Not every removal: the page may be closed before it loads.", "{{browser}}")
y += 8

# ── Who comes ──────────────────────────────────────────────────────────────
row("Audience")
table("By campaign (utm_*)",
      'stats by (utm_source, utm_medium, utm_campaign, utm_content) count() if (e:=view) as views, count() if (e:=cta) as clicks',
      0, 12, 9, "The link's own UTM parameters, kept for the tab's session; '-' when the link had none. utm_content may also force a variant.",
      order=["utm_source", "utm_medium", "utm_campaign", "utm_content", "views", "clicks"], sort="views")
table("Referring sites", 'filter e:=view | stats by (ref) count() as views', 12, 12, 9,
      "The host of the page that linked here ('-': none, typed or hidden). Includes devtab.dev itself for moves within the site.",
      order=["ref", "views"], sort="views")
y += 9
table("By country", 'stats by (country) count() if (e:=view) as views, count() if (e:=cta) as clicks', 0, 8, 9,
      "Cloudflare's country of the request; XX when unknown.", order=["country", "views", "clicks"], sort="views")
table("By language", 'stats by (lang) count() if (e:=view) as views, count() if (e:=cta) as clicks', 8, 8, 9,
      "The page's language (all pages).", order=["lang", "views", "clicks"], sort="views")
table("By device", f'stats by (device) count() if (e:=view {HOME}) as views, count() if (e:=cta) as clicks | math round(clicks / views * 100, 0.1) as ctr',
      16, 8, 9, "Phone, tablet or desktop, from the user agent (which is not kept). On a phone the store button shares the link instead.",
      order=["device", "views", "clicks", "ctr"], sort="views", percent=("ctr",))
y += 9
daily("Events per day, by kind", 'stats by (e) count() as events', 0, 24, 8, "Daily totals of every kind of event.", "{{e}}")
y += 8
panels.append({"id": nid(), "type": "logs", "title": "The events themselves", "datasource": DS,
               "description": "The latest lines, as the site wrote them.",
               "gridPos": {"h": 10, "w": 24, "x": 0, "y": y},
               "targets": [{"refId": "A", "datasource": DS, "editorMode": "code", "expr": BASE, "queryType": "range"}],
               "options": {"showTime": True, "wrapLogMessage": True, "enableLogDetails": True, "sortOrder": "Descending"}})

def custom(name, label, values, desc):
    return {"name": name, "label": label, "type": "custom", "multi": True, "includeAll": True, "allValue": "*", "description": desc,
            "query": ",".join(values), "current": {"selected": True, "text": ["All"], "value": ["$__all"]},
            "options": [{"selected": True, "text": "All", "value": "$__all"}] + [{"selected": False, "text": v, "value": v} for v in values]}

dashboard = {
    "title": "DevTab.Dev site: hero variants and events",
    "uid": "devtab-site-hero",
    "description": "The site's own events (devtab-dev-web: src/lib/events.ts, docs/pages.md \"Hero experiments\"), from the site pod's logs in VictoriaLogs.",
    "tags": ["devtab", "site", "experiments"],
    "editable": True,
    "graphTooltip": 1,
    "schemaVersion": 39,
    "refresh": "",
    "time": {"from": "now-14d", "to": "now"},
    "timezone": "utc",
    "templating": {"list": [
        {"name": "ds", "label": "Logs", "type": "datasource", "query": "victoriametrics-logs-datasource",
         "current": {"selected": True, "text": "VictoriaLogs", "value": "vmlogs"},
         "description": "The VictoriaLogs data source that sees the cluster's pod logs (all sources)."},
        {"name": "selector", "label": "Stream", "type": "textbox", "query": '{namespace="site-devtab-dev"}',
         "current": {"text": '{namespace="site-devtab-dev"}', "value": '{namespace="site-devtab-dev"}'},
         "description": "Which pods' logs hold the events: the site's namespace."},
        custom("variant", "Variant", VARIANTS, "The hero's variant the visitor was shown; none: never assigned (other languages, no script)."),
        custom("lang", "Language", ["en", "ru", "de", "es", "fr", "pt-BR"], "The page's language."),
        custom("device", "Device", ["desktop", "phone", "tablet"], "The kind of device."),
        {"name": "exclude", "label": "Leave out", "type": "textbox", "query": "-utm_source:=test",
         "current": {"text": "-utm_source:=test", "value": "-utm_source:=test"},
         "description": "A LogsQL filter added to every panel. By default the owner's and the tests' own visits, whose links say utm_source=test. Empty it to see everything."},
    ]},
    "annotations": {"list": []},
    "panels": panels,
}
out = sys.argv[1]
with open(out, "w") as f:
    json.dump(dashboard, f, indent=2, ensure_ascii=False)
    f.write("\n")
print(len(panels), "panels")
