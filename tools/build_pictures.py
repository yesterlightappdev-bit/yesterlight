"""Brings the real photos for the story pages into the app: assets/pictures/*.jpg and src/data/pictures.ts.

  python3 tools/build_pictures.py PICTURES_DIR [BAD_PHOTOS.json]     (PICTURES_DIR holds pictures.json)

BAD_PHOTOS says which photos failed a check, {"event id": "the photo's page"}. A new photo for the same event is let in.

Photos are made smaller, so that the whole year fits inside the app and it never needs the internet.
Needs Pillow. Only photos for events in src/data/events.json are kept. An event without one just has no photo on its story page.
"""
import io, json, pathlib, shutil, sys, unicodedata

from PIL import Image, ImageCms, ImageOps

WIDTH = 840  # sharp enough at the size a phone shows them
MAX_HEIGHT = 1100

root = pathlib.Path(__file__).resolve().parent.parent
source = pathlib.Path(sys.argv[1])
entries = json.load(open(source / "pictures.json", encoding="utf-8"))
events = {e["id"] for day in json.load(open(root / "src/data/events.json", encoding="utf-8")).values() for e in day}

bad = json.load(open(sys.argv[2], encoding="utf-8")) if len(sys.argv) > 2 else {}
entries = [e for e in entries if bad.get(e["id"]) != e["source_page"]]

out = root / "assets/pictures"
shutil.rmtree(out, ignore_errors=True)
out.mkdir(parents=True)
lines, unknown = [], []


def shrink(path):
    """The photo as sRGB, without the camera's hidden details, no bigger than the app needs."""
    image = Image.open(path)
    profile = image.info.get("icc_profile")
    image = ImageOps.exif_transpose(image)
    if profile and image.mode == "RGB":
        image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(profile)), ImageCms.createProfile("sRGB"))
    image = image.convert("RGB")
    image.thumbnail((WIDTH, MAX_HEIGHT), Image.Resampling.LANCZOS)
    return image


def plain(name):
    """Without accents, so the file name works on every computer."""
    return unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()


for e in sorted(entries, key=lambda e: e["id"]):
    if e["id"] not in events:
        unknown.append(e["id"])
        continue
    image = shrink(source / e["file"])
    image.save(out / f"{plain(e['id'])}.jpg", quality=62, optimize=True, progressive=True)
    photo = {"width": image.width, "height": image.height, "caption": e["shows"].replace("'", "’"), "credit": e["credit"], "source": e["source_page"],
             "licence": e["licence"], "licenceUrl": e["licence_url"].replace("http://", "https://")}
    assert all(photo.values()), f"{e['id']}: something is missing"
    lines.append(f"  {json.dumps(e['id'], ensure_ascii=False)}: {{ image: require('../../assets/pictures/{plain(e['id'])}.jpg'), ...{json.dumps(photo, ensure_ascii=False)} }},\n")

(root / "src/data/pictures.ts").write_text(
    "// Written by tools/build_pictures.py. Don't edit by hand.\n"
    "import type { ImageSourcePropType } from 'react-native';\n\n"
    "export type Picture = {\n  image: ImageSourcePropType;\n  width: number;\n  height: number;\n  caption: string;\n"
    "  credit: string;\n  source: string;\n  licence: string;\n  licenceUrl: string;\n};\n\n"
    "export const PICTURES: Record<string, Picture | undefined> = {\n" + "".join(lines) + "};\n", encoding="utf-8")
print(len(lines), "photos,", sum(p.stat().st_size for p in out.iterdir()) // 1024, "KB;", len(unknown), "more are for events that aren't in the app")
