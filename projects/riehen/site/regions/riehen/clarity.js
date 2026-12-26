'use strict';
// External address lookup only follows an explicit submit; never persist searches.
function installAddressSearch(localMap, selectPoint) {
 const controls=document.querySelector('#place-street').closest('.controls');
 const form=document.createElement('form');form.className='address-search panel';
 form.innerHTML=`<label for="riehen-address">${t('Adresse in Riehen finden','Find an address in Riehen')}</label><div class="address-row"><input id="riehen-address" type="search" maxlength="150" autocomplete="off" placeholder="${t('Strasse und Hausnummer','Street and house number')}" required aria-describedby="address-privacy"><button type="submit">${t('Adresse suchen','Find address')}</button></div><p id="address-privacy" class="small">${t('Erst beim Suchen wird die Eingabe an den Suchdienst von swisstopo gesendet. Wir speichern deine Adresse nicht. Alternativ kannst du direkt auf die Karte klicken.','Only submitting sends your entry to the swisstopo search service. We do not store your address. Alternatively, select a point on the map.')}</p><p class="small" role="status" id="address-status"></p><div id="address-results"></div>`;
 controls.before(form);
 const heading=document.querySelector('#topic > h2');heading.nextElementSibling.textContent=t('Suche eine Adresse oder wähle einen Punkt auf der Karte. Entdecke Bäume und Messstellen in der Nähe und prüfe amtliche Umweltkarten für diesen Ort.','Find an address or choose a map point. Explore nearby trees and monitoring sites, and check official environmental maps for this location.');
 const oldSearch=controls.querySelector('.ux-street-search');if(oldSearch)oldSearch.remove();
 document.querySelector('#place-street').dataset.searchReady='1';
 const alternatives=document.createElement('details');alternatives.className='place-alternatives';alternatives.innerHTML=`<summary>${t('Alternativ: Ort aus dem Baumkataster wählen','Alternatively: choose a tree-inventory location')}</summary>`;
 alternatives.append(document.querySelector('#place-street').closest('label'));controls.before(alternatives);
 const status=form.querySelector('#address-status'),results=form.querySelector('#address-results');let request=0,controller;
 form.onsubmit=async event=>{
  event.preventDefault();const query=form.querySelector('input').value.trim();if(!query)return;
  const current=++request;controller?.abort();controller=new AbortController();const active=controller;
  results.replaceChildren();status.textContent=t('Adresse wird gesucht …','Searching for the address …');
  const timeout=setTimeout(()=>active.abort(),12000);
  try {
   const url=new URL('https://api3.geo.admin.ch/rest/services/ech/SearchServer');
   url.search=new URLSearchParams({searchText:query+' 4125 Riehen',type:'locations',origins:'address',limit:'15'});
   const response=await fetch(url,{signal:active.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw Error('lookup');
   const body=await response.json();if(current!==request||!form.isConnected)return;
   const matches=(body.results||[]).map(r=>r.attrs).filter(a=>a&&Number.isFinite(a.lat)&&Number.isFinite(a.lon)&&a.lat>47.54&&a.lat<47.63&&a.lon>7.60&&a.lon<7.72&&/\b4125\s+riehen\b/i.test(String(a.label).replace(/<[^>]*>/g,' ')));
   status.textContent=matches.length?t('Treffer auswählen – erst dann wird die Karte verschoben.','Choose a result to move the map.'):t('Keine passende Adresse in 4125 Riehen gefunden. Prüfe die Schreibweise oder wähle den Punkt auf der Karte.','No matching address in 4125 Riehen found. Check the spelling or select a map point.');
   matches.forEach(a=>{const button=document.createElement('button');button.type='button';button.textContent=String(a.label).replace(/<[^>]*>/g,'');button.onclick=()=>{selectPoint({lat:a.lat,lon:a.lon});localMap.setView([a.lat,a.lon],17);status.textContent=t('Adresse auf der Karte ausgewählt: ','Address selected on the map: ')+button.textContent;results.replaceChildren();};results.append(button);});
  } catch {if(current===request&&form.isConnected)status.textContent=t('Adressdienst gerade nicht erreichbar. Die Kartenauswahl funktioniert weiterhin.','Address search is currently unavailable. You can still select a map point.');}
  finally {clearTimeout(timeout);}
 };
 const aside=document.querySelector('.place-layout aside');aside.querySelector('h3').textContent=t('Dein Standortprofil','Your location profile');
 const checks=document.createElement('section');checks.className='place-checks';
 checks.innerHTML=`<h3>${t('Was zeigt die Karte an diesem Ort?','What does the map show here?')}</h3><p class="small">${t('Kartenprüfung, keine Messung am Haus. Die Auswahl bleibt beim Wechsel erhalten.','Map check, not a measurement at your house. Your selected point remains unchanged.')}</p>`;
 const themes=document.querySelector('#place-theme');
 // Keep three common checks visible; all other layers remain in the selector.
 [...themes.options].filter(o=>['runoff','heat','noiseDay'].includes(o.value)).forEach(o=>{const button=document.createElement('button');button.type='button';button.textContent=o.text;button.onclick=()=>{themes.value=o.value;themes.dispatchEvent(new Event('change'));document.querySelector('#layer-title').focus({preventScroll:true});};checks.append(button);});
 document.querySelector('#layer-title').tabIndex=-1;aside.append(checks);
 const note=document.createElement('p');note.className='small';note.textContent=t('Bäume: Kataster, kein Schattenmass. Nächste Pegelstation: räumliche Nähe, keine Wasserqualitätsmessung an deiner Adresse.','Trees: inventory, not a shade measure. Nearest level station: proximity, not water quality measured at your address.');document.querySelector('#place-summary').after(note);
}

function updateScenarioComparison(d,section,key) {
 let box=section.querySelector('.scenario-comparison');
 if(!box){box=document.createElement('div');box.className='scenario-comparison';box.innerHTML=`<label>${t('Mit welchem Erwärmungsniveau vergleichen?','Which warming level would you like to compare?')}<select id="comparison-warming"><option value="gwl1.5">1.5 °C</option><option value="gwl2.0" selected>2 °C</option><option value="gwl3.0">3 °C</option></select></label><div class="comparison-cards" aria-live="polite"></div><p class="small">${t('Globale Erwärmung gegenüber 1850–1900. Kein Kalenderjahr und keine Vorhersage für einen einzelnen Sommer. Differenz der Modellmediane, nicht Median der paarweisen Modelländerungen.','Global warming relative to 1850–1900. Not a calendar year or a forecast for a single summer. Difference between model medians, not the median of paired model changes.')}</p>`;section.querySelector('#projection-plot').before(box);box.querySelector('select').onchange=()=>updateScenarioComparison(d,section,section.querySelector('#projection-metric').value);}
 const m=d.metrics[key],reference=m.periods['ref91-20'],future=m.periods[box.querySelector('select').value],delta=future.median-reference.median;
 const unit=key==='summerRain'?'mm':key==='hotDays'?t('Tage/Jahr','days/year'):t('Nächte/Jahr','nights/year');
 const card=(label,value,detail)=>`<div><span>${label}</span><strong>${value}</strong><small>${detail}</small></div>`;
 box.querySelector('.comparison-cards').innerHTML=card(t('Referenz 1991–2020','Reference 1991–2020'),num(reference.median,1)+' '+unit,t('Mittleres Modellergebnis (Median)','Middle model result (median)'))+card(t('Gewähltes Szenario','Selected scenario'),num(future.median,1)+' '+unit,`${t('Modellspanne','Model range')}: ${num(future.low,1)}–${num(future.high,1)}`)+card(t('Unterschied zur Referenz','Difference from reference'),(delta>0?'+':'')+num(delta,1)+' '+unit,esc(m.stationName));
}

function compactWaterBriefs(){
 document.querySelectorAll('.water-brief:not([data-compact])').forEach(w=>{
  w.dataset.compact='1';
  const details=document.createElement('details');details.className='water-context';details.innerHTML=`<summary>${t('Einordnung: Grundwasser, Trinkwasser und Brunnen','Context: groundwater, tap water and fountains')}</summary>`;
  const grid=w.querySelector('.resident-grid');if(grid)details.append(grid);
  const paragraphs=[...w.querySelectorAll(':scope > p:not(.eyebrow)')];if(paragraphs.length>1)details.append(paragraphs[paragraphs.length-1]);
  const takeaway=document.createElement('p');takeaway.className='ux-takeaway';takeaway.textContent=t('Ein Wasserstand sagt nichts über Schadstoffe aus. Für Trinkwasser gelten separate Analysen. Hier stehen datierte Befunde – keine Live-Aussage zu deinem Wasserhahn.','A water level does not tell us about pollutants. Drinking water is analysed separately. These are dated findings, not live readings at your tap.');w.querySelector('h2').after(takeaway);w.append(details);
 });
 document.querySelectorAll('.drinking-brief:not([data-compact])').forEach(w=>{w.dataset.compact='1';const detail=w.querySelector('details'),paragraphs=[...w.querySelectorAll(':scope > p:not(.eyebrow)')];paragraphs.forEach(p=>detail.append(p));});
}
let clarityPending=false;
new MutationObserver(()=>{if(clarityPending)return;clarityPending=true;requestAnimationFrame(()=>{clarityPending=false;compactWaterBriefs();});}).observe(document.querySelector('#app'),{childList:true,subtree:true});
