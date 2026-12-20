"""Versioned synthetic building blocks; no network, execution or REDCap writes."""
import copy
import json
from pathlib import Path
import re
from pilot import InputError, digest, make_draft, HEADERS

LIBRARY = json.loads((Path(__file__).parent / 'library.json').read_text(encoding='utf-8'))
CATALOG_HASH = digest(LIBRARY)
DEFINITIONS = {b['id']: b for b in LIBRARY['blocks']}
LOCKED = [0, 3, 5, 7, 8, 9, 10, 11, 17]


def catalog():
    return {**copy.deepcopy(LIBRARY), 'sha256': CATALOG_HASH, 'default_locked_columns': LOCKED}


def name(value, description, empty=False):
    if not isinstance(value, str) or (not value and not empty):
        raise InputError(description + ' fehlt.')
    if value and (not re.fullmatch('[a-z][a-z0-9_]*', value) or len(value) > 60 or '___' in value):
        raise InputError(description + ': nur kleine Buchstaben, Zahlen und Unterstriche; maximal 60 Zeichen.')
    return value


def clean_recipe(recipe):
    if not isinstance(recipe, dict) or recipe.get('schema') != 'formularwerkstatt-recipe-v1':
        raise InputError('Ungültiges Bausteinrezept.')
    if set(recipe) - {'schema', 'library_version', 'title', 'language', 'record_name', 'blocks'}:
        raise InputError('Unbekannte Einstellung im Bausteinrezept.')
    if recipe.get('library_version') != LIBRARY['version']:
        raise InputError('Bibliotheksversion nicht verfügbar. Keine automatische Aktualisierung.')
    language = recipe.get('language')
    if language not in ('de', 'en'):
        raise InputError('Sprache muss de oder en sein.')
    title = recipe.get('title', '')
    if not isinstance(title, str) or not 1 <= len(title.strip()) <= 120:
        raise InputError('Titel: 1 bis 120 Zeichen angeben.')
    record_name = name(recipe.get('record_name'), 'Studien-ID')
    blocks = recipe.get('blocks')
    if not isinstance(blocks, list) or not 2 <= len(blocks) <= 40:
        raise InputError('Studien-ID und mindestens einen weiteren Baustein wählen; maximal 40 Bausteine.')
    cleaned = []
    instances = set()
    for position, entry in enumerate(blocks):
        if not isinstance(entry, dict) or set(entry) - {'instance', 'id', 'version', 'form', 'prefix', 'depends_on', 'minimum', 'maximum', 'range_source'}:
            raise InputError('Ungültige Bausteineinstellungen.')
        definition = DEFINITIONS.get(entry.get('id'))
        if definition is None or entry.get('version') != definition['version']:
            raise InputError('Baustein oder Version nicht verfügbar.')
        if (position == 0) != (definition['id'] == 'core.record'):
            raise InputError('Genau eine Studien-ID muss an erster Stelle stehen.')
        instance = name(entry.get('instance'), 'Bausteininstanz')
        if instance in instances:
            raise InputError('Bausteininstanz doppelt: ' + instance)
        instances.add(instance)
        prefix = name(entry.get('prefix', ''), 'Namenspräfix', empty=True)
        if prefix and not prefix.endswith('_'):
            raise InputError('Namenspräfix muss mit einem Unterstrich enden.')
        if definition['id'] == 'core.record' and prefix:
            raise InputError('Die Studien-ID hat einen eigenen Namen und kein Präfix.')
        result = {'instance': instance, 'id': definition['id'], 'version': definition['version'],
                  'form': name(entry.get('form'), 'Instrumentname'), 'prefix': prefix}
        if definition['id'] == 'answer.conditional_note':
            result['depends_on'] = name(entry.get('depends_on'), 'Bezug zur Mehrfachauswahl')
        elif 'depends_on' in entry:
            raise InputError('Dieser Baustein hat keine auswählbare Abhängigkeit.')
        if definition['id'] == 'measurement.number':
            for bound in ('minimum', 'maximum'):
                value = entry.get(bound, '')
                if not isinstance(value, str) or len(value) > 12 or (value and not re.fullmatch(r'\d+', value)):
                    raise InputError('Dauergrenzen: nichtnegative ganze Minuten oder leer.')
                result[bound] = value
            if result['minimum'] and result['maximum'] and int(result['minimum']) > int(result['maximum']):
                raise InputError('Minimum ist grösser als Maximum.')
            source = entry.get('range_source', '')
            if not isinstance(source, str) or len(source) > 500:
                raise InputError('Quelle der Wertebereiche ungültig.')
            if (result['minimum'] or result['maximum']) and not source.strip():
                raise InputError('Für Wertebereiche eine fachliche Quelle/Begründung angeben.')
            result['range_source'] = source.strip()
        elif any(k in entry for k in ('minimum', 'maximum', 'range_source')):
            raise InputError('Wertebereiche gehören nur zum Zahlenbaustein.')
        cleaned.append(result)
    by_instance = {b['instance']: b for b in cleaned}
    for entry in cleaned:
        if entry['id'] == 'answer.conditional_note':
            target = by_instance.get(entry['depends_on'])
            if target is None or target['id'] != 'answer.multiple_choice':
                raise InputError('Bedingte Ergänzung braucht eine vorhandene Mehrfachauswahl.')
            if target['form'] != entry['form']:
                raise InputError('Mehrfachauswahl und Ergänzung müssen im selben Instrument liegen.')
    return {'schema': 'formularwerkstatt-recipe-v1', 'library_version': LIBRARY['version'],
            'title': title.strip(), 'language': language, 'record_name': record_name, 'blocks': cleaned}


