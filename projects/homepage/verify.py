"""Offline integrity check for the bilingual browser source and its dated fallback."""
import base64
import hashlib
import json
from pathlib import Path
import re

here = Path(__file__).resolve().parent
root = here / "web"
manifest = json.loads((here / "manifest.json").read_text(encoding="utf-8"))
source = manifest["source"]
media = {entry["path"]: entry["sha256"] for entry in manifest["media"]}
if len(media) != len(manifest["media"]) or not all(re.fullmatch(r"[a-f0-9]{64}", digest) for digest in media.values()):
    raise SystemExit("Invalid or duplicate media entries")
paths = {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
if paths != set(source) or paths & set(media):
    raise SystemExit("Unexpected file set")
for name in sorted(paths):
    content = (root / name).read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(content).hexdigest() != source[name]:
        raise SystemExit(f"Unexpected content in {name}")

modules = {name for name in paths if name.startswith("assets/tram-")}
if len(modules) != 5:
    raise SystemExit("Expected the five tram modules")
for lang, name in (("en", "index.html"), ("de", "de/index.html")):
    page = (root / name).read_text(encoding="utf-8")
    if not re.search(f'<html[^>]+lang="{lang}', page) or not all("/" + x in page for x in modules):
        raise SystemExit(f"Check language and includes in {name}")

controller = next(root.glob("assets/tram-intro-*.js")).read_text(encoding="utf-8")
for mode in ("basel-portrait-klar", "basel-rhine-klar", "beam-rhine", "beam-portrait"):
    matches = [p for p in media if p.startswith("assets/" + mode + "-") and p.endswith(".mp4")]
    if len(matches) != 1 or matches[0] not in controller or media[matches[0]][:12] not in matches[0]:
        raise SystemExit(f"Check video reference for {mode}")

readings = next(root.glob("assets/tram-readings-*.js")).read_text(encoding="utf-8")
data, _ = json.JSONDecoder().raw_decode(readings.split("const fixture=", 1)[1])
q, e, r, s = (data[k] for k in ("quakes", "energy", "region", "study"))
checks = (
    data["version"] == 1 and all(0 < m["at"] <= data["checked"] for m in (q, e, r, s)),
    len(q["values"]) == q["number"] and all(q["at"] - 86400 <= row[0] <= q["at"] for row in q["values"]),
    len(e["values"]) == 24 and e["values"][-1] == e["number"],
    len(base64.b64decode(r["pos"], validate=True)) == 2 * r["number"],
    sum(s["groups"]) == s["number"],
)
if not all(checks):
    raise SystemExit("Inconsistent fallback data")
print(f"Verified {len(paths)} source files, two languages, four video references and four datasets.")

from verify_directory import verify_directory
verify_directory(root, media)
