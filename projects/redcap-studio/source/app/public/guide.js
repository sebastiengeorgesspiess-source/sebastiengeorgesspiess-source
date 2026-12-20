// Applied before determining eligibility for a test export; mirrored in profile_rules.py.
function profileChecks(s,rows){
 if(!Object.hasOwn(s,'institution_profile'))return [];
 const p=s.institution_profile;
 const text=(v,n)=>typeof v==='string'&&v.trim()&&v.length<=n&&!/[\x00-\x1f\x7f]/.test(v);
 if(!(p&&Object.keys(p).sort().join()==='id,limit,org,plan,schema,target'&&p.schema==='fw-institution-1'&&text(p.org,80)&&text(p.target,32)&&Number.isInteger(p.limit)&&p.limit>=1&&p.limit<=100&&typeof p.plan==='boolean'&&typeof p.id==='string'&&(!p.id||/^[a-z][a-z0-9_]{0,99}$/.test(p.id)&&!p.id.includes('___')&&p.id.length<=p.limit)))throw Error('Ungültiges Institutionsprofil.');
 const problems=[];
 const issue=(index,message)=>problems.push({level:'error',index,message,rule:'profile'});
 if(p.id&&rows[0]?.[0]!==p.id)issue(rows.length?0:-1,'Datensatz-ID laut Profil – '+p.id);
 rows.forEach((row,i)=>{if([...row[0]].length>p.limit)issue(i,'Feldname zu lang für dieses Profil – '+p.limit);});
 if(p.plan&&(!s.visit_plan?.length||!s.protocol_plan))issue(-1,'Das Profil verlangt Visitenplan und Sollplan.');
 return problems;
}

