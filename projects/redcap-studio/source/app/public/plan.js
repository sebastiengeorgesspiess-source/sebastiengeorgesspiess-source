/* Offline acceptance test worksheet. No patient responses or test results inferred. */
(function(root){
'use strict';
function cases(rows,targets='',protocol=null){
 const tasks=[],defined=new Map(rows.map(r=>[r[0],r])),groups=new Set();
 function add(row,kind,action,expected){
  tasks.push([row?.[1]||fwText('Projekt'),row?.[0]||'',kind,action,expected,fwText('offen'),'','','']);
 }
 add(null,fwText('Protokoll'),fwText('Aktuelles Studienprotokoll mit Codebuch und Erhebungszeitpunkten vergleichen.'),fwText('Primäre und sekundäre Endpunkte, Einheiten und Zeitfenster sind abgedeckt.'));
 for(const name of new Set(targets.split(/[\s,;]+/).filter(Boolean))){
  const row=defined.get(name);
  add(row||[name,fwText('Projekt')],row?fwText('Zielvariable'):fwText('FEHLT'),row?fwText('Definition, Zeitpunkt, Quelle und Auswertung mit dem Protokoll abgleichen.'):fwText('Im Entwurf fehlt das angegebene Feld.'),fwText('Zuordnung anhand des Protokolls dokumentiert.'));
 }
 for(const r of rows){
  const [field,form,,type,label,choices,,rule,lo,hi,identifier,branch,required,,,group,ranking,tag]=r;
  if(type==='descriptive')add(r,fwText('Anzeige'),fwText('Text und Verweise im Formular öffnen.'),fwText('Inhalt vollständig und verständlich.'));
  else if(type==='calc')add(r,fwText('Berechnung'),fwText('Synthetische Werte und fehlende Eingaben getrennt testen. Formel ')+choices,fwText('Ergebnis mit unabhängiger Rechnung und Vorgabe zu fehlenden Werten vergleichen.'));
  else if(['radio','checkbox','dropdown','yesno','truefalse'].includes(type))add(r,fwText('Antwortcodes'),(type==='checkbox'?fwText('Einzelne, mehrere und keine Optionen testen. '):fwText('Jede Option einmal wählen. '))+(choices||fwText('1 und 0')),fwText('Rohwerte und Beschriftungen im Export stimmen mit der Definition überein. Fehlende Werte prüfen.'));
  else if(['integer','number'].includes(rule)||rule.startsWith('number_')){
   add(r,fwText('Zahlenformat'),fwText('Plausible Zahl, Buchstaben')+(rule==='integer'?fwText(' und Dezimalwert'):'')+fwText(' testen.'),'Prüfmeldung bei ungültigem Format dokumentieren.');
   for(const [v,sign,side] of [[lo,-1,fwText('Untergrenze')],[hi,1,fwText('Obergrenze')]])if(v){
    const beyond=rule==='integer'&&Number.isSafeInteger(Number(v))?String(Number(v)+sign):sign<0?fwText('Wert knapp darunter'):fwText('Wert knapp darüber');
    add(r,side,fwText('Grenze ')+v+fwText(' und ')+beyond+fwText(' eingeben.'),fwText('Grenze akzeptiert. Warnung oder Sperre ausserhalb nach Projektregel prüfen.'));
   }
  }else if(rule.startsWith('date_'))add(r,fwText('Datum'),fwText('29. Februar 2024 und 29. Februar 2025 im Format ')+rule+fwText(' testen.'),fwText('Nur das erste Datum ist gültig. Datum im Rückexport prüfen.'));
  else add(r,fwText('Eingabe'),label+fwText(' – geeigneten synthetischen Wert und leere Eingabe prüfen.')+(rule?' Format '+rule:''),'Speicherung, Anzeige und Export entsprechen dem Protokoll.');
  if(branch){
   add(r,fwText('Einblenden'),fwText('Bedingung erfüllen – ')+branch,fwText('Feld ist im vorgesehenen Kontext sichtbar.'));
   add(r,fwText('Ausblenden'),fwText('Bedingung zuerst nicht erfüllen, danach erfüllen und wieder zurücksetzen – ')+branch,fwText('Feld ausgeblendet. Behandlung bereits gespeicherter Werte und Export prüfen.'));
  }
  if(required==='y')add(r,fwText('Pflichtfeld'),fwText('Wenn sichtbar, leer lassen und weitergehen.'),fwText('Hinweis bzw. Sperre in Formular und Survey getrennt prüfen.'));
  if(identifier==='y')add(r,fwText('Identifikation'),fwText('Mit eingeschränkter Testrolle anzeigen und exportieren.'),fwText('Zugriff und Export entsprechen dem Berechtigungskonzept.'));
  if(group&&!groups.has(group)){groups.add(group);add(r,'Matrix',fwText('Gruppe ')+group+fwText(' am Handy und Desktop durchgehen.')+(ranking?fwText(' Doppelte Ränge testen.'):''),'Beschriftung und Antwortspalten korrekt zugeordnet.');}
  if(tag)add(r,'Annotation',fwText('Wirkung oder Dokumentationszweck abgleichen – ')+tag,fwText('Verhalten in der verwendeten REDCap-Version dokumentiert.'));
 }
 if(protocol)for(const e of protocol.events)for(const form of e.forms)add(['',form],fwText('Visitenzuordnung'),fwText('Instrument bei «')+e.label+fwText('» im Testprojekt prüfen.'),fwText('Gemäss ')+protocol.version+fwText(' vorgesehen. Anzeige, Dateneingabe und Rückexport am richtigen Zeitpunkt prüfen.'));
 add(null,fwText('Projektaufbau'),fwText('Ereignisse, Instrumentzuordnung, Wiederholungen, Rollen, gegebenenfalls Einladungen und Meldungen testen.'),fwText('Einstellungen im Zielprojekt mit Studienablauf abgeglichen.'));
 add(null,fwText('Rückexport'),fwText('Dictionary erneut exportieren und vergleichen. Synthetische Testdatensätze mit der Statistik prüfen.'),fwText('Differenzen geklärt und Rohwerte sowie fehlende Werte korrekt interpretierbar.'));
 if(rows.length){
 const extra=(de,en,goalDe,goalEn)=>add(null,fwEnglish()?'Site check':'Zusatzprüfung',fwEnglish()?en:de,fwEnglish()?goalEn:goalDe);
 extra('Sprachen, Einladungen und fehlende Werte im Zielprojekt prüfen.','Check languages, invitations and missing values in the target project.','Jede vorgesehene Sprache wurde unabhängig geprüft. Fehlende Werte bleiben von Antwortcodes unterscheidbar.','Each intended language was independently reviewed. Missing values remain distinct from response codes.');
 if(rows.some(r=>r[3]==='calc'))extra('Berechnung mit Null und leerem Eingabefeld wiederholen.','Repeat the calculation with zero and with a blank input.','Die Behandlung der fehlenden Eingabe entspricht dem Analyseplan.','Missing input is handled as specified in the analysis plan.');
 if(rows.some(r=>r[17].includes('@')))extra('Action Tags in Formular und Umfrage mit wahrer und falscher Bedingung testen.','Test action tags in forms and surveys with true and false conditions.','Verhalten für die Zielversion dokumentiert.','Behaviour documented for the target version.');
 extra('Randomisierung vorgesehen? Falls ja, Rolle und Testzuteilung mit der lokalen Fachstelle abgleichen.','If randomisation is planned, review permissions and trial allocation with the site team.','Separat getestet oder als nicht zutreffend dokumentiert.','Tested separately or documented as not applicable.');
 }
 return tasks;
}
function csv(tasks){
 const rows=[[fwText('Nr.'),'Instrument',fwText('Feld'),fwText('Prüfung'),fwText('Vorgehen'),fwText('Erwartung'),'Status',fwText('Beobachtung'),fwText('Kürzel'),fwText('Datum')],...tasks.map((t,i)=>[String(i+1),...t])];
 const safe=v=>'"'+String(v).replace(/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u,m=>"'"+m).replace(/"/g,'""')+'"';
 return '\uFEFF'+rows.map(r=>r.map(safe).join(';')).join('\r\n')+'\r\n';
}
const visitKey=value=>value.trim().normalize('NFC').toLowerCase();
function reference(ref){
 if(!ref||Object.keys(ref).sort().join()!=='events,version')throw Error(fwText('Sollplan ungültig.'));
 if(typeof ref.version!=='string'||!ref.version.trim()||ref.version.length>64||/[\x00-\x1f\x7f]/.test(ref.version))throw Error(fwText('Bitte eine Protokollversion mit höchstens 64 Zeichen angeben.'));
 if(!Array.isArray(ref.events)||!ref.events.length||ref.events.length>24)throw Error(fwText('Der Sollplan braucht 1 bis 24 Visiten.'));
 const labels=new Set();
 for(const e of ref.events){
  if(!e||Object.keys(e).sort().join()!=='forms,label')throw Error(fwText('Visite im Sollplan ungültig.'));
  if(typeof e.label!=='string'||e.label.length>64||!visitKey(e.label)||/[\x00-\x1f\x7f]/.test(e.label)||labels.has(visitKey(e.label)))throw Error(fwText('Visiten im Sollplan müssen eindeutige Namen haben.'));
  labels.add(visitKey(e.label));
  if(!Array.isArray(e.forms)||!e.forms.length||e.forms.length>500||e.forms.some(f=>typeof f!=='string'||!/^[a-z][a-z0-9_]{0,99}$/.test(f))||new Set(e.forms).size!==e.forms.length)throw Error(fwText('Instrumente im Sollplan fehlen, sind doppelt oder ungültig.'));
 }
 return ref;
}
function compareRef(s,actual){
 if(!Object.hasOwn(s,'protocol_plan'))return {protocol:{status:'not_provided'},issues:[]};
 const ref=reference(s.protocol_plan),issues=[];
 const wanted=new Map(ref.events.map(e=>[visitKey(e.label),e])),current=new Map(actual.map(e=>[visitKey(e.label),e]));
 if(current.size===wanted.size&&[...wanted.keys()].every(k=>current.has(k))&&[...wanted.keys()].some((k,i)=>[...current.keys()][i]!==k))issues.push(fwText('Reihenfolge der Visiten weicht vom Sollplan ab.'));
 for(const [k,e] of wanted){
  if(!current.has(k)){issues.push(e.label+fwText(' fehlt im Visitenplan.'));continue;}
  const have=new Set(current.get(k).forms),target=new Set(e.forms);
  const missing=e.forms.filter(f=>!have.has(f)),extra=current.get(k).forms.filter(f=>!target.has(f));
  if(missing.length)issues.push(e.label+fwText(' · fehlt – ')+missing.join(', '));
  if(extra.length)issues.push(e.label+fwText(' · zusätzlich – ')+extra.join(', '));
 }
 for(const [k,e] of current)if(!wanted.has(k))issues.push(e.label+fwText(' ist im Sollplan nicht vorgesehen.'));
 return {protocol:{status:issues.length?'mismatch':'matched',version:ref.version,events:ref.events},issues};
}
function parseGrid(text,version){
 if(typeof text!=='string'||text.length>100000)throw Error(fwText('Der Sollplan darf höchstens 100 000 Zeichen enthalten.'));
 const lines=text.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n').replace(/\n+$/,'').split('\n');
 if(lines.length<2||lines.length>501)throw Error(fwText('Kopiere die Kopfzeile und 1 bis 500 Instrumente aus Excel.'));
 const delim=lines[0].includes('\t')?'\t':';';
 const matrix=lines.map((line,i)=>{
  const arr=[];let v='',quote=false,closed=false;
  for(let j=0;j<line.length;j++){
   const c=line[j];
   if(quote&&c==='"'&&line[j+1]==='"'){j++;v+='"';continue;}
   if(quote&&c==='"'){quote=false;closed=true;continue;}
   if(!quote&&c===delim){arr.push(v.trim());v='';closed=false;continue;}
   if(!v&&!closed&&!quote&&c==='"'){quote=true;continue;}
   if(closed||(!quote&&c==='"'))throw Error(fwText('Anführungszeichen in Zeile ')+(i+1)+fwText(' prüfen.'));
   v+=c;
  }
  if(quote)throw Error(fwText('Anführungszeichen in Zeile ')+(i+1)+fwText(' prüfen.'));
  arr.push(v.trim());return arr;
 });
 const header=matrix[0],events=header.slice(1).map(label=>({label,forms:[]})),seen=new Set();
 if(!['instrument','formular','form_name'].includes(header[0].toLowerCase())||!events.length||events.length>24)throw Error(fwText('Erste Spalte «Instrument», danach eine Spalte je Visite.'));
 for(const [i,row] of matrix.entries()){
  if(!i)continue;
  const name=row[0];
  if(row.length!==header.length)throw Error(fwText('Zeile ')+(i+1)+fwText(' hat eine abweichende Spaltenzahl. Leere Zellen mitkopieren.'));
  if(!/^[a-z][a-z0-9_]{0,99}$/.test(name)||seen.has(name))throw Error(fwText('Technischen Instrumentnamen in Zeile ')+(i+1)+fwText(' prüfen. Pro Instrument eine Zeile verwenden.'));
  seen.add(name);
  let assigned=false;
  for(const [j,e] of events.entries()){
   const tag=row[j+1].toLowerCase();
   if(['x','1','ja','yes','✓'].includes(tag)){e.forms.push(name);assigned=true;}
   else if(!['','0','nein','no','-'].includes(tag))throw Error(fwText('Zeile ')+(i+1)+', Spalte '+(j+2)+fwText(' enthält einen unbekannten Wert.'));
  }
  if(!assigned)throw Error(fwText('Für ')+name+fwText(' ist keine Visite ausgewählt.'));
 }
 return reference({version:version.trim(),events});
}
function prepare(s,rows){
 const targets=s.expected_fields===undefined?'':s.expected_fields,events=s.visit_plan===undefined?[]:s.visit_plan;
 if(typeof targets!=='string'||targets.length>3000)throw Error(fwText('Liste der erwarteten Variablen ungültig.'));
 if(!Array.isArray(events)||events.length>24)throw Error(fwText('Maximal 24 Visiten pro Plan.'));
 const names=[...new Set(targets.split(/[\s,;]+/).filter(Boolean))],fields=new Set(rows.map(r=>r[0])),forms=[...new Set(rows.map(r=>r[1]))],errors=[];
 const missing=names.filter(n=>!fields.has(n));
 if(missing.length)errors.push(fwText('Erwartete Variablen fehlen im Entwurf – ')+missing.join(', '));
 const labels=new Set(),assigned=new Set();
 const clean=events.map((e,j)=>{
  if(!e||Object.keys(e).sort().join()!=='forms,label'||typeof e.label!=='string'||e.label.length>64||!Array.isArray(e.forms)||e.forms.length>500||e.forms.some(f=>typeof f!=='string'||f.length>100))throw Error(fwText('Die Zuordnung der Visiten ist ungültig.'));
  const label=e.label.trim().normalize('NFC'),i=j+1;
  if(!label||/[\x00-\x1f\x7f]/.test(label))errors.push(fwText('Visite ')+i+fwText(' braucht eine gültige Bezeichnung.'));
  else if(labels.has(label.toLowerCase()))errors.push(fwText('Doppelte Visite – ')+label);
  labels.add(label.toLowerCase());
  if(!e.forms.length)errors.push(fwText('Visite ')+i+fwText(' hat noch kein Instrument.'));
  if(new Set(e.forms).size!==e.forms.length||e.forms.some(f=>!forms.includes(f)))errors.push(fwText('Zuordnung bei Visite ')+i+fwText(' prüfen. Instrument unbekannt oder doppelt.'));
  for(const f of e.forms)assigned.add(f);
  return {label,forms:forms.filter(f=>e.forms.includes(f))};
 });
 const unused=forms.filter(f=>!assigned.has(f));
 if(events.length&&unused.length)errors.push(fwText('Ohne Visite – ')+unused.join(', '));
 const {protocol,issues}=compareRef(s,clean);
 return {schedule:{events:clean,expected_fields:names,protocol},errors:[...errors,...issues],issues};
}
function examplePlan(){
 return [{label:fwText('Tag 0'),forms:['basisdaten','eingriff']},{label:fwText('Tag 7'),forms:['nachbeobachtung']},{label:fwText('Tag 30'),forms:['nachbeobachtung','versorgungsqualitaet']}];
}
function visitCSV(events,forms){
 const safe=v=>'"'+String(v).replace(/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u,m=>"'"+m).replace(/"/g,'""')+'"';
 return '\uFEFF'+[['Instrument',...events.map(e=>e.label)],...forms.map(f=>[f,...events.map(e=>e.forms.includes(f)?fwText('Ja'):'')])].map(r=>r.map(safe).join(';')).join('\r\n')+'\r\n';
}
root.StudyPlan={cases,csv,prepare,examplePlan,visitCSV,parseGrid,reference,compareRef};
if(typeof module!=='undefined')module.exports=root.StudyPlan;
})(globalThis);
