'use strict';
const study=StudyTools;
let incoming=[],sourceName='',inputMode='kit',pendingSource=0,loadedCSV=null;
let kitRows=study.readCSV(StudyKit.csv),kitSelected=new Set();
function formSelection(){return [...$('native-forms').querySelectorAll('input:checked')].map(n=>n.value);}
function showDictionary(rows,name,kit=false){
 if(!kit)loadedCSV={rows,name};
 incoming=rows;sourceName=name+(rows.blankTail?' · '+rows.blankTail+(fwEnglish()?' trailing blank rows ignored':' leere Schlusszeilen ausgelassen'):'')+(rows.legacy17?fwText(' · 17 Spalten, Field Annotation leer ergänzt'):'');
 $('native-title').textContent=sourceName+' · '+rows.length+fwText(' Felder inkl. ID');
 $('native-prefix').value='';$('native-form').value='';$('native-forms').replaceChildren();
 const forms=new Map();for(const r of rows)forms.set(r[1],1+(forms.get(r[1])||0));
 for(const [form,n] of forms){
  const label=node('label',kit?StudyKit.titles[form]+' ('+(n-(form===rows[0][1]?1:0))+')':form+' ('+n+')'),check=node('input');check.type='checkbox';check.value=form;check.checked=!kit||kitSelected.has(form);label.prepend(check);$('native-forms').append(label);
 }
 $('native-tools').hidden=false;setMode(kit?'kit':'csv');if(typeof filterTemplates==='function')filterTemplates();
}
function setMode(m){
 document.body.dataset.input=m;inputMode=m;$('native-pane').hidden=m==='batch';$('batch-pane').hidden=m!=='batch';
 $('kit-help').hidden=$('kit-notes').hidden=m!=='kit';$('native-import').hidden=m!=='csv';
 for(const k of ['kit','csv','batch'])$('source-'+k).setAttribute('aria-pressed',String(k===m));
 updateStudy();
}
function selectedItems(append=false){
 const base=append?project?.fields[0]?.row[0]:'';
 if(inputMode!=='batch')return study.select(incoming,formSelection(),$('native-prefix').value.trim(),$('native-form').value.trim(),base);
 if(updateGridHelp())return study.mixedBatch({text:$('questions').value,form:$('study-form').value.trim(),prefix:$('question-prefix').value.trim(),withId:!base,id:base||'record_id',existing:base?project.fields.map(f=>f.row[0]):[]});
 const numeric=!$('numeric-wrap').hidden;
 return study.batch({text:$('questions').value,form:$('study-form').value.trim(),prefix:$('question-prefix').value.trim(),preset:$('preset').value,
 choices:$('study-choices').value,matrix:$('matrix-wrap').hidden?'':$('study-matrix').value.trim(),required:$('study-required').checked,
 heading:$('study-heading').value.trim(),note:$('study-note').value.trim(),withId:!base,existing:base?project.fields.map(f=>f.row[0]):[],lo:numeric?$('low').value.trim():'',hi:numeric?$('high').value.trim():''});
}
function studyButtons(){
 const isStudy=project?.source.kind==='study';
 $('append-study').classList.toggle('primary',isStudy);$('apply-study').classList.toggle('primary',!isStudy);
 $('active-study').hidden=!project;$('append-study').hidden=!isStudy;
 $('apply-study').textContent=project?fwText('Entwurf ersetzen'):fwText('Entwurf erstellen');
 if(project)$('current-meta').textContent=project.fields.length+fwText(' Felder in ')+new Set(project.fields.map(f=>f.row[1])).size+fwText(' Instrument(en) · ID ')+(project.fields[0]?.row[0]||'fehlt');
}
function updateStudy(){
 updateGridHelp();studyButtons();const csv=inputMode!=='batch',kit=inputMode==='kit';
 if(kit){if(typeof filterTemplates==='function')filterTemplates();kitSelected.clear();for(const name of formSelection())kitSelected.add(name);}
 const empty=csv?!incoming.length||!formSelection().length:!$('questions').value.trim();
 $('study-error').textContent='';$('apply-study').disabled=$('append-study').disabled=true;
 $('study-count').textContent=fwText('VORSCHAU');$('study-head').textContent=csv?fwText('Instrumente auswählen'):fwText('Mehrere Fragen auf einmal');
 const list=$('study-items');list.replaceChildren();
 $('native-summary').textContent='';$('question-help').textContent=fwText('Eine Spalte wird fortlaufend nummeriert. Zwei Spalten übernehmen deine Feldnamen, auf Wunsch mit Präfix. Skalen sind editierbare Beispiele.');
 if(empty){
  if(kit){
   $('study-head').textContent=fwText('Was wird übernommen?');
   list.append(node('p',fwText('Wähle ein Instrument. Hier siehst du vor der Übernahme die Feldnamen, Fragen und Bedingungen. Die Studien-ID wird einmal ergänzt.')));
   return;
  }
  list.append(node('p',csv?fwText('Ein vorhandenes Dictionary laden, Instrumente auswählen und zusammenstellen. Oder über «Fragen einfügen» eine ganze Fragenliste aus Excel übernehmen.'):fwText('Antworten einmal definieren. Alle eingefügten Fragen erhalten dasselbe Format. Optional als gemeinsame Matrix darstellen.')));
  return;
 }
 try{
  const appending=project?.source.kind==='study',items=selectedItems(appending),n=items.length,offset=appending?0:1;
  $('study-count').textContent=(n-offset)+(appending?fwText(' FELDER ANFÜGEN'):fwText(' FELDER + ID'));$('study-head').textContent=fwText('So sieht die Auswahl aus');
  if(csv)$('native-summary').textContent=appending?fwText('Beim Anfügen gilt die bestehende ID ')+project.fields[0].row[0]+fwText(' anstelle der Quell-ID ')+incoming[0][0]+'.':fwText('Datensatz-ID ')+items[0].row[0]+fwText(' bleibt erhalten.');
  const show=items.slice(offset,60+offset);
  let section='';for(const item of show){
   const line=node('div',undefined,'study-row'),r=item.row;
   if(section!==r[1]){section=r[1];list.append(node('h4',kit?(StudyKit.titles[item.original[1]]||section):section));}
   line.append(node('strong',r[0]),node('small',r[3]+(r[7]?' · '+r[7]:'')+(r[8]||r[9]?' · '+r[8]+' … '+r[9]:'')+(r[15]?' · '+r[15]:'')),node('span',r[4]));
   if(r[5])line.append(node('small',r[5],'study-options'));
   if(r[11])line.append(node('code',r[11]));
   list.append(line);
  }
  if(n>60+offset)list.append(node('p',fwText('Weitere ')+(n-60-offset)+fwText(' Felder im Editor.')));
  $('apply-study').disabled=$('append-study').disabled=importing;
 }catch(e){$('study-error').textContent=fwIssue(e.message);}
}
function choicePreset(key,fallback){
 if(!fwEnglish())return fallback;
 return ({ynu:'1, Yes | 0, No | 9, Unknown',agree:'1, Strongly disagree | 2, Disagree | 3, Neither agree nor disagree | 4, Agree | 5, Strongly agree',frequency:'0, Never | 1, Rarely | 2, Sometimes | 3, Often | 4, Always'})[key]||fallback;
}
function presetChanged(){
 const [type,defaultChoices,rule]=study.presets[$('preset').value];const choices=choicePreset($('preset').value,defaultChoices);$('study-choices').value=choices;
 $('choice-wrap').hidden=!['radio','checkbox','dropdown'].includes(type);$('matrix-wrap').hidden=!['radio','checkbox'].includes(type);
 $('numeric-wrap').hidden=!['integer','number'].includes(rule);updateStudy();
}
$('native-file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;const serial=++pendingSource;
 incoming=[];loadedCSV=null;$('native-tools').hidden=true;updateStudy();
 try{
  if(/\.xml$/i.test(file.name))throw Error(fwEnglish()?'A REDCap XML file may include project data. Export only the data dictionary as CSV.':'Eine REDCap-XML kann Projektdaten enthalten. Exportiere nur das Data Dictionary als CSV.');
  if(file.size>2000000)throw Error(fwText('Maximal 2 MB pro Dictionary.'));
  const raw=await file.arrayBuffer();if(serial!==pendingSource)return;
  const text=new TextDecoder('utf-8',{fatal:true}).decode(raw);showDictionary(study.readCSV(text),file.name.slice(0,150));
 }catch(err){if(serial===pendingSource)$('study-error').textContent=err instanceof TypeError?fwText('Die CSV-Datei bitte als UTF-8 speichern.'):err.message;}
 finally{e.target.value='';}
};
for(const k of ['all','none'])$('select-'+k).onclick=()=>{
 for(const c of $('native-forms').querySelectorAll('input'))if(k==='none'||!c.parentElement.hidden)c.checked=k==='all';
 updateStudy();
};
function loadKit(){pendingSource++;showDictionary(kitRows,fwText('Studieninstrumente · v')+StudyKit.version,true);}
$('source-kit').onclick=()=>{if(inputMode!=='kit')loadKit();};
$('source-csv').onclick=()=>{
 if(inputMode==='csv')return;
 pendingSource++;
 if(loadedCSV)showDictionary(loadedCSV.rows,loadedCSV.name);
 else {incoming=[];$('native-tools').hidden=true;setMode('csv');}
};
$('source-batch').onclick=()=>{pendingSource++;setMode('batch');};
function showPacks(){
 $('kit-packs').replaceChildren();
 for(const [title,forms] of Object.entries(StudyKit.packs)){
 const b=node('button','+ '+title);
 b.onclick=()=>{for(const c of $('native-forms').querySelectorAll('input'))if(forms.includes(c.value))c.checked=true;updateStudy();};
 $('kit-packs').append(b);
}
}
showPacks();
$('preset').onchange=presetChanged;
$('study-panel').addEventListener('input',e=>{if(!['native-file','preset','kit-filter'].includes(e.target.id))updateStudy();});
$('continue-study').onclick=()=>{step('fields');focusWorkflow();};
$('save-study').onclick=()=>$('save').click();
$('mode-study').onclick=()=>{sourceMode('study');updateStudy();};
presetChanged();loadKit();
async function ingest(append){
 if(importing)return;
 if(!append&&project&&!confirm(fwText('Bestehenden Entwurf ersetzen? Ungesicherte Änderungen gehen verloren.')))return;
 importBusy(true);$('apply-study').disabled=$('append-study').disabled=true;
 try{
  if(inputMode==='csv'&&!confirm(fwText('Ist „')+incoming[0][0]+fwText('“ die Datensatz-ID der Quelldatei? ')+(append?fwText('Diese ID wird durch die bestehende Studien-ID ersetzt.'):fwText('Die ID wird als erstes Feld beibehalten.'))+fwText(' Bei einem Einzelinstrument ohne eigene ID bitte abbrechen.')))return;
  const items=selectedItems(append),origin=inputMode!=='batch'?sourceName:fwText('Fragenliste · ')+$('study-form').value;
  const proposal=await study.merge(append?project:null,items,origin);
  await chain.catch(()=>null);await installProject(proposal,append);step('fields');focusWorkflow();
  if(inputMode==='kit'){for(const c of $('native-forms').querySelectorAll('input'))c.checked=false;$('native-form').value='';$('native-prefix').value='';}
  if(inputMode==='batch'){$('questions').value='';$('study-matrix').value='';$('study-heading').value='';}

  $('study-error').textContent='';studyButtons();
 }catch(e){$('study-error').textContent=fwIssue(e.message);status(fwText('Auswahl nicht übernommen. ')+e.message,'error');}
 finally{importBusy(false);if(!$('study-error').textContent)updateStudy();else $('apply-study').disabled=$('append-study').disabled=false;}
}
$('apply-study').onclick=()=>void ingest(false);$('append-study').onclick=()=>void ingest(true);
$('more-instruments').onclick=()=>{openEntry('append');};
function updatePlan(){
 const rows=project?.fields.map(f=>f.row)||[];
 const tasks=rows.length?StudyPlan.cases(rows,$('endpoints').value,project?.protocol_plan):[],missing=tasks.filter(t=>t[2]===fwText('FEHLT')).map(t=>t[1]);
 $('endpoints').disabled=!project;$('download-plan').disabled=!tasks.length;
 $('plan-summary').textContent=tasks.length?tasks.length+fwText(' offene Prüffälle für ')+rows.length+fwText(' Felder.'):fwText('Erstelle zuerst einen Entwurf.');
 $('endpoint-gaps').textContent=missing.length?fwText('Diese Variablen fehlen im Entwurf – ')+missing.join(', '):'';
 $('plan-examples').replaceChildren(...tasks.slice(0,8).map(t=>node('li',(t[1]||t[0])+' · '+t[2]+' – '+t[3])));
 return tasks;
}
$('endpoints').oninput=()=>{if(project){project.expected_fields=$('endpoints').value;changed(false);}updatePlan();};
$('download-plan').onclick=()=>{
 const t=updatePlan();if(t.length)download(new Blob([StudyPlan.csv(t)],{type:'text/csv;charset=utf-8'}),'pruefplan-redcap.csv');
};
let reviewRevision=-1,reviewTargets=[];
function renderInstrument(){
 const panel=$('instrument-review');panel.hidden=project?.source.kind!=='study';
 if(panel.hidden||!report||!panel.open)return;
 const picker=$('review-form'),forms=[...new Set(project.fields.map(f=>f.row[1]))],previous=picker.value;
 if(JSON.stringify([...picker.options].map(o=>o.value))!==JSON.stringify(forms)){
  picker.replaceChildren(...forms.map(form=>{const o=node('option',form);o.value=form;return o;}));
  picker.value=forms.includes(previous)?previous:forms[0]||'';
 }
 const target=picker.value,table=$('review-table');
 table.replaceChildren();reviewTargets=[];reviewRevision=revision;
 $('group-checked').checked=false;$('accept-group').disabled=true;
 let changed=0;
 const tr=node('tr');for(const label of [fwText('Feld'),fwText('Frage und Format'),fwText('Codes und Regeln'),fwText('Quelle und Abweichungen')]){const th=node('th',label);th.scope='col';tr.append(th);}
 const head=node('thead'),body=node('tbody');head.append(tr);table.append(head,body);
 const units=new Map(project.source.units.map(u=>[u.id,u]));
 const messages=new Map();
 for(const f of report.findings){if(!messages.has(f.index))messages.set(f.index,[]);messages.get(f.index).push(f);}
 project.fields.forEach((f,i)=>{
  const r=f.row;if(r[1]!==target)return;
  const row=node('tr'),a=node('td'),b=node('td'),c=node('td'),d=node('td'),orig=units.get(f.source_ids[0]);
  const button=node('button',r[0]||fwText('Name fehlt'));button.onclick=()=>{selected=i;renderList();renderEditor();panel.open=false;$('field-area').scrollIntoView({block:'start'});};
  const done=report.hashes[i]===f.reviewed_hash;
  a.append(button,node('small',done?fwText('Bestätigt'):fwText('Offen'),done?'done':'muted'));
  if(!done)reviewTargets.push(i);
  b.append(node('strong',r[4]),node('small',r[3]+(r[12]?fwText(' · Pflichtfeld'):'')));
  for(const k of [2,6])if(r[k])b.append(node('div',r[k]));
  for(const k of [5,7,8,9,10,11,13,14,15,16,17])if(r[k])c.append(node('div',fwText(labels[k])+' · '+r[k]));
  const current=r.map((v,j)=>v?C.headers[j]+': '+v:'').filter(Boolean).join('\n');
  if(!orig||current!==orig.text){
   changed++;d.append(node('strong',orig?fwText('Abweichung'):fwText('Manuell ergänzt'),'study-alert'),node('pre',f.original));
  }else d.append(node('small',fwText('Entspricht der Quelle'),'done'));
  d.append(node('small',orig?.location||fwText('Ohne Quelldatei'),'muted'));
  for(const msg of messages.get(i)||[])d.append(node('div',fwIssue(msg.message),msg.level==='error'?'danger':'muted'));
  row.append(a,b,c,d);body.append(row);
 });
 $('group-count').textContent=body.childElementCount+fwText(' Felder · ')+changed+fwText(' Abweichungen · ')+reviewTargets.length+fwText(' offen')+(report.errors?fwText(' · Zuerst Strukturfehler beheben.'):'');
 $('group-checked').disabled=!!report.errors||!reviewTargets.length;
}
$('instrument-review').ontoggle=renderInstrument;
$('review-form').onchange=renderInstrument;
$('group-checked').onchange=e=>{$('accept-group').disabled=!e.target.checked||!report||!!report.errors||reviewRevision!==revision;};
$('accept-group').onclick=async()=>{
 if(!project||project.source.kind!=='study'||!report||report.errors||reviewRevision!==revision||!$('group-checked').checked)return;
 const group=$('review-form').value;
 if(!reviewTargets.length||!reviewTargets.every(i=>project.fields[i]?.row[1]===group))return;
 const count=reviewTargets.length;
 for(const i of reviewTargets)project.fields[i].reviewed_hash=report.hashes[i];
 $('accept-group').disabled=true;changed(false);await syncCheck();
 if(!report)return;
 const next=firstOpenField();
 status(count+fwText(' Felder im Instrument ')+group+fwText(' bestätigt. ')+(next<0?fwText('Weiter zum Visitenplan.'):fwText('Das nächste offene Instrument ist ')+project.fields[next].row[1]+'.'),'success');
 if(next>=0)showInstrument(next);
 else { $('instrument-review').open=false; focusWorkflow(); }
};

