'use strict';
const $=id=>document.getElementById(id),C=DictionaryCore;
const sessionToken=document.querySelector('meta[name="pilot-token"]').content;
let project=null,report=null,selected=0,revision=0,dirty=false,delay=null,chain=Promise.resolve(),importing=false,blockPolicies={};
const labels=[fwText('Variablenname'),fwText('Instrument / Formular'),fwText('Abschnitt'),fwText('Feldtyp'),fwText('Frage / Beschriftung'),fwText('Antwortcodes und Auswahl / Berechnung'),fwText('Hinweis / noch zu übertragende Anweisung'),fwText('Validierung'),'Minimum','Maximum',fwText('Identifizierende Angabe'),fwText('Verzweigungslogik'),fwText('Pflichtfeld'),fwText('Ausrichtung'),fwText('Fragenummer'),fwText('Matrixgruppe'),fwText('Matrix-Ranking'),fwText('Action Tags / Annotation')];
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function status(text,kind='info'){text=fwIssue(text);$('status').textContent=text;$('status').dataset.kind=kind;}
function showImportState(text,busy=false){$('import-state').hidden=false;$('import-state-text').textContent=text;$('import-progress').hidden=!busy;$('import-state').setAttribute('aria-busy',String(busy));}
function focusWorkflow(){$('workflow-start').scrollIntoView({block:'start',behavior:'auto'});$('status').focus({preventScroll:true});}
function importBusy(value){importing=value;['file','demo','parse-text','restore','builder-compose'].forEach(id=>{if($(id))$(id).disabled=value;});}
function step(name){
 if(!project&&name!=='source')return;

 document.body.dataset.screen=name;
 updateGuide();
 document.querySelectorAll('.panel').forEach(n=>n.hidden=n.id!=='panel-'+name);document.querySelectorAll('[data-step]').forEach(n=>{n.classList.toggle('active',n.dataset.step===name);n.setAttribute('aria-current',n.dataset.step===name?'step':'false');});if(project&&!report)void syncCheck();}
