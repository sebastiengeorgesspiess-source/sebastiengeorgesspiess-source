"""Local questionnaire-to-dictionary pilot. No cloud, OCR or REDCap writes."""
from __future__ import annotations
import csv
import hashlib
import html
import io
import json
from pathlib import Path
import re
import unicodedata
import zipfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
HEADERS = json.loads((ROOT / 'headers.json').read_text(encoding='utf-8'))
VERSION = '0.7.1'
import sys
if (ROOT/'vendor').is_dir():
    sys.path.insert(0, str(ROOT/'vendor'))
MAX_BYTES = 8 * 1024 * 1024
MAX_TEXT = 250_000
MAX_FIELDS = 500
TYPES = {'text','notes','radio','dropdown','checkbox','yesno','truefalse','calc','slider','file','descriptive'}
ALIASES = {
 'frage':4, 'question':4, 'label':4, 'feldname':0, 'variable':0, 'form':1,
 'formular':1, 'instrument':1, 'typ':3, 'type':3, 'antworten':5, 'choices':5,
 'hinweis':6, 'note':6, 'validierung':7, 'validation':7, 'min':8, 'max':9,
 'identifier':10, 'verzweigung':11, 'branching':11, 'pflichtfeld':12, 'required':12,
 'abschnitt':2, 'fragenummer':14, 'annotation':17,
}

class InputError(ValueError):
    pass

def digest(value):
    raw = value if isinstance(value, bytes) else json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',',':')).encode()
    return hashlib.sha256(raw).hexdigest()

def field_digest(field):
    content = {k:field[k] for k in ('row','source_ids','original','issues')}
    if 'block_ref' in field:content['block_ref'] = field['block_ref']
    return digest(content)

def slug(text):
    text = text.lower().replace('ß','ss').replace('ä','ae').replace('ö','oe').replace('ü','ue')
    text = unicodedata.normalize('NFKD',text).encode('ascii','ignore').decode()
    text = re.sub('[^a-z0-9]+','_',text).strip('_')[:45]
    return text if re.match('^[a-z]',text) else 'q_' + text

def safe_xml(raw):
    # Office XML needs no DTD/entity expansion, even in UTF-16 encoded packages.
    for candidate in (raw, raw.replace(b'\x00',b'')):
        if re.search(br'<!\s*(DOCTYPE|ENTITY)',candidate,re.I):
            raise InputError('XML mit DTD oder Entitäten wird nicht verarbeitet.')
    return ET.fromstring(raw)

def office_archive(data):
    try:
        z = zipfile.ZipFile(io.BytesIO(data))
        items=z.infolist()
        if len(items)>2000 or sum(i.file_size for i in items)>32*1024*1024:
            raise InputError('Office-Datei entpackt zu gross.')
        for i in items:
            if i.file_size>8*1024*1024 or i.file_size>max(i.compress_size,1)*250:
                raise InputError('Ungewöhnlich stark komprimierte Office-Datei.')
            lower=i.filename.lower()
            if 'vbaproject' in lower or '/embeddings/' in lower:
                raise InputError('Makros und eingebettete Programme werden nicht unterstützt.')
            if lower.endswith(('.xml','.rels')):
                safe_xml(z.read(i))
        return z
    except (zipfile.BadZipFile,ET.ParseError) as exc:
        raise InputError('Ungültiges Office-Dokument.') from exc

def rows_from_table(table, locator, units):
    if not table:
        return None
    names=[str(v or '').strip() for v in table[0]]
    if names==HEADERS:
        mapping={i:i for i in range(18)}
    else:
        mapping={i:ALIASES[n.lower()] for i,n in enumerate(names) if n.lower() in ALIASES}
        if 4 not in mapping.values():
            return None
        if any(n and i not in mapping for i,n in enumerate(names)):
            raise InputError('Unbekannte Tabellenspalten: '+', '.join(n for i,n in enumerate(names) if n and i not in mapping))
        if len(mapping.values()) != len(set(mapping.values())):
            raise InputError('Doppelte Zuordnung von Tabellenspalten.')
    result=[]
    for n,values in enumerate(table[1:],2):
        if not any(str(v or '').strip() for v in values):
            continue
        if len(values)>len(names) and any(str(v or '').strip() for v in values[len(names):]):
            raise InputError('Zusätzliche Zellen ohne Spaltenüberschrift.')
        row=['']*18
        for i,j in mapping.items():
            row[j]=str(values[i] if i<len(values) and values[i] is not None else '').strip()
        if not row[4]:
            raise InputError(f'{locator}, Zeile {n}: Frage/Beschriftung fehlt.')
        uid='u'+str(len(units)+1)
        text='\n'.join(f'{names[i]}: {v}' for i,v in enumerate(values[:len(names)]) if v is not None and str(v)!='')
        units.append({'id':uid,'location':f'{locator}, Zeile {n}','text':text})
        result.append({'row':row,'source_ids':[uid]})
    return result

