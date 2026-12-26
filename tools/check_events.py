"""Hands a batch of events to the event-checker agent (.claude/agents/event-checker.md) and checks what it sends back.

  python3 tools/check_events.py prepare LAUNCH-BATCH.json BATCH.json --photos PICTURES.json --rights PHOTO-RIGHTS.json
  python3 tools/check_events.py validate BATCH.json FINDINGS.json --sources SOURCES.json
  python3 tools/check_events.py page FINDINGS.json REVIEW.json
  python3 tools/check_events.py may-open SOURCES.json URL...

LAUNCH-BATCH.json is a list of events with the words Andy will read. Notes from earlier checks are left out on purpose, so
that the agent starts fresh. SOURCES.json sorts websites by what their own terms allow: {"open": [], "link": [], "avoid": []}. REVIEW.json is the short form that Andy's reading page shows beside each event.
"""
import argparse, datetime, json, pathlib, sys
from urllib.parse import urlparse

TEXT = ("title", "lead", "story", "today", "place")
FIELDS = ("date", *TEXT)
CHECKS = ("accuracy", "writing", "photo", "rights")
RESULTS = ("confirmed", "one_source", "disputed", "wrong", "not_found")


def load(path):
    return json.loads(pathlib.Path(path).read_text(encoding="utf-8"))


def save(path, data):
    pathlib.Path(path).write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")


def words(event, field):
    """The field as one string, with a line break between the paragraphs of a story."""
    text = event.get(field)
    return "\n".join(text) if isinstance(text, list) else text


def prepare(args):
    photos = {p["id"]: p for p in load(args.photos)}
    rights = load(args.rights)
    batch = []
    for e in load(args.launch):
        out = {f: e[f] for f in ("id", "date", "year", "category")}
        out |= {f: words(e, f) for f in TEXT if e.get(f)}
        out |= {f: e[f] for f in ("figure", "caption", "impact") if e.get(f)}
        out |= {"sources": e["sources"], "photo": None}
        if photo := photos.get(e["id"]):
            out["photo"] = {k: photo.get(k) for k in ("shows", "creator", "licence", "source_page", "credit")}
            out["photo"]["picture"] = str(pathlib.Path(args.photos).absolute().parent / photo["file"])
            out["photo"] |= {k: rights.get(e["id"], {}).get(k) for k in ("reason", "made", "commons_tags")}
        batch.append(out)
    save(args.batch, batch)
    print(len(batch), "events,", sum(b["photo"] is not None for b in batch), "with a photo")


def site(url):
    """Rough site name, so two pages of one site do not count as two sources."""
    return ".".join((urlparse(url).hostname or "").split(".")[-3:]).removeprefix("www.")


def group(url, rules):
    """Which list a page is on. A name covers its subdomains, a name with a path covers the pages under it, and the longest
    name wins. A site on no list is one to avoid until its terms have been read."""
    parts = urlparse(url)
    page = f".{parts.hostname}{parts.path}/"
    fits = [(len(site), name) for name, sites in rules.items() for site in sites
            if f".{site.partition('/')[0]}/" in f".{parts.hostname}/" and f".{site}/" in page]
    return max(fits, default=(0, "avoid"))[1]


def source_problems(found, rules):
    for c in found["claims"]:
        groups = {s["url"]: group(s["url"], rules) for s in c["sources"]}
        for url, name in groups.items():
            if name == "avoid":
                yield f"cites a site we may not use: {url}"
        if c["result"] == "confirmed" and "open" not in groups.values() and not c.get("note"):
            yield f"confirmed without an open source, and no note saying why: {c['claim']}"


