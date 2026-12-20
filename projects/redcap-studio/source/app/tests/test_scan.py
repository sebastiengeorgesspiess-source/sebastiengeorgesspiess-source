from pathlib import Path
import sys, unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from pilot import make_draft,extract,check

class ScanTest(unittest.TestCase):
    def test_position(self):
        from ocr import scale
        labels=[('Nie',100,30),('Selten',300,30),('Sehr',480,30)]
        second=[('oft',510,30)]
        marks=[('Lh:',100,30),('Lh',300,30),('Ls',500,30)]
        self.assertEqual(scale([labels,second,marks]),(3,['','',''],['Nie','Selten','Sehr oft']))
        self.assertIsNone(scale([labels,marks[:-1]]))
        self.assertIsNone(scale([labels,[marks[0],('Lh',145,30),marks[-1]]]))
        self.assertEqual(scale([labels,[('3',100,30),('1',300,30),('0',500,30)]])[1],['3','1','0'])
    def test_review(self):
        p=self.draft('1. Wie oft?\n0, Nie\n1, Oft')
        for value in [', Nie | 1, Oft','0, Nie | 0, Oft','0, Nie | 1,   ','0, Nie | 1, Nie']:
            p['fields'][1]['row'][5]=value
            self.assertGreater(check(p)['errors'],0)
        p['fields'][1]['row'][5]='0, Nie | 1, Oft'
        self.assertEqual(check(p)['errors'],0)
    def draft(self,lines):
        src=extract(lines.encode(),'sample.txt')
        src['kind']='pdf'
        for u in src['units']:u['ocr']=True
        return make_draft(src)

    def test_scale(self):
        p=self.draft("1. Wie oft war\nder Raum im\nJuni belegt?\nNie Selten Oft Immer\nLl L2 Li Ll")
        r=p['fields'][1]['row']
        self.assertEqual(r[4],'Wie oft war der Raum im Juni belegt?')
        self.assertEqual((r[3],r[5]),('radio',''))
        self.assertTrue(any(f['level']=='error' and f['index']==1 and 'Code' in f['message'] for f in check(p)['findings']))
    def test_free(self):
        self.assertEqual(self.draft("1. Was fehlt?\nFreitext:")['fields'][1]['row'][3],'notes')
    def test_explicit(self):
        self.assertEqual(self.draft("1. Wie oft?\n0, Nie\n1, Oft")['fields'][1]['row'][5],'0, Nie | 1, Oft')
