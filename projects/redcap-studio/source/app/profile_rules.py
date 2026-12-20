"""Optional, explicit project-level requirements. No institution is contacted."""
import re

def validate_profile(state, rows):
    if 'institution_profile' not in state:
        return []
    p=state['institution_profile']
    def text(value, limit):
        return isinstance(value,str) and value.strip() and len(value.encode('utf-16-le'))//2<=limit and not re.search(r'[\x00-\x1f\x7f]',value)
    if not (type(p) is dict and set(p)=={'schema','org','target','id','limit','plan'}
            and p['schema']=='fw-institution-1' and text(p['org'],80) and text(p['target'],32)
            and type(p['limit']) is int and 1<=p['limit']<=100 and type(p['plan']) is bool
            and isinstance(p['id'],str) and (not p['id'] or re.fullmatch('[a-z][a-z0-9_]{0,99}',p['id']) and '___' not in p['id'] and len(p['id'])<=p['limit'])):
        raise ValueError('Ungültiges Institutionsprofil.')
    problems=[]
    def issue(index,message):
        problems.append(dict(level='error',index=index,message=message,rule='profile'))
    if p['id'] and (not rows or rows[0][0]!=p['id']):
        issue(0 if rows else -1,'Datensatz-ID laut Profil – '+p['id'])
    for i,row in enumerate(rows):
        if len(row[0])>p['limit']:
            issue(i,'Feldname zu lang für dieses Profil – '+str(p['limit']))
    if p['plan'] and (not state.get('visit_plan') or not state.get('protocol_plan')):
        issue(-1,'Das Profil verlangt Visitenplan und Sollplan.')
    return problems
