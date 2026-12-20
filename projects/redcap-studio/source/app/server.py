"""One WSGI application. Standalone, or local upstream of an authenticated gateway."""
import argparse
import io
import zipfile
from datetime import datetime, timezone

STUDIO_RELEASE = "0.3.2"
import hashlib
import hmac
from http import HTTPStatus
import json
import os
from pathlib import Path
import re
import secrets
import subprocess
import sys
import threading
from urllib.parse import unquote, urlsplit

from pilot import ROOT, MAX_BYTES, InputError, check, package, VERSION
from blocks import catalog, compose
from waitress import create_server

JS = ('app', 'model', 'builder', 'study', 'study-example', 'plan', 'study-ui', 'visits', 'planner', 'guide', 'language', 'quality', 'workflow')
STATIC = {'/' : ('index.html', 'text/html'), '/style.css': ('style.css', 'text/css')}
STATIC.update({f'/{s}.js': (s+'.js', 'text/javascript') for s in JS})
EXAMPLES = {'fragebogen.txt', 'fragebogen.pdf', 'fragebogen.docx', 'vorlage.xlsx', 'beispiel.csv'}
JSON = 'application/json; charset=utf-8'
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; "
       "img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
POSTS = {'/api/combine','/api/page','/api/dictionary', '/api/extract', '/api/compose', '/api/check', '/api/package'}


class Gateway:
    """Require both the proxy's private credential and an explicitly permitted subject."""
    def __init__(self, env):
        self.origin = env.get('FW_ORIGIN', '')
        self.key = env.get('FW_GATEWAY_KEY', '')
        self.users = {x.strip() for x in env.get('FW_USERS', '').split(',') if x.strip()}
        if not re.fullmatch(r'https://[a-z0-9][a-z0-9.-]*[a-z0-9](?::[1-9][0-9]{0,4})?', self.origin):
            raise ValueError('FW_ORIGIN benötigt eine HTTPS-Adresse ohne Pfad oder abschliessenden Schrägstrich.')
        parsed = urlsplit(self.origin)
        if parsed.port == 443 or '..' in parsed.hostname:
            raise ValueError('Bitte den kanonischen Hostnamen ohne Standardport verwenden.')
        self.host = parsed.netloc
        if not re.fullmatch('[a-f0-9]{64}', self.key):
            raise ValueError('FW_GATEWAY_KEY benötigt einen zufälligen Schlüssel aus 64 kleinen Hex-Zeichen.')
        if not self.users or any(not re.fullmatch(r'[A-Za-z0-9._@-]{1,128}', u) for u in self.users):
            raise ValueError('FW_USERS benötigt eine Liste erlaubter Benutzerkennungen.')

    def identity(self, env):
        key = env.get('HTTP_X_FW_GATEWAY', '')
        user = env.get('HTTP_X_FW_USER', '')
        if (env.get('HTTP_HOST') == self.host and key.isascii()
                and hmac.compare_digest(self.key, key) and user in self.users):
            return user
        return None


