import unittest
from pathlib import Path
from pilot import extract,make_draft,InputError
from batch import combine
from quality import assess
from server import process
class Workflow(unittest.TestCase):
    def test_wrapped(self):
        part=make_draft(extract(b"1. How often did you\nwalk today?\n1, Once\n2, Twice","example.txt"))
        self.assertEqual(len(part["fields"]),2)
        self.assertEqual(part["fields"][1]["row"][4],"How often did you walk today?")
    def test_three(self):
        parts=[make_draft(extract(f"Frage {i}: Wie oft?\nJa / Nein".encode(),f"bogen{i}.txt")) for i in (1,2,3)]
        draft=combine(parts)
        self.assertEqual(len(draft["fields"]),4)
        self.assertEqual(len(set(f["row"][1] for f in draft["fields"])),3)
        self.assertEqual(draft["fields"][1]["row"][5],"1, Ja | 2, Nein")
        self.assertFalse(assess(draft)["ready"])
        with self.assertRaises(InputError):combine(parts[:1]*2)
        parts[0]["fields"][1]["row"][11]="[x]='1'"
        with self.assertRaises(InputError):combine(parts)
    def test_pdf(self):
        raw=Path("examples/fragebogen.pdf").read_bytes()
        self.assertTrue(process('/api/page',{'HTTP_X_PAGE':'1'},raw)['png'].startswith('iVBOR'))
        with self.assertRaises(InputError):process('/api/page',{'HTTP_X_PAGE':'-1'},raw)
        draft=combine([make_draft(extract(raw,'test.pdf')),make_draft(extract(b"Is it open?\nYes / No",'test.txt'))])
        self.assertTrue(assess(draft)['quality']['pages'])
        self.assertFalse(assess(draft)['quality']['page_ok'])
