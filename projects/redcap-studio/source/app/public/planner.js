'use strict';
const plans=[
 {title:fwText('Beobachtungsstudie'),about:fwText('Einschluss, Befunde und Verlauf'),targets:'en_baseline, ep_value, end_status',
  visits:[[fwText('Aufnahme'),'einwilligung','aufnahme','basisprofil','anamnese','medikation'],[fwText('Visite'),'visite','vitalwert','laborwert','ergebnis'],[fwText('Abschluss'),'ergebnis','studienende']]},
 {title:fwText('Befragung'),about:fwText('Sprachversion, Rücklauf und Klärung'),targets:'qs_state, survey_mode, lang_version',
  visits:[[fwText('Vorbereitung'),'sprachversion'],[fwText('Befragung'),'erhebungsweg','fragebogenstatus'],[fwText('Kontrolle'),'papierabgleich','fehlende_angabe']]},
 {title:fwText('Nachbeobachtung'),about:fwText('Zwei Kontakte nach dem Einschluss'),targets:'ct_result, fu_complete, ep_value, end_status',
  visits:[[fwText('Tag 0'),'aufnahme','basisprofil'],[fwText('Tag 7'),'kontaktversuch','nachkontakt','ergebnis'],[fwText('Tag 30'),'kontaktversuch','nachkontakt','ergebnis','studienende']]}
];
let shownProject=null;
function filterTemplates(){
 if(inputMode!=='kit')return;
 const term=$('kit-filter').value.trim().toLowerCase(),matches=new Set(kitRows.filter(r=>[r[0],r[1],r[4],r[6],StudyKit.titles[r[1]]].join(' ').toLowerCase().includes(term)).map(r=>r[1]));
 const boxes=[...$('native-forms').querySelectorAll('input')];
 for(const c of boxes)c.parentElement.hidden=!matches.has(c.value);
 const selected=boxes.filter(c=>c.checked).length;
 $('kit-result').textContent=matches.size+fwText(' von ')+boxes.length+fwText(' Instrumenten · ')+selected+fwText(' gewählt');
 $('select-all').textContent=term?fwText('Treffer auswählen'):fwText('Alle wählen');
}
function refStatus(text,bad=false){
 $('ref-message').textContent=text;$('ref-message').className=bad?'notice':'done';
}
function renderProtocol(info){
 const ref=project.protocol_plan,has=!!ref;
 if(project!==shownProject){
  shownProject=project;
  $('ref-details').open=false;$('ref-version').value='';$('ref-text').value='';refStatus('');
 }
 const compared=info.schedule.protocol;
 $('ref-status').textContent=has?ref.version+' · '+(info.issues.length?fwText('Abweichung vom Sollplan'):fwText('Zuordnungen stimmen überein')):fwText('Kein Sollplan hinterlegt · Nur Strukturprüfung');
 $('protocol-box').dataset.state=compared.status;
 $('ref-clear').hidden=!has;
 $('ref-fill').disabled=!project.visit_plan?.length;
 $('ref-reset').hidden=!info.issues.length;
 $('ref-reset').textContent=project.visit_plan?.length?fwText('Entwurf auf Sollplan zurücksetzen'):fwText('Sollplan übernehmen');
 $('ref-toggle').textContent=has?fwText('Sollplan ansehen oder ersetzen'):fwText('Sollplan aus Excel übernehmen');
 $('ref-current').textContent=has?ref.events.map(e=>e.label+' → '+e.forms.join(', ')).join('\n'):'';
 $('ref-diff').hidden=!info.issues.length;
 $('ref-diff').replaceChildren(...info.issues.map(msg=>node('li',msg)));
 const events=project.visit_plan||[];
 const wanted=new Map((ref?.events||[]).map(e=>[e.label.trim().normalize('NFC').toLowerCase(),new Set(e.forms)]));
 const forms=visitForms();
 for(const input of $('visit-matrix').querySelectorAll('input[type="checkbox"]')){
  const ev=events[Number(input.dataset.column)],name=input.closest('tr').dataset.instrument;
  const target=wanted.get(ev.label.trim().normalize('NFC').toLowerCase());
  const wrong=has&&!!target&&forms.includes(name)&&input.checked!==target.has(name);
  const cell=input.closest('td');
  cell.classList.toggle('ref-miss',wrong);
  if(wrong){
   const text=input.checked?fwText('Zusätzlich'):fwText('Fehlt');
   input.setAttribute('aria-description',text+fwText(' gemäss Sollplan'));
   if(!cell.querySelector('small'))cell.append(node('small',text));
  }else{input.removeAttribute('aria-description');cell.querySelector('small')?.remove();}
 }
}
$('ref-fill').onclick=()=>{
 if(!project?.visit_plan?.length)return;
 if($('ref-text').value&&!confirm(fwText('Eingefügte Tabelle ersetzen?')))return;
 $('ref-text').value=StudyPlan.visitCSV(project.visit_plan,visitForms()).replace(/^\uFEFF/,'');
 refStatus(fwText('Vorlage eingefügt. Bitte mit dem tatsächlichen Protokoll abgleichen.'));
};
$('ref-store').onclick=()=>{
 try{
  const next=StudyPlan.parseGrid($('ref-text').value,$('ref-version').value);
  if(project.protocol_plan&&!confirm(fwText('Hinterlegten Sollplan ersetzen? Der bearbeitete Visitenplan bleibt erhalten.')))return;
  project.protocol_plan=next;
  $('ref-text').value='';$('ref-version').value='';$('ref-details').open=false;refStatus('');project.version='0.7.0';
  visitEdit(false);status(fwText('Sollplan im Entwurf hinterlegt. Zum Aufbewahren den Arbeitsstand sichern.'));
 }catch(err){refStatus(fwIssue(err.message),true);}
};
$('ref-clear').onclick=()=>{
 if(!confirm(fwText('Sollplan entfernen? Dann entfällt der Vergleich der Zuordnungen.')))return;
 delete project.protocol_plan;
 project.version='0.7.0';refStatus(fwText('Sollplan entfernt. Nur die Struktur wird geprüft.'));
 visitEdit(false);
};
$('ref-reset').onclick=()=>{
 const planned=project.protocol_plan.events;
 if(planned.some(e=>e.forms.some(f=>!visitForms().includes(f)))){
  status(fwText('Zuerst fehlende Instrumente im Entwurf ergänzen.'),'error');focusWorkflow();return;
 }
 if((project.visit_plan||[]).length&&!confirm(fwText('Bearbeitete Visiten und Zuordnungen durch den Sollplan ersetzen?')))return;
 project.visit_plan=structuredClone(planned);visitEdit();
};
function drawQuickStudies(){
 $('quick-grid').replaceChildren();
 for(const item of plans){
 const p={...item,title:fwText(item.title),about:fwText(item.about),visits:item.visits.map(([t,...forms])=>[fwText(t),...forms])};
 const events=p.visits.map(([label,...forms])=>({label,forms})),forms=[...new Set(events.flatMap(e=>e.forms))];
 const start=node('button');start.type='button';start.append(node('strong',p.title+' →'),node('span',p.about),node('small',forms.length+fwText(' Instrumente · ')+events.length+fwText(' Visiten')));
 start.onclick=async()=>{
  if(importing||project&&!confirm(fwText('Aktuellen Entwurf durch die Vorlage ersetzen? Ungesicherte Änderungen gehen verloren.')))return;
  importBusy(true);start.disabled=true;
  try{
   const name=p.title+fwText(' · Vorlage ')+StudyKit.version;
   const draft=await StudyTools.merge(null,StudyTools.select(kitRows,forms),name);
   draft.source.name=name;draft.visit_plan=structuredClone(events);
   draft.protocol_plan={version:name,events:structuredClone(events)};
   draft.expected_fields=p.targets;
   draft.project_note=fwText('Eigener Entwurf. Termine, Endpunkte und wiederholte Erhebungen mit dem jeweiligen Studienprotokoll abgleichen.');
   await chain.catch(()=>null);lastVisitGrid='';
   await installProject(draft);step('fields');focusWorkflow();$('import-state').hidden=true;
   status(fwText('Vorlage mit ')+draft.fields.length+fwText(' Feldern. Vergleiche zuerst die Felder. Danach kannst du die Visiten anpassen.'));
  }catch(e){status(e.message,'error');focusWorkflow();}
  finally{importBusy(false);start.disabled=false;}
 };
 $('quick-grid').append(start);
}
}
drawQuickStudies();
filterTemplates();
