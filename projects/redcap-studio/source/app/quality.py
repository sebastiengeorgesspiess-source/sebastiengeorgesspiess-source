"""Studio release checks, independent of the browser state."""
import re
from datetime import datetime
from pilot import check, digest, InputError

def assess(state):
    report = check(state)
    fields = state["fields"]
    used = {x for f in fields for x in f["source_ids"]}
    unmatched = [u["id"] for u in state["source"]["units"] if u["id"] not in used]
    available=set(unmatched)
    decisions = state.get("decisions", {})
    if not isinstance(decisions, dict) or any(k not in available or v not in
           ("heading", "instruction", "duplicate", "layout") for k,v in decisions.items()):
        raise InputError("Ungültige Zuordnung von Quellenstellen.")
    pending = [x for x in unmatched if x not in decisions]
    def error(i, msg):
        report["findings"].append(dict(level="error",index=i,message=msg))
        report["errors"] += 1
    for i,f in enumerate(fields):
        row = f["row"]
        kind, options, validation, lo, hi = (row[k] for k in (3,5,7,8,9))
        if any(re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]",v) for v in row):
            error(i,"Steuerzeichen oder nicht lesbares Zeichen im Feld.")
        if kind in ("checkbox","radio","dropdown"):
            labels = [x.partition(",")[2].strip().casefold() for x in options.split("|")]
            if not all(labels) or len(set(labels)) != len(labels):
                error(i,"Antworttexte leer oder doppelt. Auswahl mit der Vorlage vergleichen.")
        if kind in ("text","notes","file","descriptive") and options.strip():
            error(i,"Auswahlspalte passt nicht zum Feldtyp.")
        if kind=="text" and not validation and (lo or hi):
            error(i,"Grenzwerte ohne Validierung. Datentyp festlegen.")
        if validation in ("date_ymd","date_dmy","date_mdy"):
            try:
                bounds=[datetime.strptime(x,"%Y-%m-%d") for x in (lo,hi) if x]
                if len(bounds)==2 and bounds[0]>bounds[1]:
                    error(i,"Datumsgrenzen in falscher Reihenfolge.")
            except ValueError:
                error(i,"Datumsgrenzen im Pilot als gültiges JJJJ-MM-TT angeben.")
    count = state.get("expected_count")
    origin = state.get("instrument_origin")
    ref = state.get("instrument_reference","")
    if not isinstance(ref,str) or len(ref)>180:
        raise InputError("Ungültige Quellenreferenz.")
    count_ok = type(count) is int and count==len(fields)-1 and count>0
    rights_ok = origin=="own" or (origin in ("licensed","shared") and len(ref.strip())>=4)
    # Acknowledgement covers all inputs, including the source, decisions and reviewer.
    fingerprint = digest({k:v for k,v in state.items() if k!="final_ack"})
    pages=list(dict.fromkeys(u["location"].split(",")[0] for u in state["source"]["units"])) if state["source"]["kind"]=="pdf" else []
    if state["source"]["kind"]=="batch":
        pages=list(dict.fromkeys(u["location"].split(",")[0] for u in state["source"]["units"]
                                if re.match(r"^\d+ · Seite \d+,",u["location"])))
    verified=state.get("verified_pages",[])
    if not isinstance(verified,list) or any(p not in pages for p in verified):raise InputError("Seitenprüfung ungültig.")
    page_ok=all(p in verified for p in pages)
    eligible = page_ok and report["ready"] and not report["errors"] and not pending and count_ok and rights_ok
    report["ready"] = eligible and state.get("final_ack")==fingerprint
    report["quality"] = dict(pages=pages,page_ok=page_ok,verified_pages=verified,fingerprint=fingerprint, eligible=eligible, acknowledged=report["ready"],
        pending=pending, unmatched=unmatched, count_ok=count_ok, rights_ok=rights_ok,
        expected=count, actual=len(fields)-1, decisions=decisions, origin=origin, reference=ref,
        reviewer=state.get("reviewer",""), target_redcap_test="not_performed")
    return report
