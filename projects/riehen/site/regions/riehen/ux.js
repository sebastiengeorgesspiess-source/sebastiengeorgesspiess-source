'use strict';
// Topic changes can remove a Leaflet map during its zoom transition.
if(typeof L!=='undefined')L.Map.mergeOptions({zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false});
function riehenDetails(label,nodes){const el=document.createElement('details');el.className='ux-details';const title=document.createElement('summary');title.textContent=label;el.append(title);nodes.filter(Boolean).forEach(n=>el.append(n));return el;}
function satelliteUX(host,d){
 const layout=host.querySelector('.sat-layout'),comparison=host.querySelector('.sat-comparison'),heat=host.querySelector('.sat-heat');
 if(!layout||!comparison||!heat)return;
 const heading=host.querySelector('h2');heading.textContent=t('Riehen aus dem All.','Riehen from space.');
 heading.nextElementSibling.textContent=t('Wo Pflanzen wachsen, was sich zwischen zwei Augustmonaten unterscheidet und wie warm die Oberfläche an einem Sommertag war. Wähle eine Ansicht.','Explore vegetation, compare two Augusts or see surface warmth on one summer day. Choose a view.');
 const vegetation=document.createElement('section');vegetation.append(layout);heading.nextElementSibling.after(vegetation);
 const intro=document.createElement('p');intro.className='ux-takeaway';intro.textContent=t('Die Farben zeigen das Grünsignal der Oberfläche – nicht die Anzahl der Bäume.','Colours show the surface vegetation signal, not the number of trees.');vegetation.prepend(intro);
 const aside=layout.querySelector('aside');const expl=[...aside.children].filter(n=>n.tagName==='H3'||(n.tagName==='P'&&!n.classList.contains('eyebrow')));aside.querySelector('.eyebrow')?.remove();aside.append(riehenDetails(t('Was die Farben bedeuten','What the colours mean'),expl));
 const orientation=host.querySelector(':scope > p.small');if(orientation){orientation.textContent=t('Norden ist oben. Die weisse Linie zeigt die Gemeindegrenze; Ortsnamen markieren Flächen, nicht genaue Ortszentren. Massstab näherungsweise.','North is up. The white line marks the municipal boundary; place names mark areas, not exact town centres. Scale is approximate.');vegetation.append(orientation);}
 const heatIntro=heat.querySelector('h3');const heatTime=heatIntro?.nextElementSibling;
 if(d.heat&&heatTime){const times=(d.heat.acquisition_utc||[]).map(v=>new Intl.DateTimeFormat(lang==='de'?'de-CH':'en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Zurich'}).format(new Date(v))).join(', ');heatTime.textContent=`${t('Aufnahme','Acquired')}: ${date(d.heat.date)} · ${times} (${t('Schweizer Zeit','Swiss local time')}) · ${num(d.heat.coverage*100,1)}% ${t('Abdeckung','coverage')}`;heatTime.className='ux-meta';}
 const heatAside=heat.querySelector('aside');if(heatAside){const paragraphs=[...heatAside.querySelectorAll(':scope > p')];if(paragraphs.length>1)heatAside.append(riehenDetails(t('Unsicherheit und räumliche Auflösung','Uncertainty and spatial resolution'),paragraphs.slice(1)));}
 if(heatTime?.nextElementSibling){heatTime.nextElementSibling.textContent=t('Eine Momentaufnahme von Dächern, Boden und Baumkronen – keine Lufttemperatur, kein Sommermittel und keine Hitzewarnung.','A snapshot of roofs, ground and tree canopies — not air temperature, a summer average or a heat warning.');}
 const method=heat.querySelector(':scope > details');if(method){const selection=document.createElement('p');selection.textContent=t('Gezeigt wird die jüngste ausreichend abgedeckte Sommeraufnahme, nicht gezielt der heisseste Tag.','The latest sufficiently covered summer scene is shown, not specifically the hottest day.');method.append(selection);}
 const tabs=document.createElement('div');tabs.className='ux-view-switch';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',t('Satellitenansicht','Satellite view'));
 const sections=[vegetation,comparison,heat],names=[t('Vegetation','Vegetation'),t('Jahresvergleich','Year comparison'),t('Oberflächenwärme','Surface warmth')];
 sections.forEach((section,i)=>{section.id='sat-view-'+i;section.setAttribute('role','tabpanel');section.setAttribute('aria-labelledby','sat-tab-'+i);section.hidden=i!==0;const button=document.createElement('button');button.id='sat-tab-'+i;button.type='button';button.textContent=names[i];button.setAttribute('role','tab');button.setAttribute('aria-controls',section.id);button.setAttribute('aria-selected',String(i===0));button.tabIndex=i===0?0:-1;button.onclick=()=>{sections.forEach((s,j)=>{s.hidden=j!==i;tabs.children[j].setAttribute('aria-selected',String(j===i));tabs.children[j].tabIndex=j===i?0:-1;});};button.onkeydown=e=>{let next;if(e.key==='ArrowRight')next=(i+1)%3;if(e.key==='ArrowLeft')next=(i+2)%3;if(e.key==='Home')next=0;if(e.key==='End')next=2;if(next!==undefined){e.preventDefault();tabs.children[next].click();tabs.children[next].focus();}};tabs.append(button);});
 vegetation.before(tabs);host.append(comparison,heat);
 const methods=[...host.querySelectorAll(':scope > details')];methods.forEach(n=>host.append(n));
 const retrieval=document.createElement('p');retrieval.className='ux-meta';retrieval.textContent=`${t('Datenabruf','Data retrieved')}: ${date(d.retrieved)} · ${t('Ein neuer Abruf ist keine neue Aufnahme.','A new retrieval is not a new observation.')}`;host.append(retrieval);
 const singleMeta=document.createElement('p');singleMeta.className='ux-meta';vegetation.prepend(singleMeta);
 const refresh=()=>{const r=d.vegetation.find(r=>r.year===Number(host.querySelector('#sat-year').value));singleMeta.textContent=`Sentinel-2 · ${t('Aufnahmen','Observations')}: August ${r.year} · ${num(r.coverage*100,1)}% ${t('Abdeckung','coverage')}`;};host.querySelector('#sat-year').addEventListener('change',refresh);refresh();
 const compareMeta=document.createElement('p');compareMeta.className='ux-meta';compareMeta.textContent=t('Sentinel-2 · jeweils August · gleiche Fläche und Farbskala','Sentinel-2 · August in both years · same area and colour scale');comparison.querySelector('h3').after(compareMeta);
 const enhanceMaps=()=>{
  host.querySelectorAll('.sat-raster').forEach(frame=>{if(frame.querySelector('.ux-enlarge'))return;const button=document.createElement('button');button.className='ux-enlarge';button.type='button';button.textContent=t('⤢ Vergrössern','⤢ Enlarge');button.setAttribute('aria-label',t('Karte vergrössern: ','Enlarge map: ')+frame.querySelector('img').alt);button.onclick=()=>riehenMapDialog(frame);frame.append(button);});
  const scales=[...host.querySelectorAll('.sat-scale,#sat-heat-scale')];scales.forEach(scale=>{let labels=scale.nextElementSibling;if(!labels?.classList.contains('ux-ticks')){labels=document.createElement('div');labels.className='ux-ticks';scale.after(labels);}const thermal=scale.id==='sat-heat-scale',uncertain=thermal&&host.querySelector('#sat-heat-layer').value==='uncertainty';labels.innerHTML=(thermal?(uncertain?['0 °C','2.5 °C','5 °C']:['20 °C','32.5 °C','45 °C']):['0','0.45','0.9']).map(v=>`<span>${v}</span>`).join('');});
 };
 host.addEventListener('change',enhanceMaps);enhanceMaps();
}
function riehenMapDialog(frame){
 const dialog=document.createElement('dialog');dialog.className='ux-map-dialog';const title=document.createElement('h2');title.textContent=frame.querySelector('img').alt;title.id='ux-map-title';dialog.setAttribute('aria-labelledby',title.id);const close=document.createElement('button');close.textContent=t('Schliessen','Close');close.onclick=()=>dialog.close();const copy=frame.cloneNode(true);copy.querySelector('.ux-enlarge')?.remove();const legend=frame.closest('section')?.querySelector('#sat-heat-legend')||frame.closest('section')?.querySelector('.sat-scale-label');const note=document.createElement('p');note.textContent=legend?.textContent||t('NDVI: 0 schwächeres bis 0.9 stärkeres Grünsignal. Schraffiert: ausserhalb der Gemeinde oder fehlende Daten.','NDVI: 0 weaker to 0.9 stronger vegetation signal. Hatching: outside the municipality or missing data.');dialog.append(close,title,copy,note);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();
}
function riehenFilterStreets(select,rows,term,status){
 const selected=select.value;
 const matches=rows.filter((o,i)=>i===0||o.text.toLocaleLowerCase().includes(term));
 const retained=rows.find(o=>o.value===selected&&!matches.includes(o));
 const options=matches.map(o=>new Option(o.text,o.value));
 // Searching narrows choices; only an explicit selection changes the map.
 if(retained)options.splice(1,0,new Option(retained.text+' · '+t('aktuell ausgewählt','currently selected'),retained.value));
 select.replaceChildren(...options);select.value=selected;
 status.textContent=`${Math.max(0,matches.length-1)} ${t('Treffer – unten auswählen','matches — select below')}`+(retained?t(' · Bisherige Auswahl bleibt auf der Karte.',' · Previous selection remains on the map.'):'');
}
function riehenUX(){
 if(typeof t!=='function')return;
 const explore=document.querySelector('#explore');if(explore&&!document.querySelector('.ux-jump')){const bar=document.createElement('div');bar.className='ux-jump';const button=document.createElement('button');button.textContent=t('↑ Themen & Übersicht','↑ Topics & overview');button.onclick=()=>{explore.scrollIntoView({block:'start',behavior:'smooth'});explore.querySelector('button')?.focus({preventScroll:true});};bar.append(button);explore.after(bar);}
 for(const id of ['street','place-street']){const select=document.getElementById(id);if(!select||select.dataset.searchReady)continue;select.dataset.searchReady='1';const rows=[...select.options].map(o=>({text:o.text,value:o.value}));const label=document.createElement('label');label.className='ux-street-search';label.textContent=t('Strasse suchen','Search streets');const input=document.createElement('input');input.type='search';input.placeholder=t('z. B. Baselstrasse','e.g. Baselstrasse');input.autocomplete='off';const status=document.createElement('small');status.setAttribute('role','status');label.append(input,status);select.closest('label').before(label);input.oninput=()=>riehenFilterStreets(select,rows,input.value.trim().toLocaleLowerCase(),status);select.addEventListener('change',input.oninput);if(id==='street')document.getElementById('resetMap')?.addEventListener('click',input.oninput);}
}
let riehenUXScheduled=false;
const riehenUXObserver=new MutationObserver(()=>{if(riehenUXScheduled)return;riehenUXScheduled=true;requestAnimationFrame(()=>{riehenUXScheduled=false;riehenUX();});});
riehenUXObserver.observe(document.getElementById('app'),{childList:true,subtree:true});riehenUX();
