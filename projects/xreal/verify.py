"""Verify both entry pages, exact scene order, controller, templates and shipped files."""
import hashlib
import html
import json
import re
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

HERE = Path(__file__).resolve().parent
FULL = HERE.name == 'tools'
ROOT = (HERE.parent / 'portal' if FULL else HERE / 'web').resolve()
record = json.loads((HERE / 'tour-files.json').read_bytes())


def check(test, message):
    if not test:
        raise SystemExit(message)


def file(path):
    p = (ROOT / path.lstrip('/')).resolve()
    check(ROOT in p.parents, path)
    return p


def directory(lang):
    page = file(('/de' if lang == 'de' else '') + '/xreal/index.html').read_text('utf8')
    links = [html.unescape(v) for v in re.findall(r'<a class="scene" href="([^"]+)"', page)]
    check(len(set(links)) == len(links) == 22, 'Expected 22 unique scenes')
    check(f'href="/xreal/tour/?lang={lang}"' in page, 'Tour launch link')
    check('href="/orbit-spatial-lab/' in page and 'github.com/sebastiengeorgesspiess-source/raumfenster' in page, 'Beam Pro projects')
    meta = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', page, re.S)[1])['mainEntity']
    check(meta['numberOfItems'] == len(links), 'Schema count')
    check([el['url'] for el in meta['itemListElement']] == ['https://sebastienspiess.ch' + u for u in links], 'Structured links')
    for url in links:
        check(parse_qs(urlsplit(url).query).get('lang') == [lang], 'Scene language')
    for ref in re.findall(r'(?:src|href|poster)="(/[^"]+)"', page):
        path = urlsplit(ref).path
        if path.endswith(('.webp','.jpg','.mp4','.js','.css')):
            check(path[1:] in record['included'], 'Untracked resource ' + path)
    return [re.sub(r'[?&]lang=' + lang + '$', '', u) for u in links]


if __name__ == '__main__':
    for name, sha in record['included'].items():
        check(hashlib.sha256(file(name).read_bytes()).digest().hex(':', 4) == sha, 'Mismatch ' + name)
    player = file('xreal/tour/index.html').read_text('utf8')
    scenes = json.loads(re.search(r'const scenes=(\[.*?\]);\n', player)[1])
    check(directory('de') == directory('en') == [s['path'] for s in scenes], 'Catalog order')
    check(len(set(s['id'] for s in scenes)) == 22, 'Duplicate scene keys')
    for scene in scenes:
        template = scene['asset'][1:]
        check(template in record['included'] or template in record['external'], template)
        check(re.search(r'-[0-9a-f]{12}\.json$', template), template)
        if file(template).is_file():
            check('parent.orbitPlayer.connect(window)' in json.loads(file(template).read_bytes()), template)
    for name, sha in record['external'].items():
        if file(name).is_file():
            check(hashlib.sha256(file(name).read_bytes()).digest().hex(':', 4) == sha, 'External mismatch ' + name)
    print('OK · 22 scenes · German and English ·',len(record['included']),'verified files ·',len(record['external']),'separate dependencies')
