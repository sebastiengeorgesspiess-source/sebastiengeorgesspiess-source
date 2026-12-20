'use strict';
const manual=$('manual');
$('help-open').onclick=()=>{
 const i=({fields:1,checks:2,export:2,visits:1})[document.body.dataset.screen]??0;
 manual.querySelectorAll('details').forEach((d,n)=>d.open=i===n);
 manual.showModal();manual.scrollTop=0;
};
$('help-close').onclick=()=>manual.close();
let originals=new Map(),imageRequest=0,previousPage='',sheetProject=null;
const zone=$('dropzone');
$('pick').onclick=()=>$('file').click();
$('file').onchange=e=>loadTemplates([...e.target.files]);
zone.ondragover=e=>{e.preventDefault();zone.classList.add('over');};
zone.ondragleave=()=>zone.classList.remove('over');
zone.ondrop=e=>{e.preventDefault();zone.ondragleave();loadTemplates([...e.dataTransfer.files]);};
async function loadTemplates(files){
 if(!files.length||importing)return;
 $('file').value='';
 if(project&&!confirm('Aktuellen Entwurf ersetzen? Ungesicherte Änderungen gehen verloren.'))return;
 const parts=[],pdfs=new Map();let active='';
 importBusy(true);$('pick').disabled=true;
 try{
  await chain.catch(()=>null);
  let size=0;
  for(const [i,file] of files.entries()){
   active=file.name;
   if(!file.size||file.size>8388608)throw Error('Leere Datei oder grösser als 8 MB.');
   showImportState((i+1)+' / '+files.length+' · '+active,true);
   const r=await request('/api/extract',file,{'Content-Type':'application/octet-stream','X-File-Name':encodeURIComponent(active)});
   const part=(await r.json()).project;
   size+=JSON.stringify(part).length;
   if(size>2000000)throw Error('Zu viel Text. Bitte kleinere Gruppen wählen.');
   if(part.source.kind==='pdf')pdfs.set(part.source.sha256,file);
   parts.push(part);
  }
  active='Import';
  const draft=parts.length===1?parts[0]:(await (await request('/api/combine',JSON.stringify(parts),{'Content-Type':'application/json'})).json()).project;
  await installProject(draft);
  originals=pdfs;sheetProject=null;
  renderEditor();step(project.fields.length?'fields':'source');focusWorkflow();
  if(project.fields.length)document.querySelector('.workspace').scrollIntoView({block:'start'});
  if(!project.fields.length){$('source-card').scrollIntoView();status('Keine Fragen erkannt. Quelle prüfen und Felder ergänzen.','error');}
 }catch(err){
  const msg=active+' · '+err.message+(project?' Vorheriger Entwurf bleibt erhalten.':'');
  status(msg,'error');showImportState(msg);focusWorkflow();
 }finally{importBusy(false);$('pick').disabled=false;}
}
function showSheet(field){
 const src=project.source,select=$('page-choice');
 if(sheetProject!==project){
  sheetProject=project;previousPage='';imageRequest++;select.replaceChildren();
  $('page-img').removeAttribute('src');$('page-img').hidden=true;
  if(['pdf','batch'].includes(src.kind)){
   const seen=new Set();
   for(const u of src.units){
    const page=u.location.split(',')[0],match=page.match(/^(?:(\d+) · )?Seite (\d+)$/);
    if(!match||seen.has(page))continue;
    seen.add(page);
    const file=match[1]?src.files?.[Number(match[1])-1]:src;
    if(!file||file.kind!=='pdf')continue;
    const opt=new Option(file.name+' · Seite '+match[2],page);
    opt.dataset.hash=file.sha256;opt.dataset.num=match[2];select.add(opt);
   }
  }
 }
 $('sheet').hidden=!select.length;
 if(!select.length)return;
 const pos=src.units.find(u=>field.source_ids.includes(u.id))?.location.split(',')[0];
 if(pos&&[...select.options].some(o=>o.value===pos))select.value=pos;
 if(select.value!==previousPage)void displayPage();
}
async function displayPage(){
 const n=++imageRequest,opt=$('page-choice').selectedOptions[0],pic=$('page-img'),msg=$('page-msg');
 if(!opt)return;
 previousPage=opt.value;pic.hidden=true;pic.removeAttribute('src');
 const file=originals.get(opt.dataset.hash);
 if(!file){msg.textContent='Bitte Originaldatei separat öffnen.';return;}
 msg.textContent='Seite wird geladen …';
 try{
  const res=await request('/api/page',file,{'Content-Type':'application/pdf','X-Page':opt.dataset.num});
  const data=await res.json();if(n!==imageRequest)return;
  pic.src='data:image/png;base64,'+data.png;pic.hidden=false;msg.textContent='';$('paper').scrollTop=0;
 }catch(e){if(n===imageRequest){msg.textContent=e.message;previousPage='';}}
}
$('page-choice').onchange=displayPage;
$('zoom-page').onclick=()=>{$('zoom-page').textContent=$('paper').classList.toggle('zoom')?'Einpassen':'Vergrössern';};
$('pending-only').onclick=e=>{if(!report)return;e.target.setAttribute('aria-pressed',String(e.target.getAttribute('aria-pressed')!=='true'));renderQuality();};
function makeQuestion(u){
 if(!report||!report.quality.pending.includes(u.id)||project.fields.length>=500)return;
 const i=project.fields.length;
 const prior=project.fields.filter(f=>f.source_ids.some(id=>id.split('_')[0]===u.id.split('_')[0]));
 if(!i){
  const id=C.row({0:'record_id',1:'formular',3:'text',4:'Datensatz-ID'});
  project.fields.push({row:id,source_ids:[],original:'Technisches Feld',issues:[],reviewed_hash:''});
 }
 const row=C.row({0:'frage_'+(i+1),1:prior.at(-1)?.row[1]||project.fields.at(-1)?.row[1]||'formular',3:'text',4:u.text});
 project.fields.push({row,source_ids:[u.id],original:u.text,issues:['Antworttyp und Position prüfen.'],reviewed_hash:''});
 selected=project.fields.length-1;changed();renderSource();focusField(selected);
}
$('approve-next').onclick=async e=>{
 const button=e.currentTarget,i=selected,v=revision;
 button.disabled=true;
 try{
  const r=report||await syncCheck();
  if(!r||revision!==v||i!==selected)return;
  const error=r.findings.find(x=>x.index===i&&x.level==='error');
  if(error){status(error.message,'error');$('status').scrollIntoView({block:'center'});return;}
  project.fields[i].reviewed_hash=r.hashes[i];$('reviewed').checked=true;changed(false);
  const updated=await syncCheck();if(!updated||selected!==i)return;
  const next=firstOpenField();
  if(next<0)navigateTo('checks');else focusField(next);
 }finally{button.disabled=false;}
};
