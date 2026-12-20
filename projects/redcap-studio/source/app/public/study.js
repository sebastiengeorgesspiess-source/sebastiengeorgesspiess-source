/* Formularwerkstatt 0.4. Local metadata only. No evaluation of REDCap expressions. */
(function(root){
'use strict';
const C=root.DictionaryCore;
const valid=v=>/^[a-z][a-z0-9_]{0,99}$/.test(v)&&!v.includes('___');
function ensure(ok,why){if(!ok)throw Error(why);}
function entries(rows){return rows.map((r,i)=>({row:r,line:i+2}));}
function readCSV(text){
 ensure(!text.includes('\0')&&!text.includes('\uFFFD'),fwText('Datei als UTF-8 speichern.'));
 const rows=C.parse(text,{allowLegacy:true});
 ensure(rows.length>0&&rows.length<=500,fwText('Ein bis 500 Felder je Quelldatei möglich.'));
 ensure(rows[0][3]==='text'&&!rows[0][11]&&!rows[0][7]&&valid(rows[0][0]),fwText('Vollständiges Dictionary mit einer Datensatz-ID als erstem Textfeld wählen.'));
 const seen=new Map();
 rows.forEach((row,i)=>{
  if(!row[0])throw Error((fwEnglish()?'Missing variable name in CSV row ':'Fehlender Variablenname in CSV-Zeile ')+(i+2)+'.');
  if(seen.has(row[0]))throw Error(fwText('Doppelte Variablennamen in der Quelle.')+' '+row[0]+' · '+(fwEnglish()?'Rows ':'Zeilen ')+seen.get(row[0])+' / '+(i+2));
  seen.set(row[0],i+2);
 });
 ensure(rows.every(r=>r.every(v=>v.length<=20000)&&valid(r[0])&&valid(r[1])),fwText('Ungültige Namen oder zu lange Zellen im Dictionary.'));
 return rows;
}
function codes(row){return row[5].split('|').map(s=>s.split(',')[0].trim());}
function extraChecks(rows){
 const out=[],by=new Map(rows.map((r,i)=>[r[0],i])),graph=new Map(),matrix=new Map();
 const flag=(level,index,message)=>out.push({level,index,message});
 rows.forEach((r,i)=>{
  const deps=new Set();graph.set(i,deps);
  if(r[0].length>100)flag('error',i,fwText('Variablenname länger als 100 Zeichen.'));
  if(i===0&&r[7])flag('error',i,fwText('Für diesen Import die Datensatz-ID ohne Validierung anlegen.'));
  if(['truefalse','yesno'].includes(r[3])&&r[5])flag('error',i,fwText('Bei festen Ja/Nein-Codes die Auswahlspalte leeren.'));
  if(['radio','dropdown','checkbox'].includes(r[3])&&codes(r).some(c=>!c||/\s/.test(c)))flag('error',i,fwText('Leere Codes oder Leerzeichen im Antwortcode.'));
  if((r[7]||r[8]||r[9])&&!['text','file','slider'].includes(r[3]))flag('error',i,fwText('Validierung passt nicht zum Feldtyp.'));
  if(/^(integer|number(?:_\d+dp)?)$/.test(r[7])&&r.slice(8,10).some(v=>v&&(!v.trim()||!Number.isFinite(Number(v))||r[7]==='integer'&&!Number.isInteger(Number(v)))))flag('error',i,fwText('Ungültige numerische Grenze.'));
  if(r[15]){const g=matrix.get(r[15])||[];g.push(i);matrix.set(r[15],g);}
  for(const expr of [r[11],r[3]==='calc'?r[5]:'']){
   if(expr.split('[').length!==expr.split(']').length)flag('error',i,fwText('Offene Klammer in einer Feldreferenz.'));
   for(const m of expr.matchAll(/\[([a-z][a-z0-9_]*)(?:\(([^)\]]+)\))?\]/g)){
    if(!by.has(m[1])){flag('error',i,fwText('Fehlender Bezug oder nicht unterstützter Ereignisname ')+m[0]);continue;}
    const k=by.get(m[1]),src=rows[k];deps.add(k);
    if(m[2]!==undefined&&(src[3]!=='checkbox'||!codes(src).includes(m[2])))flag('error',i,fwText('Checkbox-Code fehlt oder falscher Feldtyp bei ')+m[0]);
   }
  }
  const m=r[11].trim().match(/^\[([a-z][a-z0-9_]*)(?:\(([^)\]]+)\))?\]\s*=\s*['"]([^'"]+)['"]$/);
  if(m&&by.has(m[1])){
   const src=rows[by.get(m[1])];
   const allowed=['yesno','truefalse'].includes(src[3])||m[2]?['0','1']:['radio','dropdown'].includes(src[3])?codes(src):null;
   if(allowed&&!allowed.includes(m[3]))flag('error',i,fwText('Verzweigung verweist auf einen nicht vorgesehenen Antwortcode bei ')+m[1]+'.');
  }
  if(r[10]==='y')flag('review',i,fwText('Kennzeichnung, Instrumentzugriff und Exportrechte für dieses Feld prüfen.'));
  if(r[17]||r[11].includes('][')||r[11].includes('-name]'))flag('review',i,fwText('Projektspezifische Syntax im Zielsystem testen.'));
 });
 for(const [key,g] of matrix){
  if(g.length===1)flag('review',g[0],'Matrix '+key+fwText(' hat nur eine Frage.'));
  if(rows[g[0]][16]==='y'&&g.length>codes(rows[g[0]]).length&&g.every(i=>rows[i][12]==='y'&&!rows[i][11]))flag('error',g[0],fwText('Mehr verpflichtende Rangfragen als verfügbare Ränge.'));
 }
 const active=new Set(),done=new Set();
 function visit(i){if(active.has(i))return true;if(done.has(i))return false;active.add(i);for(const k of graph.get(i))if(visit(k))return true;active.delete(i);done.add(i);return false;}
 for(const i of graph.keys())if(visit(i)){flag('error',i,fwText('Kreis in der Feldlogik. Abhängigkeiten auflösen.'));break;}
 return out;
}
function select(rows,forms,prefix='',target='',baseId=''){
 const all=new Set(rows.map(r=>r[1])),chosen=new Set(forms),first=rows[0],id=first[0],destId=baseId||id;
 ensure(chosen.size&&[...chosen].every(f=>all.has(f)),fwText('Mindestens ein Instrument wählen.'));
 ensure(!prefix||valid(prefix)&&prefix.endsWith('_'),fwText('Präfix mit kleinem Buchstaben beginnen und mit _ abschliessen.'));
 ensure(!target||chosen.size===1&&valid(target),fwText('Ein Zielinstrument nur für eine einzelne Auswahl benennen.'));
 const picked=entries(rows).filter(({row:r},i)=>i>0&&chosen.has(r[1]));
 ensure(picked.length,fwText('Die Auswahl enthält ausser der Datensatz-ID keine Felder.'));
 const names=new Map([[id,destId],...picked.map(({row:r})=>[r[0],prefix+r[0]])]);
 const rename=!!prefix||baseId&&baseId!==id||target&&target!==forms[0];
 const partial=chosen.size!==all.size;
 function rewrite(v,r){
  return v.replace(/\[([a-z][a-z0-9_]*)(\([^()\]]+\))?\]|\{([a-z][a-z0-9_]*)\}/g,(token,s,code,embedded)=>{
   const key=s||embedded;
   ensure(names.has(key),r[0]+' braucht '+key+fwText('. Zugehöriges Instrument mit auswählen oder den Bezug in der Quelle klären.'));
   return embedded?'{'+names.get(key)+'}':'['+names.get(key)+(code||'')+']';
  });
 }
 const result=[];
 if(!baseId){
  if(rename||partial)ensure(![2,4,5,6,8,9,17].some(j=>/[\[\]{}]/.test(first[j]))&&!first[17].trim(),fwText('ID enthält Verweise oder Annotationen. Vollständige Quelle unverändert öffnen.'));
  const record=first.slice();if(!chosen.has(record[1])||target)record[1]=target||picked[0].row[1];
  if(record[1]!==first[1])ensure(!first[2]&&!first[17]&&!first[4].includes('['),fwText('ID enthält Abschnitt oder Spezialangaben. Ursprüngliches ID-Instrument mit auswählen.'));
  result.push({row:record,original:first,line:2});
 }
 for(const {row:src,line} of picked){
  const r=src.slice();r[0]=names.get(src[0]);r[1]=target||r[1];if(r[15])r[15]=prefix+r[15];
  ensure(valid(r[0])&&(!r[15]||valid(r[15])),fwText('Präfix ergibt einen ungültigen oder zu langen Namen bei ')+src[0]+'.');
  for(const j of [2,4,5,6,8,9,11,17]){
   if(rename||partial){
    const rest=src[j].replace(/\[[a-z][a-z0-9_]*(?:\([a-zA-Z0-9_.-]+\))?\]|\{[a-z][a-z0-9_]*\}/g,'');
    ensure(!/[\[\]{}]/.test(rest)&&!src[j].includes('][')&&!(j===17&&src[j].trim()),src[0]+fwText(' enthält komplexe Verweise oder Annotationen. Vollständige Quelle unverändert öffnen und in REDCap prüfen.'));
   }
   if(rename||partial)r[j]=rewrite(src[j],src);
  }
  result.push({row:r,original:src,line});
 }
 return result;
}
const presets={
 yn:['radio','1, Ja | 0, Nein'], ynu:['radio','1, Ja | 0, Nein | 9, Unbekannt'],
 agree:['radio','1, Stimme gar nicht zu | 2, Stimme eher nicht zu | 3, Teils, teils | 4, Stimme eher zu | 5, Stimme voll zu'],
 frequency:['radio','0, Nie | 1, Selten | 2, Manchmal | 3, Oft | 4, Immer'],
 yn_en:['radio','1, Yes | 0, No'], single:['radio',''],multi:['checkbox',''],dropdown:['dropdown',''],
 text:['text',''],notes:['notes',''],date:['text','','date_ymd'],integer:['text','','integer'],number:['text','','number']
};
function batch({text,form,prefix,preset,choices,matrix='',required=false,heading='',id='record_id',withId=true,existing=[],lo='',hi='',note=''}){
 ensure(valid(form)&&valid(id)&&(!prefix||valid(prefix+'01')),fwText('Bitte gültige Instrument-, ID- und Feldnamen angeben.'));
 ensure(Object.hasOwn(presets,preset),fwText('Feldtyp wählen.'));
 const [type,,validation='']=presets[preset],hasChoices=['radio','checkbox','dropdown'].includes(type);
 const lines=text.replace(/\r\n?/g,'\n').split('\n').map((raw,i)=>[raw,i+1]).filter(([raw])=>raw.trim());
 ensure(lines.length&&lines.length<=500,fwText('Eine bis 500 Fragen einfügen.'));
 ensure(!matrix||valid(matrix)&&['radio','checkbox'].includes(type)&&lines.length>=2,fwText('Eine Matrix braucht mindestens zwei Fragen mit Einfach- oder Mehrfachauswahl und einen gültigen Gruppennamen.'));
 ensure(!hasChoices||choices.trim()&&choices.split('|').every(opt=>/^\s*[^,|\s]+\s*,\s*\S/.test(opt)),fwText('Optionen mit Code und Text eintragen. Mit | trennen.'));
 ensure(!lo&&!hi||['integer','number'].includes(validation),fwText('Grenzen nur bei Zahlen angeben.'));
 const out=[],stem=prefix||'q_';
 const used=new Set(existing);
 let serial=0;
 for(const n of used)if(n.startsWith(stem)&&/^\d{1,6}$/.test(n.slice(stem.length)))serial=Math.max(serial,Number(n.slice(stem.length)));
 if(withId){const row=C.row({0:id,1:form,3:'text',4:fwText('Studien-ID')});out.push({row,original:row,line:0});}
 lines.forEach(([raw,line],i)=>{
  const parts=raw.split('\t').map(s=>s.trim());
  ensure(parts.length<=2&&parts.at(-1),fwText('Zeile ')+line+fwText(' benötigt entweder eine Frage oder zwei Spalten mit Name und Frage.'));
  const name=parts.length===2?prefix+parts[0]:stem+String(++serial).padStart(2,'0');
  ensure(valid(name)&&!(parts.length===2&&!parts[0]),fwText('Ungültiger Variablenname in Zeile ')+line+'.');
  const row=C.row({0:name,1:form,2:i?'':heading,3:type,4:parts.at(-1),5:hasChoices?choices.trim():'',6:note,7:validation,8:lo,9:hi,12:required?'y':'',15:matrix});
  out.push({row,original:row,line});
 });
 return out;
}
async function digest(units){
 const bytes=new TextEncoder().encode(JSON.stringify(units.map(u=>[u.id,u.location,u.text])));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
}
async function merge(base,items,title){
 ensure(!base||base.source.kind==='study',fwText('Zusammenstellen ist für eigene Studienentwürfe verfügbar. Vorlagen im ursprünglichen Editor weiterprüfen.'));
 const p=base?structuredClone(base):{schema:'formularwerkstatt-project-v1',version:'0.7.1',source:{name:fwText('Eigener Studienentwurf'),kind:'study',units:[],warnings:[]},fields:[],context_ids:[],unassigned_ids:[],reviewer:'',project_note:'',baseline_csv:''};
 ensure(p.fields.length+items.length<=500,fwText('Der Entwurf darf höchstens 500 Felder enthalten.'));
 const names=new Set(p.fields.map(f=>f.row[0])),groups=new Set(p.fields.map(f=>f.row[15]).filter(Boolean));
 const current=new Set(p.source.units.map(u=>u.id));let serial=current.size;
 for(const {row,original,line} of items){
  ensure(!names.has(row[0]),fwText('Doppeltes Feld ')+row[0]+fwText('. Anderes Präfix oder anderen Feldnamen verwenden.'));
  ensure(!groups.has(row[15]),'Matrix '+row[15]+fwText(' ist bereits vorhanden. Anderen Namen oder Präfix wählen.'));
  names.add(row[0]);let uid;do{uid='s'+(++serial);}while(current.has(uid));current.add(uid);
  const text=original.map((v,i)=>v?C.headers[i]+': '+v:'').filter(Boolean).join('\n');
  const changes=row.flatMap((v,i)=>v===original[i]?[]:[C.headers[i]+fwText(' geändert')]);
  p.source.units.push({id:uid,location:title+(line?fwText(' · Zeile ')+line:fwText(' · neue ID')),text});
  p.fields.push({row:row.slice(),source_ids:[uid],original:text,reviewed_hash:'',issues:changes});
 }
 const all=p.fields.map(f=>f.row);
 ensure(new Set(all.slice(1).map(r=>r[0])).size===all.length-1,fwText('Doppelte Namen im Entwurf.'));
 const formOrder=[...new Set(all.map(r=>r[1]))],order=new Map(formOrder.map((f,i)=>[f,i]));
 p.fields.sort((a,b)=>order.get(a.row[1])-order.get(b.row[1]));
 const rows=p.fields.map(f=>f.row);
 const errors=[...C.check(rows),...extraChecks(rows)].filter(x=>x.level==='error');
 ensure(!errors.length,errors.slice(0,3).map(e=>(rows[e.index]?.[0]||fwText('Entwurf'))+' – '+e.message).join(' · '));
 p.source_reviewed=false;p.source.sha256=await digest(p.source.units);
 ensure(new TextEncoder().encode(JSON.stringify(p)).length+70*p.fields.length<490000,fwText('Der Arbeitsstand ist zu gross. Weniger Instrumente auswählen.'));
 return p;
}
// Tab-delimited study metadata. Always explicit types, never infer answers from free text.
function mixedBatch({text,form,prefix='',id='record_id',withId=true,existing=[]}){
 const choose=(de,en)=>fwEnglish()?en:de;
 const list=text.replace(/\r\n?/g,'\n').split('\n').map((s,i)=>[s,i+1]).filter(([s])=>s.trim());
 const keys=new Set(existing);keys.add(id);
 const count=list.length+existing.length+(withId?1:0);
 ensure(list.length&&count<=500,choose('Der Entwurf braucht mindestens eine Frage und darf mit ID höchstens 500 Felder enthalten.','Enter at least one question. The draft may contain at most 500 fields including the ID.'));
 ensure(valid(form),choose('Beim Instrument einen kurzen technischen Namen angeben, etwa baseline.','Give the instrument a short technical name, such as baseline.'));
 const items=[];
 for(const [raw,line] of list){
  const fail=(de,en)=>{throw Error(choose('Zeile ','Row ')+line+' · '+choose(de,en));};
  const parts=raw.split('\t').map(s=>s.trim());
  if(parts.length<3||parts.length>5||!parts[1])fail('Name, Frage und Typ aus drei Excel-Spalten einfügen.','Paste three columns from Excel for name, question and type.');
  let [key,label,type,a='',b='']=parts;
  if(!valid(key)||!valid(prefix+key))fail('Feldname mit Kleinbuchstaben beginnen. Nur a–z, 0–9 und _ verwenden, etwa visit_date.','Start with a lower-case letter. Use a–z, 0–9 and _ as in visit_date.');
  if(keys.has(prefix+key))fail('Doppelter Name oder ID. Gib dem Feld einen eigenen Namen.','Duplicate field or ID. Use a unique name.');
  keys.add(prefix+key);
  type=type.toLowerCase();
  const isChoice=['radio','checkbox','dropdown'].includes(type),isNum=['integer','number'].includes(type);
  if(!isChoice&&!isNum&&!['date','yesno','text','notes'].includes(type))fail('Unbekannter Typ. Kopiere die passenden Typen aus der Hilfe, ohne Kopfzeile.','Unknown field type. Copy one of the supported types from Help and omit the header.');
  if(isChoice){
   const codes=new Set();
   if(b||a.split('|').some(s=>{
    const m=/^\s*(-?\d+)\s*,\s*(\S.*)$/.exec(s);
    if(!m||codes.has(m[1]))return true;
    codes.add(m[1]);return false;
   })||codes.size<2)fail('In Spalte 4 mindestens zwei eindeutige Zahlencodes verwenden, etwa 1, Ja | 0, Nein.','Column 4 needs at least two unique numeric codes, such as 1, Yes | 0, No.');
  }else if(isNum){
   const ok=type==='integer'?/^-?\d+$/:/^-?\d+(?:\.\d+)?$/;
   if([a,b].some(v=>v&&(!ok.test(v)||!Number.isFinite(Number(v))))||a&&b&&Number(a)>Number(b))fail('Minimum und Maximum prüfen. Dezimalpunkt verwenden.','Check the minimum and maximum. Use a decimal point.');
  }else if(a||b)fail('Dieser Typ braucht nur drei Spalten. Zusatzwerte entfernen.','This type uses only three columns. Remove extra values.');
  const preset=({radio:'single',checkbox:'multi',yesno:'text'})[type]||type;
  const block=batch({form,prefix,id,withId:withId&&!items.length,text:key+'\t'+label,preset,choices:isChoice?a:'',lo:isNum?a:'',hi:isNum?b:''});
  const last=block.at(-1);
  if(type==='yesno')last.row[3]='yesno';
  last.line=line;
  items.push(...block);
 }
 return items;
}

root.StudyTools={mixedBatch,readCSV,select,batch,merge,extraChecks,digest,presets};
if(typeof module!=='undefined')module.exports=root.StudyTools;
})(globalThis);