document.querySelectorAll('[data-step]').forEach(n=>n.onclick=()=>navigateTo(n.dataset.step));
async function request(path,body,extra={},retry=0){const headers=new Headers(extra);headers.set('X-Pilot-Token',sessionToken);const res=await fetch(path,{method:'POST',headers,body});if(res.status===429 && retry<2 && ['/api/page','/api/extract'].includes(path)){await new Promise(done=>setTimeout(done,400*(retry+1)));return request(path,body,extra,retry+1);}if(!res.ok){let value;try{value=await res.json();}catch{value={error:fwText('Dienst nicht erreichbar.')};}throw Error(value.error||fwText('Verarbeitung fehlgeschlagen.'));}return res;}
function renderList(){
 $('field-list').replaceChildren();if(!project)return;
 const filter=$('search').value.toLowerCase();
 if(report)$('review-count').textContent=report.reviewed+' / '+report.total+' geprüft';
 const todo=$('todo').getAttribute('aria-pressed')==='true';
 project.fields.forEach((f,i)=>{if(!(f.row[0]+' '+f.row[4]).toLowerCase().includes(filter))return;const reviewed=report&&f.reviewed_hash===report.hashes[i];if(todo&&reviewed&&i!==selected)return;const b=node('button',(reviewed?'✓ ':'○ ')+f.row[0],reviewed?'done':'');b.type='button';b.setAttribute('aria-pressed',String(i===selected));b.append(node('small',f.row[4]));b.onclick=()=>{selected=i;renderList();renderEditor();};$('field-list').append(b);});
}
function changed(fieldChanged=true){$('q-download').disabled=$('q-ack').disabled=true;dirty=true;revision++;if(fieldChanged){project.fields[selected].reviewed_hash='';project.source_reviewed=false;$('reviewed').checked=false;$('source-reviewed').checked=false;}report=null;pendingGuide();$('export-package').disabled=true;$('accept-group').disabled=true;$('group-checked').checked=false;renderList();clearTimeout(delay);delay=setTimeout(()=>void syncCheck(),260);}
function choiceEditor(raw){
 const box=node('fieldset',undefined,'wide');
 box.append(node('legend',fwEnglish()?'Check answers':'Antworten prüfen'));
 const feedback=node('p');feedback.setAttribute('aria-live','polite');
 const list=node('div'),toggle=node('button');toggle.type='button';
 box.append(feedback,list,toggle);
 let rows=[];
 function validate(){
  const seen=new Map(),errors=[];
  for(const [code] of rows){
   const value=code.value.trim();
   seen.set(value,(seen.get(value)||0)+1);
  }
  rows.forEach(([code,label],i)=>{
   const c=code.value.trim(),t=label.value.trim();
   const bad=!c||/[\s,|]/.test(c)||seen.get(c)>1;
   const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
   const invalid=!t||t.includes('|')||rows.some(([,other])=>other!==label&&norm(other.value)===norm(t));
   code.setAttribute('aria-invalid',String(bad));label.setAttribute('aria-invalid',String(invalid));
   if(bad||invalid)errors.push(i+1);
  });
  feedback.textContent=errors.length?(fwEnglish()?'Check code and text in rows ':'Code und Text prüfen in Zeile ')+errors.join(', '):
   (fwEnglish()?'Compare the order with the original.':'Reihenfolge und Wortlaut am Original prüfen.');
 }
 function update(){
  raw.value=rows.map(([c,t])=>c.value.trim()+', '+t.value.trim()).join(' | ');
  if(rows.some(([c,t])=>/[,|]/.test(c.value)||t.value.includes('|')))raw.value+=' | ';
  raw.oninput();validate();
 }
 function draw(){
  list.replaceChildren();
  rows=raw.value.split('|').map((part,i)=>{
   const k=part.indexOf(','),line=node('div',undefined,'answer-line');
   const code=node('input'),label=node('input');
   code.value=k<0?'':part.slice(0,k).trim();label.value=part.slice(k+1).trim();
   const a=node('label','Code '+(i+1)),b=node('label',(fwEnglish()?'Answer ':'Antwort ')+(i+1));
   code.oninput=label.oninput=update;a.append(code);b.append(label);line.append(a,b);list.append(line);
   return [code,label];
  });
  validate();
 }
 function mode(simple){
  raw.parentElement.hidden=simple;list.hidden=feedback.hidden=!simple;
  toggle.textContent=simple?(fwEnglish()?'Edit list as text':'Liste als Text bearbeiten'):(fwEnglish()?'Show rows':'Zeilen anzeigen');
  if(simple)draw();
 }
 toggle.onclick=()=>mode(list.hidden);
 mode(true);
 return box;
}
function renderEditor(){
 const f=project?.fields[selected];$('empty').hidden=!!f;$('field-area').hidden=!f;if(!f)return;
 const policy=f.block_ref?Object.values(blockPolicies).find(p=>p.reference===f.block_ref):null;
 if(typeof showSheet==='function')showSheet(f); fieldHint(f);
 $('field-position').textContent=(fwEnglish()?`FIELD ${selected+1} OF ${project.fields.length}`:`FELD ${selected+1} VON ${project.fields.length}`);$('current-title').textContent=f.row[4];
 $('location').textContent=f.source_ids.map(id=>project.source.units.find(u=>u.id===id)?.location||id).join(' · ')||fwText('Ergänztes technisches/manuelles Feld');$('original').textContent=f.original;
 $('field-issues').replaceChildren();if(f.issues.length){const list=node('ul');f.issues.forEach(t=>list.append(node('li',fwIssue(t))));$('field-issues').append(list);}
 $('form-editor').replaceChildren();const advanced=node('details'),advancedGrid=node('div');advanced.append(node('summary',fwText('Weitere REDCap-Einstellungen')),advancedGrid);
 labels.map(fwText).forEach((label,i)=>{
  const wrapper=node('label',label);wrapper.htmlFor='col-'+i;if([4,5,6,11,17].includes(i))wrapper.className='wide';
  const options=i===3?C.types:[10,12,16].includes(i)?['','y']:i===13?['','LV','RV','LH','RH']:null;
  let input;
  if(options){input=node('select');[...new Set([...options,...(f.row[i]?[f.row[i]]:[])])].forEach(v=>{const o=node('option',v||fwText('Nicht gesetzt'));o.value=v;input.append(o);});}
  else{input=node([4,5,6,11,17].includes(i)?'textarea':'input');input.maxLength=20000;if(input.tagName==='TEXTAREA')input.rows=i===5?3:2;}
  input.id='col-'+i;input.value=f.row[i];input.oninput=()=>{f.row[i]=input.value;if(i===4)$('current-title').textContent=input.value;fieldHint(f);changed();};wrapper.append(input);columnHelp(wrapper,input,i);
  if(policy?.locked_columns.includes(i)){input.disabled=true;wrapper.append(node('small',fwText('Durch Bausteinversion festgelegt; im Rezept konfigurieren.'),'muted'));}
  if([2,10,13,14,15,16,17].includes(i))advancedGrid.append(wrapper);else $('form-editor').append(wrapper);
  if(i===5&&!input.disabled){
   const type=$('col-3');let editor;
   function refresh(){
    editor?.remove();wrapper.hidden=false;
    if(['radio','dropdown','checkbox'].includes(type.value)&&input.value&&input.value.split('|').length<=50){
     editor=choiceEditor(input);wrapper.after(editor);
    }
   }
   type.addEventListener('input',refresh);refresh();
  }
 });$('form-editor').append(advanced);
 $('next-field').textContent=selected===project.fields.length-1?fwText('Zum Visitenplan →'):fwText('Nächstes Feld →');
 $('reviewed').checked=!!report&&f.reviewed_hash===report.hashes[selected];const fixed=!!project.blocks||project.source.kind==='study';$('up').disabled=selected===0||(fixed&&selected===1);$('down').disabled=selected===project.fields.length-1||(fixed&&selected===0);$('remove').disabled=!!f.block_ref||(fixed&&selected===0);
}
function sourceLines(target,units){target.replaceChildren();units.forEach(u=>{const line=node('div',undefined,'source-line');line.append(node('small',u.location),node('span',u.text));target.append(line);});}
function renderSource(){
 if(!project)return;$('source-card').hidden=false;$('source-title').textContent=project.source.name;
 sourceLines($('source-text'),project.source.units);$('source-warnings').replaceChildren();
 project.source.warnings?.forEach(w=>$('source-warnings').append(node('p',fwIssue(w.message),'notice')));
 const used=new Set(project.fields.flatMap(f=>f.source_ids));const extra=project.source.units.filter(u=>!used.has(u.id));
 if(extra.length)sourceLines($('unassigned'),extra);else $('unassigned').replaceChildren(node('p',fwText('Alle erfassten Textstellen sind einem Feld zugeordnet. Vollständigkeit trotzdem am Original prüfen.'),'muted'));
 $('source-reviewed').checked=project.source_reviewed===true;$('reviewer').value=project.reviewer||'';$('project-note').value=project.project_note||'';
}
function renderReport(){
 if(!report||!project)return;
 renderQuality();
 blockPolicies=report.block_policies||{};if(typeof renderVisits==='function')renderVisits();if(typeof updatePlan==='function'){updatePlan();studyButtons();renderInstrument();$('more-instruments').hidden=project.source.kind!=='study';}
 if(typeof renderPreview==='function')renderPreview();
 $('progress').textContent=(fwEnglish()?`${report.reviewed} of ${report.total} fields confirmed · ${report.errors} structural errors`:`${report.reviewed} von ${report.total} Feldern bestätigt · ${report.errors} Strukturfehler`);
 $('check-heading').textContent=report.errors?(fwEnglish()?`${report.errors} errors to fix before export`:`${report.errors} Fehler vor dem Export beheben`):fwText('Keine erkannten Strukturfehler');
 $('findings').replaceChildren();if(!report.findings.length)$('findings').append(node('p',fwText('Die Strukturprüfungen sind bestanden. Der Test in REDCap steht noch aus.')));
 report.findings.forEach(f=>{const el=node('div',fwIssue(f.message),'finding '+f.level);if(f.index>=0){const b=node('button',project.fields[f.index].row[0]);b.onclick=()=>{focusField(f.index);};el.prepend(b);}$('findings').append(el);});
 $('export-package').disabled=!report.ready;
 updateGuide();
 $('reviewed').checked=!!project.fields[selected]&&project.fields[selected].reviewed_hash===report.hashes[selected];
 $('diff').replaceChildren();const d=report.diff;
 if(!d)$('diff').append(node('p',fwText('Noch keine Vergleichsdatei geladen.'),'muted'));
 else {const count=d.changed.length+d.added.length+d.removed.length;$('diff').append(node('p',count?(fwEnglish()?`${d.added.length} added · ${d.removed.length} removed · ${d.changed.length} changed`:`${d.added.length} hinzugefügt · ${d.removed.length} entfernt · ${d.changed.length} verändert`):fwText('Keine inhaltlichen Unterschiede in den 18 Dictionary-Spalten.'),count?'notice':'done'));if(d.removed.length)$('diff').append(node('p',fwText('Vor einer Übernahme in bestehende Projekte klären, ob Daten oder Instrumente verloren gehen würden.'),'notice'));if(d.removed.length)$('diff').append(node('p',fwText('Entfernte Felder: ')+d.removed.join(', '),'notice'));if(d.added.length)$('diff').append(node('p',fwText('Neue Felder: ')+d.added.join(', ')));if(d.order_changed)$('diff').append(node('p',fwText('Feldreihenfolge/Bestand unterscheidet sich.'),'muted'));d.changed.forEach(change=>{const detail=node('details');detail.append(node('summary',change.field+(change.columns.some(c=>[1,3,5,7,8,9,10,11,15,16].some(k=>C.headers[k]===c.column))?fwText(' · Auswirkungen auf Daten prüfen'):'')));change.columns.forEach(col=>{detail.append(node('p',`${col.column}: ${col.before||'∅'} → ${col.after||'∅'}`));});$('diff').append(detail);});}
 renderList();
}
function syncCheck(){
 clearTimeout(delay);if(!project)return Promise.resolve(null);const v=revision,copy=JSON.stringify(project);
 chain=chain.catch(()=>null).then(async()=>{try{const r=await request('/api/check',copy,{'Content-Type':'application/json'});const value=await r.json();if(v===revision){report=value;renderReport();}return v===revision?value:null;}catch(e){if(v===revision){report=null;pendingGuide(true);$('export-package').disabled=true;status(e.message,'error');}return null;}});return chain;
}
async function installProject(value,append=false){
 if(value?.version==='0.5.0'&&value?.source?.name==="Übung 01 · Mobile Nachkontrolle"&&!Object.hasOwn(value,'protocol_plan')){
  value.protocol_plan={version:fwText('Übung 01 · v1.0'),events:StudyPlan.examplePlan()};
 }
 const r=await request('/api/check',JSON.stringify(value),{'Content-Type':'application/json'});const checked=await r.json();
 $('endpoints').value=value.expected_fields||'';$('instrument-review').open=false;$('search').value='';lastVisitGrid='';$('coverage-details').open=false;$('coverage-lines').replaceChildren();project=value;loadPolicy(project.institution_profile);report=checked;blockPolicies=checked.block_policies||{};selected=0;revision++;dirty=true;renderSource();renderList();renderEditor();renderReport();
 const summary=(fwEnglish()?`${project.source.name} · ${project.fields.length} fields read`:`${project.source.name} · ${project.fields.length} Felder eingelesen`);
 $('import-state').hidden=true;status(project.fields.length?(fwEnglish()?`${summary}. Review fields against the original.`:`${summary}. Jetzt die Vorschläge am Original prüfen.`):fwText('Text eingelesen, aber keine nummerierten Fragen erkannt. Quelle ansehen oder die Excel-Vorlage verwenden.'),project.fields.length?'success':'error');
}
async function loadFile(file){
 if(!file||importing)return;
 if(file.size>8*1024*1024){status((fwEnglish()?`${file.name}: maximum 8 MB. Choose a smaller file.`:`${file.name}: maximal 8 MB. Bitte eine kleinere Datei wählen.`),'error');$('file').value='';return;}
 if(project&&!confirm(fwText('Nicht gesicherte Änderungen durch die neue Quelle ersetzen?'))){$('file').value='';return;}
 importBusy(true);showImportState((fwEnglish()?`${file.name} is being read …`:`${file.name} wird eingelesen …`),true);status(fwText('Datei wird verarbeitet. Die Fragenprüfung öffnet sich anschliessend automatisch.'));
 try{
  await chain.catch(()=>null);
  const r=await request('/api/extract',file,{'Content-Type':'application/octet-stream','X-File-Name':encodeURIComponent(file.name)});
  const value=await r.json();await installProject(value.project);
  step(project.fields.length?'fields':'source');focusWorkflow();if(!project.fields.length)$('source-card').scrollIntoView({block:'center'});
 }catch(e){
  const retained=project?(fwEnglish()?` Previous draft retained: ${project.source.name}.`:` Vorheriger Entwurf bleibt erhalten: ${project.source.name}.`):'';
  showImportState((fwEnglish()?`${file.name}: not imported.${retained}`:`${file.name}: nicht übernommen.${retained}`));status(`${fwIssue(e.message)}${retained}`,'error');$('file').value='';focusWorkflow();
 }finally{importBusy(false);$('import-progress').hidden=true;$('import-state').setAttribute('aria-busy','false');}
}