'use strict';
// Navigation is derived from the checked project. It never grants approval itself.
const screens=['source','fields','visits','checks','export'];
const screenNames=[fwText('Aufbau'),fwText('Felder'),fwText('Visiten'),fwText('Prüfung'),fwText('Testpaket')];
const onlineDemo=sessionToken==='browser-only';
const entryButtons={templates:'mode-study',kit:'source-kit',blocks:'mode-blocks',batch:'source-batch',csv:'source-csv',files:'mode-files'};
const entryModes={new:['templates','kit','blocks'],import:['batch','csv','files'],append:['kit','batch','csv'],resume:[],home:[]};
const inputNames={kit:fwText('Instrumente wählen'),csv:fwText('Vorhandenes Dictionary einlesen'),batch:fwText('Fragen und Antworten festlegen')};
function firstOpenField(){
 if(!report||!project)return -1;
 return project.fields.findIndex((f,i)=>!report.hashes[i]||f.reviewed_hash!==report.hashes[i]);
}
function fieldHint(f){
 const row=f.row;
 const tip=row[3]==='calc'?fwText('Kontrolliere bei einer Berechnung getrennt, was mit 0 und mit einer leeren Eingabe geschieht.'):
 row[17].includes('@')?fwText('Prüfe in Formular und Umfrage, ob die Action Tags wie beabsichtigt wirken. Teste auch den Fall, dass die Bedingung nicht erfüllt ist.'):
 row[3]==='checkbox'?fwText('Prüfe die einzelnen Optionen und ihre Codes. Bei einer Verzweigung muss die gewünschte Checkbox referenziert sein.'):
 row[11]?fwText('Bedingte Frage. Prüfe mit je einem Beispiel, wann sie erscheint und wann sie verborgen bleibt.'):
 row[15]?fwText('In einer Matrix brauchen die Zeilen dieselbe Antwortskala. Prüfe auch die Reihenfolge der Antworten.'):
 selected===0?fwText('Die erste Variable ist die Datensatz-ID. Sie muss jeden Datensatz eindeutig kennzeichnen. Prüfe ihren Namen vor dem Import.'):
 ['radio','dropdown','checkbox','yesno'].includes(row[3])?fwText('Vergleiche die Zahlen und Beschriftungen mit der Vorlage. Ein fehlender Wert ist etwas anderes als die Antwort «Nein».'):
 row[7]?fwText('Stimmen Einheit, Wertebereich und Format mit der Vorlage überein? Teste auch einen Wert knapp ausserhalb des erlaubten Bereichs.'):
 fwText('Prüfe den Wortlaut und die Hinweise. Soll die Antwort ein Pflichtfeld sein?');
 $('field-hint').textContent=tip;
}
function openEntry(entry){
 if(importing)return;
 ++pendingSource;
 document.body.dataset.entry=entry;
 document.body.dataset.screen='source';
 const home=entry==='home',modes=entryModes[entry];
 $('entry-title').textContent=({new:fwText('Neue Studie'),import:fwText('Fragebogen übernehmen'),resume:fwText('Weiterarbeiten'),append:fwText('Entwurf ergänzen')})[entry]||'';
 $('entry-options').hidden=!home;
 $('entry-back').hidden=home;
 $('resume-panel').hidden=entry!=='resume';
 $('input-picker').hidden=!modes.length;
 for(const [mode,id] of Object.entries(entryButtons))$(id).hidden=!modes.includes(mode);
 chooseInput(modes[0]||'none');
 step('source');
 if(!project&&home)document.body.dataset.screen='start';
 if(!importing)$('import-state').hidden=true;
 status('');
 if(home&&!project){$('welcome').scrollIntoView({block:'start'});$('entry-new').focus({preventScroll:true});}
 else if(entry==='resume'){$('restore').focus();}else focusWorkflow();
}
function chooseInput(mode){
 ++pendingSource;
 const isDocument=mode==='files',isStudy=['kit','csv','batch','templates'].includes(mode);
 sourceMode(mode==='blocks'?'blocks':isDocument&&!onlineDemo?'files':isStudy?'study':'none');
 $('document-tip').hidden=!(isDocument&&onlineDemo);
 $('quick-studies').hidden=mode!=='templates';
 document.querySelector('.study-layout').hidden=mode==='templates';
 $('input-heading').textContent=fwText(inputNames[mode])||'';
 if(mode==='kit'&&inputMode!=='kit')loadKit();
 else if(mode==='batch')setMode('batch');
 else if(mode==='csv'&&inputMode!=='csv'){
  if(loadedCSV)showDictionary(loadedCSV.rows,loadedCSV.name);
  else{incoming=[];$('native-tools').hidden=true;setMode('csv');}
 }else if(isStudy)updateStudy();
 for(const [m,id] of Object.entries(entryButtons))$(id).setAttribute('aria-pressed',String(m===mode));
 if(mode==='kit')filterTemplates();
}
function navigateTo(page){
 if(page==='source'){openEntry('home');return;}
 if(!project||importing)return;
 if(page!=='fields')$('instrument-review').open=false;
 step(page);status('');focusWorkflow();
}
function focusField(index){
 if(!project?.fields[index])return;
 selected=index;$('search').value='';$('instrument-review').open=false;
 renderList();renderEditor();navigateTo('fields');
 document.querySelector('.workspace').scrollIntoView({block:'start'});
 $('current-title').tabIndex=-1;$('current-title').focus({preventScroll:true});
}
function showInstrument(index){
 if(index<0||!report||project?.source.kind!=='study')return;
 selected=index;$('search').value='';renderList();renderEditor();
 $('instrument-review').open=true;renderInstrument();
 $('review-form').value=project.fields[index].row[1];renderInstrument();
 $('instrument-review').scrollIntoView({block:'start'});$('review-form').focus({preventScroll:true});
}
function goTo(page,id){
 navigateTo(page);
 const target=$(id);
 if(!target||target.hidden)return;
 if(!target.matches('button,input,select,textarea'))target.tabIndex=-1;
 target.scrollIntoView({block:'center'});target.focus({preventScroll:true});
}
function openTasks(){
 if(!project||!report)return [];
 const tasks=[],add=(page,label,run)=>tasks.push({page,label,run});
 const first=firstOpenField(),total=report.total-report.reviewed;
 const rows=project.fields.map(f=>f.row);
 const visitErrors=StudyPlan.prepare({...project,expected_fields:''},rows).errors.length;
 const missing=!!$('endpoint-gaps').textContent;
 const fieldProblem=report.findings.find(f=>f.level==='error'&&f.index>=0);
 const rules=report.findings.filter(f=>f.rule==='profile');
 if(policyDirty)add('profile',fwText('Änderungen am Profil prüfen'),openPolicy);
 if(rules.length)add('profile',fwText('Vorgaben der Institution prüfen'),openPolicy);
 if(report.errors>visitErrors+Number(missing)+rules.length||(fieldProblem&&fieldProblem.rule!=='profile')){
  add('checks',fwText('Strukturfehler ansehen'),()=>goTo('checks','check-heading'));
 }
 if(!report.total)add('source',fwText('Vorlage wählen oder ergänzen'),()=>openEntry('home'));
 if(first>=0)add('fields',countLabel(total,fwText('offenes Feld'),fwText('offene Felder'))+fwText(' prüfen'),()=>focusField(firstOpenField()));
 if(visitErrors)add('visits',fwText('Visitenplan korrigieren'),()=>goTo('visits','visit-panel'));
 if(missing)add('checks',fwText('Erwartete Variablen prüfen'),()=>goTo('checks','endpoints'));
 const q=report.quality;
 if(q&&(!q.page_ok||!q.count_ok||!q.rights_ok||q.pending.length))add('checks','Quellenabgleich abschliessen',()=>goTo('checks','quality-card'));
 if(!project.source_reviewed)add('checks',fwText('Vollständigkeit bestätigen'),()=>goTo('checks','source-reviewed'));
 if(!project.reviewer.trim())add('export',fwText('Prüferkürzel eingeben'),()=>goTo('export','reviewer'));
 if(q&&!q.acknowledged)add('export','Schlussprüfung bestätigen',()=>goTo('export','q-ack'));
 return tasks;
}
function resumeDraft(){
 const task=openTasks()[0];
 if(task?.page==='profile'){navigateTo('checks');openPolicy();}else if(task)task.run();else navigateTo('export');
 status(fwText('Arbeitsstand geöffnet. Die Feldbestätigungen wurden überprüft.'),'success');
}
function pendingGuide(failed=false){
 $('export-gate').textContent=failed?fwText('Prüfung fehlgeschlagen. Angaben und Verbindung prüfen.'):fwText('Prüfung läuft …');
 $('export-tasks').replaceChildren();
 $('guide-next').disabled=true;
 $('review-label').textContent=failed?fwText('Prüfung fehlgeschlagen'):fwText('Prüfung läuft …');
 $('open-field').disabled=$('open-table').disabled=true;
 if(failed){
  $('guide-text').textContent=fwText('Prüfung fehlgeschlagen. Der Export bleibt gesperrt.');
  $('guide-next').hidden=false;$('guide-next').disabled=false;
  $('guide-next').textContent=fwText('Erneut prüfen');$('guide-next').onclick=()=>void syncCheck();
 }
}
function updateGuide(){
 const page=document.body.dataset.screen,idx=screens.indexOf(page);
 const home=page==='start'||page==='source'&&document.body.dataset.entry==='home';
 $('welcome').hidden=!home||!!project;
 $('flow').hidden=!project;researchCoach(page);
 $('flow-end').hidden=!project||page==='source';
 $('guide-save').hidden=!project;
 for(const b of document.querySelectorAll('[data-step]')){
  b.disabled=!project&&b.dataset.step!=='source';
  b.setAttribute('aria-current',b.dataset.step===page?'step':'false');
  b.classList.toggle('active',b.dataset.step===page);
 }
 if(!project)return;
 $('draft-line').textContent=project.source.name+' · '+countLabel(project.fields.length,fwText('Feld'),fwText('Felder'));
 $('guide-prev').textContent='← '+fwText(screenNames[idx-1]);
 $('guide-prev').onclick=()=>navigateTo(screens[idx-1]);
 $('guide-forward').hidden=page==='export';
 $('guide-forward').textContent=fwText('Weiter zur nächsten Ansicht →');
 if(idx>=1&&idx<4){
  $('guide-forward').textContent=['',fwText('Zum Visitenplan →'),fwText('Zur Prüfung →'),fwText('Zum Testpaket →')][idx];
  $('guide-forward').onclick=()=>navigateTo(screens[idx+1]);
 }
 $('review-meter').hidden=page!=='fields';
 if(!report){pendingGuide();return;}
 const tasks=openTasks(),open=firstOpenField();
 setPolicyStatus();
 $('q-download').disabled=$('export-package').disabled=!report.ready||policyDirty;
 const gate=$('export-gate'),taskList=$('export-tasks');
 gate.textContent=report.ready&&!policyDirty?fwText('Strukturprüfung bestanden. Das Paket ist für einen kontrollierten Testimport bereit.'):fwText('Vor dem Download noch erledigen');
 gate.className=report.ready&&!policyDirty?'done':'';
 taskList.replaceChildren();
 if(!report.ready||policyDirty)for(const task of tasks){
  const b=node('button',task.label+' →');b.type='button';b.onclick=task.run;taskList.append(b);
 }
 $('review-bar').max=report.total||1;$('review-bar').value=report.reviewed;
 $('review-label').textContent=report.reviewed+fwText(' von ')+report.total+fwText(' Feldern bestätigt');
 $('open-field').hidden=open<0;$('open-table').hidden=open<0||project.source.kind!=='study';
 $('open-field').disabled=$('open-table').disabled=false;
 $('show-errors').hidden=!report.errors;
 $('show-errors').textContent=countLabel(report.errors,fwText('Fehler'),fwText('Fehler'))+fwText(' ansehen');
 $('open-table').textContent=open<0?fwText('Instrument prüfen'):fwText('Tabelle prüfen · ')+formLabel(project.fields[open].row[1]);
 const next=$('guide-next');
 function suggest(hint,label,action){
  $('guide-text').textContent=hint;next.disabled=false;next.hidden=!label;next.textContent=label||'';next.onclick=action||null;
 }
 if(page==='source')suggest(fwText('Dein Entwurf bleibt geöffnet. Sichere ihn vor dem Schliessen.'),fwText('Zum Entwurf →'),()=>navigateTo('fields'));
 if(page==='fields'&&open>=0&&project.source.kind==='study'){
  suggest(fwEnglish()?'Start with one instrument. Check each row against the original before confirming.':'Beginne mit einem Instrument. Vergleiche jede Zeile vor der Bestätigung mit der Vorlage.',(fwEnglish()?'Review table · ':'Tabelle prüfen · ')+formLabel(project.fields[open].row[1]),()=>showInstrument(firstOpenField()));
 }else if(page==='fields'&&['batch','pdf','xlsx','csv','txt','docx'].includes(project.source.kind))suggest(open<0?'Alle Felder bestätigt.':'Wortlaut, Typ und Codes prüfen.',open<0?'Zur Prüfung →':'Offenes Feld anzeigen',()=>open<0?navigateTo('checks'):focusField(firstOpenField()));else if(page==='fields')suggest(open<0?fwText('Alle Felder bestätigt. Plane jetzt die Erhebungszeitpunkte.'):fwText('Vergleiche die Felder mit dem Original.'),fwText('Zum Visitenplan →'),()=>navigateTo('visits'));
 if(page==='visits'){
  const planned=!!(project.visit_plan?.length||project.protocol_plan);
  suggest(planned?fwText('Vergleiche die Zeitpunkte und Instrumente mit deinem Protokoll.'):fwText('Nur eine Erhebung? Dann kannst du ohne Visitenplan weitergehen.'),planned?fwText('Zur Prüfung →'):fwText('Ohne Visiten weiter →'),()=>navigateTo('checks'));
 }
 if(page==='checks'){
  const outstanding=tasks.filter(t=>t.page!=='export');
  if(outstanding.length)suggest(fwText('Vor dem Testpaket noch offen'),outstanding[0].label+' →',outstanding[0].run);
  else suggest(fwText('Felder und Vorlage sind bestätigt. Prüfe die Angaben für das Testpaket.'),fwText('Zum Testpaket →'),()=>navigateTo('export'));
 }
 if(page==='export')suggest(report.ready&&!policyDirty?fwText('Der Testimport in REDCap steht noch aus.'):fwText('Wähle einen offenen Punkt, um ihn direkt zu bearbeiten.'),null);
}
for(const [mode,id] of Object.entries(entryButtons))$(id).onclick=()=>chooseInput(mode);
for(const name of ['new','import','resume'])$('entry-'+name).onclick=()=>openEntry(name);
$('kit-filter').oninput=filterTemplates;
$('guide-save').onclick=()=>$('save').click();
$('back-entry').onclick=()=>openEntry('home');
$('open-field').onclick=()=>focusField(firstOpenField());
$('open-table').onclick=()=>showInstrument(firstOpenField());
$('show-errors').onclick=()=>goTo('checks','check-heading');
$('coverage-details').ontoggle=()=>{
 if($('coverage-details').open&&project)sourceLines($('coverage-lines'),project.source.units);
};
$('more-instruments').onclick=()=>openEntry('append');

