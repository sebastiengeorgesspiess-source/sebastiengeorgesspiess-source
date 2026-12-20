"""Real HTTP boundary tests with a temporary loopback server and synthetic input."""
import http.client
import io
import json
from pathlib import Path
import sys
import threading
import unittest
import zipfile
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from test_quality import release
from pilot import ROOT, MAX_BYTES, field_digest

class HTTPTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = server.Application()
        cls.http = server.make_server(cls.app, 0)
        cls.thread = threading.Thread(target=cls.http.run, daemon=True)
        cls.thread.start()
        cls.port = cls.http.effective_port
        cls.host = f'127.0.0.1:{cls.port}'

    @classmethod
    def tearDownClass(cls):
        cls.http.task_dispatcher.shutdown(); cls.http.close(); cls.thread.join(3)

    def request(self, method, path, body=None, headers=None):
        conn = http.client.HTTPConnection('127.0.0.1', self.port, timeout=40)
        default = {'Host':self.host, 'Origin':'http://'+self.host,
                   'X-Pilot-Token':self.app.token('local'), 'Content-Type':'application/json'}
        default.update(headers or {})
        conn.request(method, path, body, default)
        reply = conn.getresponse(); result=(reply.status, dict(reply.getheaders()), reply.read())
        conn.close(); return result

    def draft(self):
        status, _, body = self.request('POST','/api/extract',
            (ROOT/'examples/fragebogen.pdf').read_bytes(),
            {'Content-Type':'application/octet-stream','X-File-Name':'fragebogen.pdf'})
        self.assertEqual(status,200)
        return json.loads(body)['project']

    def test_health_headers_and_private_paths(self):
        status, headers, body = self.request('GET','/api/health')
        self.assertEqual(status,200); self.assertFalse(json.loads(body)['redcap_connected'])
        self.assertEqual(headers['Cache-Control'],'no-store')
        self.assertIn("frame-ancestors 'none'",headers['Content-Security-Policy'])
        for path in ['/pilot.py','/backup/manifest.json','/examples/../pilot.py','/%2e%2e/pilot.py']:
            self.assertEqual(self.request('GET',path)[0],404)

    def test_cross_origin_and_token_boundary(self):
        for change in [{'Origin':'https://example.org'},{'X-Pilot-Token':''},
                       {'Host':'example.org'},{'Sec-Fetch-Site':'cross-site'}]:
            self.assertEqual(self.request('POST','/api/check',b'{}',change)[0],403)
        self.assertEqual(self.request('GET','/',headers={'Host':'attacker.example'})[0],403)

    def test_real_pdf_worker_and_export_gate(self):
        state=self.draft(); self.assertEqual(len(state['fields']),9)
        self.assertEqual(self.request('POST','/api/package',json.dumps(state))[0],422)
        state['reviewer']='SYNTHETIC-HTTP-TEST';state['source_reviewed']=True
        for field in state['fields']:field['reviewed_hash']=field_digest(field)
        self.assertEqual(self.request('POST','/api/dictionary',json.dumps(state))[0],422)
        release(state)
        status, headers, body=self.request('POST','/api/package',json.dumps(state))
        self.assertEqual(status,200);self.assertEqual(headers['Content-Type'],'application/zip')
        with zipfile.ZipFile(io.BytesIO(body)) as z:
            self.assertFalse(json.loads(z.read('checks.json'))['errors'])
            self.assertTrue(json.loads(z.read('abschluss.json'))['csv_roundtrip'])
            code, _, direct = self.request('POST','/api/dictionary',json.dumps(state))
            self.assertEqual(code,200)
            self.assertEqual(direct,z.read('dictionary.csv'))
            state['fields'][1]['row'][4]+=' changed'
            self.assertEqual(self.request('POST','/api/dictionary',json.dumps(state))[0],422)
            self.assertEqual(json.loads(z.read('checks.json'))['target_redcap_test'],'not_performed')

    def test_malformed_and_unsupported_inputs(self):
        for data, name in [(b'not a zip','file.docx'),(b'not a pdf','file.pdf'),(b'x','file.exe')]:
            self.assertEqual(self.request('POST','/api/extract',data,
                {'Content-Type':'application/octet-stream','X-File-Name':name})[0],422)
        for data in [b'not json',b'null',b'[]',b'{}']:
            self.assertEqual(self.request('POST','/api/check',data)[0],422)

    def test_declared_size_and_transfer_encoding(self):
        self.assertEqual(self.request('POST','/api/extract',b'x',{'Content-Length':str(MAX_BYTES+1)})[0],413)
        self.assertEqual(self.request('POST','/api/extract',b'ZZ\r\n',{'Transfer-Encoding':'chunked'})[0],400)

    def test_worker_serialization(self):
        self.app.gate.acquire()
        try:self.assertEqual(self.request('POST','/api/extract',b'1. Frage?',{'X-File-Name':'f.txt'})[0],429)
        finally:self.app.gate.release()

    def test_library_composition_and_provenance_export(self):
        from test_blocks import recipe, approve
        status, _, body = self.request('GET','/api/library')
        self.assertEqual(status,200);self.assertEqual(len(json.loads(body)['blocks']),6)
        status, _, body = self.request('POST','/api/compose',json.dumps(recipe()))
        self.assertEqual(status,200)
        result=json.loads(body);self.assertEqual(result['checks']['errors'],0)
        self.assertEqual(len(result['project']['fields']),7)
        status, _, body = self.request('POST','/api/package',json.dumps(release(approve(result['project']))))
        self.assertEqual(status,200)
        with zipfile.ZipFile(io.BytesIO(body)) as z:self.assertIn('blocks.json',z.namelist())
        self.assertEqual(self.request('POST','/api/compose',b'{}')[0],422)
        self.assertEqual(self.request('POST','/api/compose',json.dumps(recipe()),{'X-Pilot-Token':''})[0],403)

if __name__=='__main__':unittest.main()
