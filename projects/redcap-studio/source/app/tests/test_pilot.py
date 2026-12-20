import copy
import io
import json
from pathlib import Path
import sys
import unittest
import zipfile
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from pilot import *

def example(ext='txt'):
    return make_draft(extract((ROOT/f'examples/fragebogen.{ext}').read_bytes(),f'fragebogen.{ext}'))

def approved(state):
    state=copy.deepcopy(state);state['reviewer']='TEST';state['source_reviewed']=True
    for f in state['fields']:f['reviewed_hash']=field_digest(f)
    return state

class PipelineTest(unittest.TestCase):
    def test_actual_multiformat_extraction(self):
        expected=example();rows=[f['row'] for f in expected['fields']]
        self.assertEqual(len(rows),9);self.assertEqual(rows[0][0],'record_id')
        self.assertEqual(rows[3][8:10],['1','180'])
        self.assertEqual(rows[5][11],"[themen(4)] = '1'")
        for ext in ['pdf','docx']:
            with self.subTest(ext=ext):
                state=example(ext);self.assertEqual([f['row'] for f in state['fields']],rows)
                self.assertTrue(all(f['source_ids'] for f in state['fields'][1:]))
        excel=make_draft(extract((ROOT/'examples/vorlage.xlsx').read_bytes(),'vorlage.xlsx'))
        self.assertEqual([f['row'][:14] for f in excel['fields']],[r[:14] for r in rows])
    def test_native_roundtrip_keeps_identifier(self):
        rows=[f['row'] for f in example()['fields']];rows[0][0]='study_identifier'
        rows[1][4]='Zitat "α", ä\nNeue Zeile'
        csvtext=dictionary_csv(rows)
        state=make_draft(extract(csvtext.encode(),'dictionary.csv'))
        self.assertEqual([f['row'] for f in state['fields']],rows)
        self.assertEqual(parse_dictionary(csvtext),rows)
    def test_export_review_gate_and_invalidation(self):
        state=example();self.assertFalse(check(state)['ready'])
        with self.assertRaises(InputError):package(state)
        state=approved(state);self.assertTrue(check(state)['ready'])
        state['fields'][1]['row'][4]+=' geändert'
        self.assertFalse(check(state)['ready'])
        self.assertEqual(check(state)['reviewed'],8)
    def test_archive_contents_and_html_safety(self):
        state=example();state['fields'][1]['row'][4]='<script>alert(1)</script>'
        output=package(approved(state))
        z=zipfile.ZipFile(io.BytesIO(output))
        self.assertEqual(set(z.namelist()),{'dictionary.csv','codebook.html','review.json','checks.json','project_setup.json','README.txt'})
        markup=z.read('codebook.html').decode();self.assertNotIn('<script>',markup);self.assertIn('&lt;script&gt;',markup)
        self.assertEqual(json.loads(z.read('checks.json'))['target_redcap_test'],'not_performed')
        rows=parse_dictionary(z.read('dictionary.csv').decode())
        self.assertEqual(rows[1][4],'<script>alert(1)</script>')
    def test_diff_detects_deleted_fields_and_changed_codes(self):
        rows=[f['row'] for f in example()['fields']];other=copy.deepcopy(rows)
        other.pop();other[2][5]='10, Vor Ort | 20, Telefon | 30, Video'
        diff=compare(rows,other)
        self.assertEqual(diff['removed'],['rueckmeldeweg']);self.assertEqual(diff['changed'][0]['field'],'kontaktart')
    def test_duplicate_names_and_choice_codes_block(self):
        state=approved(example());state['fields'][2]['row'][0]='besuchsdatum';state['fields'][2]['row'][5]='1, A | 1, B'
        r=check(state);self.assertGreaterEqual(r['errors'],2);self.assertFalse(r['ready'])
    def test_invalid_reference_and_checkbox_code_block(self):
        state=example();state['fields'][5]['row'][11]="[unknown] = '1' and [themen(99)] = '1'"
        self.assertEqual(check(state)['errors'],2)
    def test_cycle_and_invalid_bounds(self):
        state=example();state['fields'][1]['row'][11]="[kontaktart]='1'";state['fields'][2]['row'][11]="[besuchsdatum]='1'"
        self.assertTrue(any('Zyklisch' in f['message'] for f in check(state)['findings']))
        state=example();state['fields'][3]['row'][8]='200';self.assertGreater(check(state)['errors'],0)
    def test_nonfinite_numeric_bounds(self):
        state=example();state['fields'][3]['row'][8]='NaN';self.assertGreater(check(state)['errors'],0)
    def test_unstructured_is_not_silently_converted(self):
        state=make_draft(extract('Ein Text ohne nummerierte Fragen, mit weiterem Inhalt.'.encode(),'x.txt'))
        self.assertEqual(state['fields'],[]);self.assertEqual(len(state['unassigned_ids']),1)
        self.assertFalse(check(approved(state))['ready'])
    def test_natural_condition_stays_visible(self):
        state=make_draft(extract('1. Kommentar?\nAntwort: ____\nNur wenn der Besuch vor Ort war.'.encode(),'x.txt'))
        f=state['fields'][1];self.assertEqual(f['row'][11],'');self.assertIn('Nur wenn',f['row'][6]);self.assertTrue(any('Bedingung' in x for x in f['issues']))
    def test_uncoded_choices_are_marked_as_proposals(self):
        state=make_draft(extract('1. Kontakt?\n☐ Ja   ☐ Nein'.encode(),'x.txt'));f=state['fields'][1]
        self.assertEqual(f['row'][5],'1, Ja | 2, Nein');self.assertTrue(any('Antwortcodes' in x for x in f['issues']))
    def test_scan_pdf_is_blocked(self):
        from pypdf import PdfWriter
        p=PdfWriter();p.add_blank_page(width=600,height=800);buf=io.BytesIO();p.write(buf)
        with self.assertRaises(InputError):extract(buf.getvalue(),'scan.pdf')
    def test_mixed_pdf_does_not_hide_missing_page(self):
        from pypdf import PdfReader,PdfWriter
        p=PdfWriter();p.append(PdfReader(ROOT/'examples/fragebogen.pdf'));p.add_blank_page(width=600,height=800);buf=io.BytesIO();p.write(buf)
        state=make_draft(extract(buf.getvalue(),'mixed.pdf'));self.assertFalse(check(approved(state))['ready'])
    def test_docx_tracked_changes_rejected(self):
        data=(ROOT/'examples/fragebogen.docx').read_bytes();out=io.BytesIO()
        with zipfile.ZipFile(io.BytesIO(data)) as z,zipfile.ZipFile(out,'w') as target:
            for name in z.namelist():
                raw=z.read(name)
                if name=='word/document.xml':raw=raw.replace(b'<w:body>',b'<w:body><w:ins/>')
                target.writestr(name,raw)
        with self.assertRaises(InputError):extract(out.getvalue(),'tracked.docx')
    def test_entities_and_macros_rejected(self):
        with self.assertRaises(InputError):safe_xml(b'<!DOCTYPE foo [<!ENTITY x "y">]><foo/>')
        out=io.BytesIO()
        with zipfile.ZipFile(out,'w') as z:z.writestr('word/vbaProject.bin',b'abc')
        with self.assertRaises(InputError):extract(out.getvalue(),'macro.docx')
    def test_office_compression_limit(self):
        out=io.BytesIO()
        with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:z.writestr('word/document.xml',b'A'*1000000)
        with self.assertRaises(InputError):extract(out.getvalue(),'bomb.docx')
    def test_xlsx_formulas_and_unknown_columns_rejected(self):
        from openpyxl import Workbook
        for headers,values in [(['Frage'],['=1+1']),(['Frage','Unbekannt'],['Beispiel?','nicht verlieren'])]:
            wb=Workbook();ws=wb.active;ws.append(headers);ws.append(values);buf=io.BytesIO();wb.save(buf)
            with self.assertRaises(InputError):extract(buf.getvalue(),'x.xlsx')
    def test_false_source_reference_rejected(self):
        state=example();state['fields'][1]['source_ids']=['missing']
        with self.assertRaises(InputError):check(state)
    def test_record_export_is_not_dictionary(self):
        with self.assertRaises(InputError):extract(b'record_id,age\n1,45\n','records.csv')
    def test_no_missing_context_in_export(self):
        state=approved(example());z=zipfile.ZipFile(io.BytesIO(package(state)));report=json.loads(z.read('review.json'))
        self.assertIn('keine Patientendaten',report['source']['units'][1]['text'])

if __name__=='__main__':unittest.main(verbosity=2)
