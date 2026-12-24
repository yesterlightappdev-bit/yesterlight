"""Turns docs/policies.md into the pages inside the app: src/data/pages.json.

  python3 tools/build_pages.py

docs/policies.md is the Markdown export of the policies document. Its first five "##" sections become pages; the
to-do list after them stays out. Square brackets mark details still to be decided, and the app shows a draft notice
while any are left.
"""
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
PAGES = {"Privacy policy": "privacy", "Terms of use": "terms", "Sources and credits": "credits", "How we make Pastember": "making", "Corrections": "corrections"}
# Words that open another page of the app.
INSIDE = {"[Link to the full list of software licences]": ("Full list of software licences", "app:licences"),
          "Our Corrections page": ("Our Corrections page", "app:corrections"),
          "“How we make Pastember” page": ("“How we make Pastember” page", "app:making")}


def spans(text):
    text = re.sub(r"\\([\[\]*_\\.#-])", r"\1", text)
    for words, (label, target) in INSIDE.items():
        text = text.replace(words, f"[{label}]({target})")
    out = []
    for bold, label, url, plain in re.findall(r"\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|((?:(?!\*\*|\[[^\]]+\]\().)+)", text):
        out.append({"text": bold, "bold": True} if bold else {"text": label, "url": url} if label else {"text": plain})
    return out


pages = {}
for section in re.split(r"^## ", (root / "docs/policies.md").read_text(encoding="utf-8"), flags=re.M)[1:]:
    title, body = section.split("\n", 1)
    title = re.sub(r"^\d+\. ", "", title.strip())
    if title not in PAGES:
        continue
    blocks = []
    for n, part in enumerate(p.strip() for p in re.split(r"\n\s*\n", body) if p.strip()):
        if n == 0:
            part = re.sub(r"^\*\*.+?\*\* ?", "", part)  # the title again, before "Last updated"
        if part.startswith("### "):
            blocks.append({"kind": "heading", "spans": spans(part[4:])})
        elif part.startswith("- "):
            blocks += [{"kind": "bullet", "spans": spans(line[2:])} for line in part.split("\n")]
        elif part.startswith("|"):
            rows = [[cell.strip() for cell in line.strip().strip("|").split("|")] for line in part.split("\n")]
            blocks += [{"kind": "source", "spans": spans(what), "from": spans(where), "licence": spans(licence)} for what, where, licence in rows[2:]]
        else:
            blocks.append({"kind": "text", "spans": spans(part)})
    pages[PAGES[title]] = {"title": title, "draft": "\\[" in body.replace("\\[Link to the full list of software licences\\]", ""), "blocks": blocks}

assert set(pages) == set(PAGES.values()), pages.keys()
(root / "src/data/pages.json").write_text(json.dumps(pages, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print({k: (len(v["blocks"]), "draft" if v["draft"] else "final") for k, v in pages.items()})
