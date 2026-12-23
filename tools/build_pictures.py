"""Brings the real pictures into the app: assets/pictures/*.jpg and src/data/pictures.ts.

  python3 tools/build_pictures.py PICTURES_DIR     (needs Pillow; PICTURES_DIR holds pictures.json)

Only pictures for events in src/data/events.json are kept. An event without one uses its drawing.
"""
import colorsys, json, pathlib, sys

from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
source = pathlib.Path(sys.argv[1])
SIZE, MAX_KB = (780, 1688), 110


def hex_of(h, l, s):
    return "#" + "".join(f"{round(c * 255):02x}" for c in colorsys.hls_to_rgb(h, l, s))


def colours(image):
    """The page, button and accent colours, from the plain strip at the bottom of the picture."""
    r, g, b = image.crop((0, round(SIZE[1] * 0.85), *SIZE)).resize((1, 1), Image.Resampling.BOX).getpixel((0, 0))
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    s = min(s, 0.45)
    return {"ground": hex_of(h, min(l, 0.13), s), "chip": hex_of(h, 0.27, min(s, 0.3)), "tint": hex_of(h, 0.82, max(s, 0.45))}


entries = json.load(open(source / "pictures.json", encoding="utf-8"))
events = {e["id"] for day in json.load(open(root / "src/data/events.json", encoding="utf-8")).values() for e in day}
out = root / "assets/pictures"
out.mkdir(exist_ok=True)
for old in out.glob("*.jpg"):
    old.unlink()

lines, unknown = [], []
for id_, entry in sorted(entries.items()):
    if not entry.get("file"):
        continue
    if id_ not in events:
        unknown.append(id_)
        continue
    image = Image.open(source / entry["file"]).convert("RGB")
    assert abs(image.width / image.height - SIZE[0] / SIZE[1]) < 0.01, f"{id_}: wrong shape {image.size}"
    image = image.resize(SIZE, Image.Resampling.LANCZOS) if image.size != SIZE else image
    target = out / f"{id_}.jpg"
    for quality in range(82, 40, -6):
        image.save(target, quality=quality, progressive=True)
        if target.stat().st_size <= MAX_KB * 1024:
            break
    assert entry["credit"] and entry["source"].startswith("https://"), f"{id_}: no credit or source"
    look = {**colours(image), "credit": entry["credit"], "source": entry["source"]}
    lines.append(f"  {json.dumps(id_)}: {{ image: require('../../assets/pictures/{id_}.jpg'), ...{json.dumps(look, ensure_ascii=False)} }},")

(root / "src/data/pictures.ts").write_text(
    "// Written by tools/build_pictures.py. Don't edit by hand.\n"
    "import type { ImageSourcePropType } from 'react-native';\n\n"
    "export type Picture = { image: ImageSourcePropType; ground: string; chip: string; tint: string; credit: string; source: string };\n\n"
    "export const PICTURES: Record<string, Picture | undefined> = {\n" + "".join(l + "\n" for l in lines) + "};\n", encoding="utf-8")
print(len(lines), "pictures,", sum(p.stat().st_size for p in out.glob("*.jpg")) // 1024, "KB; not in the app:", unknown)