def problems(event, found):
    claims, edits, verdict = found["claims"], found["edits"], found["verdict"]
    if verdict not in ("ready", "fix", "replace"):
        yield f"unknown verdict {verdict}"
    for c in claims:
        if c["field"] not in FIELDS or c["result"] not in RESULTS:
            yield f"unknown field or result: {c['field']}, {c['result']}"
        good = {site(s["url"]) for s in c["sources"] if s["independent"]}
        if any("wikipedia.org" in s or "wikidata.org" in s for s in good):
            yield f"Wikipedia marked independent: {c['claim']}"
        if c["result"] == "confirmed" and len(good) < 2:
            yield f"confirmed without two independent sites: {c['claim']}"
        if c["result"] == "one_source" and not c["sources"]:
            yield f"one_source without a source: {c['claim']}"
    covered = {c["field"] for c in claims}
    if missing := [f for f in FIELDS if (f == "date" or event.get(f)) and f not in covered]:
        yield f"no claims checked for: {', '.join(missing)}"
    for edit in edits:
        if edit["field"] not in TEXT or edit["from"] != event.get(edit["field"]):
            yield f"'from' is not the current {edit['field']}"
        if edit["field"] == "lead" and len(edit["to"]) > 90:
            yield f"new headline has {len(edit['to'])} characters, at most 90"
        if any(mark in edit["to"] for mark in "—;!"):
            yield f"em-dash, semicolon or exclamation mark in the new {edit['field']}"
    if missing := [c for c in CHECKS if not found["checks"].get(c)]:
        yield f"no sentence for: {', '.join(missing)}"
    if any(mark in "".join(found["fuller_story"]) for mark in "—;!"):
        yield "em-dash, semicolon or exclamation mark in the fuller story"
    photo = found["photo"]["result"]
    if photo not in ("ok", "swap", "remove", "unsure", "none") or (photo == "none") != (event["photo"] is None):
        yield f"photo result {photo} does not fit the event"
    if verdict == "ready":
        weak = [c["claim"] for c in claims if c["result"] in ("disputed", "wrong", "not_found")
                or c["result"] == "one_source" and c["field"] in ("date", "title", "lead")
                and not any(s["independent"] for s in c["sources"])]
        if weak or edits or found["rights"] or photo not in ("ok", "none"):
            yield f"ready, but there are open points: {'; '.join(weak) or 'edits, rights or photo'}"
    if verdict == "fix" and not edits and photo in ("ok", "none") and not found.get("deep"):
        yield "fix, but no edit and no photo problem"


def validate(args):
    batch, findings = load(args.batch), load(args.findings)
    if [e["id"] for e in batch] != [f["id"] for f in findings]:
        sys.exit("the findings must have the same ids as the batch, in the same order")
    bad = [f"{e['id']}: {p}" for e, f in zip(batch, findings) for p in problems(e, f)]
    rules = load(args.sources)
    bad += [f"{f['id']}: {p}" for f in findings for p in source_problems(f, rules)]
    if bad:
        sys.exit("\n".join(bad))
    count = {v: sum(f["verdict"] == v for f in findings) for v in ("ready", "fix", "replace")}
    print("findings are complete:", ", ".join(f"{n} {v}" for v, n in count.items()))


def page(args):
    now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    review = {}
    for f in load(args.findings):
        suggested = {e["field"]: e["to"] for e in f["edits"]}
        if "story" in suggested:
            suggested["story"] = suggested["story"].split("\n")
        if f["fuller_story"]:
            suggested["story"] = f["fuller_story"]
        sources = {s["url"]: s["name"] for c in f["claims"] for s in c["sources"]}
        review[f["id"]] = {"verdict": f["verdict"], "summary": f["reason"], "checks": f["checks"], "suggested": suggested,
                           "sources": [[name, url] for url, name in sources.items()], "links": f.get("links", []), "checked_at": now}
    save(args.review, review)


def may_open(args):
    rules = load(args.sources)
    for url in args.urls:
        name = group(url, rules)
        print("NO" if name == "avoid" else "yes", name, url)


parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
commands = parser.add_subparsers(required=True)
p = commands.add_parser("prepare")
p.add_argument("launch")
p.add_argument("batch")
p.add_argument("--photos", required=True)
p.add_argument("--rights", required=True)
p.set_defaults(run=prepare)
p = commands.add_parser("validate")
p.add_argument("batch")
p.add_argument("findings")
p.add_argument("--sources", required=True)
p.set_defaults(run=validate)
p = commands.add_parser("page")
p.add_argument("findings")
p.add_argument("review")
p.set_defaults(run=page)
p = commands.add_parser("may-open")
p.add_argument("sources")
p.add_argument("urls", nargs="+")
p.set_defaults(run=may_open)
args = parser.parse_args()
args.run(args)
