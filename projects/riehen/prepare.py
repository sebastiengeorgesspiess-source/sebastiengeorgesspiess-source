"""Prepare a local Riehen atlas from the checked sources and public resources."""
from pathlib import Path
from urllib.request import Request, HTTPRedirectHandler, build_opener
import argparse
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parent
BASE = 'https://sebastienspiess.ch/'
MAX_BYTES = 12 * 1024 * 1024


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def safe(root, name):
    if not re.fullmatch(r'[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*', name):
        raise ValueError(name)
    path = root / name
    if not path.resolve().is_relative_to(root) or path.resolve() != path:
        raise ValueError(name)
    return path


def history_endpoints(payload):
    # Limit the preview to the two ends of each series.
    result = json.loads(payload)
    if result['schema'] != 1:
        raise ValueError('Unknown inventory format')
    groups = result['collections']
    paths = []
    for kind in ('trees', 'buildings', 'planning'):
        rows = groups[kind]
        groups[kind] = [rows[i] for i in sorted({0, len(rows)-1})] if rows else []
        for row in groups[kind]:
            name = row['file']
            if not re.fullmatch('local-history/' + kind + r'-\d{4}-\d\d-\d\d-[0-9a-f]{16}\.json', name):
                raise ValueError('Unexpected archive path')
            paths.append('regions/riehen/' + name)
    return json.dumps(result).encode(), paths


def prepare(source=None):
    client = build_opener(NoRedirect)
    spec = json.loads((ROOT / 'resources.json').read_bytes())
    entries = (ROOT / 'SHA256SUMS').read_text('ascii').splitlines()
    spec['fixed'] = {}
    for entry in entries:
        digest, name = entry.split('  ', 1)
        if not re.fullmatch(r'[0-9a-f]{64}', digest) or name in spec['fixed']:
            raise ValueError('Invalid checksum entry')
        spec['fixed'][name] = digest
    out = ROOT / 'runtime'
    if out.resolve() != out:
        raise ValueError('Use a normal runtime directory')
    for item in (ROOT / 'site').rglob('*'):
        if item.is_file():
            rel = item.relative_to(ROOT / 'site').as_posix()
            target = safe(out, rel)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(safe(ROOT / 'site', rel).read_bytes())
    missing = []
    pending = [*spec['fixed'].items(), *((s, None) for s in spec['feeds'])]
    for rel, expected in pending:
        target = safe(out, rel)
        if expected and target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == expected:
            continue
        if not expected and target.suffix != '.json':
            raise ValueError(rel)
        try:
            if source:
                with safe(source, rel).open('rb') as stream:
                    data = stream.read(MAX_BYTES + 1)
            else:
                req = Request(BASE + rel, headers={
                    'User-Agent': 'RiehenAtlas/1.0 (+https://sebastienspiess.ch/regions/riehen/)',
                    'Accept': 'application/json' if not expected else '*/*',
                })
                with client.open(req, timeout=20) as stream:
                    data = stream.read(MAX_BYTES + 1)
            if not data or len(data) > MAX_BYTES:
                raise ValueError('Size outside allowed range')
            if expected:
                if hashlib.sha256(data).hexdigest() != expected:
                    raise ValueError('Published asset has changed')
            elif not isinstance(json.loads(data), (list, dict)):
                raise ValueError('Unexpected data structure')
            if rel == 'regions/riehen/history.json':
                data, extra = history_endpoints(data)
                pending.extend((name, None) for name in extra)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
        except (OSError, ValueError) as error:
            missing.append(rel)
            print('Unavailable', rel, type(error).__name__, getattr(error, 'code', ''))
    if missing:
        raise SystemExit(f'{len(missing)} resource(s) unavailable. Check the release before use.')
    # This archive hosts the atlas only. Keep the external 3D world and its credits reachable.
    js = out / 'regions/riehen/field-atlas/atlas.js'
    text = js.read_text('utf8')
    for path in ('/riehen-2200/?lang=', '/riehen-2200/${tr('):
        text = text.replace(path, BASE.rstrip('/') + path)
    js.write_bytes(text.encode('utf8'))
    print('Ready at /regions/riehen/?lang=en#outlook')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--from-folder', type=Path, help='Use an existing local copy of the public site')
    args = cli.parse_args()
    prepare(args.from_folder.resolve() if args.from_folder else None)