$('demo').onclick=async()=>{try{const r=await fetch('/examples/fragebogen.txt');if(!r.ok)throw Error(fwText('Beispiel fehlt.'));await loadFile(new File([await r.blob()],'fragebogen.txt',{type:'text/plain'}));}catch(e){status(e.message);}};
$('parse-text').onclick=()=>{const text=$('input-text').value.trim();if(!text){status(fwText('Bitte Fragen eingeben.'));return;}void loadFile(new File([text],'eingefuegter-fragebogen.txt',{type:'text/plain'}));};
$('todo').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));b.textContent=b.getAttribute('aria-pressed')==='true'?'Alle Felder':'Nur offene Felder';renderList();};
$('to-fields').onclick=()=>step('fields');$('search').oninput=renderList;
$('next-field').onclick=()=>{if(!project)return;if(selected<project.fields.length-1){selected++;renderList();renderEditor();}else navigateTo('visits');};
$('reviewed').onchange=async e=>{
 if(!project)return;const i=selected,checked=e.target.checked,v=revision;
 if(!checked){project.fields[i].reviewed_hash='';changed(false);return;}
 e.target.disabled=true;const result=await syncCheck();
 const error=result?.findings.find(x=>x.index===i&&x.level==='error');
 if(error&&v===revision&&selected===i){e.target.checked=false;status(error.message,'error');$('form-editor').querySelector('[aria-invalid="true"]')?.focus();}
 else if(result&&v===revision&&selected===i){project.fields[i].reviewed_hash=result.hashes[i];changed(false);await syncCheck();}
 else e.target.checked=false;e.target.disabled=false;
};
for(const [id,delta] of [['up',-1],['down',1]])$(id).onclick=()=>{if(!project)return;const next=selected+delta;if(next<0||next>=project.fields.length)return;[project.fields[selected],project.fields[next]]=[project.fields[next],project.fields[selected]];selected=next;project.source_reviewed=false;changed(false);renderSource();renderEditor();};
$('remove').onclick=()=>{if(!project?.fields[selected])return;if(!confirm(fwText('Feld entfernen? Die Originalquelle bleibt zur Abdeckungsprüfung erhalten.')))return;project.fields.splice(selected,1);selected=Math.max(0,Math.min(selected,project.fields.length-1));project.source_reviewed=false;changed(false);renderSource();renderEditor();};
$('add').onclick=()=>{if(!project)return;if(project.fields.length>=500){status(fwText('Maximal 500 Felder.'));return;}const r=C.row({0:'neues_feld',1:project.fields[selected]?.row[1]||'formular',3:'text',4:fwText('Neue Frage')});project.fields.push({row:r,source_ids:[],original:fwText('Manuell ergänzt. Fundstelle im Hinweis dokumentieren.'),issues:[fwText('Zusätzliches Feld: Herkunft und Notwendigkeit prüfen.')],reviewed_hash:''});selected=project.fields.length-1;project.source_reviewed=false;changed(false);renderSource();renderEditor();};
$('source-reviewed').onchange=e=>{if(project){project.source_reviewed=e.target.checked;changed(false);}};
$('reviewer').oninput=e=>{if(project){project.reviewer=e.target.value;changed(false);}};
$('project-note').oninput=e=>{if(project){project.project_note=e.target.value;changed(false);}};
function download(blob,name){const url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('save').onclick=()=>{if(!project){status(fwText('Noch kein Arbeitsstand.'));return;}if(policyDirty){openPolicy();return;}download(new Blob([JSON.stringify(project)],{type:'application/json'}),'formularwerkstatt-arbeitsstand.json');dirty=false;status(fwText('Arbeitsstand als Datei heruntergeladen. Er enthält Quelleninhalte.'));};
$('restore').onchange=async e=>{const f=e.target.files[0];if(!f||importing)return;if(f.size>8388608){status(fwText('Arbeitsstand über 8 MB. Bitte eine kleinere JSON-Datei wählen.'),'error');e.target.value='';return;}if((dirty||policyDirty)&&!confirm(fwText('Aktuellen Arbeitsstand ersetzen?'))){e.target.value='';return;}importBusy(true);try{await chain.catch(()=>null);let draft;try{draft=JSON.parse(await f.text());}catch{throw Error(fwText('Bitte eine gültige JSON-Datei aus «Arbeitsstand sichern» wählen.'));}await installProject(draft);status('Arbeitsstand geöffnet. Bestätigungen wurden gegen die Feldinhalte geprüft.','success');importBusy(false);resumeDraft();}catch(err){status(fwIssue(err.message)+fwText(' Der bisherige Entwurf bleibt erhalten.'),'error');focusWorkflow();}finally{importBusy(false);e.target.value='';}};
$('baseline').onchange=async e=>{const f=e.target.files[0];if(!project){status(fwText('Zuerst einen Entwurf einlesen.'));return;}if(!f)return;if(f.size>1500000){status(fwText('Vergleichsdatei zu gross.'));return;}try{const csv=await f.text();C.parse(csv);project.baseline_csv=csv;changed(false);const result=await syncCheck();if(result)status(fwText('Dictionary-Vergleich aktualisiert.'));}catch(err){status(err.message);}finally{e.target.value='';}};
$('clear-baseline').onclick=async()=>{if(project){project.baseline_csv='';changed(false);const result=await syncCheck();if(result)status(fwText('Vergleich entfernt. Der aktuelle Entwurf bleibt erhalten.'));}};
$('export-package').onclick=async()=>{const result=await syncCheck();if(!result?.ready||policyDirty)return;$('export-package').disabled=true;try{const res=await request('/api/package',JSON.stringify(project),{'Content-Type':'application/json'});download(await res.blob(),'redcap-testpaket.zip');status(fwText('Testpaket heruntergeladen. Der Import und die Funktion in REDCap sind noch zu prüfen.'));}catch(err){status(err.message);}finally{void syncCheck();}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
