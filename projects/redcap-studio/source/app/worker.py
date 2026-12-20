"""Single extraction job: stdin bytes -> stdout JSON, invoked with a timeout."""
import json
import sys
from pilot import extract, make_draft, InputError, MAX_BYTES

if __name__ == '__main__':
    try:
        name=sys.stdin.buffer.readline(1024).decode('utf8').rstrip('\n')
        result=make_draft(extract(sys.stdin.buffer.read(MAX_BYTES+1),name))
        sys.stdout.buffer.write(json.dumps({'project':result},ensure_ascii=False).encode('utf-8'))
    except Exception as exc:
        message=str(exc) if isinstance(exc,InputError) else 'Dokument konnte nicht verarbeitet werden.'
        sys.stdout.buffer.write(json.dumps({'error':message},ensure_ascii=False).encode('utf-8'))
        sys.exit(1)
