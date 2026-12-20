from pathlib import Path
import sys, unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from pilot import extract,make_draft,field_digest
from quality import assess

def release(state):
    state["verified_pages"]=assess(state)["quality"]["pages"]
    state.update(expected_count=len(state["fields"])-1,instrument_origin="own")
    state["decisions"]={key:"heading" for key in assess(state)["quality"]["unmatched"]}
    state["final_ack"]=assess(state)["quality"]["fingerprint"]
    return state

class FinalTests(unittest.TestCase):
    def setUp(self):
        self.s=make_draft(extract(b"Title\n1. Test?\n1, Good\n2, Bad\n","test.txt"))
        self.s.update(source_reviewed=True,reviewer="QA")
        for f in self.s["fields"]: f["reviewed_hash"]=field_digest(f)
        release(self.s)
        self.assertTrue(assess(self.s)["ready"])
    def test_coverage(self):
        self.s["decisions"]={}
        self.assertFalse(assess(self.s)["quality"]["eligible"])
    def test_rights(self):
        self.s["instrument_origin"]="shared"
        self.assertFalse(assess(self.s)["quality"]["eligible"])
        self.s["instrument_reference"]="REF-TEST"
        self.assertTrue(assess(self.s)["quality"]["eligible"])
        self.assertFalse(assess(self.s)["ready"])
    def test_count(self):
        self.s["expected_count"]=3
        self.assertFalse(assess(self.s)["quality"]["eligible"])
    def test_person(self):
        self.s["reviewer"]="QA2"
        self.assertFalse(assess(self.s)["ready"])
    def test_labels(self):
        self.s["fields"][1]["row"][5]="1, Good | 2, good"
        self.assertGreater(assess(self.s)["errors"],0)
    def test_date(self):
        r=self.s["fields"][1]["row"]
        r[3:10]=["text","Datum","","","date_ymd","2025-02-29",""]
        self.assertGreater(assess(self.s)["errors"],0)

    def test_pages(self):
        s=make_draft(extract((Path(__file__).resolve().parents[1]/"examples"/"fragebogen.pdf").read_bytes(),"test.pdf"))
        self.assertFalse(assess(s)["quality"]["page_ok"])
        s["verified_pages"]=assess(s)["quality"]["pages"]
        self.assertTrue(assess(s)["quality"]["page_ok"])
    def test_horizontal(self):
        from grid import identify
        for n in (3,5,7):
            choices=list("ABCDEFG"[:n])
            codes=[str(i) for i in range(1,n+1)]
            lines=["1. Test?"," ".join(choices),"▼ "*n," ".join(codes)]
            runs=[(0,40,lines[0]),(0,30,lines[1]),(10,20,lines[2])]+[(i*40,10,c) for i,c in enumerate(codes)]
            self.assertEqual(identify(lines,runs,[])[0][-1],choices)
            self.assertFalse(identify(lines,runs[:-1],[]))
    def test_missing_scale(self):
        s=extract(b"1. Test?\n1 2 3 4 5\n","test.txt")
        s["kind"]="pdf"
        self.assertGreater(assess(make_draft(s))["errors"],0)
