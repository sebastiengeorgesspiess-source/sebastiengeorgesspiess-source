import io, json, zipfile, csv, hashlib, base64, re
from pilot import check, package, extract, make_draft, InputError, MAX_BYTES, VERSION
from blocks import catalog, compose
from datetime import datetime, timezone
import ocr

class ScanNeeded(BaseException):
    pass

def scan(raw, page):
    if str(page) not in scans:
        raise ScanNeeded(page)
    return ocr.Scan(scans[str(page)])

ocr.read_scan = scan

def process(path, raw):
    if path == '/api/library':
        return catalog()
    if not 0 < len(raw) <= MAX_BYTES:
        raise InputError('Leere oder zu grosse Datei / Empty or oversized file')
    if path == '/api/extract':
        return {'project': make_draft(extract(raw, filename))}
    #PROCESS

def handle():
    try:
        result = process(endpoint, payload.to_py().tobytes())
        if isinstance(result, bytes):
            return json.dumps({'binary': base64.b64encode(result).decode()})
        return json.dumps({'value': result},allow_nan=False)
    except ScanNeeded as exc:
        return json.dumps({'scan': exc.args[0]})
    except InputError as exc:
        return json.dumps({'error': str(exc)})
    except Exception:
        return json.dumps({'error':'Bitte Dateiformat prüfen / Check the file format.'})