def process(path, env, raw):
    if path == '/api/page':
        import base64
        page=env.get("HTTP_X_PAGE","")
        if not re.fullmatch(r"[1-9][0-9]?",page) or int(page)>80 or not raw.startswith(b"%PDF"):
            raise InputError("Ungültige PDF-Seite.")
        proc=subprocess.run(["pdftoppm","-singlefile","-scale-to","1650","-png","-f",page,"-l",page,"-"],
            input=raw,capture_output=True,timeout=8,env={"PATH":os.defpath,"HOME":"/tmp"})
        if proc.returncode or not proc.stdout.startswith(b"\x89PNG"):
            raise InputError("Keine Vorschau. Bitte Original separat öffnen.")
        return {"png":base64.b64encode(proc.stdout).decode()}
    if path == '/api/extract':
        filename = unquote(env.get('HTTP_X_FILE_NAME', 'fragebogen.txt'))
        name = re.split(r'[/\\]', filename)[-1]
        if len(name) > 180 or re.search(r'[\x00-\x1f]', name):
            raise InputError('Dateiname zu lang oder ungültig.')
        # No document names on the command line and no gateway credentials in worker.
        child_env = {k:v for k,v in os.environ.items() if k.upper() not in ('FW_GATEWAY_KEY','FW_USERS','FW_ORIGIN')}
        result = subprocess.run([sys.executable, '-B', '-X', 'utf8', str(ROOT/'worker.py')],
                                input=name.encode()+b'\n'+raw, capture_output=True,
                                timeout=30, cwd=ROOT, env=child_env)
        output = json.loads(result.stdout.decode('utf-8'))
        if result.returncode or 'error' in output:
            raise InputError(output.get('error','Extraktion fehlgeschlagen.'))
        return output
    if env.get('CONTENT_TYPE','').split(';',1)[0].strip().lower() != 'application/json':
        raise InputError('JSON erforderlich.')
    state = json.loads(raw.decode('utf-8'))
    if path == '/api/combine':
        from batch import combine
        try:return {"project":combine(state)}
        except (KeyError,IndexError) as exc:raise InputError("Unvollständige Vorlage.") from exc
    if path == '/api/compose':
        draft = compose(state)
        return {'project': draft, 'checks': check(draft)}
    from quality import assess
    report = assess(state)
    if path == '/api/check':
        return report
    if not report['ready']:
        raise InputError('Export gesperrt. Abschlussprüfung und Quellenabgleich kontrollieren.')
    archive = package(state)
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        data = z.read('dictionary.csv')
        from pilot import HEADERS
        import csv
        actual = list(csv.reader(io.StringIO(data.decode('utf8'), newline=''), strict=True))
        if actual != [HEADERS] + [f['row'] for f in state['fields']]:
            raise InputError('CSV-Rücklesetest fehlgeschlagen.')
    if path == '/api/dictionary':
        return data
    buf = io.BytesIO(archive)
    with zipfile.ZipFile(buf,'a') as z:
        z.writestr('abschluss.json', json.dumps(dict(report['quality'], csv_roundtrip=True,
                   dictionary_sha256=hashlib.sha256(data).hexdigest()), ensure_ascii=False,indent=2))
    return buf.getvalue()


