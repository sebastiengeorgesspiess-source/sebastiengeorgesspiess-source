'use strict';
function renderQuality(){
 renderList();
 const q=report.quality;
 if(!q)return;
 $('q-count').value=project.expected_count??'';
 $('q-origin').value=project.instrument_origin||'';
 $('q-ref').value=project.instrument_reference||'';
 $('q-ref-label').hidden=project.instrument_origin==='own';
 $('q-status').textContent=[q.actual+' Felder '+(q.count_ok?'✓':'· Anzahl prüfen'),q.rights_ok?'Quelle bestätigt':'Herkunft prüfen',q.pending.length+' offene Textstellen'].join('  /  ');
 const pages=$('q-pages');pages.replaceChildren();
 for(const page of q.pages){
  const label=node('label',' '+page+' mit Original verglichen, einschliesslich Kopfzeilen, Bildern und Tabellen','approval');
  const check=document.createElement('input');check.type='checkbox';check.checked=q.verified_pages.includes(page);
  check.onchange=()=>{const set=new Set(project.verified_pages||[]);if(check.checked)set.add(page);else set.delete(page);project.verified_pages=[...set];changed(false);};
  label.prepend(check);pages.append(label);
 }
 const list=$('q-lines'),ids=new Set(q.unmatched);
 list.replaceChildren();
 for(const u of project.source.units){
  if(!ids.has(u.id)||($('pending-only').getAttribute('aria-pressed')==='true'&&q.decisions[u.id]))continue;
  const label=node('label',u.location+' · '+u.text),box=document.createElement('select');
  for(const [k,v] of Object.entries({'':'Offen','heading':'Überschrift','instruction':'Hinweis','duplicate':'Wiederholung','layout':'Layout'}))box.add(new Option(v,k));
  box.value=q.decisions[u.id]||'';
  box.onchange=()=>{
   project.decisions??={};
   if(box.value)project.decisions[u.id]=box.value;else delete project.decisions[u.id];
   project.source_reviewed=false;$('source-reviewed').checked=false;changed(false);
  };
  label.append(box);list.append(label);
  if(!q.decisions[u.id]&&!project.blocks&&project.source.kind!=='study'){
    const addLine=node('button','Als Frage übernehmen');
    addLine.onclick=()=>makeQuestion(u);
    list.append(addLine);
  }
 }
 $('q-ack').disabled=!q.eligible||policyDirty;
 $('q-ack').checked=q.acknowledged;
 $('q-download').disabled=!report.ready||policyDirty;
}
$('q-count').oninput=e=>{project.expected_count=e.target.valueAsNumber||null;changed(false);};
$('q-origin').onchange=e=>{project.instrument_origin=e.target.value;project.instrument_reference='';$('q-ref').value='';changed(false);};
$('q-ref').oninput=e=>{project.instrument_reference=e.target.value;changed(false);};
$('q-ack').onchange=e=>{project.final_ack=e.target.checked?report.quality.fingerprint:'';changed(false);};
$('q-download').onclick=async()=>{
 const result=await syncCheck();if(!result?.ready||policyDirty)return;
 try{const res=await request('/api/dictionary',JSON.stringify(project),{'Content-Type':'application/json'});download(await res.blob(),'dictionary.csv');}
 catch(err){status(err.message,'error');}
};
