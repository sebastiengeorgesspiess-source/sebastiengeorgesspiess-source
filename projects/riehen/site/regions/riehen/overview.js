'use strict';
let overviewMapStarted=false;
function climateDifference(rows){
 const period=(from,to)=>rows.filter(r=>r.year>=from&&r.year<=to&&Number.isFinite(r.value));
 const baseline=period(1991,2020),recent=period(2016,2025);
 return baseline.length===30&&recent.length===10?mean(recent.map(r=>r.value))-mean(baseline.map(r=>r.value)):null;
}
function latestAnnual(rows){return rows.filter(r=>Number.isFinite(r.value)).sort((a,b)=>a.year-b.year).at(-1);}
function overviewGo(target){tab=target;render();document.querySelector('#explore').scrollIntoView({block:'start'});}
async function evidenceOverview(){
 if(!overviewMapStarted){placeTopic='heat';overviewMapStarted=true;}
 myPlace();
 const root=document.querySelector('#topic');
 const mapContent=document.createElement('section');mapContent.className='overview-map';
 while(root.firstChild)mapContent.append(root.firstChild);root.append(mapContent);
 mapContent.querySelector('h2').textContent=t('Dein Wohnumfeld auf einer Karte.','Your surroundings on one map.');
 mapContent.querySelector('h2+p').textContent=t('Wähle einen Ort und wechsle zwischen Tageshitze, Nachtwärme, Bäumen und Naturgefahren. Der Ausschnitt bleibt erhalten.','Choose a location, then switch between daytime heat, night-time warmth, trees and natural hazards. The map stays in place.');
 root.insertAdjacentHTML('afterbegin',`<div class="overview-kpis" aria-label="${t('Riehen auf einen Blick','Riehen at a glance')}"><article><span>${t('Regionaler Temperaturwandel','Regional temperature change')}</span><strong id="overview-warming">…</strong><small>2016–2025 / 1991–2020 · Basel-Binningen</small></article><article><span>${t('Feinstaub · PM2.5','Fine particles · PM2.5')}</span><strong id="overview-pm">…</strong><small id="overview-pm-date">${t('Jahresmittel wird geladen','Loading annual mean')}</small></article><article><span>${t('Öffentliche Bäume','Public trees')}</span><strong>${num(data.trees.length)}</strong><small>${t('Kataster Riehen · kein vollständiger Baumbestand','Riehen inventory · not all trees')} · ${date(data.treesUpdated)}</small></article><article><span>${t('Nitrat im Trinkwasser','Nitrate in drinking water')}</span><strong>7.2 <em>mg/L</em></strong><small>${t('IWB Lange Erlen · Jahresmittel 2025','IWB Lange Erlen · 2025 annual mean')}</small></article></div><p class="overview-scope">${t('Unterschiedliche Orte und Zeiträume – keine gemeinsame Zustandsnote. Lokale Messungen, regionale Reihen und Modelle sind jeweils bezeichnet.','Different locations and periods, not one combined rating. Local measurements, regional records and models are labelled separately.')}</p>`);
 root.insertAdjacentHTML('beforeend',`<section class="overview-trends"><article class="panel"><p class="eyebrow">${t('KLIMA · REGIONALE MESSUNG','CLIMATE · REGIONAL MEASUREMENT')}</p><h2>${t('Die Temperatur über Jahrzehnte.','Temperature across decades.')}</h2><p id="overview-climate-summary" role="status">${t('Temperaturreihe wird geladen …','Loading temperature record …')}</p><div id="overview-climate-chart"></div><button data-overview-go="climate">${t('Temperatur im Detail','Explore temperature')} →</button></article><article class="panel"><p class="eyebrow">${t('LUFT · BASEL-BINNINGEN','AIR · BASEL-BINNINGEN')}</p><h2>${t('Wie entwickelt sich die Luftqualität?','How is air quality changing?')}</h2><label>${t('Schadstoff','Pollutant')}<select id="overview-air-select"><option value="pm2_5_ug_m3">PM2.5 · ${t('feinere Partikel','finer particles')}</option><option value="pm10_ug_m3">PM10 · ${t('Partikel','particles')}</option><option value="no2_ug_m3">NO₂ · ${t('Stickstoffdioxid','nitrogen dioxide')}</option><option value="o3_ug_m3">O₃ · ${t('Ozon','ozone')}</option></select></label><p id="overview-air-summary" role="status">${t('Luftdaten werden geladen …','Loading air records …')}</p><div id="overview-air-chart"></div><p class="small">${t('Jahresmittel verbergen kurzfristige Spitzen. Die Messstelle steht nicht für jede Strasse in Riehen.','Annual means hide short peaks. This station does not represent every street in Riehen.')}</p><button data-overview-go="air">${t('Messstellen und Einordnung','Stations and interpretation')} →</button></article></section><section class="overview-water"><div><p class="eyebrow">${t('WASSER · ZWEI VERSCHIEDENE FRAGEN','WATER · TWO DIFFERENT QUESTIONS')}</p><h2>${t('Was aus dem Hahn kommt. Was sich im Boden bewegt.','What comes from the tap. What moves underground.')}</h2><p>${t('Trinkwasser wird separat untersucht. IWB veröffentlicht für die Abgabestelle Lange Erlen 2025 einen Nitrat-Jahresmittelwert von 7.2 mg/L. Das ist kein Messwert an jedem Riehener Hausanschluss.','Drinking water is tested separately. IWB reports a 2025 annual nitrate mean of 7.2 mg/L at the Lange Erlen supply point. This is not a reading at every Riehen household connection.')}</p><button data-overview-go="quality">${t('Trinkwasser, PFAS und Laborbefunde','Drinking water, PFAS and laboratory findings')} →</button></div><div class="panel"><h3>${t('Grundwasser: Veränderung in 30 Tagen','Groundwater: change over 30 days')}</h3><p class="small">${t('Vergleich zweier ausreichend erfasster Tagesmittel. Kein Mass für Wasserqualität oder verfügbare Wassermenge.','Comparison of two sufficiently covered daily means. Not a measure of water quality or available volume.')}</p><div class="overview-levels">${data.stations.map(s=>{const c=levelChange(s,30);return `<button data-overview-station="${esc(s.id)}"><span>${esc(s.name)}<small>${c?`${c.start} → ${c.end}`:t('Vergleich fehlt','Comparison unavailable')}</small></span><strong>${changeLabel(c)}</strong></button>`;}).join('')}</div></div></section>`);
 root.querySelectorAll('[data-overview-go]').forEach(b=>b.onclick=()=>overviewGo(b.dataset.overviewGo));
 root.querySelectorAll('[data-overview-station]').forEach(b=>b.onclick=()=>{const id=b.dataset.overviewStation;overviewGo('water');const s=document.querySelector('#station');s.value=String(data.stations.findIndex(r=>r.id===id));s.dispatchEvent(new Event('change'));});
 communitySection(root);
 const currentMap=map,token={};root._overviewToken=token;
 const active=()=>tab==='outlook'&&document.querySelector('#topic')?._overviewToken===token;
 try{
  envPromise??=fetch('environment.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();});
  envData=await envPromise;if(!active())return;
  const delta=climateDifference(envData.climate),pm=envData.air.find(s=>s.parameter==='pm2_5_ug_m3'&&s.station==='Basel-Binningen'),latest=latestAnnual(pm?.series||[]);
  document.querySelector('#overview-warming').textContent=delta===null?'—':`${delta>0?'+':''}${num(delta,1)} °C`;
  document.querySelector('#overview-pm').textContent=latest?`${num(latest.value,1)} µg/m³`:'—';
  document.querySelector('#overview-pm-date').textContent=latest?`${t('Jahresmittel','Annual mean')} ${latest.year} · Basel-Binningen`:t('Keine ausreichend vollständigen Jahreswerte','No sufficiently complete annual values');
  document.querySelector('#overview-climate-summary').textContent=delta===null?t('Für den Zeitraumvergleich fehlen vollständige Jahreswerte.','Complete annual values are missing for this comparison.'):t(`2016–2025 war im Mittel ${num(delta,1)} °C wärmer als 1991–2020. Das ist regionaler Wandel, keine Prognose für dein Haus.`,`2016–2025 was ${num(delta,1)} °C warmer on average than 1991–2020. Regional change, not a forecast for your home.`);
  document.querySelector('#overview-climate-chart').innerHTML=trendChart(envData.climate,'°C');
  const airUpdate=()=>{const selected=document.querySelector('#overview-air-select').value,series=envData.air.find(s=>s.parameter===selected&&s.station==='Basel-Binningen')?.series||[],last=latestAnnual(series);document.querySelector('#overview-air-summary').textContent=last?`${t('Jüngstes ausreichend vollständiges Jahr','Latest sufficiently complete year')}: ${last.year} · ${num(last.value,1)} µg/m³.`:t('Keine ausreichend vollständigen Jahreswerte.','No sufficiently complete annual values.');document.querySelector('#overview-air-chart').innerHTML=plotYears(series,'µg/m³');};
  document.querySelector('#overview-air-select').onchange=airUpdate;airUpdate();
  root.insertAdjacentHTML('beforeend',`<p class="small">${t('Umweltreihen abgerufen','Environmental records retrieved')}: ${date(envData.imported)}${age(envData.imported)>10?' · '+t('Abruf überfällig','Retrieval overdue'):''}. ${t('Messdaten und jährliche Befunde haben unterschiedliche Aktualisierungszyklen.','Measurements and annual findings have different update cycles.')}</p>`);
  if(map===currentMap)map.invalidateSize();
 }catch{envPromise=null;if(!active())return;['overview-warming','overview-pm'].forEach(id=>document.getElementById(id).textContent='—');['overview-climate-summary','overview-air-summary','overview-pm-date'].forEach(id=>document.getElementById(id).textContent=t('Umweltreihe nicht verfügbar. Bitte später erneut laden.','Environmental record unavailable. Please reload later.'));}
}
function installOverview(){
 outlookView=evidenceOverview;
 const previous=enhanceNavigation;
 enhanceNavigation=function(){previous();
  const nav=document.querySelector('#explore'),overview=nav.querySelector('[data-tab="outlook"]');nav.prepend(overview);
  document.querySelector('.hero').classList.add('evidence-hero');
  document.querySelector('.hero h1').textContent=t('Riehen. Wasser, Luft und Klima.','Riehen. Water, air and climate.');
  document.querySelector('.hero .lead').textContent=t('Messwerte, Veränderungen und dein Wohnumfeld – auf einen Blick.','Readings, changes and your surroundings — at a glance.');
  if(tab==='outlook'||tab==='place')document.querySelector('.more-topics')?.removeAttribute('open');
 };
}
