"""Builds src/data/events.json, the event list that ships inside the app.

  python3 tools/build_events.py STARTER_EVENTS.json [--picks PICKS.json] [--wording WORDING.json] [--text TEXT.json] [--long LONG.json --checks FOLDER] [--archive ARCHIVE_SHORTLIST.json]

The app shows one event a day. PICKS says which: {"MM-DD": "event id"}. The other events stay in the source files and
out of the app. Without PICKS everything is built in, and the first event of each day is the one that shows.
WORDING replaces headlines: {"event id": "headline"}. A story can be read on any day, so "today" mustn't mean its date.
TEXT holds the checked wording, {"event id": {"title", "lead", "story", "today", "place", "sources"}}. It wins over everything else.
LONG holds the longer stories, {"event id": {"sections": [{"h": heading, "p": [paragraphs]}], "sources": [[name, url]]}}.
They go to src/data/long.json, which the app reads only when a story needs it. The short story stays as the opening.
CHECKS is the folder of fact checks, and holds back what nobody has checked:
  batch-NN.json       {"event id": result}, twelve dates each. Until a date is in one, it keeps its older event and wording:
                      a new pick waits, and so do new WORDING and TEXT
  long/*.json         {"changes": [{"id", "old", "new"}], "notes": {"event id": note}}. A longer story goes in only once it's
                      in one and none of the wording the check replaced is left in it. One of these counts for the pick and its
                      short text too, by the same rule: those changes have "section" title, lead, short or today

Order within a day decides what the app shows first:
  1. tools/featured.json   full stories with a figure and named sources
  2. tools/written.py      short stories led by how the past shaped today
  3. STARTER_EVENTS        short stories. Those whose link to today has a source come first and lead with it;
                           the rest show only what happened
  4. ARCHIVE_SHORTLIST     plain text from Wikipedia (CC BY-SA 4.0), Wikidata (CC0) and a list of football results (CC0),
                           no link to today yet. LEFT OUT of the app since 24 December 2026, because nobody has read these
                           entries one by one. To bring them back, name the file

tools/drawn.json says which STARTER_EVENTS have a drawing of their own (src/lib/drawings). Within a day those come first.
"""
import argparse, json, pathlib, re
from urllib.parse import unquote

import written

root = pathlib.Path(__file__).resolve().parent.parent
args = argparse.ArgumentParser()
args.add_argument("starter")
args.add_argument("--picks")
args.add_argument("--wording")
args.add_argument("--text")
args.add_argument("--long")
args.add_argument("--checks")
args.add_argument("--archive")
args = args.parse_args()
starter, picks, archive = (json.load(open(p, encoding="utf-8")) if p else [] for p in (args.starter, args.picks, args.archive))
events = json.load(open(root / "tools/featured.json", encoding="utf-8")) + written.events()
taken = {(e["date"], e["year"]) for e in events}


def curly(text):
    """Proper quotation marks and apostrophes, as in the stories written for the app."""
    text = re.sub(r'(^|[\s(\[–—-])"', r"\1“", text).replace('"', "”")
    text = re.sub(r"(^|[\s(\[“–—-])'(?!\d0s)", r"\1‘", text)
    return text.replace("'", "’")


drawn = json.load(open(root / "tools/drawn.json", encoding="utf-8"))
if missing := drawn.keys() - {e["id"] for e in starter}:
    print("drawings whose event has gone:", sorted(missing))

for e in sorted(starter, key=lambda e: (not e["today_checked"], e["id"] not in drawn)):
    if (e["date"], e["year"]) in taken:
        continue
    out = {k: e[k] for k in ("id", "date", "year", "category")} | {"title": curly(e["title"])}
    if e["today_checked"]:
        out |= {"lead": curly(e["lead"]), "today": curly(e["today"])}
    out["story"] = [curly(e["story"])] + ([curly(e["date_note"])] if e.get("date_note") else [])
    if e["id"] in drawn:
        out["scene"] = drawn[e["id"]]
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
# Nothing offensive should get in. The archive text is unedited and has no context around it, so graphic, sexual and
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
    out = {"id": e["id"], "date": e["date"], "year": e["year"], "category": e["category"], "story": [" ".join(e["text"].split())]}
    # `credit` is where the words come from. For Wikidata the link is only further reading.
    if e["source"] == "English Wikipedia":
        out |= {"credit": "Wikipedia", "sources": [["Wikipedia", e["url"]]]}
    elif e["source"] == "Wikidata":
        out |= {"credit": "Wikidata", "sources": [["More on Wikipedia", e["url"]]]}
    else:
        out["sources"] = [[e["source"], e["url"]]]
    events.append(out)