// Contextual help. All strings come from the local catalogue. Never infer or auto-apply study rules.
function researchCoach(page){
 const help=$('work-help');
 if(!project||page==='source'){help.hidden=true;return;}
 help.hidden=false;
 const isExercise=['Übung 01 · Mobile Nachkontrolle','Exercise 01 · Mobile follow-up'].includes(project.source.name);
 const tips={
 fields:['Wie prüfe ich ein Feld?','How do I check a field?',
 'Vergleiche die Frage mit der leeren Vorlage. Stimmen Einheit, Antwortcodes und Bedingungen? Klicke in eine Einstellung, um ein Beispiel zu sehen. Bestätige erst danach das Feld oder das ganze Instrument.',
 'Compare the wording with the blank form. Check units, response codes and conditions. Select any setting to see an example. Only then confirm the field or instrument.',
 'Suche schmerz. Das Feld soll bei erreichtem Kontakt erscheinen. Prüfe, ob die Bedingung kontakt_erfolgt mit dem Code 1 verwendet.',
 'Find schmerz. It should appear after successful contact. Check that the condition uses kontakt_erfolgt with code 1.'],
 visits:['Brauche ich einen Zeitplan?','Do I need a schedule?',
 'Bei einer einmaligen Erhebung kannst du weitergehen, sofern dein Profil das erlaubt. Für mehrere Zeitpunkte ordne die Instrumente je Visite zu. Vergleiche das Ergebnis mit einem unabhängigen Sollplan.',
 'For a single time point, continue if the profile allows it. Otherwise assign instruments to visits and compare the result with an independent reference schedule.',
 'Verschiebe die Versorgungsqualität von Tag 30 auf Tag 7. Prüfe beide Abweichungen und stelle danach den ursprünglichen Plan wieder her.',
 'Move quality of care from day 30 to day 7. Check both differences, then restore the original schedule.'],
 checks:['Wie prüfe ich die Vollständigkeit?','How do I check completeness?',
 'Gehe die Originalvorlage von oben nach unten durch. Prüfe auch Anweisungen und fehlende Antworten. Vergleiche bei Änderungen mit dem gesicherten Dictionary. Lies jeden Fehler und korrigiere ihn vor dem Export.',
 'Read the entire source, including instructions and missing response options. For changes, compare the draft with your saved dictionary. Correct each error before export.',
 'Sind alle vier Instrumente enthalten? Ohne Kontakt bleibt der Schmerzwert leer. Ein bestätigter Wert 0 bedeutet etwas anderes.',
 'Are all four instruments present? With no contact, the pain score is missing. A confirmed zero has a different meaning.'],
 export:['Wie geht es in REDCap weiter?','What comes next in REDCap?',
 'Entpacke das Testpaket. Sichere den aktuellen Projektstand. Lade nur dictionary.csv in ein leeres Entwicklungsprojekt. Prüfe Änderungen und Warnungen vor dem Bestätigen. Richte Visiten, Umfragen, Wiederholungen und Rechte separat ein. Teste mit fiktiven Daten und vergleiche den Rückexport.',
 'Unzip the package. Back up the existing project. Upload only dictionary.csv to an empty development project. Review changes and warnings before committing. Configure visits, surveys, repeats and permissions separately. Test with synthetic records and compare a fresh export.',
 'Die Übung endet mit dem Paket. Für den nächsten Schritt brauchst du die Freigabe für ein leeres REDCap-Testprojekt.',
 'This exercise ends with the package. Obtain access to an approved empty REDCap test project before proceeding.']
 };
 const t=tips[page];if(!t){help.hidden=true;return;}
 const k=fwEnglish()?1:0;
 $('work-topic').textContent=t[k];$('work-explain').textContent=t[k+2];$('work-practice').hidden=!isExercise;
 $('work-practice').textContent=isExercise?(k?'Exercise · ':'Übung · ')+t[k+4]:'';
 if(help.dataset.screen!==page){help.open=isExercise;help.dataset.screen=page;}
}
function columnHelp(wrapper,input,i){
 const hints=[
 ['A · Eindeutiger Name im ganzen Projekt. Beispiel visit_date. Die erste Variable ist die Datensatz-ID.','A · Use a unique name across the project, e.g. visit_date. The first variable is the record ID.'],
 ['B · Kurzer Name wie baseline. Alle Felder des Instruments müssen aufeinanderfolgen.','B · Use a short name such as baseline. Keep fields from the same instrument together.'],
 ['C · Überschrift vor dieser Frage, etwa «Kontakt».','C · Heading above this item, e.g. “Contact”.'],
 ['D · radio für genau eine Auswahl, checkbox für mehrere. text mit Validierung für Zahlen und Datumswerte.','D · Use radio for one answer, checkbox for multiple answers and validated text for numbers or dates.'],
 ['E · Eine Frage pro Feld. Bei Piping wie [vorname:hideunderscore] auch eine leere Quelle testen. Die Zielversion muss das unterstützen.','E · Ask one question per field. For piping such as [vorname:hideunderscore], test a blank source and check version support.'],
 ['F · Beispiel 1, Ja | 0, Nein. Jeden Code nur einmal verwenden. Für calc gehört hier die Formel hin.','F · Example 1, Yes | 0, No. Use each code once. For calc, enter the formula here.'],
 ['G · Einheit oder Eingabehilfe, etwa «in Minuten».','G · Add units or instructions, e.g. “in minutes”.'],
 ['H · Für ganze Zahlen integer, für Datum im Format JJJJ-MM-TT date_ymd.','H · Use integer for whole numbers and date_ymd for YYYY-MM-DD.'],
 ['I · Untergrenze. Teste genau diesen Wert und einen darunter.','I · Minimum. Test the boundary itself and a lower value.'],
 ['J · Obergrenze. Sie muss mindestens dem Minimum entsprechen.','J · Maximum. Must be greater than or equal to the minimum.'],
 ['K · Als identifizierend markieren, wenn zutreffend. Exportrechte gesondert prüfen.','K · Mark identifying fields where applicable. Check export permissions separately.'],
 ["L · Bei Einfachauswahl [kontakt] = '1'. Bei Checkboxen [frage(1)] = '1'. frage___1 ist eine Spalte im Datenexport. Teste beide Pfade.","L · Single choice uses [kontakt] = '1'. For checkboxes use [frage(1)] = '1'. The exported data column is frage___1. Test both paths."],
 ['M · Pflicht nur bei begründeter Notwendigkeit. Fehlende oder unbekannte Angaben einplanen.','M · Require an answer only when justified. Allow for missing or unknown values.'],
 ['N · Ausrichtung. Teste das Layout auf einem schmalen Bildschirm.','N · Check alignment on a narrow screen.'],
 ['O · Sichtbare Fragennummer in Umfragen. Der technische Name bleibt gleich.','O · Visible survey question number. The technical name stays the same.'],
 ['P · Nur zusammenhängende Fragen mit gleicher Skala gruppieren.','P · Group adjacent items with the same response scale.'],
 ['Q · Bei einer Rangfolge die zulässige Verwendung jeder Spalte testen.','Q · For ranking, check how often each column can be selected.'],
 ['R · Action Tags mit Leerzeichen trennen. Vorbelegungen können Antworten beeinflussen. Im Formular und in der Umfrage separat testen.','R · Separate action tags with spaces. Defaults can bias answers. Test the form and survey separately.']
 ];
 const tip=node('small',hints[i][fwEnglish()?1:0],'col-help');tip.id='context-'+i;
 input.setAttribute('aria-describedby',tip.id);wrapper.append(tip);
}
function updateGridHelp(){
 const v=$('questions').value;
 const grid=v.replace(/\r\n?/g,'\n').split('\n').some(s=>s.trim()&&s.split('\t').length>=3);
 $('shared-answers').hidden=grid;
 $('grid-active').hidden=!grid;
 $('paste-sample').disabled=!!v.trim();
 $('question-help').hidden=grid;
 return grid;
}
$('paste-sample').onclick=()=>{
 if($('questions').value.trim())return;
 $('questions').value=fwEnglish()?'visit_date\tVisit date\tdate\nreached\tWas contact made?\tyesno\nminutes\tDuration in minutes\tinteger\t0\t180\nchannel\tContact method\tradio\t1, Phone | 2, In person\ncomment\tComment\tnotes':'visit_date\tBesuchsdatum\tdate\nreached\tKontakt hergestellt?\tyesno\nminutes\tDauer in Minuten\tinteger\t0\t180\nchannel\tKontaktart\tradio\t1, Telefon | 2, Vor Ort\ncomment\tBemerkung\tnotes';
 updateStudy();$('questions').focus();
};
