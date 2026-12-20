"""Institution rules on a synthetic project, including the package gate."""
import json, io, zipfile, unittest
from test_protocol import sample, check, package, InputError

def site():
    return dict(schema='fw-institution-1',org='Example institution',target='test-1',id='',limit=100,plan=True)

class ProfileTests(unittest.TestCase):
    def test_valid(self):
        s=sample()
        s['institution_profile']=site()
        self.assertTrue(check(s)['ready'])
        with zipfile.ZipFile(io.BytesIO(package(s))) as z:
            self.assertEqual(json.loads(z.read('project_setup.json'))['institution_profile'], site())
            self.assertIn(b'TEST PACKAGE', z.read('README.txt'))
    def test_mismatch(self):
        for option in [dict(id='unmatched_id'),dict(limit=3)]:
            s=sample()
            s['institution_profile']={**site(),**option}
            self.assertFalse(check(s)['ready'])
            with self.assertRaises(InputError):package(s)
    def test_required_plan(self):
        s=sample()
        s.pop('protocol_plan')
        self.assertTrue(check(s)['ready'])
        s['institution_profile']=site()
        self.assertFalse(check(s)['ready'])
    def test_invalid_policy(self):
        for option in [dict(id='BAD'),dict(limit=0),dict(limit=101),dict(limit=True),dict(org=''),dict(plan='yes'),dict(extra=True),dict(target='  ')]:
            s=sample()
            s['institution_profile']={**site(),**option}
            with self.assertRaises(InputError):check(s)
