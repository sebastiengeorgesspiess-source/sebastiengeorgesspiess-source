'use strict';
let communityData=null,communityPromise=null;
function loadCommunity(){return communityPromise??=fetch('community.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{if(d.schema!==1)throw Error();communityData=d;return d;}).catch(e=>{communityPromise=null;throw e;});}
function loadEnvironment(){return envPromise??=fetch('environment.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).catch(e=>{envPromise=null;throw e;});}
function periodComparison(rows,from,to){const a=rows.find(r=>r.year===Number(from)),b=rows.find(r=>r.year===Number(to));return a&&b&&Number.isFinite(a.value)&&Number.isFinite(b.value)?{from:a.year,to:b.year,a:a.value,b:b.value,delta:b.value-a.value}:null;}
function pointInRing(point,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if((yi>point.lat)!==(yj>point.lat)&&point.lon<(xj-xi)*(point.lat-yi)/(yj-yi)+xi)inside=!inside;}return inside;}
function containsPoint(geometry,point){const polygon=r=>r.length&&pointInRing(point,r[0])&&!r.slice(1).some(h=>pointInRing(point,h));return geometry?.type==='Polygon'?polygon(geometry.coordinates):geometry?.type==='MultiPolygon'?geometry.coordinates.some(polygon):false;}
function wireJourneys(root){root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>overviewGo(b.dataset.go));}
function sourceBadge(kind,label){return `<span class="evidence-badge">${kind} · ${label}</span>`;}
function conciseOverview(){
 // The atlas builds the overview, including its printable brief, after the topic navigation mounts.
 document.querySelector('#topic').innerHTML='<p role="status">'+t('Ortsatlas wird geladen …','Loading the atlas …')+'</p>';
}
async function integratedPlace(){
 const root=document.querySelector('#topic');root.innerHTML=`<p role="status">${t('Standortansicht wird geladen …','Loading location view …')}</p>`;
 try{await loadCommunity();}catch{/* Environmental map remains available independently. */}
 if(!root.isConnected||tab!=='place')return;myPlace();
 root.insertAdjacentHTML('afterbegin',`<p class="eyebrow">${t('MEIN WOHNUMFELD','MY SURROUNDINGS')}</p>`);
 if(!communityData)root.insertAdjacentHTML('beforeend',`<p role="status">${t('Planungsdaten sind derzeit nicht verfügbar. Andere Kartenebenen bleiben nutzbar.','Planning records are unavailable. Other layers remain usable.')}</p>`);
}
async function changeView(){
 const root=document.querySelector('#topic');root.innerHTML=`<h2>${t('Was hat sich verändert?','What has changed?')}</h2><p>${t('Wähle zwei Jahre. Vergleiche dieselbe Kennzahl am selben Messort, nicht verschiedene Dinge auf einer gemeinsamen Skala.','Choose two years. Compare the same measure at the same location, not different quantities on a shared scale.')}</p><section class="panel" id="compare-panel"><p role="status">${t('Zeitreihen werden geladen …','Loading historical records …')}</p></section>`;
 try{const [c,e]=await Promise.all([loadCommunity(),overviewClimate()]);if(!root.isConnected)return;
 const series=[{name:t('Bevölkerung · Riehen','Population · Riehen'),unit:t('Personen','people'),precision:0,rows:c.population.map(p=>({year:p.year,value:p.total})),url:'https://data.bs.ch/explore/dataset/100128/'},{name:t('Temperatur · Basel-Binningen','Temperature · Basel-Binningen'),unit:'°C',precision:2,rows:e.climate,url:'environment.json'},...['pm2_5_ug_m3','no2_ug_m3'].map((p,i)=>({name:['PM2.5','NO₂'][i]+' · Basel-Binningen',unit:'µg/m³',precision:2,rows:e.air.find(s=>s.parameter===p&&s.station==='Basel-Binningen')?.series||[],url:'environment.json'}))];
 const panel=root.querySelector('#compare-panel');panel.innerHTML=`<div class="controls"><label>${t('Kennzahl und Ort','Measure and location')}<select id="compare-metric">${series.map((s,i)=>`<option value="${i}">${s.name}</option>`).join('')}</select></label><label>${t('Von','From')}<select id="compare-from"></select></label><label>${t('Bis','To')}<select id="compare-to"></select></label></div><div id="compare-result" aria-live="polite"></div><div id="compare-chart"></div><p class="small">${t('Jahresmittel bei Luft und Temperatur. Einzeljahre zeigen Schwankungen, nicht allein den langfristigen Trend. Die Höhenachse beginnt nicht zwingend bei null.','Air and temperature use annual means. Individual years show fluctuations, not the long-term trend on their own. The vertical axis does not necessarily start at zero.')}</p>`;
 const draw=()=>{const s=series[Number(panel.querySelector('#compare-metric').value)],p=periodComparison(s.rows,panel.querySelector('#compare-from').value,panel.querySelector('#compare-to').value);panel.querySelector('#compare-result').innerHTML=p?`<div class="compare-values"><div><small>${p.from}</small><strong>${num(p.a,s.precision)} ${s.unit}</strong></div><div><small>${p.to}</small><strong>${num(p.b,s.precision)} ${s.unit}</strong></div><div><small>${t('Unterschied','Difference')}</small><strong>${p.delta>0?'+':''}${num(p.delta,s.precision)} ${s.unit}</strong></div></div><p class="small"><a href="${s.url}">${t('Quelle / verwendete Daten','Source / displayed records')} ↗</a></p>`:t('Keine passenden Werte vorhanden.','No matching values available.');panel.querySelector('#compare-chart').innerHTML=plotYears(s.rows,s.unit);};
 const choose=()=>{const rows=series[Number(panel.querySelector('#compare-metric').value)].rows.filter(r=>Number.isFinite(r.value)).slice().sort((a,b)=>a.year-b.year),options=rows.map(r=>`<option>${r.year}</option>`).join('');panel.querySelector('#compare-from').innerHTML=options;panel.querySelector('#compare-to').innerHTML=options;if(rows.length)panel.querySelector('#compare-to').value=rows.at(-1).year;draw();};panel.querySelector('#compare-metric').onchange=choose;panel.querySelector('#compare-from').onchange=draw;panel.querySelector('#compare-to').onchange=draw;choose();
 await communitySection(root);root.querySelector('.local-entry')?.remove();const annual=root.querySelector('#changes-panel');if(annual)root.append(annual);
 historyPanel(root);
 }catch{if(root.isConnected)root.querySelector('#compare-panel').textContent=t('Zeitvergleich derzeit nicht verfügbar. Bitte später erneut versuchen.','Comparison currently unavailable. Please try again later.');}
}
function futureView(){
 placeTopic='heat2030';myPlace();const root=document.querySelector('#topic');root.querySelector('h2').textContent=t('Hitze in deinem Quartier','Heat in your neighbourhood');root.querySelector('h2+p').textContent=t('Vergleiche die ältere Stadtklimaanalyse 2019 mit ihrem Szenario für 2030 am gleichen Ort. Das Szenario ist keine heutige Vorhersage.','Compare the older 2019 urban climate analysis with its 2030 scenario at the same point. The scenario is not a forecast made today.');
 const controls=document.createElement('div');controls.className='scenario-switch';controls.innerHTML=`<span>${t('Gleicher Kartenausschnitt:','Same map extent:')}</span><button data-scenario="heat">${t('Tag · Modell 2019','Day · 2019 model')}</button><button data-scenario="heat2030">${t('Tag · Szenario 2030','Day · 2030 scenario')}</button><button data-scenario="night">${t('Nacht · Modell 2019','Night · 2019 model')}</button><button data-scenario="night2030">${t('Nacht · Szenario 2030','Night · 2030 scenario')}</button>`;root.querySelector('.place-layout').before(controls);controls.querySelectorAll('button').forEach(b=>b.onclick=()=>{const s=root.querySelector('#place-theme');s.value=b.dataset.scenario;s.dispatchEvent(new Event('change'));controls.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));});controls.querySelector('[data-scenario="heat2030"]').setAttribute('aria-pressed','true');
 root.insertAdjacentHTML('beforeend',`<section class="panel future-reading"><h3>${t('Zwei verschiedene Blicke in die Zukunft','Two different views of the future')}</h3><p>${t('CH2025 oben beschreibt mögliche Klimabedingungen an Stationen. Die ältere Karte zeigt räumliche Unterschiede für eine modellierte Sommerlage. Tageshitze (PET) und nächtliche Lufttemperatur sind unterschiedliche Grössen. Keine der Ansichten sagt das Wetter an einem bestimmten Datum voraus.','CH2025 above describes possible climate conditions at stations. The older map shows spatial differences for a modelled summer situation. Daytime heat stress (PET) and night-time air temperature are different quantities. Neither view predicts weather on a specific date.')}</p></section>`);
 projectionsPanel(root);
}
function installPerspective(){
 outlookView=conciseOverview;placeView=integratedPlace;
 const previous=enhanceNavigation;enhanceNavigation=function(){previous();document.querySelector('.more-topics')?.remove();
 const group=['outlook'].includes(tab)?'outlook':['place','green','water','quality','air','climate','below'].includes(tab)?'place':tab==='change'?'change':'future';
 document.querySelector('#explore').innerHTML=[['outlook',t('Auf einen Blick','At a glance')],['place',t('Mein Wohnumfeld','My surroundings')],['change',t('Was sich verändert','What is changing')],['future',t('Riehen morgen','Riehen tomorrow')]].map(([id,label])=>`<button data-tab="${id}" aria-pressed="${group===id}" aria-controls="topic"><b>${label}</b></button>`).join('');
 const topics=group==='place'?[['place',t('Standortkarte','Location map')],['water',t('Grundwasser','Groundwater')],['quality',t('Wasserqualität','Water quality')],['air',t('Luft','Air')],['climate',t('Temperatur','Temperature')],['below',t('Pegel im Langzeitvergleich','Long-term levels')],['green',t('Baumarten','Tree species')]]:group==='future'?[['future',t('Klima und Szenarien','Climate and scenarios')],['heat',t('Wärmeversorgung','Heat supply')],['risks',t('Naturgefahren verstehen','Understand natural hazards')]]:[];
 if(topics.length)document.querySelector('#explore').insertAdjacentHTML('afterend',`<nav class="topic-subnav" aria-label="${t('Vertiefung','Explore in detail')}">${topics.map(([id,label])=>`<button data-tab="${id}" aria-pressed="${tab===id}">${label}</button>`).join('')}</nav>`);
 document.querySelector('.hero h1').textContent=t('Riehen verstehen. Heute und morgen.','Understanding Riehen. Today and tomorrow.');document.querySelector('.hero .lead').textContent=t('Dein Wohnumfeld, seine Veränderungen und was die Daten darüber erzählen.','Your surroundings, how they change, and what the evidence tells us.');};
}

let annualCache;
function overviewClimate(){
 if(envPromise)return loadEnvironment();
 return annualCache??=fetch('field-atlas/feed/annual.json',{cache:'no-cache'}).then(r=>{
  if(!r.ok)throw Error('Annual climate');
  return r.json()
 }).then(d=>{if(!Array.isArray(d.climate)||!d.climate.length)throw Error('No years');return d}).catch(()=>{annualCache=null;return loadEnvironment()});
}