def compose(recipe):
    recipe = clean_recipe(recipe)
    language = recipe['language']
    by_instance = {b['instance']: b for b in recipe['blocks']}
    units, structured, references = [], [], []
    for entry in recipe['blocks']:
        definition = DEFINITIONS[entry['id']]
        for template in definition['fields']:
            row = [''] * 18
            row[0] = recipe['record_name'] if entry['id'] == 'core.record' else entry['prefix'] + template['name']
            row[1], row[3], row[4] = entry['form'], template['type'], template['label'][language]
            row[5] = ' | '.join(f'{code}, {labels[language]}' for code, labels in template.get('choices', []))
            row[6], row[7] = template.get('note', {}).get(language, ''), template.get('validation', '')
            if entry['id'] == 'measurement.number':
                row[8], row[9] = entry['minimum'], entry['maximum']
                if entry['range_source']:
                    row[6] += (' Quelle der Grenzen: ' if language == 'de' else ' Range source: ') + entry['range_source']
            if entry['id'] == 'answer.conditional_note':
                target = by_instance[entry['depends_on']]
                row[11] = "[" + target['prefix'] + "contact_topics(4)] = '1'"
            ref = entry['instance'] + ':' + template['key']
            location = definition['title'] + ' · v' + entry['version'] + ' · ' + entry['instance']
            text = '\n'.join([definition['purpose'], *[HEADERS[i] + ': ' + value for i, value in enumerate(row) if value]])
            units.append({'id': ref, 'location': location, 'text': text})
            structured.append({'row': row, 'source_ids': [ref]})
            references.append(ref)
    source = {'name': 'Bausteine · ' + recipe['title'], 'kind': 'blocks',
              'sha256': digest({'catalog': CATALOG_HASH, 'recipe': recipe}),
              'units': units, 'structured': structured, 'native_dictionary': True,
              'warnings': [{'level': 'review', 'message': 'Eigene synthetische Startermuster: Bedeutung, Wortlaut und Regeln für die Studie fachlich prüfen.'}]}
    state = make_draft(source)
    for f, ref in zip(state['fields'], references):
        f['block_ref'] = ref
        f['issues'] = ['Bausteinvorlage; fachliche Freigabe und Test in REDCap stehen aus.']
    state['blocks'] = {'schema': 'formularwerkstatt-blocks-v1', 'catalog_sha256': CATALOG_HASH,
                       'recipe': recipe, 'definition_hashes': {b['id']: digest(DEFINITIONS[b['id']]) for b in recipe['blocks']}}
    return state


