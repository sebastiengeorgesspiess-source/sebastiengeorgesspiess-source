"""Check both versions of the project directory without contacting any services."""
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import urlsplit
import re

def verify_directory(root, media):
    def expect(ok, reason):
        if not ok:
            raise SystemExit(reason)

    class Document(HTMLParser):
        def __init__(self, filename):
            super().__init__()
            self.refs = []
            self.lang = None
            self.canonical = None
            self.links = []
            self.catalog = None
            self.collect = False
            self.feed((root / filename).read_text(encoding="utf8"))

        def handle_starttag(self, tag, attrs):
            attrs = dict(attrs)
            if tag == "html":
                self.lang = attrs["lang"].split("-")[0]
            if tag == "script":
                self.collect = attrs.get("id") == "catalog"
                if "projects-compass-" in attrs.get("src", ""):
                    self.refs.append(attrs["src"].lstrip("/"))
            if tag == "link" and attrs.get("rel") == "canonical":
                self.canonical = attrs["href"]
            if tag == "a" and "href" in attrs:
                self.links.append(attrs["href"])

        def handle_endtag(self, tag):
            if tag == "script":
                self.collect = False

        def handle_data(self, data):
            if self.collect:
                self.catalog = json.loads(data)

    prior = None
    for i, (language, home, route) in enumerate((
        ("de", "de/index.html", "de/projekte/"),
        ("en", "index.html", "projects/"),
    )):
        index = Document(home)
        expect(len(index.refs) == 1, "Missing homepage controller")
        script = index.refs[0]
        expect(re.fullmatch(r"assets/projects-compass-[a-f0-9]{12}\.js", script), script)
        js = (root / script).read_bytes()
        expect(hashlib.sha256(js).hexdigest()[:12] in script, "Wrong controller version")
        expect("/" + route in index.links and "/" + route + "#experiments" in index.links, home)
        expect(all(key in js for key in (b"#world/0", b"#world/1", b"#places", b"#research")), home)
        page = Document(route + "index.html")
        expect(index.lang == page.lang == language, route)
        expect(page.canonical == "https://sebastienspiess.ch/" + route, route)
        expect(prior is None or prior == page.catalog, "Catalogues diverge")
        prior = page.catalog
        entries, covers = page.catalog[i], page.catalog[2]
        expect(len(entries) == len(covers) == 80, "Unexpected directory size")
        expect([item[4] for item in entries] == page.links, "Fallback links differ")
        for item, cover in zip(entries, covers):
            for url in (item[4], cover):
                part = urlsplit(url)
                expect(url.startswith("/") and not part.netloc and not part.scheme and
                       ".." not in part.path.split("/") and "\\" not in url, "Invalid route")
            key = cover[1:]
            f = root / key
            expect(key in media or f.is_file(), "Unknown cover " + key)
            if f.exists() and key in media:
                expect(hashlib.sha256(f.read_bytes()).hexdigest() == media[key], key)
    print("Verified both project directories, 80 entries per language and all cover references.")
