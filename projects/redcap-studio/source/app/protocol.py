"""Compare a one-arm planning matrix to a separate, versioned protocol reference."""
import re
import unicodedata
from pilot import InputError

def key(s):
    return unicodedata.normalize('NFC',s.strip()).lower()

def reference(raw):
    if not isinstance(raw,dict) or set(raw)!={'version','events'}:
        raise InputError('Sollplan ungültig.')
    version,events=raw['version'],raw['events']
    if not isinstance(version,str) or not version.strip() or len(version)>64 or re.search(r'[\x00-\x1f\x7f]',version):
        raise InputError('Bitte eine Protokollversion mit höchstens 64 Zeichen angeben.')
    if not isinstance(events,list) or not 1<=len(events)<=24:
        raise InputError('Der Sollplan braucht 1 bis 24 Visiten.')
    labels=set()
    for event in events:
        if not isinstance(event,dict) or set(event)!={'label','forms'}:
            raise InputError('Visite im Sollplan ungültig.')
        title,names=event['label'],event['forms']
        if not isinstance(title,str) or len(title)>64 or not key(title) or re.search(r'[\x00-\x1f\x7f]',title) or key(title) in labels:
            raise InputError('Visiten im Sollplan müssen eindeutige Namen haben.')
        labels.add(key(title))
        if (not isinstance(names,list) or not 1<=len(names)<=500 or
                any(not isinstance(v,str) or not re.fullmatch('[a-z][a-z0-9_]{0,99}',v) for v in names) or len(names)!=len(set(names))):
            raise InputError('Instrumente im Sollplan fehlen, sind doppelt oder ungültig.')
    return raw

def compare_to_reference(state,actual):
    if 'protocol_plan' not in state:
        return {'status':'not_provided'},[]
    ref=reference(state['protocol_plan'])
    errors=[]
    wanted={key(e['label']):e for e in ref['events']}
    current={key(e['label']):e for e in actual}
    if set(wanted)==set(current) and list(wanted)!=list(current):
        errors.append('Reihenfolge der Visiten weicht vom Sollplan ab.')
    for k,expected in wanted.items():
        label=expected['label']
        if k not in current:
            errors.append(f'{label} fehlt im Visitenplan.')
            continue
        have=set(current[k]['forms'])
        target=set(expected['forms'])
        missing=[f for f in expected['forms'] if f not in have]
        extra=[f for f in current[k]['forms'] if f not in target]
        if missing: errors.append(f'{label} · fehlt – '+', '.join(missing))
        if extra: errors.append(f'{label} · zusätzlich – '+', '.join(extra))
    errors.extend(e['label']+' ist im Sollplan nicht vorgesehen.' for k,e in current.items() if k not in wanted)
    return {'status':'mismatch' if errors else 'matched','version':ref['version'],'events':ref['events']},errors
