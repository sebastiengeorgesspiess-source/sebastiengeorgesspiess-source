'use strict';
// In-memory preferences only: no addresses, cookies or browser storage.
const visitorSelections=new Map();
const linkedStations=['station','water-season-site','below-site'];
const rememberedControls=[...linkedStations,'period','below-year','airseries','live-air-choice','tempseries','projection-metric','comparison-warming'];
function rememberVisitorControls(root){
 root.querySelectorAll('select').forEach(select=>{
  if(!rememberedControls.includes(select.id)||select.dataset.visitorReady)return;
  select.dataset.visitorReady='1';
  const key=linkedStations.includes(select.id)?'groundwaterStation':select.id;
  const saved=visitorSelections.get(key);
  if(saved!==undefined&&[...select.options].some(o=>o.value===saved)&&select.value!==saved){select.value=saved;select.dispatchEvent(new Event('change',{bubbles:true}));}
  select.addEventListener('change',()=>{
   visitorSelections.set(key,select.value);
   if(key==='groundwaterStation')root.querySelectorAll('select').forEach(other=>{
    if(other!==select&&linkedStations.includes(other.id)&&other.value!==select.value){other.value=select.value;other.dispatchEvent(new Event('change',{bubbles:true}));}
   });
  });
 });
}
function simplifyOverview(root){
 const entry=root.querySelector('.today-path');if(!entry||entry.dataset.visitorReady)return;
 entry.dataset.visitorReady='1';
 const routes=[['place','Mein Wohnort','My location','Wärme, Lärm und Bäume auf der Karte','Heat, noise and trees on the map'],['air','Luft aktuell','Air now','Regionale Stundenwerte und langfristiger Verlauf','Regional hourly readings and long-term history'],['quality','Wasser','Water','Trinkwasser und Laborbefunde einordnen','Understand drinking water and laboratory findings'],['change','Veränderungen','Changes','Zwei Jahre direkt vergleichen','Compare two years directly']];
 entry.innerHTML=`<h2>${t('Was interessiert dich?','What would you like to explore?')}</h2><div class="visitor-routes">${routes.map(([id,de,en,descDe,descEn])=>`<button data-route="${id}"><strong>${t(de,en)} <span aria-hidden="true">→</span></strong><span>${t(descDe,descEn)}</span></button>`).join('')}</div>`;
 entry.querySelectorAll('button').forEach(button=>button.onclick=()=>overviewGo(button.dataset.route));
 // Keep the live-updated climate metric, place it beside its chart, remove duplicate journeys.
 const cards=root.querySelector('.insight-cards'),story=root.querySelector('.start-story'),first=cards?.querySelector('article');
 if(cards&&story&&first){
  root.querySelectorAll(':scope > .eyebrow,:scope > h2,:scope > p:not(.data-time)').forEach(node=>node.remove());
  first.classList.remove('panel');first.classList.add('visitor-climate');story.firstElementChild.replaceWith(first);cards.remove();
 }
}
function visitorStatus(root){
 const definitions={water:['Messung','Measurement','Wasserstand, nicht Wasserqualität. Messzeit beim Wert beachten.','Water level, not water quality. Check the observation time.'],quality:['Historischer Befund','Historical finding','Laborproben zeigen den Zustand am Probentag – nicht automatisch heute.','Samples describe the sampling date, not automatically today.'],climate:['Historische Messreihe','Historical observations','Einzeljahre schwanken. Der langfristige Verlauf zählt.','Individual years fluctuate. Look at the long-term record.'],below:['Historische Messreihe','Historical observations','Vergleiche dieselbe Station und Jahreszeit. Lücken bleiben sichtbar.','Compare the same station and season. Gaps remain visible.'],future:['Szenario','Scenario','Mögliche Bedingungen unter Annahmen, keine Wettervorhersage.','Possible conditions under assumptions, not a weather forecast.'],change:['Historischer Vergleich','Historical comparison','Ein Unterschied zeigt eine Veränderung, aber nicht ihre Ursache.','A difference shows change, not its cause.']};
 const value=definitions[tab];if(!value||root.querySelector('.visitor-status')||root.querySelector('[role="status"]')&&root.children.length===1)return;
 const box=document.createElement('div');box.className='visitor-status';box.innerHTML=`<span class="evidence-badge">${t(value[0],value[1])}</span><p>${t(value[2],value[3])}</p>`;root.prepend(box);
}
function visitorUX(){
 if(typeof data==='undefined'||!data||typeof tab==='undefined')return;
 const root=document.querySelector('#topic');if(!root)return;
 rememberVisitorControls(root);if(tab==='outlook')simplifyOverview(root);visitorStatus(root);
 const jump=document.querySelector('.ux-jump');if(jump)jump.hidden=tab==='outlook';
}
let visitorPending=false;
new MutationObserver(()=>{if(visitorPending)return;visitorPending=true;requestAnimationFrame(()=>{visitorPending=false;visitorUX();});}).observe(document.querySelector('#app'),{childList:true,subtree:true});
