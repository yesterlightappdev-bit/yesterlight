"""Builds src/data/events.json, the event list that ships inside the app.

  python3 tools/build_events.py STARTER_EVENTS.json ARCHIVE_SHORTLIST.json

Order within a day decides what the app shows first:
  1. tools/featured.json   full stories with a figure and named sources
  2. tools/written.py      short stories led by how the past shaped today
  3. STARTER_EVENTS        short stories. Those whose link to today has a source come first and lead with it;
                           the rest show only what happened
  4. ARCHIVE_SHORTLIST     plain Wikipedia text (CC BY-SA 4.0), no link to today yet
"""
import json, pathlib, re, sys

import written

root = pathlib.Path(__file__).resolve().parent.parent
starter, archive = (json.load(open(p, encoding="utf-8")) for p in sys.argv[1:3])
events = json.load(open(root / "tools/featured.json", encoding="utf-8")) + written.events()
taken = {(e["date"], e["year"]) for e in events}

for e in sorted(starter, key=lambda e: not e["today_checked"]):
    if (e["date"], e["year"]) in taken:
        continue
    out = {k: e[k] for k in ("id", "date", "year", "category", "title")}
    if e["today_checked"]:
        out |= {"lead": e["lead"], "today": e["today"]}
    out["story"] = [e["story"]] + ([e["date_note"]] if e.get("date_note") else [])
    if e.get("place"):
        out["place"] = e["place"]
    urls = [e["source"]] + ([e["today_source"]] if e["today_checked"] and e["today_source"] != e["source"] else [])
    names = ["Wikipedia" if "wikipedia.org" in url else "Source" for url in urls]
    if len(set(names)) < len(names):
        names[1] += ", on the link to today"
    out["sources"] = [list(pair) for pair in zip(names, urls)]
    events.append(out)
taken = {(e["date"], e["year"]) for e in events}

UNSURE = ("differ", "conflict", "needs checking")
# Andy asked for nothing offensive. The archive text is unedited and has no context around it, so graphic, sexual and
# slur-prone entries are left out by keyword. Wars, massacres and other hard history stay.
UNSUITABLE = re.compile(
    r"\brap(e[ds]?|ists?|ing)\b|sexual|molest|child abuse|pornograph|prostitut|sodomy|suicid|lynch|castrat|behead|decapitat"
    r"|dismember|mutilat|eviscerat|cannibal|tortur|serial kill|school shooting|stabbed|\bhanged\b|by hanging"
    r"|(?<!\bFree )\bnegro(es)?\b(?! (National )?leagues?\b)|savages?\b|gyps(y|ies)|\bJaps?\b|\bThe Jazz Singer\b", re.I)
for e in archive:
    if e["kind"] != "event" or any(w in e["check"] for w in UNSURE) or (e["date"], e["year"]) in taken:
        continue
    if UNSUITABLE.search(e["text"]):
        continue
    events.append({"id": e["id"], "date": e["date"], "year": e["year"], "category": e["category"],
                   "story": [" ".join(e["text"].split())], "credit": e["licence"],
                   "sources": [["Wikipedia" if "wikipedia.org" in e["url"] else e["source"], e["url"]]] if e["url"] else []})

days = {}
for e in events:
    days.setdefault(e["date"], []).append(e)
assert len(days) == 366, f"only {len(days)} days have events"
assert len({e["id"] for e in events}) == len(events), "duplicate ids"
out = root / "src/data/events.json"
out.write_text(json.dumps(dict(sorted(days.items())), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(events), "events; fewest in a day:", min(map(len, days.values())), "; size", out.stat().st_size // 1024, "KB")
