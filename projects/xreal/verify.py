"""Check both languages and local assets, without visiting any external pages."""
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

BASE = Path(__file__).resolve().parent
FULL = (BASE.parent / "portal" / "xreal" / "index.html").is_file()
ROOT = BASE.parent / "portal" if FULL else BASE / "web"
ORIGIN = "https://sebastienspiess.ch"


def require(value, message):
    if not value:
        raise SystemExit(message)


def local(url):
    path = urlsplit(url).path
    dest = (ROOT / path.lstrip("/")).resolve()
    if path.endswith("/"):
        dest = dest / "index.html"
    require(ROOT in dest.parents and dest.is_file() and dest.stat().st_size, path)
    if dest.suffix == ".webp":
        with dest.open("rb") as f:
            header = f.read(12)
        require(header[:4] == b"RIFF" and header[8:] == b"WEBP", path)
    return dest


def inspect(language, path):
    text = local(path).read_text(encoding="utf-8")
    require(f'<link rel="canonical" href="{ORIGIN}{path}">' in text, "Canonical URL")
    for href in ("/de/xreal/", "/xreal/"):
        require(f'href="{href}"' in text, "Language switch")
    assets = set(re.findall(r'(?:src|href)="(/(?:xreal|assets)/[^"]+\.(?:css|js|webp))"', text))
    require(len(assets) == 17, "Unexpected asset count")
    for name in assets:
        local(name)
    scenes = re.findall(r'<a class="scene" href="([^"]+)"', text)
    require(len(set(scenes)) == len(scenes) == 12, "Scene count")
    require(text.count("Half-SBS") >= 12 and "Full-SBS" in text, "SBS information")
    require(f'href="/orbit-spatial-lab/?lang={language}"' in text, "Android gallery")
    require('href="https://github.com/sebastiengeorgesspiess-source/raumfenster"' in text,
            "Raumfenster link")
    schema = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', text)[1])
    items = schema["mainEntity"]
    require(items["numberOfItems"] == len(scenes), "Structured count")
    require([i["url"] for i in items["itemListElement"]] == [ORIGIN + s for s in scenes],
            "Structured URLs")
    for scene in scenes:
        require(urlsplit(scene).query == "lang=" + language, "Scene language")
        if FULL:
            local(scene)
    if FULL:
        local("/orbit-spatial-lab/")
        require(f"<loc>{ORIGIN}{path}</loc>" in local("/sitemap.xml").read_text("utf-8"),
                "Sitemap entry")
    return [s.replace("?lang=" + language, "") for s in scenes], assets


if __name__ == "__main__":
    require(inspect("en", "/xreal/") == inspect("de", "/de/xreal/"), "Language mismatch")
    print("OK: both languages, 12 scene links, 2 Beam Pro links and 17 local assets.")
