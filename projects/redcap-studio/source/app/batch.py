"""Combine blank templates only. Never silently rewrite references in a dictionary."""
from pilot import validate_state, InputError, digest, slug, MAX_FIELDS
from copy import deepcopy
import re

def combine(parts):
    if not isinstance(parts,list) or not parts or len(parts)>=MAX_FIELDS:
        raise InputError("Für jede Vorlage muss mindestens ein Feld verfügbar sein.")
    result=None
    seen=set()
    for n,part in enumerate(parts,1):
        validate_state(part)
        src=part["source"]
        if src.get("native_dictionary") or src.get("kind") not in ("txt","docx","pdf","xlsx","csv"):
            raise InputError("Bestehende Dictionaries einzeln über Dictionary (CSV) importieren.")
        if src["sha256"] in seen:
            raise InputError("Doppelte Vorlage entfernen: "+src["name"])
        seen.add(src["sha256"])
        fields=part["fields"]
        if len(fields)<2 or fields[0]["row"][0]!="record_id" or fields[0]["source_ids"]:
            raise InputError(src["name"]+": Separat öffnen und Datensatz-ID oder Fragen prüfen.")
        if result is None:
            result={k:part[k] for k in ("schema","version")}
            result.update(source=dict(kind="batch",units=[],warnings=[],files=[],name=f"{len(parts)} Vorlagen"),
                          fields=[],context_ids=[],unassigned_ids=[],source_reviewed=False,reviewer="",project_note="",baseline_csv="")
        dest=result["source"]
        prefix=f"f{n}_"
        form=prefix+slug(src["name"].rsplit(".",1)[0])[:32]
        dest["files"].append(dict(name=src["name"],sha256=src["sha256"],kind=src["kind"],prefix=prefix))
        for u in src["units"]:
            dest["units"].append(dict(id=prefix+u["id"],text=u["text"],location=f"{n} · "+u["location"]))
        for w in src.get("warnings",[]):
            dest["warnings"].append(dict(level=w["level"],message=src["name"]+" · "+w["message"]))
        if len(result["fields"])+len(fields)-1+(n==1)>MAX_FIELDS:
            raise InputError("Maximal 500 Felder inklusive Datensatz-ID. Vorlagen aufteilen.")
        names={x["row"][0] for x in fields[1:]}
        def reference(match):
            if match[1] not in names:
                raise InputError(src["name"]+": Unbekannter Feldbezug. Separat importieren.")
            return "["+prefix+match[1]+match[2]+"]"
        for i,field in enumerate(fields):
            if not i and n>1:continue
            f=deepcopy(field)
            row=f["row"]
            if i:
                if row[3]=="calc" or any(row[j] for j in (15,17)) or any("[" in row[j] for j in (2,4,5,6)):
                    raise InputError(src["name"]+": Referenzen oder Logik vorhanden. Bitte einzeln importieren.")
                if row[11]:
                    row[11],count=re.subn(r"\[([a-z][a-z0-9_]*)(\([\w-]+\)|)\]",reference,row[11])
                    if not count or count!=row[11].count("[") or count!=row[11].count("]"):
                        raise InputError(src["name"]+": Logik einzeln prüfen.")
                row[0]=prefix+row[0]
            row[1]=form if not i or row[1]=="formular" else prefix+row[1]
            f["source_ids"]=[prefix+x for x in f["source_ids"]]
            f["reviewed_hash"]=""
            result["fields"].append(f)
        if n==1:result["fields"][0]["row"][1]=result["fields"][1]["row"][1]
    dest["sha256"]=digest(dest["files"])
    used={x for f in result["fields"] for x in f["source_ids"]}
    result["unassigned_ids"]=[u["id"] for u in dest["units"] if u["id"] not in used]
    validate_state(result)
    return result