folder = pathlib.Path(args.checks) if args.checks else None
text, wording = (json.load(open(p, encoding="utf-8")) if p else {} for p in (args.text, args.wording))
checks = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((folder / "long").glob("*.json"))] if folder else []
checks = [c for c in checks if "notes" in c and "changes" in c]  # the folder also holds plain lists of facts
checked = {id for c in checks for id in [*c["notes"], *(x["id"] for x in c["changes"])]}
SHORT = ("title", "lead", "short", "today")


def left(id, words, short):
    """Whether wording that a check replaced is still there. `old` may live on as a part of `new`."""
    changes = [x for c in checks for x in c["changes"] if x["id"] == id and (x.get("section") in SHORT) == short]
    return any(x["old"] in (words.replace(x["new"], "") if x["new"] else words) for x in changes)


def passed(date, id):
    if not folder or date in checked_days:
        return True
    now = text.get(id, {})
    words = [now.get("title", ""), now.get("lead", ""), *now.get("story", []), now.get("today", ""), wording.get(id, "")]
    return id in checked and not left(id, "\n".join(words), True)


checked_days = {id.split("_")[0] for p in folder.glob("batch-*.json") if re.fullmatch(r"batch-\d+", p.stem) for id in json.loads(p.read_text(encoding="utf-8"))} if folder else None
before = {date: day[0] for date, day in json.loads((root / "src/data/events.json").read_text(encoding="utf-8")).items()} if folder else {}
if picks:
    if folder:
        held = {date: before[date]["id"] for date, id in picks.items() if not passed(date, id) and date in before and before[date]["id"] != id}
        picks |= held
        print(len(checked_days), "dates checked; new picks waiting for their check:", sorted(held))
    known = {e["id"]: e for e in events}
    for date, id in picks.items():
        assert id in known, f"{date}: {id} is not an event in the app"
        assert known[id]["date"] == date, f"{id} is not on {date}"
    events = [known[id] for id in picks.values()]

waits = {e["id"] for e in events if not passed(e["date"], e["id"])}
for e in events:
    new = wording.pop(e["id"], None)
    if e["id"] in waits and before.get(e["date"], {}).get("id") == e["id"]:
        e["lead"] = before[e["date"]].get("lead", e.get("lead"))
    elif new:
        e["lead"] = curly(new)
for e in events:
    if e["id"] in waits:
        continue
    for key, value in text.get(e["id"], {}).items():
        assert key in ("title", "lead", "story", "today", "place", "sources"), f"{e['id']}: {key}"
        e[key] = [[curly(name), url] for name, url in value] if key == "sources" else [curly(t) for t in value] if key == "story" else curly(value)
        if key == "today":
            e.pop("impact", None)  # the app shows this in place of `today` when there is one
assert not args.long or args.checks, "--long needs --checks: unchecked stories stay out of the app"
long, waiting, unfixed = {}, [], []
for id, extra in (json.load(open(args.long, encoding="utf-8")) if args.long else {}).items():
    if not (e := next((e for e in events if e["id"] == id), None)):
        print("longer story for an event that isn't in the app:", id)
        continue
    words = "\n".join(t for s in extra["sections"] for t in [s["h"], *s["p"]])
    if id not in checked:
        waiting.append(id)
        continue
    if left(id, words, False) or id in waits:
        unfixed.append(id)
        continue
    long[id] = [{"h": curly(s["h"]), "p": [curly(t) for t in s["p"]]} for s in extra["sections"]]
    e["sources"] = [[curly(name), url] for name, url in extra["sources"]] + e["sources"]
if wording:
    print("new headlines for events that aren't in the app:", sorted(wording))

days = {}
for e in events:
    pages = {}  # one line for each page, however its address is written
    for name, url in e["sources"]:
        url = re.sub("^http:", "https:", url)
        pages.setdefault(unquote(url).rstrip("/").replace("://www.", "://"), [name, url])
    e["sources"] = list(pages.values())
    days.setdefault(e["date"], []).append(e)
assert len(days) == 366, f"only {len(days)} days have events"
assert len({e["id"] for e in events}) == len(events), "duplicate ids"
out = root / "src/data/events.json"
out.write_text(json.dumps(dict(sorted(days.items())), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(events), "events; fewest in a day:", min(map(len, days.values())), "; size", out.stat().st_size // 1024, "KB")
if args.long:
    (root / "src/data/long.json").write_text(json.dumps(dict(sorted(long.items())), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(len(long), "of them have a longer story; not checked yet:", len(waiting), "; fixes from the check not in yet:", unfixed)
