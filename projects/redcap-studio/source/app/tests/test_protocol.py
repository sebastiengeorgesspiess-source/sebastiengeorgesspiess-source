"""Protocol reference and export gates, using only synthetic documents."""
import copy, io, json, sys, zipfile, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from pilot import ROOT, check, package, extract, make_draft, InputError
from test_blocks import approve

def sample():
    p=approve(make_draft(extract((ROOT/'examples'/'studie-30.csv').read_bytes(),'studie-30.csv')))
    p['visit_plan']=[
        {'label':'Tag 0','forms':['basisdaten','eingriff']},
        {'label':'Tag 7','forms':['nachbeobachtung']},
        {'label':'Tag 30','forms':['nachbeobachtung','versorgungsqualitaet']}]
    p['protocol_plan']={'version':'Test 1','events':copy.deepcopy(p['visit_plan'])}
    return p

class ProtocolTest(unittest.TestCase):
    def test_day_shift_blocks_even_with_no_orphans(self):
        p=sample()
        p['visit_plan'][1]['forms'].append(p['visit_plan'][2]['forms'].pop())
        result=check(p)
        self.assertFalse(result['ready'])
        self.assertEqual(result['schedule']['protocol']['status'],'mismatch')
        self.assertEqual(result['errors'],2)
        with self.assertRaises(InputError):package(p)

    def test_saved_and_exported(self):
        p=json.loads(json.dumps(sample()))
        self.assertTrue(check(p)['ready'])
        with zipfile.ZipFile(io.BytesIO(package(p))) as z:
            s=json.loads(z.read('project_setup.json'))
            self.assertEqual(s['protocol']['status'],'matched')
            self.assertEqual(s['protocol']['events'],p['visit_plan'])
            self.assertEqual(json.loads(z.read('review.json'))['protocol_plan'],p['protocol_plan'])

    def test_added_removed_renamed_reordered(self):
        for change in range(4):
            p=sample()
            events=p['visit_plan']
            if change==0:events.append({'label':'Tag 31','forms':['nachbeobachtung']})
            if change==1:events.pop(1)
            if change==2:events[1]['label']='Tag 8'
            if change==3:events.reverse()
            self.assertFalse(check(p)['ready'])

    def test_backward_compatibility(self):
        p=sample()
        del p['protocol_plan']
        self.assertEqual(check(p)['schedule']['protocol']['status'],'not_provided')

    def test_reject_corrupt_reference(self):
        for value in [None,{}, {'version':'v1','events':[]},{'version':'','events':sample()['visit_plan']},
                      {'version':'x','events':[{'label':'Tag 0','forms':['x','x']}]},
                      {'version':'x','events':[{'label':'Tag 0','forms':['x']}] * 2}]:
            with self.assertRaises(InputError):check({**sample(),'protocol_plan':value})

    def test_kit(self):
        s=make_draft(extract((ROOT/'examples'/'studieninstrumente.csv').read_bytes(),'kit.csv'))
        self.assertEqual(len(s['fields']),175)
        self.assertEqual(len({f['row'][1] for f in s['fields']}),24)
        self.assertEqual(check(s)['errors'],0)

    def test_all_matrix_states(self):
        from protocol import compare_to_reference
        p=sample()
        names=['basisdaten','eingriff','nachbeobachtung','versorgungsqualitaet']
        accepted=0
        for k in range(4096):
            es=[{'label':e['label'],'forms':[n for j,n in enumerate(names) if k&(1<<(i*4+j))]} for i,e in enumerate(p['visit_plan'])]
            result,issues=compare_to_reference(p,es)
            if not issues:
                accepted+=1
                self.assertEqual(es,p['visit_plan'])
        self.assertEqual(accepted,1)
