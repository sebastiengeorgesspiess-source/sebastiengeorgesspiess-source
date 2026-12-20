"""Composition, lineage and export gates for the synthetic versioned library."""
import copy
import io
import json
from pathlib import Path
import sys
import unittest
import zipfile
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from blocks import LIBRARY, compose, catalog
from pilot import InputError, check, package, field_digest, parse_dictionary


def recipe():
    entries = [{'instance': 'b'+str(i+1), 'id': b['id'], 'version': b['version'],
                'form': 'fragebogen', 'prefix': ''} for i, b in enumerate(LIBRARY['blocks'])]
    entries[-1]['depends_on'] = 'b4'
    return {'schema': 'formularwerkstatt-recipe-v1', 'library_version': '1.0.0',
            'title': 'Synthetischer Kontaktbogen', 'language': 'de', 'record_name': 'study_id', 'blocks': entries}


def approve(state):
    state = copy.deepcopy(state)
    state['reviewer'] = 'SYNTHETIC';state['source_reviewed'] = True
    for f in state['fields']:f['reviewed_hash'] = field_digest(f)
    return state


class BlocksTest(unittest.TestCase):
    def test_composition_matches_independent_expected_contract(self):
        state = compose(recipe());rows = [f['row'] for f in state['fields']]
        self.assertEqual([r[0] for r in rows], ['study_id','contact_date','contact_context','contact_mode','contact_topics','contact_minutes','contact_other'])
        self.assertEqual([r[3] for r in rows], ['text','text','notes','radio','checkbox','text','notes'])
        self.assertEqual(rows[4][5], '1, Organisation | 2, Verlauf | 3, Rückfragen | 4, Andere')
        self.assertEqual(rows[-1][11], "[contact_topics(4)] = '1'")
        self.assertEqual(rows[5][7:10], ['integer','',''])
        self.assertEqual(check(state)['errors'], 0)
        self.assertFalse(check(state)['ready'])
        self.assertEqual(state, compose(recipe()))

    def test_export_persists_recipe_versions_and_source(self):
        state = approve(compose(recipe()))
        with zipfile.ZipFile(io.BytesIO(package(state))) as z:
            self.assertIn('blocks.json', z.namelist())
            blocks = json.loads(z.read('blocks.json'))
            self.assertEqual(len(blocks['definition_hashes']), 6)
            self.assertEqual(len(blocks['baseline_fields']), 7)
            self.assertEqual(blocks['local_variants'], [])
            self.assertEqual(blocks['document_mapping']['status'], 'not_implemented')
            self.assertEqual(blocks['target_redcap_test'], 'not_performed')
            self.assertEqual(parse_dictionary(z.read('dictionary.csv').decode()), [f['row'] for f in state['fields']])
            restored = json.loads(z.read('review.json'))
            self.assertTrue(check(restored)['ready'])

    def test_prefixed_dependency_uses_target_not_position(self):
        r = recipe();r['blocks'][3]['prefix'] = 'baseline_';r['blocks'][-1]['prefix'] = 'notes_'
        r['blocks'][1],r['blocks'][2] = r['blocks'][2],r['blocks'][1]
        state = compose(r)
        self.assertEqual(state['fields'][-1]['row'][11], "[baseline_contact_topics(4)] = '1'")
        self.assertEqual(check(state)['errors'], 0)

    def test_missing_dependency_and_wrong_form_fail(self):
        r = recipe();r['blocks'].pop(3)
        with self.assertRaises(InputError):compose(r)
        r = recipe();r['blocks'][-1]['form'] = 'anderes'
        with self.assertRaises(InputError):compose(r)

    def test_duplicate_field_names_block_without_overwrite(self):
        r = recipe();r['blocks'].append({**r['blocks'][2], 'instance':'duplicate'})
        state = compose(r)
        self.assertEqual(len(state['fields']), 8)
        self.assertGreater(check(approve(state))['errors'], 0)
        with self.assertRaises(InputError):package(approve(state))
        r['blocks'][-1]['prefix'] = 'followup_'
        self.assertEqual(check(compose(r))['errors'], 0)

    def test_exact_version_and_content_required(self):
        for key, value in [('version','9.0.0'), ('id','not.a.block')]:
            r = recipe();r['blocks'][1][key] = value
            with self.assertRaises(InputError):compose(r)
        r = recipe();r['library_version'] = '2.0.0'
        with self.assertRaises(InputError):compose(r)
        state = compose(recipe());state['blocks']['catalog_sha256'] = '0'*64
        with self.assertRaises(InputError):check(state)
        state = compose(recipe());state['blocks']['definition_hashes']['core.record'] = '0'*64
        with self.assertRaises(InputError):check(state)

    def test_protected_codes_type_text_and_logic_cannot_be_overridden(self):
        for index,col,value in [(3,5,'1, X | 2, Y'),(3,3,'notes'),(0,4,'Name'),(6,11,"[contact_topics(1)] = '1'")]:
            state = compose(recipe());state['fields'][index]['row'][col] = value
            report = check(approve(state))
            self.assertFalse(report['ready'])
            self.assertTrue(any('Geschützte' in f['message'] for f in report['findings']))

    def test_allowed_local_change_requires_review_and_is_exported(self):
        state = approve(compose(recipe()));state['fields'][3]['row'][4] = 'Kontaktart am Erhebungstag?'
        report = check(state)
        self.assertFalse(report['ready']);self.assertEqual(report['reviewed'],6)
        self.assertEqual(report['errors'],0)
        with zipfile.ZipFile(io.BytesIO(package(approve(state)))) as z:
            change = json.loads(z.read('blocks.json'))['local_variants'][0]
            self.assertEqual(change['reference'],'b3:mode')
            self.assertEqual(change['changes'][0]['after'],'Kontaktart am Erhebungstag?')

    def test_removed_lineage_missing_fields_and_changed_sources_block(self):
        states = []
        a = compose(recipe());del a['blocks'];states.append(a)
        a = compose(recipe());del a['fields'][1]['block_ref'];states.append(a)
        a = compose(recipe());a['fields'].pop(3);states.append(a)
        a = compose(recipe());a['source']['units'][0]['text'] = 'edited';states.append(a)
        a = compose(recipe());a['fields'][1]['original'] = 'edited';states.append(a)
        for state in states:
            self.assertFalse(check(approve(state))['ready'])

    def test_primary_id_stays_first_and_unique(self):
        r = recipe();r['blocks'].append({**r['blocks'][0],'instance':'second_id'})
        with self.assertRaises(InputError):compose(r)
        state = compose(recipe());state['fields'][0],state['fields'][2] = state['fields'][2],state['fields'][0]
        self.assertFalse(check(approve(state))['ready'])

    def test_measurement_bounds_require_source_and_valid_order(self):
        for options in [{'minimum':'1'}, {'minimum':'10','maximum':'2','range_source':'Protocol'}, {'minimum':'NaN','range_source':'Protocol'}, {'minimum':'-1','range_source':'Protocol'}]:
            r = recipe();r['blocks'][4].update(options)
            with self.assertRaises(InputError):compose(r)
        r = recipe();r['blocks'][4].update(minimum='0',maximum='180',range_source='Synthetischer Test, keine klinische Vorgabe')
        state = compose(r)
        self.assertEqual(state['fields'][5]['row'][8:10],['0','180'])
        self.assertIn('Synthetischer Test',state['fields'][5]['row'][6])

    def test_language_preserves_codes_and_dependencies(self):
        r = recipe();r['language'] = 'en';state = compose(r)
        self.assertEqual(state['fields'][3]['row'][4],'How did the contact take place?')
        self.assertEqual(state['fields'][4]['row'][5],'1, Organisation | 2, Progress | 3, Questions | 4, Other')
        self.assertEqual(state['fields'][-1]['row'][11],"[contact_topics(4)] = '1'")
        self.assertEqual(check(state)['errors'],0)

    def test_limits_and_unrecognised_settings_fail_closed(self):
        for mutation in [lambda r:r.update(language='xx'),lambda r:r.update(patient_data=True),lambda r:r.update(blocks=r['blocks']*10),lambda r:r['blocks'][2].update(prefix='bad-prefix'),lambda r:r['blocks'][2].update(calculation='javascript')]:
            r=recipe();mutation(r)
            with self.assertRaises(InputError):compose(r)

    def test_generated_codebook_escapes_local_wording(self):
        state = compose(recipe());state['fields'][3]['row'][4] = '<img src=x onerror=alert(1)>'
        with zipfile.ZipFile(io.BytesIO(package(approve(state)))) as z:
            self.assertNotIn('<img src=',z.read('codebook.html').decode())
            self.assertIn('&lt;img',z.read('codebook.html').decode())


if __name__ == '__main__':unittest.main()
