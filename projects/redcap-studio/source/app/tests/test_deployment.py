"""Actual HTTP tests, including simulated upstream headers, without a real proxy."""
import http.client
import hashlib
import io
import json
import re
import secrets
import threading
import unittest
import zipfile
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server
from test_quality import release
from test_blocks import recipe, approve
from pilot import check, package, InputError

def settings():
    return dict(FW_ORIGIN='https://studio.example.org', FW_USERS='test1,test2',
                FW_GATEWAY_KEY=secrets.token_hex(32))

class ServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cfg = settings()
        cls.app = server.Application(server.Gateway(cls.cfg))
        cls.http = server.make_server(cls.app, 0)
        cls.loop = threading.Thread(target=cls.http.run, daemon=True)
        cls.loop.start()

    @classmethod
    def tearDownClass(cls):
        cls.http.task_dispatcher.shutdown()
        cls.http.close()
        cls.loop.join(3)

    def call(self, path='/', body=None, token='', **changes):
        headers={'Host':'studio.example.org', 'Origin':self.cfg['FW_ORIGIN'],
                 'X-FW-User':'test1', 'X-FW-Gateway':self.cfg['FW_GATEWAY_KEY'],
                 'Content-Type':'application/json'}
        headers['X-Pilot-Token'] = token
        headers.update(changes)
        con = http.client.HTTPConnection('127.0.0.1', self.http.effective_port, timeout=15)
        if isinstance(body,dict):
            body=json.dumps(body).encode()
        con.request('POST' if body is not None else 'GET',path,body=body,headers=headers)
        res=con.getresponse()
        result=res.status,res.read()
        con.close()
        return result

    def test_configuration_required(self):
        for name in settings():
            config=settings()
            del config[name]
            with self.assertRaises(ValueError):
                server.Gateway(config)
        for origin in ['http://studio.example.org','https://host.example/other','https://user@company.example']:
            with self.assertRaises(ValueError):
                server.Gateway({**settings(),'FW_ORIGIN':origin})

    def test_reject_direct_access(self):
        self.assertEqual(self.http.effective_host,'127.0.0.1')
        for args in [{'X-FW-Gateway':''},{'X-FW-User':''},{'X-FW-User':'other'},
                     {'Host':'127.0.0.1'}, {'X-FW-User':'test1,test2'}]:
            for path in ['/','/api/library','/api/health','/examples/fragebogen.pdf']:
                self.assertEqual(self.call(path,**args)[0],403)

    def test_two_users_and_real_document(self):
        tokens=[]
        for user in ['test1','test2']:
            status,page=self.call(**{'X-FW-User':user})
            self.assertEqual(status,200)
            self.assertIn('internen Server'.encode(),page)
            self.assertNotIn(b'__SESSION_TOKEN__',page)
            self.assertNotIn(self.cfg['FW_GATEWAY_KEY'].encode(),page)
            tokens.append(re.search(b'name="pilot-token" content="([0-9a-f]+)"',page)[1].decode())
        self.assertNotEqual(*tokens)
        self.assertEqual(self.call('/api/compose',recipe(),tokens[1])[0],403)
        self.assertEqual(self.call('/api/compose',recipe(),tokens[0],Origin='https://wrong.example')[0],403)
        status,response=self.call('/api/compose',recipe(),tokens[1],**{'X-FW-User':'test2'})
        self.assertEqual(status,200)
        p=release(approve(json.loads(response)['project']))
        self.assertEqual(self.call('/api/package',p,tokens[1],**{'X-FW-User':'test2'})[0],200)
        sample=self.call('/examples/fragebogen.pdf')[1]
        status,response=self.call('/api/extract',sample,tokens[0],**{'X-File-Name':'Beispiel.pdf'})
        self.assertEqual(status,200)
        self.assertEqual(len(json.loads(response)['project']['fields']),9)
        self.assertEqual(json.loads(self.call('/api/health')[1])['mode'],'server')

    def test_schedule(self):
        p=approve(server.compose(recipe()))
        p['expected_fields']='study_id, contact_date study_id'
        p['visit_plan']=[{'label':name,'forms':['fragebogen']} for name in ['Tag 0','Tag 7']]
        with zipfile.ZipFile(io.BytesIO(package(p))) as z:
            setup=json.loads(z.read('project_setup.json'))
            self.assertEqual(setup['events'],p['visit_plan'])
            self.assertEqual(setup['expected_fields'],['study_id','contact_date'])
            self.assertEqual(setup['status'],'manual_review_required')
            self.assertEqual(json.loads(z.read('review.json'))['visit_plan'],p['visit_plan'])
        p['expected_fields']='unbekannt'
        self.assertFalse(check(p)['ready'])
        with self.assertRaises(InputError):
            package(p)

    def test_schedule_invalid(self):
        p=approve(server.compose(recipe()))
        for a in (None,{},[{'label':1,'forms':[]}],[{'label':'A','forms':[]}] * 25):
            with self.assertRaises(InputError):
                check({**p,'visit_plan':a})
        for a in (['fragebogen','fragebogen'],[],['unknown']):
            self.assertFalse(check({**p,'visit_plan':[{'label':'Tag 1','forms':a}]})['ready'])
        p['visit_plan']=[{'label':s,'forms':['fragebogen']} for s in ['Tag 1',' tag 1 ']]
        self.assertFalse(check(p)['ready'])

    def test_assets_and_isolation(self):
        for path in server.STATIC:
            self.assertEqual(self.call(path)[0],200)
        for path in ['/server.py','/vendor/','/.env','/examples/private.pdf']:
            self.assertEqual(self.call(path)[0],404)

    def test_studio_notice(self):
        page = self.call()[1]
        self.assertIn(b"REDCap Studio", page)
        self.assertIn(b"Leere Vorlagen", page)
        self.assertNotIn(b"Kein KI-Aufruf", page)
        self.assertIn(server.STUDIO_RELEASE.encode(), page)
        self.assertEqual(json.loads(self.call('/api/health')[1])['studio_release'],server.STUDIO_RELEASE)

    def test_studio_approval_and_receipt(self):
        session_token_value = re.search(b'name="pilot-token" content="([0-9a-f]+)"',self.call()[1])[1].decode()
        project = server.compose(recipe())
        self.assertEqual(self.call('/api/package',project,session_token_value)[0],422)
        approved = approve(project)
        approved['exported_by'] = "test2"
        self.assertEqual(self.call('/api/dictionary',approved,session_token_value)[0],422)
        release(approved)
        code,csv_body=self.call('/api/dictionary',approved,session_token_value)
        self.assertEqual(code,200)
        status, body = self.call('/api/package',approved,session_token_value)
        self.assertEqual(status,200)
        with zipfile.ZipFile(io.BytesIO(body)) as z:
            self.assertEqual(csv_body,z.read("dictionary.csv"))
            self.assertTrue(json.loads(z.read("abschluss.json"))["csv_roundtrip"])
            receipt = json.loads(z.read("studio-export.json"))
            self.assertEqual(receipt["exported_by"], "test1")
            self.assertEqual(receipt["target_status"], "manual_review_required")
            for name in ["dictionary.csv","review.json"]:
                self.assertEqual(receipt["sha256"][name],hashlib.sha256(z.read(name)).hexdigest())
            self.assertNotIn(self.cfg["FW_GATEWAY_KEY"],json.dumps(receipt))