def inspect(state):
    """Rebuild trusted definitions; never trust baseline rows from a saved browser state."""
    manifest = state.get('blocks')
    marked = state['source'].get('kind') == 'blocks' or any('block_ref' in f for f in state['fields'])
    if manifest is None:
        return ([{'level': 'error', 'index': -1, 'message': 'Bausteinherkunft fehlt.'}] if marked else []), [], {}
    if not isinstance(manifest, dict) or manifest.get('schema') != 'formularwerkstatt-blocks-v1':
        raise InputError('Ungültige Bausteinherkunft.')
    if manifest.get('catalog_sha256') != CATALOG_HASH:
        raise InputError('Bibliotheksinhalt unterscheidet sich. Zugehörige Version wiederherstellen; nicht still aktualisieren.')
    expected = compose(manifest.get('recipe'))
    if manifest != expected['blocks']:
        raise InputError('Bausteinversionen oder Herkunft stimmen nicht mit dem Rezept überein.')
    findings, variants, policies = [], [], {}
    def add(index, message, level='error'):
        findings.append({'level': level, 'index': index, 'message': message})
    if state['source'] != expected['source']:
        add(-1, 'Die Bausteinquelle wurde verändert. Originalquelle aus dem Rezept erhalten.')
    refs = {f['block_ref']: f for f in expected['fields']}
    instances = {e['instance']: e for e in manifest['recipe']['blocks']}
    present = set()
    for i, f in enumerate(state['fields']):
        ref = f.get('block_ref')
        if ref is None:
            if any(s in refs for s in f['source_ids']):
                add(i, 'Feld nutzt eine Bausteinquelle, aber seine Zuordnung fehlt.')
            continue
        if not isinstance(ref, str) or ref not in refs:
            add(i, 'Unbekannte Bausteinfeld-Zuordnung.')
            continue
        if ref in present:
            add(i, 'Bausteinfeld mehrfach verwendet: ' + ref)
        present.add(ref)
        original = refs[ref]
        definition = DEFINITIONS[instances[ref.split(':')[0]]['id']]
        locked = definition.get('locked_columns', LOCKED)
        policies[str(i)] = {'locked_columns': locked, 'reference': ref, 'version': definition['version']}
        if any(f[k] != original[k] for k in ('source_ids', 'original', 'issues')):
            add(i, 'Herkunft und Original des Bausteinfeldes wurden verändert.')
        changes = [{'column': HEADERS[j], 'before': original['row'][j], 'after': f['row'][j]}
                   for j in range(18) if original['row'][j] != f['row'][j]]
        if any(original['row'][j] != f['row'][j] for j in locked):
            add(i, 'Geschützte Bausteindefinition verändert. Namen, Codes und Regeln über das Rezept festlegen.')
        if changes:
            variants.append({'reference': ref, 'field': f['row'][0], 'base_version': definition['version'],
                             'local_variant_sha256': digest(f['row']), 'changes': changes})
            add(i, 'Lokale Anpassung gegenüber der Bausteinvorlage; im Export dokumentiert.', 'review')
    missing = sorted(set(refs) - present)
    if missing:
        add(-1, 'Bausteinfelder fehlen: ' + ', '.join(missing) + '. Bausteine im Rezept entfernen, nicht einzelne abhängige Felder.')
    # Reordering or moving dependent fields to other instruments must not silently break the contract.
    current = {f.get('block_ref'): f for f in state['fields'] if isinstance(f.get('block_ref'), str)}
    first = expected['fields'][0]['block_ref']
    if not state['fields'] or state['fields'][0].get('block_ref') != first:
        add(-1, 'Die Studien-ID muss das erste Feld bleiben.')
    for entry in manifest['recipe']['blocks']:
        if entry['id'] == 'answer.conditional_note':
            a = current.get(entry['instance'] + ':other')
            b = current.get(entry['depends_on'] + ':topics')
            if a and b and a['row'][1] != b['row'][1]:
                add(-1, 'Bedingte Ergänzung und zugehörige Mehrfachauswahl müssen im selben Instrument bleiben.')
    return findings, variants, policies


def export_manifest(state, variants):
    expected = compose(state['blocks']['recipe'])
    return {**state['blocks'], 'source': LIBRARY['provenance'], 'local_variants': variants,
            'baseline_fields': [{'reference': f['block_ref'], 'row': f['row']} for f in expected['fields']],
            'document_mapping': {'status': 'not_implemented'}, 'clinical_validation': 'not_performed',
            'target_redcap_test': 'not_performed'}
