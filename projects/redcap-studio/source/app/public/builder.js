'use strict';
let blockLibrary=null,recipeEntries=[],recipeSerial=0,recipeDirty=false;
function sourceMode(mode){document.body.dataset.sourceMode=mode;$('study-panel').hidden=mode!=='study';$('mode-study').setAttribute('aria-pressed',String(mode==='study'));$('builder-card').hidden=mode!=='blocks';$('mode-blocks').setAttribute('aria-pressed',String(mode==='blocks'));$('mode-files').setAttribute('aria-pressed',String(mode==='files'));}
$('mode-blocks').onclick=()=>sourceMode('blocks');$('mode-files').onclick=()=>sourceMode('files');
function definition(id){return blockLibrary?.blocks.find(b=>b.id===id);}
function recipeChanged(){recipeDirty=true;$('builder-findings').replaceChildren(node('p',fwText('Zusammenstellung geändert – den Entwurf neu erstellen.'),'muted'));}
function addBlock(id){
 if(!blockLibrary||recipeEntries.length>=40){status(fwText('Maximal 40 Bausteine.'),'error');return;}
 if(id==='core.record'&&recipeEntries.some(e=>e.id===id))return;
 const number=++recipeSerial,duplicate=recipeEntries.some(e=>e.id===id);
 const entry={instance:'b'+number,id,version:definition(id).version,form:'fragebogen',prefix:duplicate?'b'+number+'_':''};
 if(id==='answer.conditional_note')entry.depends_on=recipeEntries.find(e=>e.id==='answer.multiple_choice')?.instance||'';
 if(id==='measurement.number')Object.assign(entry,{minimum:'',maximum:'',range_source:''});
 recipeEntries.push(entry);recipeChanged();renderRecipe();
}
function inputSetting(label,value,onchange,placeholder='',max=60){
 const wrap=node('label',label),input=node('input');input.value=value;input.maxLength=max;input.placeholder=placeholder;input.oninput=()=>{onchange(input.value);recipeChanged();};wrap.append(input);return wrap;
}
function renderRecipe(){
 $('recipe-list').replaceChildren();
 recipeEntries.forEach((entry,index)=>{
  const def=definition(entry.id),li=node('li',undefined,'recipe-block');li.dataset.instance=entry.instance;
  const head=node('div',undefined,'section-heading'),title=node('div');title.append(node('strong',fwText(def.title)),node('small',entry.instance+' · v'+entry.version+' · '+def.field_count+fwText(' Feld')+(def.field_count===1?'':fwText('er')),'muted'));head.append(title);
  const controls=node('div',undefined,'recipe-controls');
  if(index>0){
   for(const [caption,delta] of [['↑',-1],['↓',1]]){const b=node('button',caption);b.type='button';b.setAttribute('aria-label',fwText(def.title)+' '+entry.instance+(delta<0?fwText(' nach oben'):fwText(' nach unten')));b.disabled=delta<0?index===1:index===recipeEntries.length-1;b.onclick=()=>{const next=index+delta;[recipeEntries[index],recipeEntries[next]]=[recipeEntries[next],recipeEntries[index]];recipeChanged();renderRecipe();};controls.append(b);}
   const remove=node('button',fwText('Entfernen'));remove.type='button';remove.setAttribute('aria-label',fwText(def.title)+' '+entry.instance+fwText(' entfernen'));remove.onclick=()=>{recipeEntries.splice(index,1);recipeChanged();renderRecipe();};controls.append(remove);
  }else controls.append(node('small',fwText('Pflichtbaustein'),'muted'));
  head.append(controls);li.append(head);
  const settings=node('details');settings.append(node('summary',fwText('Einstellungen: ')+entry.form+(entry.prefix?' · '+entry.prefix:'')));
  const grid=node('div',undefined,'recipe-options');
  grid.append(inputSetting(fwText('Instrumentname'),entry.form,v=>entry.form=v,'fragebogen'));
  if(index>0)grid.append(inputSetting(fwText('Feldnamenspräfix (optional)'),entry.prefix,v=>entry.prefix=v,fwText('z. B. baseline_')));
  settings.append(grid);
  if(entry.id==='answer.conditional_note'){
   const wrap=node('label',fwText('Zugehörige Mehrfachauswahl')),select=node('select'),empty=node('option',fwText('Bitte wählen'));empty.value='';select.append(empty);
   recipeEntries.filter(e=>e.id==='answer.multiple_choice').forEach(e=>{const option=node('option',e.instance+' · '+e.form+' · '+e.prefix+'contact_topics');option.value=e.instance;select.append(option);});
   select.value=entry.depends_on;select.onchange=()=>{entry.depends_on=select.value;recipeChanged();};wrap.append(select);settings.append(wrap);
   if(!recipeEntries.some(e=>e.instance===entry.depends_on)){settings.open=true;li.append(node('p',fwText('Bezug fehlt: Mehrfachauswahl hinzufügen oder auswählen.'),'notice'));}
  }
  if(entry.id==='measurement.number'){
   const bounds=node('div',undefined,'recipe-options');bounds.append(inputSetting(fwText('Minimum (Minuten)'),entry.minimum,v=>entry.minimum=v,fwText('Offen'),12),inputSetting(fwText('Maximum (Minuten)'),entry.maximum,v=>entry.maximum=v,fwText('Offen'),12));settings.append(bounds,inputSetting(fwText('Quelle / Begründung der Grenzen'),entry.range_source,v=>entry.range_source=v,fwText('Bei gesetzten Grenzen erforderlich'),500));
  }
  li.append(settings);$('recipe-list').append(li);
 });
}
function readRecipe(){return {schema:'formularwerkstatt-recipe-v1',library_version:blockLibrary.version,title:$('recipe-title').value,language:$('recipe-language').value,record_name:$('recipe-record').value,blocks:structuredClone(recipeEntries)};}
['recipe-title','recipe-language','recipe-record'].forEach(id=>$(id).addEventListener('input',recipeChanged));
$('builder-example').onclick=()=>{
 if(recipeDirty&&!confirm(fwText('Die noch nicht übernommene Zusammenstellung durch das Beispiel ersetzen?')))return;
 recipeEntries=[];recipeSerial=0;for(const def of blockLibrary.blocks)addBlock(def.id);
 $('recipe-title').value=fwText('Synthetischer Kontaktbogen');$('recipe-language').value=fwEnglish()?'en':'de';$('recipe-record').value='record_id';
 $('builder-findings').replaceChildren(node('p',fwText('Sechs Bausteine, sieben Felder. Namen und Einstellungen prüfen, dann den Entwurf erstellen.'),'done'));
};
$('builder-current').onclick=()=>{
 if(!project?.blocks){status(fwText('Der aktuelle Entwurf enthält kein Bausteinrezept.'),'error');return;}
 if(recipeDirty&&!confirm(fwText('Die noch nicht übernommene Zusammenstellung ersetzen?')))return;
 const r=project.blocks.recipe;recipeEntries=structuredClone(r.blocks);recipeSerial=Math.max(0,...recipeEntries.map(e=>Number(e.instance.replace(/^b/,''))||0));
 $('recipe-title').value=r.title;$('recipe-language').value=r.language;$('recipe-record').value=r.record_name;recipeDirty=false;renderRecipe();
 $('builder-findings').replaceChildren(node('p',fwText('Rezept übernommen. Ein Neuaufbau ersetzt nachträgliche Feldanpassungen.'),'notice'));status(fwText('Rezept aus dem aktuellen Entwurf wiederhergestellt. Feldanpassungen bleiben bis zum Neuaufbau erhalten.'));
};
$('builder-compose').onclick=async()=>{
 if(!blockLibrary||importing)return;
 if(project&&dirty&&!confirm(fwText('Aktuellen Entwurf durch die Zusammenstellung ersetzen? Nicht gesicherte Feldänderungen gehen verloren.')))return;
 importBusy(true);$('builder-findings').replaceChildren(node('p',fwText('Definitionen und Abhängigkeiten werden geprüft …')));
 try{
  await chain.catch(()=>null);const response=await request('/api/compose',JSON.stringify(readRecipe()),{'Content-Type':'application/json'}),value=await response.json();
  const errors=value.checks.findings.filter(f=>f.level==='error');
  if(errors.length){$('builder-findings').replaceChildren(...errors.map(f=>node('p',fwIssue(f.message),'notice')));status(fwText('Konflikte in der Zusammenstellung beheben. Der bisherige Entwurf bleibt erhalten.'),'error');return;}
  await installProject(value.project);recipeDirty=false;step('fields');focusWorkflow();
  $('builder-findings').replaceChildren(node('p',fwText('Entwurf erstellt. Das Rezept ist im Arbeitsstand enthalten.'),'done'));
 }catch(e){$('builder-findings').replaceChildren(node('p',fwIssue(e.message),'notice'));status(e.message,'error');}finally{importBusy(false);}
};
async function loadLibrary(){
 $('builder-compose').disabled=true;$('builder-example').disabled=true;
 try{
  const r=await fetch('/api/library');if(!r.ok)throw Error(fwText('Bausteinbibliothek nicht erreichbar. Verbindung zur Formularwerkstatt prüfen.'));blockLibrary=await r.json();
  displayBlocks();addBlock('core.record');recipeDirty=false;$('builder-compose').disabled=false;$('builder-example').disabled=false;
 }catch(e){status(e.message,'error');}
}
function displayBlocks(){
  $('block-catalog').replaceChildren();
  blockLibrary.blocks.forEach(def=>{
   const card=node('article',undefined,'library-block'),top=node('div',undefined,'section-heading');top.append(node('h4',fwText(def.title)));
   const button=node('button',def.id==='core.record'?fwText('Bereits enthalten'):fwText('+ Hinzufügen'));button.type='button';button.disabled=def.id==='core.record';button.setAttribute('aria-label',fwText(def.title)+fwText(' hinzufügen'));button.onclick=()=>addBlock(def.id);top.append(button);
   card.append(top,node('p',fwText(def.purpose)),node('small','v'+def.version+' · '+def.field_count+fwText(' Feld')+(def.field_count===1?'':fwText('er'))+fwText(' · Fachprüfung offen'),'muted'));$('block-catalog').append(card);
  });
}
// Read-only structural preview: no patient data entry and no simulated REDCap execution.
const preview=node('details',undefined,'card survey-preview');preview.id='survey-preview';preview.append(node('summary',fwText('Fragebogen-Vorschau öffnen')),node('p',fwText('Strukturvorschau ohne Antworterfassung. Sichtbarkeitsregeln werden angezeigt, nicht ausgeführt.'),'muted'));
const previewContent=node('div');previewContent.id='preview-content';preview.append(previewContent);$('panel-fields').insertBefore(preview,$('panel-fields').querySelector('.workspace'));
preview.ontoggle=renderPreview;
function renderPreview(){
 previewContent.replaceChildren();if(!preview.open||!project)return;let form='',matrix='',tbody,options=[];
 const choices=row=>row[3]==='yesno'?[fwText('Ja'),fwText('Nein')]:row[3]==='truefalse'?[fwText('Wahr'),fwText('Falsch')]:row[5].split('|').map(part=>part.slice(part.indexOf(',')+1).trim());
 project.fields.forEach((f,i)=>{
  const row=f.row;if(row[1]!==form){previewContent.append(node('h3',row[1]));form=row[1];}
  if(row[2])previewContent.append(node('h4',row[2]));
  if(row[15]&&['radio','checkbox'].includes(row[3])&&row[5].split('|').length<=15){
   const key=JSON.stringify([form,row[15],row[3],row[5]]);
   if(matrix!==key){
    matrix=key;options=choices(row);
    const box=node('div',undefined,'matrix-box'),table=node('table'),head=node('thead'),line=node('tr');
    box.tabIndex=0;box.setAttribute('role','region');box.setAttribute('aria-label','Matrix '+row[15]);
    const first=node('th',row[15]);first.scope='col';line.append(first);
    for(const option of options){const col=node('th',option);col.scope='col';line.append(col);}
    tbody=node('tbody');head.append(line);table.append(head,tbody);box.append(table);previewContent.append(box);
   }
   const line=node('tr'),label=node('th',(i+1)+'. '+row[4]+(row[12]==='y'?' *':''));label.scope='row';line.append(label);
   for(const detail of [row[6],row[11]])if(detail)label.append(node('small',detail,'muted'));
   for(const opt of options){const cell=node('td'),inp=node('input');inp.type=row[3];inp.disabled=true;inp.setAttribute('aria-label',row[4]+' – '+opt);cell.append(inp);line.append(cell);}
   tbody.append(line);return;
  }
  matrix='';
  const item=node('div',undefined,'preview-question');item.append(node('strong',(i+1)+'. '+row[4]+(row[12]==='y'?' *':'')));
  if(row[11])item.append(node('p',fwText('Sichtbar wenn: ')+row[11],'muted'));
  if(['radio','checkbox','dropdown','yesno','truefalse'].includes(row[3])){
   const options=choices(row);
   if(row[3]==='dropdown'){const select=node('select');select.disabled=true;options.forEach(label=>select.append(node('option',label)));select.setAttribute('aria-label',row[4]);item.append(select);}
   else options.forEach(label=>{const wrap=node('label',label),input=node('input');input.type=row[3]==='checkbox'?'checkbox':'radio';input.disabled=true;wrap.prepend(input);item.append(wrap);});
  }else if(row[3]!=='descriptive'){
   const input=node(row[3]==='notes'?'textarea':'input');input.disabled=true;input.setAttribute('aria-label',row[4]);if(row[3]==='notes')input.rows=2;item.append(input);
  }
  if(row[6])item.append(node('p',row[6],'muted'));previewContent.append(item);
 });
}
window.addEventListener('beforeunload',e=>{if(recipeDirty){e.preventDefault();e.returnValue='';}});
void loadLibrary();
