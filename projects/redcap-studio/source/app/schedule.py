"""Visit planning for one study arm. No records, REDCap calls or import commands."""
import re
import unicodedata
from pilot import InputError

def prepare(state, rows):
    targets = state.get('expected_fields','')
    events = state.get('visit_plan',[])
    if not isinstance(targets,str) or len(targets)>3000:
        raise InputError('Liste der erwarteten Variablen ungültig.')
    if not isinstance(events,list) or len(events)>24:
        raise InputError('Maximal 24 Visiten pro Plan.')
    for event in events:
        if (not isinstance(event,dict) or set(event)!={'label','forms'} or
            not isinstance(event['label'],str) or len(event['label'])>64 or
            not isinstance(event['forms'],list) or len(event['forms'])>500 or
            not all(isinstance(f,str) and len(f)<=100 for f in event['forms'])):
            raise InputError('Die Zuordnung der Visiten ist ungültig.')
    names = list(dict.fromkeys(re.findall(r'[^\s,;]+',targets)))
    fields = {row[0] for row in rows}
    instruments = list(dict.fromkeys(row[1] for row in rows))
    errors = []
    missing = [n for n in names if n not in fields]
    if missing:
        errors.append('Erwartete Variablen fehlen im Entwurf – '+', '.join(missing))
    labels, assigned = set(), set()
    clean = []
    for i,event in enumerate(events,1):
        label = unicodedata.normalize('NFC',event['label'].strip())
        forms = event['forms']
        if not label or re.search(r'[\x00-\x1f\x7f]',label):
            errors.append(f'Visite {i} braucht eine gültige Bezeichnung.')
        elif label.lower() in labels:
            errors.append(f'Doppelte Visite – {label}')
        labels.add(label.lower())
        if not forms:
            errors.append(f'Visite {i} hat noch kein Instrument.')
        if len(set(forms))!=len(forms) or any(f not in instruments for f in forms):
            errors.append(f'Zuordnung bei Visite {i} prüfen. Instrument unbekannt oder doppelt.')
        assigned.update(forms)
        clean.append({'label':label,'forms':[f for f in instruments if f in forms]})
    if events:
        unused = [f for f in instruments if f not in assigned]
        if unused:
            errors.append('Ohne Visite – '+', '.join(unused))
    from protocol import compare_to_reference
    comparison,issues=compare_to_reference(state,clean)
    return {'events':clean,'expected_fields':names,'protocol':comparison},errors+issues