let policyDirty=false;
function policyFromForm(){
 const profile={schema:'fw-institution-1',org:$('policy-org').value.trim(),target:$('policy-version').value.trim(),id:$('policy-id').value.trim(),limit:Number($('policy-max').value),plan:$('policy-plan').checked};
 profileChecks({institution_profile:profile},[]);
 return profile;
}
function openPolicy(){
 if($('flow').hidden)return;
 $('site-profile').open=true;
 $('site-profile').scrollIntoView({block:'start'});$('policy-org').focus({preventScroll:true});
}
function loadPolicy(p,preview=false){
 $('policy-org').value=p?.org||'';$('policy-version').value=p?.target||'';
 $('policy-id').value=p?.id||'';$('policy-max').value=p?.limit??100;
 $('policy-plan').checked=!!p?.plan;policyDirty=preview;
 $('policy-state').textContent='';$('site-profile').open=preview;
 setPolicyStatus();
}
function setPolicyStatus(){
 const p=project?.institution_profile;
 $('policy-title').textContent=(p?p.org+' · REDCap '+p.target:fwText('Institution und REDCap-Version (optional)'))+(policyDirty?fwText(' · Nicht angewendet'):'');
 $('policy-save').disabled=!p||policyDirty;
 $('policy-clear').disabled=!p&&!policyDirty;
 $('policy-clear').textContent=policyDirty?fwText('Änderungen verwerfen'):fwText('Profil entfernen');
 const issues=report?.findings.filter(f=>f.rule==='profile')||[];
 if(!policyDirty)$('policy-state').textContent=issues.length?issues.map(x=>fwIssue(x.message)).filter((v,i,a)=>a.indexOf(v)===i).join(' · '):(p?fwText('Profil aktiv. Die Version dient der Dokumentation. Funktionen im Zielprojekt prüfen.'):'');
}
function policyEdited(){
 policyDirty=true;$('q-download').disabled=$('export-package').disabled=true;
 $('policy-state').textContent=fwText('Angaben prüfen und Profil anwenden oder Änderungen verwerfen.');
 setPolicyStatus();updateGuide();
}
$('site-profile').oninput=e=>{if(e.target.id!=='policy-file')policyEdited();};
$('policy-apply').onclick=()=>{
 if(!project)return;
 try{
  const p=policyFromForm();
  project.institution_profile=p;policyDirty=false;changed(false);setPolicyStatus();
  void syncCheck();
 }catch{$('policy-state').textContent=fwText('Institution und Version angeben. Für die maximale Länge eine ganze Zahl von 1 bis 100 wählen. Die optionale ID muss hineinpassen und mit einem Kleinbuchstaben beginnen.');}
};
$('policy-file').onchange=async e=>{
 const file=e.target.files[0],target=project;
 if(!file||!target)return;
 try{
  if(file.size>4096)throw Error();
  const p=JSON.parse(await file.text());profileChecks({institution_profile:p},[]);
  if(target!==project)return;
  loadPolicy(p,true);policyEdited();
 }catch{$('policy-state').textContent=fwText('Keine gültige Profildatei. Bitte das JSON aus «Aktives Profil sichern» wählen.');}
 finally{e.target.value='';}
};
$('policy-save').onclick=()=>{
 if(project?.institution_profile&&!policyDirty)download(new Blob([JSON.stringify(project.institution_profile,null,2)],{type:'application/json'}),'redcap-institution.json');
};
$('policy-clear').onclick=()=>{
 if(!project)return;
 if(policyDirty){loadPolicy(project.institution_profile);updateGuide();return;}
 if(project.institution_profile&&confirm(fwText('Vorgaben der Institution aus diesem Entwurf entfernen?'))){
  delete project.institution_profile;loadPolicy();changed(false);void syncCheck();
 }
};
window.addEventListener('beforeunload',e=>{if(policyDirty){e.preventDefault();e.returnValue='';}});
chooseInput('none');updateGuide();
function switchLanguage(code){
 if(importing||code===document.documentElement.lang)return;
 const preset=$('preset'),old=choicePreset(preset.value,study.presets[preset.value][1]);
 const empty=!$('questions').value.trim()&&$('study-choices').value===old;
 setLocale(code);if($('overview-link'))$('overview-link').href='/redcap-studio/'+(code==='en'?'?lang=en':'');
 const en=code==='en';
 $('lang-en').setAttribute('aria-pressed',String(en));$('lang-de').setAttribute('aria-pressed',String(!en));
 const label=document.body.dataset.entry;
 $('entry-title').textContent=fwText(({new:'Neue Studie',import:'Fragebogen übernehmen',resume:'Weiterarbeiten',append:'Entwurf ergänzen'})[label]||'');
 $('input-heading').textContent=fwText(inputNames[inputMode]||'');
 if(!recipeDirty&&!project?.blocks){
  $('recipe-language').value=code;
  if(['Kontaktbogen','Contact form'].includes($('recipe-title').value))$('recipe-title').value=en?'Contact form':'Kontaktbogen';
 }
 if(empty){
  if(['yn','yn_en'].includes(preset.value))preset.value=en?'yn_en':'yn';
  presetChanged();
 }
 if(!$('questions').value&&['fragebogen','questionnaire'].includes($('study-form').value))$('study-form').value=en?'questionnaire':'fragebogen';
 const deKit=globalThis.germanKit;
 globalThis.StudyKit=en?StudyKitEN:deKit;
 kitRows=study.readCSV(StudyKit.csv);
 if(inputMode==='kit'){
  const prefix=$('native-prefix').value,form=$('native-form').value;
  loadKit();
  $('native-prefix').value=prefix;$('native-form').value=form;
 }
 showPacks();drawQuickStudies();
 if(blockLibrary){displayBlocks();renderRecipe();}
 preview.querySelector('summary').textContent=fwText('Fragebogen-Vorschau öffnen');
 preview.querySelector('p').textContent=fwText('Strukturvorschau ohne Antworterfassung. Sichtbarkeitsregeln werden angezeigt, nicht ausgeführt.');
 if(project){
  const wasOpen=$('coverage-details').open;
  lastVisitGrid='';renderSource();renderEditor();renderReport();
  if(wasOpen)sourceLines($('coverage-lines'),project.source.units);
 }
 if(project&&policyDirty)$('policy-state').textContent=en?'Review and apply or discard profile changes.':'Angaben prüfen und anwenden oder verwerfen.';
 if(project)$('import-state').hidden=true;
 $('answer-result').textContent='';$('ref-message').textContent='';
 if(recipeDirty===false)$('builder-findings').replaceChildren();
 updateStudy();updateGuide();
 status(project||$('questions').value.trim()?(en?'Language changed. Your existing questions, choices and visit names are unchanged.':'Sprache umgestellt. Bestehende Fragen, Antworten und Visitennamen bleiben unverändert.'):'');
}
globalThis.germanKit=StudyKit;
$('lang-de').onclick=()=>switchLanguage('de');
$('lang-en').onclick=()=>switchLanguage('en');
if(location.hash==='#en'||new URLSearchParams(location.search).get('lang')==='en')switchLanguage('en');

const initialRoute=new URLSearchParams(location.search).get('start');
if(initialRoute==='practice')$('visit-demo').click();
if(initialRoute==='questions')openEntry('import');
if(initialRoute==='templates')openEntry('new');