def extract(data, name):
    if not data or len(data)>MAX_BYTES:
        raise InputError('Datei leer oder grösser als 8 MB.')
    name=re.split(r'[/\\]',name)[-1][:180]
    ext=Path(name).suffix.lower()
    if ext not in {'.txt','.pdf','.docx','.xlsx','.csv'}:
        raise InputError('Unterstützt: TXT, PDF mit Text, DOCX, XLSX und CSV.')
    units=[]; warnings=[]; structured=None;native_dictionary=False
    def add(text, location):
        for ln,line in enumerate(text.splitlines(),1):
            if line.strip():
                units.append({'id':'u'+str(len(units)+1),'location':f'{location}, Zeile {ln}','text':line.strip()})
    if ext in {'.txt','.csv'}:
        try:text=data.decode('utf-8-sig')
        except UnicodeDecodeError as exc:raise InputError('Bitte als UTF-8 speichern.') from exc
        if '\x00' in text:raise InputError('Binärdaten statt Text.')
        if ext=='.csv':
            try:
                dialect=csv.Sniffer().sniff(text[:8000],delimiters=',;\t')
                table=list(csv.reader(io.StringIO(text),dialect,strict=True))
                native_dictionary=bool(table and table[0]==HEADERS)
                structured=rows_from_table(table,'CSV',units)
            except csv.Error as exc:raise InputError('CSV konnte nicht eindeutig gelesen werden.') from exc
            if structured is None:raise InputError('CSV braucht die 18 REDCap-Spalten oder eine Spalte Frage/Question.')
        else:add(text,'Text')
    elif ext=='.pdf':
        from pypdf import PdfReader
        try:
            reader=PdfReader(io.BytesIO(data),strict=True)
            if reader.is_encrypted:raise InputError('Geschützte PDF. Eine für den Import freigegebene, ungeschützte Originaldatei anfordern. Keine automatische Übernahme.')
            if len(reader.pages)>80:raise InputError('Maximal 80 PDF-Seiten pro Pilotdatei.')
            scans=0
            for page_no,page in enumerate(reader.pages,1):
                content=page.get_contents()
                if content and len(content.get_data())>8*1024*1024:
                    raise InputError('PDF-Seiteninhalt zu gross.')
                from grid import split_columns, identify
                text,runs,gaps=split_columns(page)
                used_ocr=False
                offset=len(units)
                if len(re.sub(r"\s","",text))<12 or text.count("\ufffd")>max(1,len(text)//100):
                    previous=text
                    from ocr import read_scan
                    scans+=1
                    if scans>12:raise InputError("Höchstens 12 Scan-Seiten je Datei. Vorlage aufteilen und Vollständigkeit prüfen.")
                    ocr_text=read_scan(data,page_no)
                    if len(ocr_text)<12:
                        warnings.append({"level":"error","message":f"Seite {page_no} nicht sicher lesbar. Leerseite oder Scan prüfen und vollständige Vorlage erneut einlesen."})
                        continue
                    if previous.strip() and previous.strip() not in ocr_text:
                        warnings.append({"level":"review","message":f"Seite {page_no}: Abweichende Textebene mit Original abgleichen."})
                    text=ocr_text
                    used_ocr=True
                    runs=[];gaps=[]
                    warnings.append({'level':'review','message':f'Seite {page_no} per OCR gelesen. Zahlen, Sonderzeichen, fehlende Texte und Antwortpositionen einzeln prüfen.'})
                add(text,f'Seite {page_no}')
                if len(units)>6000 or len(text)>MAX_TEXT:raise InputError("PDF zu gross.")
                page_units=units[offset:]
                if used_ocr:
                    for unit in page_units:unit['ocr']=True
                    if len(getattr(text,'lines',[]))==len(page_units):
                        from ocr import scale
                        for n,unit in enumerate(page_units):
                            if not unit['text'].endswith('?'):continue
                            band=[]
                            for words in text.lines[n+1:n+6]:
                                line=' '.join(w[0] for w in words)
                                if re.match(r'^(?:[-+]?\d+\s*[,=.)]|[A-Za-z]{4,}\s*:)',line):break
                                band.append(words)
                            proposal=scale(band)
                            if proposal:unit['ocr_scale']=proposal
                for start,end,j,codes,labels in identify([u['text'] for u in page_units],runs,gaps):
                    page_units[start]["grid"]=[end-start,j+2-start,codes,labels]
            warnings.append({'level':'review','message':'PDF-Lesereihenfolge und Tabellen müssen am Original visuell geprüft werden.'})
        except InputError:raise
        except Exception as exc:raise InputError('PDF kann nicht sicher gelesen werden.') from exc
    elif ext=='.docx':
        z=office_archive(data)
        if 'word/document.xml' not in z.namelist():raise InputError('Keine DOCX-Hauptdatei.')
        doc=safe_xml(z.read('word/document.xml'))
        w='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
        if doc.find('.//'+w+'del') is not None or doc.find('.//'+w+'ins') is not None:
            raise InputError('Änderungsverfolgung zuerst in einer Kopie prüfen und annehmen/ablehnen.')
        body=doc.find(w+'body')
        if body is None:raise InputError('DOCX enthält keinen Dokumentkörper.')
        for n,element in enumerate(body,1):
            text='\n'.join(''.join(t.text or '' for t in p.iter(w+'t')) for p in (list(element.iter(w+'p')) if element.tag!=w+'p' else [element]))
            add(text,f'Word-Block {n}')
        if doc.find('.//'+w+'numPr') is not None:
            warnings.append({'level':'review','message':'Automatische Word-Listennummern fehlen möglicherweise im Text. Fragenzahl und Zuordnung prüfen.'})
        if doc.find('.//'+w+'drawing') is not None or doc.find('.//'+w+'pict') is not None:
            warnings.append({'level':'error','message':'Word enthält Abbildungen. Deren Fragebogeninhalt wird nicht erkannt; textuelle Vorlage bereitstellen.'})
        if doc.find('.//'+w+'tbl') is not None:
            warnings.append({'level':'review','message':'Word-Tabellen wurden zeilenweise gelesen. Zusammengehörige Zellen und Antwortskalen am Original prüfen.'})
        extras=[x for x in z.namelist() if re.match(r'word/(header|footer|footnotes|endnotes|comments)',x)]
        if extras:warnings.append({'level':'review','message':'Kopf-/Fusszeilen, Kommentare und Fussnoten werden nicht als Fragen importiert. Original auf relevante Angaben prüfen.'})
    else:
        office_archive(data)
        from openpyxl import load_workbook
        wb=load_workbook(io.BytesIO(data),read_only=True,data_only=False,keep_links=False)
        if len(wb.worksheets)>20:raise InputError('Zu viele Tabellenblätter.')
        structured=[]
        for ws in wb.worksheets:
            if ws.max_row>2000 or ws.max_column>40:raise InputError('Maximal 2000 Zeilen und 40 Spalten je Tabellenblatt.')
            table=[]
            for row in ws.iter_rows():
                vals=[]
                for c in row:
                    if c.data_type=='f':raise InputError(f'Excel-Formel in {ws.title}!{c.coordinate}: zuerst kontrolliert in Text/Werte umwandeln.')
                    if c.value is not None and not isinstance(c.value,(str,int,float,bool)):
                        raise InputError('Excel-Datum/Objekt in einer Definition: bitte als Text angeben.')
                    vals.append(str(c.value) if c.value is not None else '')
                table.append(vals)
            if not any(any(r) for r in table):continue
            if not structured:native_dictionary=table[0]==HEADERS
            elif native_dictionary != (table[0]==HEADERS):raise InputError('Native Dictionaries und Fragebogenvorlagen nicht in einer Datei mischen.')
            mapped=rows_from_table(table,f'Blatt {ws.title}',units)
            if mapped is None:raise InputError(f'Blatt {ws.title}: Spalte Frage/Question oder native REDCap-Spalten erforderlich.')
            structured.extend(mapped)
        wb.close()
    if sum(len(u['text']) for u in units)>MAX_TEXT or len(units)>6000:raise InputError('Zu viel Text für einen kontrollierbaren Pilotdurchlauf.')
    if not units:raise InputError('Keine lesbaren Inhalte. Textschicht und Scanqualität überprüfen.')
    return {'name':name,'sha256':digest(data),'kind':ext[1:],'units':units,'warnings':warnings,'structured':structured,'native_dictionary':native_dictionary}

def field(row, ids, original, issues=()):
    return {'row':row,'source_ids':ids,'original':original,'issues':list(issues),'reviewed_hash':''}

def make_draft(source):
    fields=[];used=set();names=set(); form='formular';context=[]
    units=source['units']; by_id={u['id']:u for u in units}
    def finish(row, ids, issues):
        if len(fields)>=MAX_FIELDS:raise InputError('Maximal 500 Felddefinitionen.')
        if not row[0]:
            row[0]=slug(row[4]);issues.append('Variablenname vorgeschlagen; prüfen.')
            base=row[0];n=2
            while row[0] in names:row[0]=f'{base}_{n}';n+=1
        names.add(row[0])
        if not row[1]:row[1]=form
        if not row[3]:row[3]='text';issues.append('Feldtyp text vorgeschlagen; prüfen.')
        original='\n'.join(by_id[x]['text'] for x in ids)
        fields.append(field(row,ids,original,issues));used.update(ids)
    if source['structured'] is not None:
        for entry in source['structured']:
            finish(entry['row'][:],entry['source_ids'],[])
    else:
        blocks=[];current=None
        for u in units:
            text=u['text']
            heading=re.match(r'^#{1,3}\s+(.+)',text)
            question=re.match(r'^(?:(?:Q|Frage|Question)\s*)?(\d+[a-z]?)\s*[.):]\s+(.+)',text,re.I)
            if not question and re.match(r'^(?:Q|Frage|Question)\s*\d',text,re.I):
                question=re.match(r'^(?:Q|Frage|Question)\s*(\d+[a-z]?)\s+(.+)',text,re.I)
            standalone=not question and len(text)>=5 and text.endswith('?') and not re.match(r'^(?:[-□☐]|\d+\s*[,=]|(?:wenn|falls|if|nur|hinweis|note|logik)\b)',text,re.I)

            if heading:
                if current:blocks.append(current);current=None
                form=slug(heading[1]);context.append(u['id']);continue
            if standalone and current and current['number']:
                prior=current['units']
                scan_wrap=(prior[0].get('ocr') and len(prior)<5 and
                           all(x['location'].split(',')[0]==u['location'].split(',')[0]
                               and not re.match(r'^(?:\d+\s*[,=]|[-□☐]|\w+\s*:|wenn\b|falls\b|bitte\b)',x['text'],re.I)
                               for x in prior[1:]+[u]))
                if not prior[0].get('grid') and '?' not in current['label'] and (len(prior)==1 or scan_wrap):
                    current['label']=' '.join([current['label']]+[x['text'] for x in prior[1:]]+[text])
                    current['units'].append(u)
                    current['wrapped']=len(prior)
                    continue
                standalone=False
            if question or standalone:
                if current:blocks.append(current)
                current={'number':question[1] if question else '', 'label':question[2] if question else text,'form':form,'units':[u]}
            elif current:current['units'].append(u)
        if current:blocks.append(current)
        for b in blocks:
            row=['']*18;row[1]=b['form'];row[4]=b['label'];row[14]=b['number']
            options=[]; notes=[]; issues=[]; multi=False; explicit_codes=True
            grid=b['units'][0].get("grid")
            if grid:
                end,length,codes,labels=grid
                cells=b["units"][:length]
                row[4]=" ".join([row[4]]+[u["text"] for u in cells[1:end+1]])
                row[3]="radio";row[5]=" | ".join(f"{a}, {b}" for a,b in zip(codes,labels))
                finish(row,[u["id"] for u in cells],["Horizontale Skala erkannt. Jede Spalte, den Fragetext und die Codefolge am Original prüfen."])
                continue
            tail=b['units'][b.get('wrapped',1):]
            proposal=b['units'][b.get('wrapped',1)-1].get('ocr_scale')
            if proposal and len(tail)>=proposal[0]:
                length,codes,labels=proposal
                options=list(zip(codes,labels))
                issues.append('OCR: Spalten und Texte am Original prüfen. Fehlende Codes einzeln eintragen.')
                tail=tail[length:]
            for u in tail:
                s=u['text']; low=s.lower()
                if re.search(r'mehrfach|mehrere antwort|multiple|select all',low):multi=True;notes.append(s);continue
                if re.match(r'^(?:bitte eine|eine antwort|single choice|select one)',low):continue
                tagged=re.match(r'^(Typ|Type|Variable|Feldname|Formular|Form|Validierung|Validation|Min|Max|Logik|Branching|Pflichtfeld|Required|Hinweis|Note)\s*:\s*(.*)',s,re.I)
                if tagged:
                    key=tagged[1].lower();val=tagged[2]
                    col={'typ':3,'type':3,'variable':0,'feldname':0,'formular':1,'form':1,'validierung':7,'validation':7,'min':8,'max':9,'logik':11,'branching':11,'pflichtfeld':12,'required':12,'hinweis':6,'note':6}[key]
                    row[col]=val;continue
                num=re.match(r'^(?:Ganze Zahl|Integer)\s+(?:von|from)\s+(-?\d+)\s+(?:bis|to)\s+(-?\d+)',s,re.I)
                if num:row[3]='text';row[7]='integer';row[8]=num[1];row[9]=num[2];continue
                if re.match(r'^(?:Datum|Date)\s*:',s,re.I):
                    row[3]='text';row[7]='date_ymd';issues.append('Datumsformat Y-M-D vorgeschlagen; prüfen.');continue
                if re.match(r'^(?:Antwort|Answer|Freitext)\s*:',s,re.I):
                    if not row[3]:row[3]='notes'
                    continue
                if re.fullmatch(r"(ja\s*[/|]\s*nein|yes\s*[/|]\s*no)",s,re.I):
                    options.extend(("",part.strip()) for part in re.split(r"[/|]",s))
                    explicit_codes=False
                    continue
                coded=re.match(r'^(-?[0-9]+|[A-Za-z][A-Za-z0-9_]*)\s*[,=]\s*(.+)',s)
                if coded:options.append((coded[1],coded[2]));continue
                if s.startswith(('☐','□','[ ]','- ')):
                    for option in re.split(r'☐|□|\[ \]',s):
                        option=option.removeprefix('- ').strip()
                        if option:options.append(('',option))
                    explicit_codes=False;continue
                notes.append(s)
                if re.match(r'^(?:nur|wenn|falls|if|only|skip)',low):issues.append('Textuelle Bedingung in Hinweis erhalten: Verzweigung manuell festlegen.')
                else:issues.append('Zusatztext in Hinweis übernommen; Zuordnung zum Fragetext prüfen.')
            if options:
                if not row[3]:row[3]='checkbox' if multi else 'radio'
                if not explicit_codes:issues.append('Antwortcodes vorgeschlagen; Bedeutung und Reihenfolge bestätigen.')
                row[5]=' | '.join(f'{code if proposal else code or i}, {label}' for i,(code,label) in enumerate(options,1))
            if source["kind"]=="pdf" and any(re.fullmatch(r"\d+(?:\s+\d+){2,}",u["text"]) for u in b["units"][1:]):
                issues.append("Zahlenreihe ohne eindeutige Spalten. Antwortmöglichkeiten manuell zuordnen.")
                if row[3] in ("","text"):row[3]="radio"
            # OCR can render a line of boxes as short garbage tokens.
            # Never invent labels, codes or a score from these marks.
            if not row[3] and not options and any(
                u.get('ocr') and re.fullmatch(r'(?:\S{1,3}\s+){3,9}\S{1,3}',u['text'])
                for u in tail[1:]):
                row[3]='radio'
                issues.insert(0,'OCR: Mögliche Skala. Feldtyp prüfen und jede Antwort mit Code am Original ergänzen. Keine automatische Codierung.')
            if notes:row[6]='\n'.join([x for x in [row[6],*notes] if x])
            finish(row,[u['id'] for u in b['units']],list(dict.fromkeys(issues)))
    if fields and fields[0]['row'][0]!='record_id' and not source.get('native_dictionary'):
        row=['']*18;row[0]='record_id';row[1]=fields[0]['row'][1];row[3]='text';row[4]='Datensatz-ID'
        fields.insert(0,field(row,[],'Technisches Feld, nicht aus dem Fragebogen.',['Technische Datensatz-ID prüfen.']))
    return {'schema':'formularwerkstatt-project-v1','version':VERSION,'source':source,'fields':fields,
            'context_ids':context,'unassigned_ids':[u['id'] for u in units if u['id'] not in used],
            'source_reviewed':False,'reviewer':'','project_note':'','baseline_csv':''}

def validate_state(state):
    if not isinstance(state,dict) or state.get('schema')!='formularwerkstatt-project-v1':raise InputError('Unbekanntes Projektformat.')
    src=state.get('source');fields=state.get('fields')
    if not isinstance(src,dict) or not isinstance(src.get('units'),list) or not isinstance(fields,list) or len(fields)>MAX_FIELDS:
        raise InputError('Ungültige Projektstruktur.')
    if len(json.dumps(state,ensure_ascii=False,separators=(",",":")))>2*MAX_TEXT:raise InputError('Projekt zu gross.')
    if not isinstance(src.get('name'),str) or not re.fullmatch('[0-9a-f]{64}',src.get('sha256','')):raise InputError('Quellenangaben fehlen.')
    ids=set()
    for u in src['units']:
        if not isinstance(u,dict) or not all(isinstance(u.get(k),str) for k in ('id','location','text')):raise InputError('Ungültige Quellenstelle.')
        if u['id'] in ids:raise InputError('Doppelte Quellen-ID.')
        ids.add(u['id'])
    for f in fields:
        if not isinstance(f,dict) or not isinstance(f.get('row'),list) or len(f['row'])!=18 or any(not isinstance(v,str) or len(v)>20000 for v in f['row']):raise InputError('Jedes Feld benötigt 18 Textspalten.')
        if not isinstance(f.get('source_ids'),list) or any(x not in ids for x in f['source_ids']):raise InputError('Ungültiger Quellenverweis.')
        if not isinstance(f.get('original'),str) or not isinstance(f.get('issues'),list) or any(not isinstance(x,str) for x in f['issues']):raise InputError('Ungültige Prüfangaben.')
        if not isinstance(f.get('reviewed_hash',''),str):raise InputError('Ungültige Bestätigung.')
    if not isinstance(state.get('reviewer',''),str) or len(state.get('reviewer',''))>120:raise InputError('Prüferkürzel ungültig.')
    if not isinstance(state.get('project_note',''),str) or len(state.get('project_note',''))>5000:raise InputError('Projektnotiz ungültig.')
    if src.get('kind')=='study':
        if digest([[u['id'],u['location'],u['text']] for u in src['units']])!=src['sha256']:
            raise InputError('Ursprungsangaben des Studienentwurfs verändert.')
        sources={u['id']:u['text'] for u in src['units']}
        for f in fields:
            if f['source_ids'] and (len(f['source_ids'])!=1 or sources[f['source_ids'][0]]!=f['original']):
                raise InputError('Feld und Originalquelle stimmen nicht überein.')
    return state

def parse_dictionary(text):
    try:rows=list(csv.reader(io.StringIO(text.lstrip('\ufeff')),strict=True))
    except csv.Error as exc:raise InputError('Ungültige Vergleichs-CSV.') from exc
    if not rows or rows[0]!=HEADERS:raise InputError('Vergleich benötigt ein natives REDCap Dictionary mit 18 Spalten.')
    while len(rows)>1 and (rows[-1]==[] or rows[-1]==['']*18):rows.pop()
    if len(rows)>MAX_FIELDS+1 or any(len(r)!=18 for r in rows[1:]):raise InputError('Ungültige Feldanzahl/Spalten im Vergleich.')
    if len({r[0] for r in rows[1:]})!=len(rows)-1:raise InputError('Doppelte Feldnamen in Vergleichsdatei.')
    return rows[1:]

def compare(before,after):
    a={r[0]:r for r in before};b={r[0]:r for r in after}
    return {'added':[n for n in b if n not in a],'removed':[n for n in a if n not in b],
            'changed':[{'field':n,'columns':[{'column':HEADERS[i],'before':a[n][i],'after':b[n][i]} for i in range(18) if a[n][i]!=b[n][i]]} for n in b if n in a and a[n]!=b[n]],
            'order_changed':[r[0] for r in before]!=[r[0] for r in after]}

def check(state):
    validate_state(state);fields=state['fields'];rows=[f['row'] for f in fields];findings=[]
    from blocks import inspect
    block_findings, block_variants, block_policies = inspect(state)
    findings.extend(block_findings)
    def add(level,i,message):findings.append({'level':level,'index':i,'message':message})
    from schedule import prepare
    from profile_rules import validate_profile
    try:
        findings.extend(validate_profile(state, rows))
    except ValueError as exc:
        raise InputError(str(exc)) from exc
    schedule, problems = prepare(state, rows)
    for problem in problems: add('error',-1,problem)
    if not rows:add('error',-1,'Keine Fragen erkannt. Nummerierte Fragen oder die Excel-Vorlage verwenden.')
    seen={}; forms=set();last=None;codes={};graph={};matrices={}
    for i,r in enumerate(rows):
        name,form,_,typ,label,choices,note,validation,lo,hi,identifier,logic,required,align,number,matrix,rank,annotation=r
        if not re.fullmatch('[a-z][a-z0-9_]*',name):add('error',i,'Ungültiger Variablenname.')
        if len(name)>100:add('error',i,'Variablenname länger als 100 Zeichen.')
        if name in seen:add('error',i,'Variablenname doppelt: '+name)
        seen[name]=i
        if not re.fullmatch('[a-z][a-z0-9_]*',form):add('error',i,'Ungültiger Formularname.')
        if form!=last:
            if form in forms:add('error',i,'Formularfelder müssen zusammenstehen.')
            forms.add(form);last=form
        if typ not in TYPES:add('error',i,'Unbekannter Feldtyp.')
        if not label.strip():add('error',i,'Beschriftung fehlt.')
        cs=[]
        if typ in {'radio','dropdown','checkbox'}:
            for pos,option in enumerate(choices.split('|'),1):
                match=re.fullmatch(r'\s*([^,\s|]+)\s*,(.*)',option,re.S)
                if not match or not match[2].strip():add('error',i,f'Antwort {pos}: Code und Text ergänzen.')
                else:cs.append(match[1])
            if len(cs)!=len(set(cs)):add('error',i,'Doppelte Antwortcodes.')
            labels=[' '.join(item.partition(',')[2].casefold().split()) for item in choices.split('|')]
            if len(labels)!=len(set(labels)):add('error',i,'Doppelte Antworttexte. Mit der Vorlage abgleichen.')
        if typ in {'yesno','truefalse'}:
            cs=['0','1']
            if choices:add('error',i,'yesno/truefalse verwenden feste Codes; Auswahlspalte leeren oder radio wählen.')
        codes[name]=cs
        if typ=='calc' and not choices.strip():add('error',i,'Berechnungsformel fehlt.')
        if validation in {'integer','number','number_1dp','number_2dp','number_3dp','number_4dp'}:
            vals=[]
            for bound in (lo,hi):
                if bound:
                    try:
                        value=float(bound)
                        if not (-1e308<value<1e308) or (validation=='integer' and not value.is_integer()):raise ValueError()
                        vals.append(value)
                    except ValueError:add('error',i,'Ungültige numerische Grenze.')
            if len(vals)==2 and vals[0]>vals[1]:add('error',i,'Minimum ist grösser als Maximum.')
        if (validation or lo or hi) and typ not in {'text','file','slider'}:add('error',i,'Validierung passt nicht zum Feldtyp.')
        if validation=='signature' and typ!='file':add('error',i,'Signatur benötigt file.')
        for value in (identifier,required,rank):
            if value not in ('','y'):add('error',i,'Flags dürfen nur leer oder y sein.')
        if align not in ('','LV','RV','LH','RH'):add('error',i,'Unbekannte Ausrichtung.')
        if rank and not matrix:add('error',i,'Matrix-Ranking ohne Matrixgruppe.')
        if matrix:
            if not re.fullmatch('[a-z][a-z0-9_]*',matrix) or typ not in {'radio','checkbox'}:add('error',i,'Ungültige Matrix.')
            prev=matrices.get(matrix)
            if prev and prev!=(i-1,form,typ,choices,rank):add('error',i,'Matrix muss zusammenhängend und gleich definiert sein.')
            matrices[matrix]=(i,form,typ,choices,rank)
        if logic or typ=='calc' or annotation:add('review',i,'Logik/Berechnung/Action Tags werden hier nicht ausgeführt; in REDCap testen.')
        if validation:add('review',i,'Validierung mit der Zielversion abgleichen.')
        if any(re.match(r'^\s*[=+@]',v) for j,v in enumerate(r) if j!=17):add('review',i,'CSV in Excel als Text importieren; mögliche Formelauswertung.')
        if '<' in label:add('review',i,'HTML wird in der Vorschau als Text dargestellt.')
    if rows and (rows[0][3]!='text' or rows[0][11] or rows[0][7]):add('error',0,'Erstes Feld: Datensatz-ID als Text ohne Validierung oder Verzweigung.')
    for i,r in enumerate(rows):
        deps=set()
        for text in (r[11],r[5] if r[3]=='calc' else ''):
            for ref in re.finditer(r'\[([a-z][a-z0-9_]*)(?:\(([^\]]+)\))?\]',text):
                name,code=ref[1],ref[2]
                if name not in seen:add('error',i,'Unbekannter Feldverweis: '+name)
                else:
                    deps.add(name)
                    if code is not None and (rows[seen[name]][3]!='checkbox' or code not in codes.get(name,[])):add('error',i,'Ungültige Checkbox-Referenz: '+ref[0])
            if text.count('[')!=text.count(']'):add('error',i,'Nicht geschlossene Klammer in Logik.')
        match=re.fullmatch(r"""\[([a-z][a-z0-9_]*)(?:\(([^)\]]+)\))?\]\s*=\s*['"]([^'"]+)['"]""",r[11].strip())
        if match and match[1] in seen:
            typ=rows[seen[match[1]]][3]
            allowed=['0','1'] if match[2] or typ in {'yesno','truefalse'} else codes[match[1]] if typ in {'radio','dropdown'} else None
            if allowed is not None and match[3] not in allowed:add('error',i,'Antwortcode in der Verzweigung fehlt bei '+match[1]+'.')
        graph[r[0]]=deps
    # Cap traversal by memoised DFS to keep large dependency graphs bounded.
    colors={}
    def visit(n):
        if colors.get(n)==1:return True
        if colors.get(n)==2:return False
        colors[n]=1
        if any(visit(d) for d in graph.get(n,[]) if d in graph):return True
        colors[n]=2;return False
    for n in graph:
        if visit(n):add('error',seen[n],'Zyklische Feldabhängigkeit; Logik prüfen.');break
    warnings=state['source'].get('warnings',[])
    for w in warnings:
        if isinstance(w,dict) and w.get('level') in ('error','review') and isinstance(w.get('message'),str):add(w['level'],-1,w['message'])
    reviewed=sum(f.get('reviewed_hash')==field_digest(f) for f in fields)
    errors=sum(f['level']=='error' for f in findings)
    ready=bool(fields) and not errors and reviewed==len(fields) and state.get('source_reviewed') is True and bool(state.get('reviewer','').strip())
    diff=None
    if state.get('baseline_csv'):
        diff=compare(parse_dictionary(state['baseline_csv']),rows)
    return {'schedule':schedule,'findings':findings,'errors':errors,'reviewed':reviewed,'total':len(fields),'ready':ready,
            'hashes':[field_digest(f) for f in fields],'diff':diff,'target_redcap_test':'not_performed',
            'block_variants':block_variants,'block_policies':block_policies}

def dictionary_csv(rows):
    output=io.StringIO(newline='');w=csv.writer(output,lineterminator='\r\n');w.writerow(HEADERS);w.writerows(rows);return output.getvalue()

def package(state):
    result=check(state)
    if not result['ready']:raise InputError('Export gesperrt: Fehler beheben, jedes Feld und Quellenabdeckung bestätigen, Prüferkürzel angeben.')
    rows=[f['row'] for f in state['fields']];native=dictionary_csv(rows)
    e=html.escape
    cards=[]
    for f in state['fields']:
        r=f['row'];cards.append('<section><h2>'+e(r[0])+' · '+e(r[4])+'</h2><dl>'+''.join('<dt>'+e(HEADERS[i])+'</dt><dd>'+e(v)+'</dd>' for i,v in enumerate(r) if v)+'</dl><details><summary>Quelle und Prüfpunkte</summary><pre>'+e(f['original'])+'</pre><p>'+e(' · '.join(f['issues']))+'</p></details></section>')
    codebook='<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Codebook</title><style>body{font:16px system-ui;max-width:960px;margin:3rem auto;padding:0 1rem;color:#152936}section{border-top:1px solid #abc;padding:1rem 0;break-inside:avoid}dt{font-weight:bold;margin-top:.6rem}dd{margin:0;white-space:pre-wrap}pre{white-space:pre-wrap}h2{font-size:1.2rem}details{margin-top:1rem}@media print{details{display:block}body{margin:0}}</style><p lang="en">For evaluation only. A test in REDCap is still required.</p><h1>Data Dictionary und Prüfstand</h1><p>Quelle: '+e(state['source']['name'])+' · Prüferkürzel: '+e(state['reviewer'])+'</p><p>Struktur geprüft. Import, Anzeige und Logik in der Zielinstallation sind noch nicht bestätigt. Keine klinische Validierung.</p>'+''.join(cards)+'</html>'
    review={**state,'baseline_csv':'','checks':result,'dictionary_sha256':digest(native.encode()),'note':'Selbst deklariertes Prüfprotokoll ohne revisionssichere Signatur.'}
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('dictionary.csv',native)
        z.writestr('codebook.html',codebook)
        z.writestr('review.json',json.dumps(review,ensure_ascii=False,indent=2))
        z.writestr('checks.json',json.dumps(result,ensure_ascii=False,indent=2))
        if state.get('blocks'):
            from blocks import export_manifest
            z.writestr('blocks.json',json.dumps(export_manifest(state,result['block_variants']),ensure_ascii=False,indent=2))
        z.writestr('project_setup.json',json.dumps({'status':'manual_review_required','forms':list(dict.fromkeys(r[1] for r in rows)),**result['schedule'],**({'institution_profile':state['institution_profile']} if 'institution_profile' in state else {}),'arms':[],'repeating':[],'note':state.get('project_note',''),'warning':'Visiten sind Planungshilfen für einen Studienarm. Separat einrichten und prüfen. Das Dictionary definiert keine Events, Arms, Wiederholungen, Rechte oder Survey-Einstellungen.'},ensure_ascii=False,indent=2))
        z.writestr('README.txt','TEST PACKAGE FOR EVALUATION ONLY\nUse an approved empty development project. Review the REDCap preview before importing, then re-export and compare the dictionary. Test branching, validation and permissions using synthetic data. Set up events and repeating instruments separately. A partial upload may remove fields. Store all files in approved locations.\n\nTESTPAKET, KEINE PRODUKTIONSFREIGABE\n\n1. Leeres freigegebenes Entwicklungsprojekt wählen. Bestehende Instrumente können bei unvollständigem Dictionary-Upload entfernt werden.\n2. Dictionary hochladen, REDCap-Prüfung lesen, Änderungen bewusst bestätigen.\n3. Dictionary wieder exportieren und in der Formularwerkstatt vergleichen.\n4. Alle Verzweigungspfade, Grenzen, Pflichtfelder, Berechnungen, Checkboxen und Sonderzeichen mit synthetischen Records testen.\n5. Events, Arms, Wiederholungen, Surveys und Rechte separat einrichten/prüfen.\n6. Ergebnis dokumentieren; technische Annahme allein ist keine fachliche oder klinische Validierung.\n\nDas Paket enthält Fragebogen- und Quelleninhalte. Nur in freigegebenen Umgebungen speichern/weitergeben.\nCSV in Excel kontrolliert als UTF-8/Text importieren.\n')
    return buf.getvalue()
