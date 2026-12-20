'use strict';
let lastVisitGrid='';
const formLabel=f=>({__proto__:null,basisdaten:fwText('Basisdaten'),eingriff:fwText('Eingriff'),nachbeobachtung:fwText('Nachbeobachtung'),versorgungsqualitaet:fwText('Versorgungsqualität')})[f]||(Object.hasOwn(StudyKit.titles,f)?StudyKit.titles[f]:f);
function countLabel(n,one,many){return n+' '+(n===1?one:many);}
function visitForms(){return [...new Set(project.fields.map(f=>f.row[1]))];}
function visitEdit(redraw=true){
 changed(false);
 if(redraw)lastVisitGrid='';
 renderVisits();
}
function renderVisits(){
 $('visit-panel').hidden=!project;
 if(!project)return;
 const events=project.visit_plan||[],forms=visitForms(),rows=project.fields.map(f=>f.row);
 const demo=["Übung 01 · Mobile Nachkontrolle","Exercise 01 · Mobile follow-up"].includes(project.source.name);
 $('visit-guide').hidden=$('visit-lesson').hidden=!demo;
 $('visit-new').disabled=events.length>=24;
 $('visit-hint').textContent=events.length?fwText('Ordne jedes Instrument den vorgesehenen Zeitpunkten zu. Die Spalten folgen der Reihenfolge der Visiten.'):fwText('Optional für Studien mit festen Zeitpunkten. Ergänze die erste Visite, um Instrumente zuzuordnen.');
 const matrix=$('visit-matrix'),key=JSON.stringify([forms,events,rows.map(row=>row[1])]);
 matrix.hidden=!events.length;$('visit-pan').hidden=events.length<2;
 if(key!==lastVisitGrid){
  lastVisitGrid=key;
  matrix.replaceChildren();
  if(events.length){
   const table=node('table'),head=node('thead'),body=node('tbody'),tr=node('tr');
   const title=node('th','Instrument');title.scope='col';tr.append(title);
   events.forEach((e,i)=>{
    const th=node('th'),label=node('input'),remove=node('button',fwText('Entfernen'));
    th.scope='col';label.type='text';label.maxLength=64;label.value=e.label;label.setAttribute('aria-label',fwText('Name der Visite ')+(i+1));
    label.oninput=()=>{e.label=label.value;lastVisitGrid=JSON.stringify([forms,events,rows.map(row=>row[1])]);visitEdit(false);};
    label.onchange=()=>{for(const c of matrix.querySelectorAll('[data-column="'+i+'"]'))c.setAttribute('aria-label',c.dataset.form+' · '+e.label);};
    remove.type='button';remove.setAttribute('aria-label',fwText('Visite ')+(i+1)+fwText(' entfernen'));
    remove.onclick=()=>{if(e.forms.length&&!confirm(fwText('Visite mit ihren Zuordnungen entfernen? Die Felder bleiben erhalten.')))return;events.splice(i,1);visitEdit();};
    th.append(label,remove);tr.append(th);
   });
   head.append(tr);
   const obsolete=[...new Set(events.flatMap(e=>e.forms))].filter(f=>!forms.includes(f));
   for(const f of [...forms,...obsolete]){
    const line=node('tr'),td=node('th');line.dataset.instrument=f;td.scope='row';
    td.append(node('strong',formLabel(f)),node('small',obsolete.includes(f)?fwText('Entfernt · Häkchen lösen'):f+' · '+countLabel(rows.filter(r=>r[1]===f).length,fwText('Feld'),fwText('Felder'))));
    line.append(td);
    events.forEach((e,i)=>{
     const cell=node('td'),c=node('input'),wrap=node('label');
     c.type='checkbox';c.checked=e.forms.includes(f);c.disabled=obsolete.includes(f)&&!c.checked;
     c.dataset.column=String(i);c.dataset.form=formLabel(f);
     c.setAttribute('aria-label',formLabel(f)+' · '+e.label);
     c.onchange=()=>{e.forms=e.forms.filter(v=>v!==f);if(c.checked)e.forms.push(f);
      lastVisitGrid=JSON.stringify([forms,events,rows.map(row=>row[1])]);visitEdit(obsolete.includes(f));};
     wrap.append(c);cell.append(wrap);line.append(cell);
    });
    body.append(line);
   }
   table.append(head,body);matrix.append(table);
  }
 }
 const info=StudyPlan.prepare(project,rows),issues=$('visit-issues');
 renderProtocol(info);
 $('visit-export').disabled=!events.length||!!info.errors.length;
 const structural=StudyPlan.prepare({...project,expected_fields:''},rows).errors.slice(0,info.errors.length-info.issues.length);
 issues.className=structural.length?'notice':'done';
 issues.textContent=structural.length?structural.join(' · '):events.length?
  [countLabel(events.length,fwText('Visite'),fwText('Visiten')),countLabel(forms.length,'Instrument',fwText('Instrumente')),countLabel(events.reduce((n,e)=>n+e.forms.length,0),fwText('Zuordnung'),fwText('Zuordnungen'))].join(' · ')+fwText('. Zeitpunkte mit dem Studienprotokoll abgleichen.'):'';
}
$('visit-new').onclick=()=>{
 const events=project.visit_plan??=[];
 if(events.length>=24)return;
 let i=events.length+1;
 while(events.some(e=>e.label===fwText('Visite ')+i))i++;
 events.push({label:fwText('Visite ')+i,forms:[]});visitEdit();
 const el=$('visit-matrix').querySelector('th:last-child input');el.focus();el.select();
};
$('visit-save').onclick=()=>$('save').click();
$('visit-fields').onclick=()=>{step('fields');focusWorkflow();};
$('visit-export').onclick=()=>{
 const {errors,schedule}=StudyPlan.prepare(project,project.fields.map(f=>f.row));
 if(!errors.length&&schedule.events.length)download(new Blob([StudyPlan.visitCSV(schedule.events,visitForms())],{type:'text/csv;charset=utf-8'}),'visitenplan.csv');
};
$('visit-demo').onclick=async()=>{
 if(importing||project&&!confirm(fwText('Aktuellen Entwurf durch die Übungsstudie ersetzen? Ungesicherte Änderungen gehen verloren.')))return;
 importBusy(true);$('visit-demo').disabled=true;
 try{
  const rows=StudyTools.readCSV(fwEnglish()?StudyExampleEN:StudyExample),instruments=[...new Set(rows.map(r=>r[1]))];
  const sample=await StudyTools.merge(null,StudyTools.select(rows,instruments),fwText('Fiktive Studie'));
  sample.source.name=fwText('Übung 01 · Mobile Nachkontrolle');
  sample.visit_plan=StudyPlan.examplePlan();
  sample.protocol_plan={version:fwText('Übung 01 · v1.0'),events:StudyPlan.examplePlan()};
  sample.expected_fields='kontakt_erfolgt, schmerz, alltag';
  sample.project_note=fwText('Fiktiv. Ein Studienarm mit fest geplanten Nachkontrollen an Tag 7 und Tag 30. Zuordnungen in REDCap separat testen.');
  await chain.catch(()=>null);lastVisitGrid='';$('answer-result').textContent='';$('visit-lesson').open=false;
  await installProject(sample);
  step('fields');focusWorkflow();$('import-state').hidden=true;
  status(fwText('Übung mit 30 Feldern. Vergleiche die Felddefinitionen mit der Vorlage. Den Visitenplan findest du in Schritt 3.'),'success');
 }catch(err){status(err.message,'error');focusWorkflow();}
 finally{importBusy(false);$('visit-demo').disabled=false;}
};
$('answer-zero').onclick=()=>{$('answer-result').textContent=fwText('0 wäre eine erhobene Antwort. Ohne Kontakt liegt kein Messwert vor.');};
$('answer-empty').onclick=()=>{$('answer-result').textContent=fwText('Richtig für diese Übung. Kontakt als «Nein» dokumentieren. Die Schmerzfrage wird dann ausgeblendet. Prüfe die Bedingung beim Feld schmerz.');};
$('endpoints').disabled=true;