class Application:
    def __init__(self, gateway=None):
        self.gateway = gateway
        self.session_signing_key = secrets.token_bytes(32)
        self.gate = threading.BoundedSemaphore(2 if gateway else 1)

    def token(self, subject):
        return hmac.new(self.session_signing_key, subject.encode(), hashlib.sha256).hexdigest()

    def __call__(self, env, start_response):
        def send(code, body, kind=JSON, filename=None):
            if not isinstance(body, bytes):
                body = json.dumps(body, ensure_ascii=False).encode()
            headers = [('Content-Type',kind), ('Content-Length',str(len(body))),
                       ('Cache-Control','no-store'), ('X-Content-Type-Options','nosniff'),
                       ('Referrer-Policy','no-referrer'), ('Content-Security-Policy',CSP),
                       ('Permissions-Policy','camera=(), microphone=(), geolocation=()')]
            if filename:
                headers.append(('Content-Disposition',f'attachment; filename="{filename}"'))
            start_response(f'{code} {HTTPStatus(code).phrase}', headers)
            return [body]

        def fail(code, text):
            return send(code, {'error': text})

        port, host = env['SERVER_PORT'], env.get('HTTP_HOST','')
        if self.gateway:
            subject = self.gateway.identity(env)
            origin = self.gateway.origin
        else:
            subject = 'local' if host in (f'127.0.0.1:{port}', f'localhost:{port}') else None
            origin = 'http://' + host
        if not subject or env.get('HTTP_SEC_FETCH_SITE') == 'cross-site':
            return fail(403, 'Zugriff nicht erlaubt.')
        token = self.token(subject)
        path, method = env['PATH_INFO'], env['REQUEST_METHOD']
        if method == 'GET':
            if path in STATIC:
                name, kind = STATIC[path]
                body = (ROOT/'public'/name).read_bytes()
                if path == '/':
                    mode = 'server' if self.gateway else 'local'
                    badge = 'Interner Server' if self.gateway else 'Lokal auf diesem Gerät'
                    note = ('Vorlagen und Entwürfe werden zur Verarbeitung an den internen Server gesendet. '
                            'Arbeitsstände als Datei sichern.' if self.gateway else
                            'Vorlagen und Entwürfe werden auf diesem Gerät verarbeitet. Arbeitsstände als Datei sichern.')
                    for tag, value in [('__SESSION_TOKEN__',token),('__MODE__',mode),('__BADGE__',badge),('__NOTICE__',note)]:
                        body = body.replace(tag.encode(), value.encode())
                return send(200, body, kind+'; charset=utf-8')
            if path == '/api/health':
                return send(200, {'version': VERSION, 'mode': 'server' if self.gateway else 'local',
                                  'studio_release':STUDIO_RELEASE, 'redcap_connected':False, 'ai_enabled':False})
            if path == '/api/library':
                return send(200, catalog())
            if path.startswith('/examples/') and path[10:] in EXAMPLES:
                name = path[10:]
                return send(200,(ROOT/'examples'/name).read_bytes(),'application/octet-stream',name)
            return fail(404, 'Nicht gefunden.')
        if method != 'POST':
            return fail(405, 'Methode nicht unterstützt.')
        provided = env.get('HTTP_X_PILOT_TOKEN','')
        if env.get('HTTP_ORIGIN') != origin or not provided.isascii() or not hmac.compare_digest(provided,token):
            return fail(403, 'Sitzung ungültig. Arbeitsstand sichern und Seite neu laden.')
        if path not in POSTS:
            return fail(404, 'Unbekannter Endpunkt.')
        try:
            size = int(env.get('CONTENT_LENGTH') or '0')
        except ValueError:
            return fail(400, 'Ungültige Länge.')
        if not 0 < size <= MAX_BYTES:
            return fail(413, 'Leere oder zu grosse Anfrage.')
        if not self.gate.acquire(timeout=1 if self.gateway else 0):
            return fail(429, 'Dienst belegt. Bitte nochmals prüfen.')
        try:
            raw = env['wsgi.input'].read(size)
            if len(raw) != size:
                raise InputError('Upload unvollständig.')
            value = process(path, env, raw)
            if path == '/api/dictionary':
                return send(200,value,'text/csv; charset=utf-8','dictionary.csv')
            if path == '/api/package':
                if self.gateway:
                    # Exporting subject comes from the gateway, never from the uploaded draft.
                    buf = io.BytesIO(value)
                    with zipfile.ZipFile(buf, 'a') as archive:
                        receipt = {
                            "schema": "studio-export-v1", "release": STUDIO_RELEASE, "base": VERSION,
                            "exported_at_utc": datetime.now(timezone.utc).isoformat(),
                            "exported_by": subject, "target_status": "manual_review_required",
                            "sha256": {name: hashlib.sha256(archive.read(name)).hexdigest()
                                       for name in ("dictionary.csv", "review.json")},
                        }
                        archive.writestr("studio-export.json", json.dumps(receipt, indent=2))
                    value = buf.getvalue()
                return send(200, value, 'application/zip', 'redcap-testpaket.zip')
            return send(200, value)
        except subprocess.TimeoutExpired:
            return fail(422,'Verarbeitung nach 30 Sekunden abgebrochen. Bitte kleineres Dokument verwenden.')
        except InputError as exc:
            return fail(422, str(exc))
        except (ValueError, OSError, LookupError, TypeError, AttributeError, RecursionError, OverflowError):
            return fail(422, 'Ungültige oder nicht unterstützte Anfrage.')
        finally:
            self.gate.release()


def make_server(app, port, host='127.0.0.1'):
    return create_server(app, host=host, port=port, threads=4, connection_limit=16,
                         max_request_body_size=MAX_BYTES+1, max_request_header_size=16384,
                         inbuf_overflow=MAX_BYTES+1, channel_timeout=45, asyncore_loop_timeout=1,
                         expose_tracebacks=False, ident='Formularwerkstatt')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int)
    parser.add_argument('--server', action='store_true', help='Nur hinter einem authentifizierten HTTPS-Gateway')
    args = parser.parse_args()
    try:
        gateway = Gateway(os.environ) if args.server else None
    except ValueError as exc:
        parser.error(str(exc))
    port = args.port if args.port is not None else (8794 if gateway else 8793)
    if not 1 <= port <= 65535:
        parser.error('Ungültiger Port.')
    http = make_server(Application(gateway), port, '127.0.0.1')
    print(f'Formularwerkstatt {VERSION} · ' + ('Server hinter Gateway ' if gateway else 'Einzelplatz ') +
          f'· 127.0.0.1:{port}', flush=True)
    try:
        http.run()
    finally:
        http.task_dispatcher.shutdown()
        http.close()


if __name__ == '__main__':
    main()
