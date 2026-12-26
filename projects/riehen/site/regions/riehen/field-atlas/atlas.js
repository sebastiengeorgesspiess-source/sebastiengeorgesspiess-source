(function(){
'use strict';
const hostApp=document.querySelector('#app');
const tr=(de,en)=>lang==='de'?de:en;
const fmt=(v,n=0)=>new Intl.NumberFormat(tr('de-CH','en-GB'),{maximumFractionDigits:n}).format(v);
const files=new URL('field-atlas/',document.baseURI);
const memo=new Map();
function resource(path,picture=false){
 const url=new URL(path,files).href;
 if(!memo.has(url)){
  const p=picture?new Promise((ok,fail)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=fail;i.src=url}):fetch(url).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()});
  memo.set(url,p.catch(e=>{memo.delete(url);throw e}));
 }
 return memo.get(url)
}
const layers=['history','trees','heat','wiese','relief'];
const icons=['M4 5h16v14H4zM12 2v20M9 12H1m3-3-3 3 3 3m11-3h8m-3-3 3 3-3 3','M12 22V12m-4 0 4 4 5-6M9 19a6 6 0 0 1-4-11 7 7 0 0 1 14 1 5.5 5.5 0 0 1-4 10','M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0','M2 7q3-3 6 0t7 0 7 0M2 12q3-3 6 0t7 0 7 0M2 17q3-3 6 0t7 0 7 0','M2 14 9 4l4 6 3-4 6 8-10 5zM2 18l10 5 10-5M6 9l3 2 2-2'];
const glyph=d=>`<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
// In-page navigation for long subject pages. Targets are resolved after async layers mount.
function addShortcuts(root){
 const sets={
  future:[['.projections-panel','Klimaszenarien','Climate scenarios'],[':scope > h2','Hitzekarte','Heat map'],['.civic-future','Bevölkerung & Schulen','Population and schools'],['.vision','Riehen 2200','Riehen 2200']],
  place:[['.address-search','Adresse suchen','Search by address'],['.place-layout','Standortkarte','Neighbourhood map']],
  green:[['.satellite-panel','Satellitenbilder','Satellite imagery'],[':scope > h2','Baumkataster','Tree inventory']],
  climate:[['#tempseries','Temperaturverlauf','Temperature history'],['.civic-weather','Wetter der letzten Tage','Recent weather']],
  air:[['.live-air-panel','Stundenwerte','Hourly readings'],['#airseries','Jahresmittel','Annual averages']],
  heat:[['.heat-kpis','Betriebszahlen','Annual figures'],['.heat-mix','Wärmequellen','Heat sources'],['.heat-home','Anschluss','Connections']],
  risks:[['.official-warnings','Wetterwarnungen','Weather warnings'],['.riskbody','Gefahrenkarte','Hazard map']],
  water:[['#station','Messstelle','Monitoring site'],['.water-season','Jahreszeiten','Seasonal comparison']],
  below:[['#below-site','Messstelle','Monitoring site'],['.seasonal','Monatsvergleich','Monthly comparison']]
 };
 const items=sets[tab];if(!items)return;
 const nav=document.createElement('nav');nav.className='topic-links';
 nav.setAttribute('aria-label',tr('Direkt zum Abschnitt','Go to section'));
 const targets=[];
 function refresh(){
  if(!root.isConnected)return;
  for(let i=0;i<items.length;i++){
   const [selector,de,en]=items[i],dest=root.querySelector(selector);
   if(!dest||targets[i])continue;
   const btn=document.createElement('button');
   btn.type='button';btn.textContent=tr(de,en)+' ↓';
   btn.onclick=()=>{const section=root.querySelector(selector);if(!section)return;
    if(!section.matches('select,input,a,button,[tabindex]'))section.tabIndex=-1;
    section.focus({preventScroll:true});section.scrollIntoView({block:'start'})};
   targets[i]=btn;
  }
  if(targets.filter(Boolean).length>=2&&targets.filter(Boolean).length!==nav.childElementCount){
   nav.replaceChildren(...targets.filter(Boolean));if(!nav.isConnected)root.before(nav);
  }
  if(targets.filter(Boolean).length===items.length)mo.disconnect();
 }
 const mo=new MutationObserver(refresh);mo.observe(root,{subtree:true,childList:true});refresh();
}
const sourceLink=(url,name)=>`<a href="${url}" target="_blank" rel="noopener">${name} ↗</a>`;
const sw='https://www.swisstopo.admin.ch/de/', bs='https://data.bs.ch/explore/dataset/';
const credit=()=>sourceLink(sw+'nutzungsbedingungen-kostenlose-geodaten-und-geodienste','© swisstopo');
const edge=()=>sourceLink(bs+'100017/',tr('Gemeindegrenze · Basel-Stadt','Boundary · Basel-Stadt'));
const ext=()=>new URL(location).searchParams.get('atlas');
let chosen=layers.includes(ext())?ext():layers[0], year=2024, green=0, split=48, active=null;

// A single source of numbers for the heading, comparison and printed briefing.
// Only curated public points and available survey years may be shared.
const locations=['dorf','niederholz','sarasinpark'];
const params=new URL(location.href).searchParams;
let landmark=locations.includes(params.get('ort'))?params.get('ort'):'';
if(chosen==='trees'&&[2012,2021,2024].includes(+params.get('jahr')))year=+params.get('jahr');
if(chosen==='heat'&&/^\d{4}$/.test(params.get('jahr')||''))green=+params.get('jahr');
if(chosen==='history'&&['0','50','100'].includes(params.get('split')))split=+params.get('split');
function projectURL(u){
 const q=u.searchParams;
 for(const k of ['atlas','ort','jahr','split'])q.delete(k);
 if(tab!=='outlook')return u;
 if(chosen!=='history'||landmark||split===0||split===100)q.set('atlas',chosen);
 if(['history','trees','heat'].includes(chosen)&&landmark)q.set('ort',landmark);
 if(chosen==='trees'&&year!==2024)q.set('jahr',year);
 if(chosen==='heat'&&green)q.set('jahr',green);
 if(chosen==='history'&&(split===0||split===100))q.set('split',split);
 return u;
}
function syncAtlas(){
 const next=projectURL(new URL(location.href));
 if(next.href!==location.href)history.replaceState(null,'',next);
 const other=document.querySelector('.orb-switch');
 if(other){next.searchParams.set('lang',tr('en','de'));if(other.href!==next.href)other.href=next.href}
}
const municipal='https://www.riehen.ch/';
const facts=municipal+'gemeinde-politik-und-verwaltung/gemeinde/portrait/zahlen-und-fakten.php';
const planning=municipal+'wAssets/docs/gemeinde-politik-verwaltung/politik/Sachstrategien/Sachstrategie-Siedlung-2024.pdf';
const concept=municipal+'verwaltung/dienstleistungen/314_klimakonzept';
const weather='https://data.geo.admin.ch/ch.meteoschweiz.ogd-nbcn/bas/ogd-nbcn_bas_y.csv';
const arrow='<span aria-hidden="true">↗</span>';
const cube=glyph('M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v5');
const sheetIcon=glyph('M6 8V3h12v5M6 18H3V9h18v9h-3M6 14h12v7H6zM17 11h1');
const shareIcon=glyph('M10 14l4-4m-6 1-3 3a4 4 0 0 0 5 6l4-4m-4-8 4-4a4 4 0 0 1 6 5l-4 4');
const sign=(n,d=0)=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n),d);
function stamp(iso,style='medium'){
 return new Intl.DateTimeFormat(tr('de-CH','en-GB'),{timeZone:'Europe/Zurich',dateStyle:style}).format(new Date(iso));
}
function yearOnYear(last,prev){
 const d=last.value-prev.value;
 if(!d)return tr('Gleich viele Menschen wie im Vorjahresmonat.','The population was unchanged from the same month a year earlier.');
 const n=fmt(Math.abs(d));
 return tr(`Das sind ${n} ${Math.abs(d)===1?'Person':'Personen'} ${d>0?'mehr':'weniger'} als am ${stamp(prev.datum)} (${fmt(prev.value)}).`,`That is ${n} ${d>0?'more':'fewer'} than on ${stamp(prev.datum)}, when the population was ${fmt(prev.value)}.`);
}
function municipalityStats(civic,crowns,annual){
 const pop=(civic?.population||[]).filter(r=>Number.isSafeInteger(r.value)&&r.value>0&&Number.isFinite(Date.parse(r.datum))).sort((a,b)=>a.datum.localeCompare(b.datum));
 const last=pop.at(-1);
 const prev=last&&pop.find(o=>o.datum.slice(0,7)===(+last.datum.slice(0,4)-1)+last.datum.slice(4,7));
 const cover=(crowns||[]).filter(o=>Number.isInteger(o.year)&&Number.isFinite(o.pct)&&o.pct>0&&o.pct<=100&&Number.isFinite(o.ha)).sort((a,b)=>a.year-b.year);
 const canopy=cover.at(-1);
 const mean=briefClimate(annual?.climate||[]);
 const site=data.stations.find(o=>o.id==='0000001026');
 const water=site&&briefComparison(site.series,30);
 const metrics=[
 {key:'change',tag:tr('Wohnbevölkerung','Residents'),val:last?fmt(last.value):'—',time:last?stamp(last.datum):'',
  text:prev?yearOnYear(last,prev):tr('Monatlicher Registerstand.','Monthly register count.'),src:'100125',org:tr('Statistisches Amt Basel-Stadt','Basel-Stadt statistical office'),line:pop.slice(-36).map(r=>r.value)},
 {key:'trees',tag:tr('Baumkronenanteil','Canopy cover'),val:canopy?fmt(canopy.pct,1)+' %':'—',time:canopy?'LiDAR · '+canopy.year:'',
  text:canopy?tr(`Baumkronen bedeckten rund ${fmt(canopy.ha,1)} ha der Gemeindefläche, einschliesslich Wald und Privatgärten.`,`Tree crowns covered about ${fmt(canopy.ha,1)} ha of the municipality, including forests and private gardens.`):'',src:'100357',org:'Basel-Stadt'},
 {key:'climate',tag:tr('Lufttemperatur','Air temperature'),val:mean?sign(mean.delta,1)+' °C':'—',time:mean?mean.from+'–'+mean.to:'',
  text:tr('Basel-Binningen · Differenz des Zehnjahresmittels zum Mittel 1991–2020. Die Zeiträume überschneiden sich teilweise.','Basel-Binningen · Ten-year average relative to 1991–2020. The periods partly overlap.'),src:weather,org:'MeteoSchweiz',line:(annual?.climate||[]).filter(r=>mean&&r.year>=1991&&r.year<=mean.to).map(r=>r.value)},
 {key:'green',tag:tr('Bäume im Kataster','Trees on record'),val:fmt(data.trees.length),time:stamp(data.treesUpdated),text:tr('Erfasste Bäume in Riehen. Der Kataster deckt Wald und private Gärten nur teilweise ab.','Recorded trees in Riehen. Woodland and private gardens are only partially represented.'),src:'100052',org:'Basel-Stadt'},
 {key:'water',tag:tr('Grundwasser','Groundwater'),val:water?sign(water.delta,1)+' cm':'—',time:water?stamp(water.end):'',text:water?tr(`Brünnlirain · Änderung seit ${stamp(water.start)}. Zwei Tagesmittel mit je 24 Stundenwerten (UTC).`,`Brünnlirain · Change since ${stamp(water.start)}. Two daily means with 24 hourly readings each (UTC).`):'',src:'100164',org:'AUE Basel-Stadt'}
 ];
 return {metrics,pop,prev,last,mean,canopy,cover,water,annual:annual?.climate};
}
const reportData=()=>Promise.allSettled([loadCivic(),resource('cover.json'),overviewClimate()]).then(rows=>municipalityStats(...rows.map(r=>r.value)));
function creditLink(m){return sourceLink(m.src.startsWith('https:')?m.src:bs+m.src+'/',m.org)}
function shortcut(m){
 const isCanopy=m.key==='trees';
 let art='';
 if(isCanopy&&m.val!=='—'){
  const pct=parseFloat(m.val);
  art=`<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" stroke="currentColor" opacity=".21" stroke-width="5" fill="none"/><circle cx="20" cy="20" r="16" stroke="currentColor" opacity=".9" stroke-width="5" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 20 20)" fill="none"/></svg>`;
 }else if(m.line?.length>1&&m.line.every(Number.isFinite)){
  const lo=Math.min(...m.line),span=Math.max(...m.line)-lo||1;
  const points=m.line.map((v,i)=>[i*76/(m.line.length-1)+2,31-(v-lo)*26/span]);
  art=`<svg viewBox="0 0 82 36" aria-hidden="true"><path d="M${points.join(' L')} V35 H2Z" fill="currentColor" opacity=".1"/><path d="M${points.join(' L')}" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="78" cy="${points.at(-1)[1]}" r="2.5" fill="currentColor"/></svg>`;
 }
 return `<button data-metric="${m.key}"><span>${m.tag}</span><strong>${m.val}</strong><small>${m.time||tr('Keine Daten','Unavailable')}${m.key==='climate'&&m.time?' / 1991–2020':''}</small>${art}</button>`;
}
function makeFront(hero,nav,topic){
 const home=tab==='outlook';
 const homeLink=hostApp.querySelector('.skip');if(homeLink)homeLink.href='#explore';
 hostApp.dataset.view=tab;
 const bar=hostApp.querySelector('.toolbar');
 bar.querySelector('a').textContent=tr('← Regionen','← Regions');
 const actions=document.createElement('div');actions.className='atlas-actions';
 actions.innerHTML=`<button id="atlas-share">${shareIcon}${tr('Link kopieren','Copy link')}</button>${home?`<button id="atlas-print" disabled>${sheetIcon}${tr('Datenblatt','Fact sheet')}</button>`:''}<span class="sr-only" role="status"></span>`;
 bar.append(actions);
 const share=actions.querySelector('#atlas-share');
 const paper=actions.querySelector('#atlas-print');if(paper)paper.title=tr('Datenblatt drucken oder als PDF speichern','Print the fact sheet or save it as a PDF');
 let clear;
 share.onclick=async()=>{
  const u=new URL(location.origin+location.pathname);u.searchParams.set('lang',lang);
  projectURL(u);
  u.hash=tab;
  try{await navigator.clipboard.writeText(u.href);
   share.innerHTML=shareIcon+tr('Kopiert','Copied');actions.lastElementChild.textContent=tr('Link zur Ansicht kopiert.','View link copied.');
   clearTimeout(clear);clear=setTimeout(()=>share.innerHTML=shareIcon+tr('Link kopieren','Copy link'),2200);
  }catch{let i=hostApp.querySelector('.atlas-url');if(!i){i=document.createElement('input');i.className='atlas-url';i.readOnly=true;i.setAttribute('aria-label',tr('Link zum Kopieren','Link to copy'));bar.after(i)}i.value=u.href;i.select()}
 };
 const intro=hero.querySelector('div');
 const heading=intro.querySelector('h1'),label=intro.querySelector('.eyebrow'),desc=intro.querySelector('.lead');
 heading.textContent='Riehen';
 label.textContent=tr('Unabhängiger Ortsatlas','Independent local atlas')+'  /  Basel-Stadt';
 desc.textContent=tr('Acht Quartiere zwischen Rhein und Wiesental.','Eight neighbourhoods between the Rhine and Wiese.');
 const numbers=document.createElement('div');numbers.className='atlas-numbers';
 numbers.setAttribute('aria-label',tr('Kennzahlen mit Links zur Auswertung','Key figures with links to the data'));
 if(home){numbers.setAttribute('aria-busy','true');hero.append(numbers)}
 const jump=document.createElement('a');jump.className='visit2200';jump.href='/riehen-2200/?lang='+lang;
 jump.innerHTML=cube+'Riehen 2200 '+arrow;jump.setAttribute('aria-label',tr('Riehen 2200 · Fiktiven 3D-Entwurf öffnen','Riehen 2200 · Open the fictional 3D concept'));
 nav.append(jump);
 const labels={outlook:['Ortsatlas','Atlas'],place:['Mein Quartier','My neighbourhood'],change:['Gemeinde in Zahlen','Local statistics'],future:['Szenarien','Scenarios']};
 nav.querySelectorAll('[data-tab]').forEach(b=>b.querySelector('b').textContent=tr(...labels[b.dataset.tab]));
 if(!home){
  if(tab==='future')topic.insertAdjacentHTML('beforeend',feature());
  addShortcuts(topic);
  return
 }
 function focusLayer(k){
  const btn=hostApp.querySelector('#riehenAtlas')?.shadowRoot?.querySelector('[data-layer="'+k+'"]');
  if(btn){btn.click();btn.focus({preventScroll:true});hostApp.querySelector('#riehenAtlas').scrollIntoView({block:'start'})}
 }
 topic.innerHTML=`<section class="atlas-findings" aria-labelledby="finding-title"><div class="finding-top"><div><p class="eyebrow">${tr('Zeitreihen','Time series')}  /  Riehen</p><h2 id="finding-title">${tr('Was verändert sich?','What has changed?')}</h2></div><div class="finding-choices" role="group" aria-label="${tr('Kennzahl','Indicator')}"></div></div><div class="finding-body" aria-live="polite">${tr('Zeitreihen werden geladen …','Loading time series …')}</div></section>
 ${feature()}
 <section class="council"><div><p class="eyebrow">${tr('Gemeinde Riehen','Municipality of Riehen')}</p><h2>${tr('Was die Gemeinde plant','Local policies and plans')}</h2><p>${tr('Wie lässt sich Wohnraum schaffen und zugleich Grün erhalten? Hier findest du die Ziele der Gemeinde und ihre Massnahmen gegen Hitze.','How can Riehen provide more housing while preserving green space? These municipal documents set out its goals.')}</p></div><div>${sourceLink(planning,tr('Siedlungsentwicklung · Strategie 2024 (PDF)','Housing and development · 2024 strategy (PDF)'))}${sourceLink(concept,tr('Klimakonzept · Hitzeschutz im Siedlungsgebiet','Climate strategy · Reducing heat in built-up areas'))}${sourceLink(facts,tr('Gemeindeporträt · Zahlen und Fakten','Municipal profile · Facts and figures'))}</div></section>
 <details class="forecast"><summary>${tr('Wetterwarnungen für Riehen','Weather warnings for Riehen')}</summary>${warningCard()}</details>`;
 const end=document.createElement('div');end.className='atlas-return';
 end.innerHTML=`<button>↑ ${tr('Zurück zum Ortsatlas','Back to the atlas')}</button><a href="/orbit/?lang=${lang}&ort=riehen">Living Earth ↗</a>`;
 end.querySelector('button').onclick=()=>{nav.querySelector('[data-tab=outlook]').focus({preventScroll:true});window.scrollTo({top:0})};
 hostApp.append(end);
 const warn=topic.querySelector('.forecast');
 const observer=new MutationObserver(()=>{if(!topic.isConnected||warn.querySelector('.warning-item')){warn.open=true;observer.disconnect()}});
 observer.observe(warn,{childList:true,subtree:true});
 reportData().then(report=>{
  if(!topic.isConnected)return;
  const {metrics}=report;
  numbers.innerHTML=metrics.slice(0,3).map(shortcut).join('');
  numbers.removeAttribute('aria-busy');
  const shortLabel=(key,full,short)=>{const node=numbers.querySelector('[data-metric='+key+'] span');node.innerHTML=`<span class="long-name">${full}</span><span class="brief-name">${short}</span>`};
  shortLabel('change',tr('Wohnbevölkerung','Residents'),tr('Bevölkerung','Residents'));
  shortLabel('trees',tr('Baumkronenanteil','Canopy cover'),tr('Baumkronen','Tree cover'));
  shortLabel('climate',tr('Temperatur · Basel-Binningen','Temperature · Basel-Binningen'),'Basel-Binningen');
  numbers.querySelector('[data-metric=climate]').setAttribute('aria-label',tr('Lufttemperatur Basel-Binningen, Zehnjahresmittel im Vergleich zu 1991 bis 2020','Basel-Binningen air temperature, ten-year mean compared with 1991 to 2020')+' · '+metrics[2].val);
  numbers.querySelector('[data-metric=trees]').setAttribute('aria-label',tr('Anteil der Gemeindefläche unter Baumkronen','Share of land under tree canopy')+' · '+metrics[1].val+' · '+metrics[1].time);
  numbers.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   const k=b.dataset.metric;
   if(k==='trees'){year=2024;focusLayer(k)}else{choose(k);topic.querySelector('.atlas-findings').scrollIntoView({block:'start'});topic.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
  });
  const choose=renderFindings(topic,report,focusLayer);
  const sheet=document.createElement('section');sheet.className='atlas-sheet';sheet.innerHTML=sheetText(metrics);hostApp.append(sheet);
  const print=actions.querySelector('#atlas-print');print.disabled=false;print.onclick=()=>window.print();
 }).catch(()=>{if(topic.isConnected){topic.querySelector('.finding-body').textContent=tr('Zeitreihen momentan nicht verfügbar.','Time series unavailable.');numbers.removeAttribute('aria-busy')}});
}
function feature(){
 return `<section class="vision"><div><div class="ink">${cube}${tr('Zukunftsentwurf  /  3D','Imagined future  /  3D')}</div><h2>Riehen 2200</h2><p>${tr('Vom Dorfplatz zu den Gärten auf den Dächern. Erkunde zu Fuss oder im Flug, wie Riehen im Jahr 2200 aussehen könnte.','From the village centre to gardens on the rooftops. Walk or fly through an imagined Riehen in 2200.')}</p><a href="/riehen-2200/?lang=${lang}">${tr('In 3D erkunden','Explore in 3D')} ${arrow}</a><small>${tr('Eine freie Interpretation auf realem Gelände. Kein Vorhaben der Gemeinde.','Artistic concept on real terrain. Independent of municipal plans.')}</small></div><figure><img loading="lazy" src="/riehen-2200/atelier/tram.webp" alt="${tr('Illustration einer möglichen Tramhaltestelle im Jahr 2200','An imagined tram stop in 2200')}"><figcaption>${tr('KI-Illustration','AI illustration')} · <a href="/riehen-2200/${tr('quellen','sources')}.html">${tr('Grundlagen','Sources')}</a></figcaption></figure></section>`;
}
function sheetText(metrics){
 return `<header><span>SEBASTIEN SPIESS  /  ${tr('UNABHÄNGIGER ORTSATLAS','INDEPENDENT LOCAL ATLAS')}</span><b>${tr('Ausdruck','Printed')} · ${stamp(Date.now())}</b></header><h1>Riehen</h1><p>Basel-Stadt · 10.87 km² · 8 ${tr('Quartiere','neighbourhoods')} · 254–486 m ${tr('ü. M.','a.s.l.')} · ${sourceLink(facts,tr('Gemeindeporträt','Municipal profile'))}</p>
 <h2>${tr('Fünf Kennzahlen und ihre Bezugszeiträume','Five indicators and their reference periods')}</h2>
 ${metrics.map(m=>`<article><div><b>${m.tag}</b><strong>${m.val}</strong><small>${m.time||'—'}</small></div><div>${m.val==='—'?tr('Keine vollständigen Daten.','No complete series available.'):m.text}<br>${creditLink(m)} · ${m.src.startsWith('https')?'NBCN · BAS':m.src}</div></article>`).join('')}
 <h2>${tr('Einordnung','How to read these figures')}</h2>
 <p>${tr('Der Baumkataster zählt einzelne Bäume. Für den Flächenanteil wurden die Baumkronen innerhalb der Gemeindegrenze aus Laserscandaten berechnet. Die Temperatur stammt von der regionalen Messstation Basel-Binningen. Ein einzelner Grundwasserpegel beschreibt nur seinen Standort.','The register counts individual trees. Crown coverage is derived from laser scans within the municipal boundary. Air temperature is recorded at the regional Basel-Binningen station. Groundwater levels refer to a single site.')}</p>
 <footer>${tr('Unabhängige Auswertung von Sebastien Spiess. «Riehen 2200» ist ein fiktiver Entwurf.','Independent analysis by Sebastien Spiess. Riehen 2200 is a fictional concept.')}<br>sebastienspiess.ch/regions/riehen/ · ${tr('Kantonale Datensätze','Cantonal datasets')} · data.bs.ch</footer>`;
}
function renderFindings(root,report,focusLayer){
 const {metrics,pop,prev,last,mean,cover}=report;
 const choices=root.querySelector('.finding-choices'),main=root.querySelector('.finding-body');
 const dates=iso=>stamp(iso);
 const gs=data.stations.find(o=>o.id==='0000001026');
 const end=report.water?.end;
 const start=end?new Date(Date.parse(end)-60*864e5).toISOString().slice(0,10):'';
 const level=gs?.series.filter(r=>r.date>=start&&r.date<=end&&r.n===24&&Number.isFinite(r.value))||[];
 const items=[
  ['change',tr('Bevölkerung','Population'),tr('Wie viele Menschen leben in Riehen?','How many people live in Riehen?'),pop.map(r=>[r.datum,r.value]),tr('Personen','residents'),0,tr('Wohnen und Bevölkerung','Housing and population')],
  ['trees',tr('Baumkronen','Tree canopy'),tr('Wie viel Fläche bedecken Baumkronen?','How much land lies under tree crowns?'),cover.map(r=>[String(r.year),r.pct]),'%',2,tr('Zur Kronenkarte','View canopy map')],
  ['climate',tr('Temperatur','Temperature'),tr('Wie warm war es in der Region Basel?','How warm was the Basel region?'),(report.annual||[]).filter(r=>mean&&Number.isFinite(r.value)&&r.year<=mean.to).map(r=>[String(r.year),r.value]),'°C',1,tr('Zur Klimareihe','Climate record')],
  ['water',tr('Grundwasser','Groundwater'),tr('Wie steht das Grundwasser am Brünnlirain?','What is the groundwater level at Brünnlirain?'),level.map(r=>[r.date,r.value]),tr('m ü. M.','m a.s.l.'),3,tr('Alle vier Messstellen','All four stations')]
 ];
 choices.innerHTML=items.map(([k,n])=>`<button data-trend="${k}">${n}</button>`).join('');
 const fmtTime=v=>v.length===4?v:dates(v);
 function choose(k){
  const item=items.find(v=>v[0]===k);
  const [,name,heading,rows,unit,dec,link]=item;
  const chartKey=k;
  const metric=metrics.find(r=>r.key===k);
  choices.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.trend===k));
  const tail=rows.at(-1);
  if(!tail||rows.length<2||metric.val==='—'){main.innerHTML=`<div><h3>${heading}</h3><p>${tr('Für diesen Vergleich fehlen gültige Werte.','Insufficient data for this comparison.')}</p>${creditLink(metric)}</div>`;return}
  const info=k==='change'?tr('Monatsende · Einwohnerregister Riehen','Month end · Riehen population register'):
  k==='water'?tr('Tagesmittel · Brünnlirain, Station 1026','Daily mean · Brünnlirain, site 1026'):
  k==='climate'?tr('Jahresmittel · Basel-Binningen','Annual mean · Basel-Binningen'):tr('Laserscans · Riehen, drei Befliegungen','Laser scans · Riehen, three surveys');
  const desc=k==='trees'?metric.text+' '+tr('Unterschiede zwischen Aufnahmen lassen sich nicht direkt auf Fällungen zurückführen.','Changes between surveys alone do not establish tree loss.'):metric.text;
  main.innerHTML=`<article><h3>${heading}</h3><div class="finding-val">${metric.val}</div><div class="finding-time">${metric.time}</div><p>${desc}</p><button class="finding-go">${link} →</button></article>
  <div class="plot"><div class="plot-legend">${info}</div><output></output><div class="plot-wrap"></div>
  <div class="plot-foot">${creditLink(metric)}<details><summary>${tr('Alle Werte','Data table')}</summary><button type="button" class="atlas-csv">${tr("Als CSV speichern","Save CSV")}</button><div class="table-wrap"><table><thead><tr><th scope="col">${tr('Zeit','Time')}</th><th scope="col">${name} · ${unit}</th></tr></thead><tbody>${rows.slice().reverse().map(([x,v])=>`<tr><td>${fmtTime(x)}</td><td>${fmt(v,dec)}</td></tr>`).join('')}</tbody></table></div></details></div></div>`;
  main.querySelector('button').onclick=()=>{if(k==='trees')focusLayer(k);else{if(k==='water')visitorSelections.set('groundwaterStation',String(data.stations.indexOf(gs)));overviewGo(k)}};
  main.querySelector('.atlas-csv').onclick=()=>{
   const entries=[['Riehen',name],[tr('Einheit','Unit'),unit],[tr('Quelle','Source'),metric.src.startsWith('https:')?metric.src:bs+metric.src+'/'],[tr('Reihe','Series'),info],[tr('Zeit','Time'),name+' ('+unit+')'],...rows.map(([day,v])=>[day.slice(0,10),v])];
   exportDownload(exportCSV(entries),'riehen-'+chartKey+'.csv','text/csv;charset=utf-8');
  };
  plot(main.querySelector('.plot'),rows,name,unit,dec,fmtTime,k);
 }
 choices.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.trend));
 choose(prev&&last?'change':cover.length?'trees':'climate');
 return choose;
}
function plot(box,rows,name,unit,dec,format,key){
 const values=rows.map(r=>r[1]);
 const dates=rows.map(([d])=>d.length===4?Number(d):Date.parse(d));
 const v0=Math.min(...values),v1=Math.max(...values);
 const round=key==='change'?100:key==='water'?0.05:1;
 const lo=key==='trees'?0:Math.floor(v0/round)*round,hi=Math.max(lo+round,key==='trees'?Math.ceil(v1/10)*10:Math.ceil(v1/round)*round);
 const narrow=box.clientWidth<480,W=narrow?365:640,H=narrow?218:226,L=narrow?63:78,R=W-18,B=H-30;
 const x=i=>L+(R-L)*(dates[i]-dates[0])/(dates.at(-1)-dates[0]||1);
 const y=v=>16+(B-16)*(hi-v)/(hi-lo);
 const gap=i=>i>0&&(dates[i]-dates[i-1]>(key==='water'?864e5:key==='change'?32*864e5:1));
 const points=rows.map((r,i)=>[x(i),y(r[1])]);
 const path=points.map(([a,b],i)=>(i&&!gap(i)?'L':'M')+a.toFixed(2)+','+b.toFixed(2)).join(' ');
 const wrap=box.querySelector('.plot-wrap');
 const ticks=[0,.5,1];
 const label=(i)=>format(rows[i][0]);
 const subtitle=name+' · '+label(0)+' – '+label(rows.length-1)+' · '+unit;
 wrap.innerHTML=`<svg class="atlas-line" role="img" aria-label="${subtitle}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
 <title>${subtitle}</title>
 ${ticks.map(f=>{const v=lo+(hi-lo)*f;return `<path d="M${L} ${y(v)}H${R}" stroke="#3b5d69" stroke-dasharray="3 5"/><text font-size="14" text-anchor="end" fill="#c4d6df" x="${L-9}" y="${y(v)+5}">${fmt(v,key==='water'?3:2)}</text>`}).join('')}
 ${key==='trees'?points.map(([a,b])=>`<path d="M${a} ${B} V${b}" stroke="#79ceb9" stroke-width="13"/><circle cx="${a}" cy="${b}" r="5" fill="#acf5d7"/>`).join(''):`<path d="${path}" fill="none" stroke="#86edcf" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"/>`}
 ${[0,rows.length-1].map((i,j)=>`<text fill="#c4d6df" text-anchor="${j?'end':'start'}" x="${x(i)}" y="${H-6}" font-size="14">${label(i)}</text>`).join('')}
 <path class="hair" stroke="#f3c27f" stroke-width="1.2"/><circle class="pin" r="6" fill="#ffdc9a" stroke="#081823" stroke-width="2"/>
 </svg><input aria-label="${tr('Zeitpunkt wählen','Choose a date')} · ${name}" type="range" min="0" max="${rows.length-1}" value="${rows.length-1}">`;
 const slider=wrap.querySelector('input');
 function pick(i){
  const [a,b]=points[i];wrap.querySelector('.hair').setAttribute('d',`M${a} 12V${B}`);
  const pin=wrap.querySelector('.pin');pin.setAttribute('cx',a);pin.setAttribute('cy',b);
  const value=label(i)+'  ·  '+fmt(values[i],dec)+' '+unit;
  box.querySelector('output').textContent=value;slider.value=i;slider.setAttribute('aria-valuetext',value);
 }
 slider.oninput=()=>pick(+slider.value);
 const svg=wrap.querySelector('svg');
 function inspect(e){const r=svg.getBoundingClientRect(),a=W*(e.clientX-r.left)/r.width;
  pick(points.reduce((best,p,i)=>Math.abs(p[0]-a)<Math.abs(points[best][0]-a)?i:best,0))}
 svg.onpointerdown=inspect;svg.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)inspect(e)};
 pick(rows.length-1);
}
function page(){
 const topic=hostApp.querySelector('#topic'), hero=hostApp.querySelector('.hero');
 if(!topic||!hero||topic.dataset.fieldReady)return;
 topic.dataset.fieldReady='1';
 if(active){active();active=null}
 syncAtlas();
 requestAnimationFrame(syncAtlas);
 const nav=hostApp.querySelector('#explore');
 for(const name of ['de','en']){
 const btn=hostApp.querySelector('#'+name);
 if(btn){btn.setAttribute('aria-label',name==='de'?'Deutsch':'English');btn.dataset.label=name.toUpperCase()}
 }
 const names={green:['Bäume','Trees'],water:['Grundwasser','Groundwater'],quality:['Wasserqualität','Water quality'],below:['Pegel im Vergleich','Water level trends'],heat:['Wärmeversorgung','Heat supply'],air:['Luft','Air'],climate:['Klima','Climate'],risks:['Naturgefahren','Natural hazards']};
 const more=document.createElement('select');
 more.id='atlasTopics';
 more.setAttribute('aria-label',tr('Weitere Themen wählen','Choose another topic'));
 more.innerHTML=`<option value="">${tr('Fachthemen','More topics')}</option>`+Object.entries(names).map(([id,n])=>`<option value="${id}">${tr(...n)}</option>`).join('');
 more.value=names[tab]?tab:'';
 more.onchange=()=>{if(more.value){overviewGo(more.value);hostApp.querySelector('#atlasTopics')?.focus({preventScroll:true})}};
 nav.append(more);
 makeFront(hero,nav,topic);
 function polish(){
  if(!hostApp.querySelector('#orbitRiehen')){
   const link=document.createElement('a');
   link.id='orbitRiehen';link.href='/orbit/?lang='+lang+'&ort=riehen';
   link.innerHTML=glyph('M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M5 11C-8 25 23 11 23 6Q23 3 17 5')+' Living Earth <span aria-hidden="true">↗</span>';
   const toolbar=hostApp.querySelector('.toolbar');
   toolbar?.insertBefore(link,toolbar.querySelector('.language'));
  }
  const back=hostApp.querySelector('.toolbar a[href="/regions/"]');
  if(back&&back.textContent!==tr('← Regionen','← Regions'))back.textContent=tr('← Regionen','← Regions');

  const guide=hostApp.querySelector('details.ss-dashboard-guide');
  if(guide&&guide.closest('.hero')){
   guide.dataset.atlas='1';
   guide.querySelector('summary').textContent=tr('So funktioniert der Atlas','Using the atlas');
   const sources=hostApp.querySelector('.status');
   if(sources) sources.before(guide);
   const intro=guide.querySelector('p');
   if(intro)intro.textContent=tr('Wähle im Ortsatlas eine Karte aus. Die Quellen stehen direkt darunter. Unter «Mein Quartier» kannst du einen Ort wählen und nach Bäumen, Lärm oder Hitze suchen.','Choose an atlas map and open the sources below it. In “My neighbourhood”, select a location to explore trees, noise and heat.')
  }
  const bar=hostApp.querySelector('.ux-jump');
  if(bar&&bar.previousElementSibling===nav)hostApp.append(bar)
 }
 polish();
 const observer=new MutationObserver(()=>{polish();if(hostApp.querySelector('details.ss-dashboard-guide')&&hostApp.querySelector('.ux-jump'))observer.disconnect()});
 observer.observe(hero,{childList:true,subtree:true});observer.observe(hostApp,{childList:true});
 
 
 if(tab!=='outlook')return;
 const mount=document.createElement('section');
 mount.id='riehenAtlas';mount.setAttribute('aria-label',tr('Interaktiver Ortsatlas','Interactive local atlas'));
 topic.before(mount);
 const shadow=mount.attachShadow({mode:'open'});
 const names5=[tr('Luftbilder','Aerial views'),tr('Baum&shy;kronen','Tree canopy'),tr('Hitze & Grün','Heat & plants'),tr('Wiese','Wiese'),tr('3D-Relief','3D terrain')];
 shadow.innerHTML=`<link rel="stylesheet" href="field-atlas/map.css?v=8277364f8a20"><div class="frame" style="visibility:hidden"><div class="layers" role="group" aria-label="${tr('Ansicht wählen','Select view')}">${layers.map((k,i)=>`<button data-layer="${k}" aria-pressed="${chosen===k}">${glyph(icons[i])}${names5[i]}</button>`).join('')}</div><div class="content"></div><div class="sr" role="status"></div></div>`;
 const $=s=>shadow.querySelector(s), all=s=>[...shadow.querySelectorAll(s)];
 const content=$('.content');
 let dispose=()=>{}, serial=0, zoom=1, offset=[0,0];
 active=()=>{serial++;dispose()};
 function switchTo(key){
  chosen=key;zoom=1;offset=[0,0];
  syncAtlas();
  all('[data-layer]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.layer===key));
  view()
 }
 all('[data-layer]').forEach(el=>el.onclick=()=>switchTo(el.dataset.layer));
 function present(kicker,title,desc,stats,controls,note,sources,method,related){
  content.innerHTML=`<div class="stage"></div><div class="side"><div class="kicker">${kicker}</div><h2>${title}</h2><p>${desc}</p>${stats?`<div class="stats">${stats}</div>`:''}<div class="controls">${controls}</div><div class="note">${note}</div>${related?`<button class="related">${related[1]} <span>→</span></button>`:''}</div><details class="meta"><summary>${tr('Quellen und Methode','Sources and method')}</summary><p>${method}</p><div class="sources">${sources}</div></details>`;
  if(related)$('.related').onclick=()=>overviewGo(related[0]);
  $('.sr').textContent=title.replaceAll(/<[^>]+>/g,'');
 }
 const stat=(label,val)=>`<div><strong>${val}</strong><small>${label}</small></div>`;
 const choice=(k,label,on)=>`<button data-pick="${k}" aria-pressed="${on}">${label}</button>`;
 function pick(fn){
  all('[data-pick]').forEach(b=>b.onclick=async()=>{const key=b.dataset.pick;fn(key);syncAtlas();await view();$(`[data-pick="${key}"]`)?.focus({preventScroll:true})})
 }
 const ramp=(css,a,b)=>`<div class="ramp" style="background:linear-gradient(90deg,${css})"></div><div class="ends"><span>${a}</span><span>${b}</span></div>`;
 async function view(){
  const idx=++serial,stale=()=>idx!==serial||!mount.isConnected;
  dispose();dispose=()=>{};
  content.setAttribute('aria-busy','true');
  try{
   if(chosen==='wiese'){
    await observeGauge(stale);return
   }
   if(chosen==='relief'){
    const [mesh,photo]=await Promise.all([resource('mesh.json'),resource('now.webp',true)]);if(stale())return;
    const z=mesh.z.filter(z=>z>0);
    present('swissALTI3D   /   2025',tr('Vom Tal zum Hang','From valley to hillside'),tr('Drehe das Geländemodell und folge dem Wiesental. Die hellen Baukörper zeigen eine Auswahl grösserer Gebäude.','Rotate the terrain to follow the Wiese valley. Light blocks mark a selection of larger buildings.'),stat(tr('Höhen im Raster · m ü. M.','Sampled elevations · m a.s.l.'),Math.round(Math.min(...z)/10)+'–'+Math.round(Math.max(...z)/10))+stat(tr('Gebäudemodelle','Building models'),fmt(mesh.models.length)),`<button id="model" aria-pressed="true">${tr('Gebäude','Buildings')}</button><button id="scale" aria-pressed="true">${tr('Höhen','Heights')} ×2</button>`,tr('Ziehen zum Drehen. Die Höhen sind zur besseren Orientierung doppelt dargestellt.','Drag to rotate. Heights are doubled to make the terrain easier to read.'),credit()+sourceLink(sw+'hoehenmodell-swissalti3d','swissALTI3D')+sourceLink(sw+'landschaftsmodell-swissbuildings3d-citygml-20240814','swissBUILDINGS3D 3.0')+edge(),tr('Gelände von 2025, auf 24 m ausgedünnt. Pro 145-m-Feld ist höchstens ein grösserer Dachumriss aus den Modellen von 2021 und 2024 vereinfacht dargestellt. Die Gebäudehöhen sind angenähert.','2025 terrain sampled every 24 m. Each 145 m grid cell shows at most one large roof outline from the 2021 and 2024 models. Building heights are approximate.'),['place',tr('Wohnumfeld erkunden','Explore your neighbourhood')]);
    relief(mesh,photo);return
   }
   const [s,now,extra]=await Promise.all([resource('../satellite/satellite.json'),resource('now.webp',true),chosen==='history'?resource('then.webp',true):chosen==='trees'?resource('cover.json'):null]);
   if(stale())return;
   if(chosen==='history'){
    present(tr('Luftbilder   /   swisstopo','Aerial photos   /   swisstopo'),tr('Riehen im Wandel','A changing Riehen'),tr('Wo sind seit 1946 neue Häuser und Strassen entstanden? Ziehe die Linie über die Karte oder wähle einen Ort.','Where have new homes and streets appeared since 1946? Drag the divider across the map or choose a place.'),'',`<div class="compare">${choice(100,'1946',split===100)}${choice(50,tr('Vergleich','Compare'),split>0&&split<100)}${choice(0,tr('Neuere Aufnahme','Recent image'),split===0)}</div>`,tr('Die helle Umrandung zeigt die heutige Gemeindegrenze. Das Aufnahmedatum des neueren Luftbilds kann je nach Ausschnitt variieren.','The bright outline marks the current municipal boundary. The date of the newer image can vary across the map.'),credit()+sourceLink(sw+'orthobilder-swissimage-hist-1946','SWISSIMAGE HIST 1946')+edge(),tr('Zwei entzerrte Luftbilder im selben Kartenausschnitt. Abruf des neueren Mosaiks im Dezember 2026. Schatten, Jahreszeit und Bildqualität beeinflussen den Vergleich.','Both orthophotos show the same area. The newer mosaic was retrieved in December 2026. Shadows, season and image quality affect the comparison.'),['change',tr('Zur Gemeindestatistik','Explore local statistics')]);
    mapPanel(s,now,extra);
   }else if(chosen==='trees'){
    const pic=await resource('c'+year+'.png',true);if(stale())return;
    const r=extra.find(q=>q.year===year);
    present('LiDAR   /   '+year,tr('Unter Baumkronen','Beneath the canopy'),tr('Wie viel Fläche bedecken die Baumkronen in Riehen? Die Karte zeigt auch Wald und private Gärten.','How much of Riehen is covered by tree crowns? The map includes forests and private gardens.'),stat(tr('Flächenanteil','Canopy cover'),fmt(r.pct,1)+' %')+stat(tr('Kronenfläche','Crown area'),fmt(r.ha,1)+' ha'),extra.map(q=>choice(q.year,q.year,q.year===year)).join(''),ramp('#142836,#147975,#63e4b4,#e5ffad','0 %','100 %')+tr('Anteil je 10 × 10 m. Die Aufnahmen der drei Jahre sind Momentbilder.','Coverage per 10 × 10 m cell. Each survey captures a single point in time.'),sourceLink(bs+'100357/','Stadtgärtnerei Basel-Stadt · LiDAR')+sourceLink('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+edge()+credit(),tr('Eigene Auswertung der drei kantonalen Kronenraster mit 50 cm Auflösung. Gezählt werden bedeckte Pixel innerhalb derselben Gemeindegrenze. Die Prozentwerte beziehen sich auf die ausgewertete Fläche. Abweichungen zwischen den Flügen allein belegen keine Fällungen.','Calculated from three cantonal canopy rasters at 50 cm resolution. Covered pixels are counted within the same municipal boundary. Percentages refer to the area analysed. Differences between flights alone cannot establish tree loss.'),['green',tr('Baumarten und Standorte','Tree species and locations')]);
    pick(k=>year=+k);
    const comparison=document.createElement('a');
    comparison.href='baumkronen/?lang='+tr('de','en');
    comparison.textContent=tr('Zwei Jahre vergleichen →','Compare two years →');
    comparison.style.cssText='display:inline-flex;min-height:44px;align-items:center;font-weight:650;line-height:1.35;text-underline-offset:4px';
    comparison.className='compare-crowns';$('.controls').after(comparison);mapPanel(s,now,pic);
   }else{
    const rows=s.vegetation.filter(x=>x.accepted&&x.coverage>=.9&&Number.isFinite(x.mean_ndvi)&&x.map);
    const nd=rows.find(x=>x.year===green), row=nd||s.heat;
    if(!/^[a-z0-9-]+\.png$/.test(row.map))throw Error('Raster');
    if(!nd&&green){green=0;syncAtlas()}
    const pic=await resource('../satellite/'+row.map,true);if(stale())return;
    const heat=row.statistics;
    const hdate=nd?'08 / '+nd.year:new Date(row.date+'T12:00:00Z').toLocaleDateString(tr('de-CH','en-GB'),{dateStyle:'medium'});
    present((nd?'Sentinel-2':'Landsat')+'   /   '+hdate,nd?tr('Grün im August','August greenery'):tr('Wo wird es heiss?','Where is it hottest?'),nd?tr('Der Vegetationsindex NDVI zeigt, wie stark Pflanzen das Licht reflektieren. Hohe Werte weisen meist auf dichtes Grün hin.','The NDVI vegetation index uses light reflected by plants. High values often indicate dense vegetation.'):tr('Die Karte zeigt die Temperatur der Oberfläche beim Satellitenüberflug. Sie kann deutlich von der Lufttemperatur abweichen.','The satellite measured surface temperature as it passed overhead. Air temperature can differ considerably.'),nd?stat(tr('NDVI · Mittel','Mean NDVI'),fmt(nd.mean_ndvi,3))+stat(tr('Abdeckung','Coverage'),fmt(nd.coverage*100,1)+' %'):stat(tr('Median','Median'),fmt(heat.celsius_p50,1)+' °C')+stat(tr('Unsicherheit · Median','Median uncertainty'),fmt(heat.uncertainty_p50,1)+' °C'),choice(0,tr('Hitze','Heat'),!nd)+rows.map(x=>choice(x.year,tr('Grün ','Green ')+x.year,nd===x)).join(''),nd?ramp('#a08257,#c6c581,#84b467,#2d734c,#144636',tr('Wenig Grün','Sparse'),tr('Viel Grün','Dense')):ramp('#408ac8,#f5e7ae,#ce3927','20 °C','45 °C'),sourceLink('https://dataspace.copernicus.eu/explore-data/data-collections/sentinel-data/sentinel-2','Copernicus Sentinel-2')+sourceLink('https://www.usgs.gov/landsat-missions/landsat-collection-2-surface-temperature','USGS Landsat')+edge()+credit(),tr('Bearbeitete Copernicus-Sentinel-Daten. Nur Augustreihen mit mindestens zwei Tagen und 90 % Flächenabdeckung. Für 2020, 2021 und 2023 ist die Abdeckung zu gering. NDVI im 20-m-Raster, Temperaturstatistik im 100-m-Raster. Ungültige Stellen bleiben transparent. Die Aufnahmen sind zeitlich verschieden und belegen keine Ursache.','Contains modified Copernicus Sentinel data. August series require at least two days and 90% coverage. Coverage was insufficient in 2020, 2021 and 2023. NDVI uses a 20 m grid and temperature statistics a 100 m grid. Invalid cells are transparent. Observations differ in time and cannot establish causality.'),['future',tr('Hitzeszenarien ansehen','Explore heat scenarios')]);
    pick(k=>green=+k);mapPanel(s,now,pic)
   }
  }catch(err){
   if(stale())return;
   console.warn('Riehen atlas',err);
   content.innerHTML=`<div class="failed">${tr('Diese Ansicht lässt sich gerade nicht laden. Die anderen Themen bleiben verfügbar.','This view could not load. Other topics are still available.')} <button>${tr('Erneut versuchen','Retry')}</button></div>`;
   $('.failed button').onclick=view
  }finally{if(!stale())content.removeAttribute('aria-busy')}
 }
 view();
 function mapPanel(s,now,extra){
 const stage=$('.stage'),hist=chosen==='history', trees=chosen==='trees';
 const title=hist?tr('Luftbilder von 1946 und aus dem neueren Mosaik','1946 and more recent aerial imagery'):trees?tr('Kronenbedeckung ','Canopy cover ')+year:green?'NDVI · '+green:tr('Oberflächentemperatur','Surface temperature');
 stage.innerHTML=`<canvas role="img" aria-label="${title}"></canvas>${hist?`<div class="marker early">1946</div><div class="marker late">${tr('Neuere Aufnahme','Recent image')}</div><div class="rule"><b>‹ ›</b></div><input type="range" aria-label="${tr('Anteil des Bildes von 1946','Share of 1946 image')}" min="0" max="100" value="${split}">`:''}<div class="tools"><button data-n="1.4" aria-label="${tr('Vergrössern','Zoom in')}">+</button><button data-n="0.7142857" aria-label="${tr('Verkleinern','Zoom out')}">−</button><button data-n="0" aria-label="${tr('Zurücksetzen','Reset view')}">⌖</button></div><span class="north">N</span><div class="caption"><span class="meter">500 m</span><span>© swisstopo${trees?' · Basel-Stadt':hist?'':green?' · Copernicus':' · USGS'}</span></div>`;
 const canvas=$('canvas'),c=canvas.getContext('2d'),rect=new Path2D(), project=([a,b])=>[256*((a+180)/360*16384-8538),256*((1-Math.asinh(Math.tan(b*Math.PI/180))/Math.PI)*8192-5722)];
 s.boundary.coordinates[0].forEach((pair,i)=>i?rect.lineTo(...project(pair)):rect.moveTo(...project(pair)));rect.closePath();
 const outside=new Path2D();outside.rect(-2000,-2000,6000,6000);outside.addPath(rect);
 if(trees){
  const temp=document.createElement('canvas');temp.width=1280;temp.height=1024;
  const tc=temp.getContext('2d');tc.drawImage(extra,0,0);const im=tc.getImageData(0,0,1280,1024),d=im.data;
  const lut=[[20,40,54],[20,121,117],[99,228,180],[229,255,173]];
  for(let j=0;j<d.length;j+=4){const v=d[j];if(v>100){d[j+3]=0;continue}
   const i=Math.min(2,Math.floor(v*.03)),a=v*.03-i;for(let q=0;q<3;q++)d[j+q]=lut[i][q]*(1-a)+lut[i+1][q]*a;
   d[j+3]=v===0?128:228
  }
  tc.putImageData(im,0,0);extra=temp
 }
 let frame=0,scale=1;
 function draw(){
  frame=0;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const k=Math.min(devicePixelRatio||1,2,1750/w);
  if(canvas.width!==Math.round(w*k)||canvas.height!==Math.round(h*k)){canvas.width=Math.round(w*k);canvas.height=Math.round(h*k)}
  scale=Math.min(w/922,h/767)*zoom;
  offset[0]=Math.max(-404*(zoom-1)/zoom,Math.min(404*(zoom-1)/zoom,offset[0]));
  offset[1]=Math.max(-340*(zoom-1)/zoom,Math.min(340*(zoom-1)/zoom,offset[1]));
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,w,h);
  c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-638+offset[0],-444+offset[1]);
  c.drawImage(now,0,0);
  if(hist){
   c.save();c.clip(rect);c.beginPath();c.rect(0,0,638-offset[0]+(split/100-.5)*w/scale,1024);c.clip();c.drawImage(extra,0,0);c.restore();
   $('.rule').style.left=split+'%';$('.rule').hidden=split===0||split===100;
   $('.early').hidden=split<26;$('.late').hidden=split>74;
   const slider=$('input');slider.value=split;slider.setAttribute('aria-valuetext',`${split}% · 1946`);
   all('[data-pick]').forEach(el=>el.setAttribute('aria-pressed',split>0&&split<100?el.dataset.pick==='50':+el.dataset.pick===split))
  }else{
   c.save();c.clip(rect);c.fillStyle='#06182370';c.fillRect(0,0,1280,1024);
   if(trees)c.drawImage(extra,0,0);
   else{const [lo,la,hi,ha]=s.extent,[x,y]=project([lo,ha]),[u,v]=project([hi,la]);c.globalAlpha=.94;c.drawImage(extra,x,y,u-x,v-y)}
   c.restore()
  }
  c.fillStyle=hist?'rgba(3,19,30,.70)':'rgba(3,19,30,.76)';c.fill(outside,'evenodd');
  c.strokeStyle='#062b35d0';c.lineWidth=3.2/scale;c.stroke(rect);c.strokeStyle='#abffe8';c.lineWidth=1.5/scale;c.stroke(rect);c.restore();
  const meters=zoom>1.6?250:500;
  $('.meter').style.width=(meters/6.445*scale)+'px';$('.meter').textContent=meters+' m';
  stage.classList.toggle('zoomed',zoom>1);
 }
 const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)};
 const ro=new ResizeObserver(queue);ro.observe(stage);dispose=()=>{ro.disconnect();cancelAnimationFrame(frame)};
 if(hist){
  $('input').oninput=e=>{split=+e.target.value;syncAtlas();queue()};
  all('[data-pick]').forEach(b=>b.onclick=()=>{split=+b.dataset.pick;$('input').value=split;syncAtlas();queue()})
 }
 all('[data-n]').forEach(b=>b.onclick=()=>{const n=+b.dataset.n;zoom=n?Math.min(3.8,Math.max(1,zoom*n)):1;if(!n||zoom===1){offset=[0,0];if(!n)split=50;landmark='';const loc=$('.nearby select');if(loc)loc.value='';syncAtlas()}queue()});
  // Derive locations from the inventory. Use the closest tree to each group's centroid.
 if(hist||trees||chosen==='heat'){
  const places=[['Dorfkirche (Kirchplatz)',tr('Dorfkirche','Village church')],['Schulhaus Niederholz','Niederholz'],['Sarasinpark','Sarasinpark']].map(([street,name],index)=>{
   const points=data.trees.filter(t=>t.ba_strasse===street).map(t=>t.geo_point_2d).filter(p=>Number.isFinite(p?.lon)&&Number.isFinite(p?.lat)).map(p=>project([p.lon,p.lat]));
   if(!points.length)return;
   const avg=i=>points.reduce((s,p)=>s+p[i],0)/points.length;
   const a=avg(0),b=avg(1),dist=p=>Math.hypot(p[0]-a,p[1]-b);
   const point=points.reduce((best,p)=>dist(p)<dist(best)?p:best);
   return {name,point,id:locations[index]};
  }).filter(Boolean);
  if(places.length){
   const local=document.createElement('div');local.className='nearby';
   local.innerHTML=`<label>${tr('Kartenausschnitt','Map area')}<select><option value="">${tr('Ganz Riehen','All of Riehen')}</option>${places.map((p,i)=>`<option value="${i}">${p.name}</option>`).join('')}</select></label>`;
   $('.side').insertBefore(local,$('.related'));
   const locator=local.querySelector('select');
   function locate(user){
    const place=locator.value===''?null:places[Number(locator.value)];
    zoom=place?2.55:1;
    offset=place?[638-place.point[0],444-place.point[1]]:[0,0];
    landmark=place?.id||'';
    if(hist&&user)split=50;
    syncAtlas();
    queue();
    if(user&&matchMedia('(max-width:930px)').matches)stage.scrollIntoView({block:'center'});
   };
   locator.onchange=()=>locate(true);
   if(landmark){
    const wanted=places.findIndex(o=>o.id===landmark);
    locator.value=wanted<0?'':String(wanted);
    if(zoom===1)locate(false);
   }
   
   $('.meta p').append(document.createTextNode(tr(' Die Ausschnitte orientieren sich an den Baumstandorten im kantonalen Kataster.',' Close-up views use tree locations from the cantonal inventory.')));
   $('.meta .sources').insertAdjacentHTML('beforeend',sourceLink(bs+'100052/',tr('Baumkataster','Tree inventory')));
  }
 }

 const drag=hist?$('input'):canvas;
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label',title+' · '+tr('Bei Vergrösserung mit Pfeiltasten verschieben','When zoomed, use arrows to pan'));
 canvas.onkeydown=e=>{if(zoom<=1||!e.key.startsWith('Arrow'))return;e.preventDefault();const q=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);if(landmark){landmark='';const loc=$('.nearby select');if(loc)loc.value='';syncAtlas()}offset[q%2]+=q<2?-60:60;queue()};
 let start=null;
 drag.onpointerdown=e=>{
  if(zoom<=1||hist&&Math.abs(e.clientX-stage.getBoundingClientRect().left-stage.clientWidth*split/100)<24)return;
  e.preventDefault();drag.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,...offset]
 };
 drag.onpointermove=e=>{if(start){if(landmark){landmark='';const loc=$('.nearby select');if(loc)loc.value='';syncAtlas()}offset=[start[2]+(e.clientX-start[0])/scale,start[3]+(e.clientY-start[1])/scale];queue()}};
 drag.onlostpointercapture=drag.onpointerup=drag.onpointercancel=()=>start=null;
 draw()
}
function observeGauge(stale){
  let last=null,task=0,inFlight=false,stopped=false;
  const checkAge=()=>{
   if(!last||stopped||stale())return;
   const old=Date.now()-Date.parse(last.observed)>=7200000;
   const msg=$('.gauge-state');
   if(!msg)return;
   msg.classList.toggle('late',old);
   msg.textContent=old?tr('Messwert über zwei Stunden alt. Letzter gültiger Stand.','Reading over two hours old. Last valid observation shown.'):tr('Stündlicher Abruf · vorläufige Messung','Hourly checks · provisional reading')
  };
  async function refresh(){
   if(stopped||stale()||inFlight)return;
   inFlight=true;
   try{
    const r=await fetch(new URL('feed/gauge.json',files),{cache:'no-cache',signal:AbortSignal.timeout(10000)});
    if(!r.ok)throw Error('Gauge HTTP '+r.status);
    const d=await r.json();
    if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(d.stamp)||!/^\d{4}–\d{4}$/.test(d.years)||!Number.isFinite(Date.parse(d.observed))||!Number.isFinite(Date.parse(d.checked))||d.url!=='https://www.hydrodaten.admin.ch/de/seen-und-fluesse/stationen-und-daten/2199'||!['low','high','normal','current'].every(k=>Array.isArray(d[k])&&d[k].length===(k==='normal'?12:2)&&d[k].every(Number.isFinite)))throw Error('Invalid gauge');
    if(stale()||stopped)return;
    if(!last||Date.parse(d.observed)>=Date.parse(last.observed)&&d.checked!==last.checked){
     const selected=$('[data-month][aria-pressed=true]')?.dataset.month;
     const open=$('.meta')?.open;
     const target=shadow.activeElement;
     const focus=target?.dataset.month!=null?`[data-month="${target.dataset.month}"]`:target?.matches('.related,summary')?target.localName==='summary'?'summary':'.related':null;
     last=d;waterView(d);
     if(selected!=null)$(`[data-month="${selected}"]`)?.click();
     if(open)$('.meta').open=true;
     if(focus)$(focus)?.focus({preventScroll:true})
    }
    checkAge()
   }catch(err){
    if(stopped||stale())return;
    if(!last)throw err;
    const msg=$('.gauge-state');
    if(msg){msg.textContent=tr('Aktualisierung fehlgeschlagen. Letzter gültiger Stand.','Update unavailable. Last valid observation shown.');msg.classList.add('late')}
   }finally{inFlight=false}
  }
  const resume=()=>{if(!document.hidden)refresh()};
  dispose=()=>{stopped=true;clearInterval(task);document.removeEventListener('visibilitychange',resume)};
  return refresh().then(()=>{if(!stopped&&!stale()){
   task=setInterval(resume,10*60*1000);
   document.addEventListener('visibilitychange',resume)
  }})
}
function waterView(d){
 const m=+d.stamp.slice(5,7)-1, stamp=new Intl.DateTimeFormat(tr('de-CH','en-GB'),{dateStyle:'medium',timeZone:'Europe/Zurich'}).format(new Date(d.observed))+' · '+d.stamp.slice(11);
 const month=(i,style='long')=>new Date(2000,i,1).toLocaleString(tr('de-CH','en-GB'),{month:style});
 const range=(i,u)=>fmt(d.low[i],2)+' – '+fmt(d.high[i],2)+' '+u;
 const alt=tr('m ü. M.','m a.s.l.');
 present(tr('BAFU   /   Station 2199','FOEN   /   Station 2199'),tr('Die Wiese in Basel','The Wiese in Basel'),tr('Die Messstation liegt flussabwärts von Riehen. Der Pegel gibt die Höhe des Wasserspiegels über Meer an.','The gauge sits downstream from Riehen. Water level is measured relative to sea level.'),stat(tr('Abfluss','Discharge'),fmt(d.current[0],2)+' m³/s')+stat(tr('Pegel · ','Level · ')+alt,fmt(d.current[1],2)+' m'),`<div class="dated">${tr('Messung','Reading')} · ${stamp} ${tr('Schweizer Zeit','Swiss time')}</div><div class="gauge-state" role="status"></div>`,tr('Für aktuelle Warnungen siehe die amtliche Stationsseite.','Consult the official station page for current warnings.'),sourceLink(d.url,tr('BAFU','FOEN')+' · Wiese – Basel 2199'),tr('BAFU · Letzter Abruf am ','FOEN · Last checked ')+new Date(d.checked).toLocaleString(tr('de-CH','en-GB'),{timeZone:'Europe/Zurich',dateStyle:'medium',timeStyle:'short'})+' (CH). '+tr('Die Spanne bezieht sich auf die 24 Stunden vor der Messung. Die Balken zeigen mehrjährige Mittel je Kalendermonat. Ein einzelner Messwert ist nur bedingt mit einem Monatsmittel vergleichbar.','The range covers the 24 hours preceding this reading. Bars represent long-term averages by calendar month. An instantaneous measurement has limited comparability with monthly means.'),['water',tr('Grundwasser in Riehen','Groundwater in Riehen')]);
 const stage=$('.stage');stage.classList.add('river');
 stage.innerHTML=`<div class="riverChart"><div class="kicker">${tr('Mittlerer Abfluss','Mean discharge')}   /   ${d.years}</div><div class="read" aria-live="polite"></div><div class="bars">${d.normal.map((v,i)=>`<button aria-label="${month(i)} · ${fmt(v,2)} m³/s" data-month="${i}"><i style="height:${v/Math.max(20,...d.normal)*100}%"></i><span>${month(i,'short').slice(0,3)}</span></button>`).join('')}</div><div class="range"><strong>${tr('Spanne der letzten 24 h bis zur Messung','24 h range up to observation')}</strong><div>${tr('Abfluss','Discharge')} <b>${range(0,'m³/s')}</b></div><div>${tr('Pegel','Level')} <b>${range(1,alt)}</b></div></div></div>`;
 function choose(i){$('.read').textContent=month(i)+'  ·  '+fmt(d.normal[i],2)+' m³/s';all('[data-month]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.month===i))}
 all('[data-month]').forEach(b=>b.onclick=b.onfocus=()=>choose(+b.dataset.month));choose(m)
}
function relief(m,pic){
 const stage=$('.stage');stage.classList.add('land');
 const {w,h,z,step,corners}=m;
 let done=false,clean=()=>{};
 dispose=()=>{done=true;clean()};
 function fallback(){
  if(done)return;
  clean();clean=()=>{};
  stage.innerHTML=`<canvas width="${w}" height="${h}" role="img" aria-label="${tr('Höhenkarte Riehen','Riehen elevation map')}"></canvas><div class="caption"><span>2D · © swisstopo</span><span>254 – 486 m</span></div>`;
  stage.classList.add('fallback');
  const c=$('canvas').getContext('2d');
  z.forEach((e,k)=>{if(e){let f=(e-2500)/2400;c.fillStyle=`hsl(${192-f*149} 48% ${22+f*58}%)`;c.fillRect(k%w,Math.floor(k/w),1,1)}});
  $('.side p').textContent=tr('Auf diesem Gerät zeigen wir das Relief als Höhenkarte. Dunkle Flächen liegen im Tal, helle auf den Hügeln.','On this device the terrain is shown as an elevation map. Dark areas mark the valley, light areas the hills.');
  $('.controls').innerHTML='';$('.stats').lastElementChild.remove();$('.note').innerHTML=ramp('#205660,#53ac68,#e3d9a1','254 m','486 m');
 }
 stage.innerHTML=`<canvas role="img" aria-label="${tr('Geländemodell Riehen','Riehen terrain model')}"></canvas><div class="tools">${[['left','↶',tr('Links drehen','Rotate left')],['right','↷',tr('Rechts drehen','Rotate right')],['up','↑',tr('Steiler','Higher angle')],['down','↓',tr('Flacher','Lower angle')],['in','+',tr('Vergrössern','Zoom in')],['out','−',tr('Verkleinern','Zoom out')],['reset','⌖',tr('Zurücksetzen','Reset view')]].map(([id,icon,name])=>`<button aria-label="${name}" title="${name}" data-cam="${id}">${icon}</button>`).join('')}</div><div class="caption"><span>© swisstopo</span><span>LV95 · 24 m</span></div>`;
 const canvas=$('canvas');
 if(!window.WebGL2RenderingContext||!canvas.getContext('webgl2',{antialias:true,alpha:true}))return fallback();
 import('/assets/three-alpine-64906ac78a36.js').then(T=>{
  if(done)return;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,40000);
  const tex=new T.Texture(pic);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true;
  const mesh=(geo,mat)=>{const o=new T.Mesh(geo,mat);scene.add(o);return o};
  let raf=0,ro;
  clean=()=>{ro?.disconnect();cancelAnimationFrame(raf);scene.traverse(n=>{n.geometry?.dispose();n.material?.dispose()});tex.dispose();renderer.dispose();if(done)renderer.forceContextLoss()};
  const g=new T.BufferGeometry(),pts=[],uvs=[],idx=[],walls=[],buildings=[],edgeSet=new Map();
  function tri(a,b,c){
   if(!z[a]||!z[b]||!z[c])return;
   idx.push(a,b,c);
   for(const [i,j] of [[a,b],[b,c],[c,a]]){
    const key=Math.min(i,j)*z.length+Math.max(i,j);
    if(edgeSet.has(key))edgeSet.delete(key);else edgeSet.set(key,[i,j])
   }
  }
  z.forEach((e,k)=>{
   const i=k%w,j=Math.floor(k/w),a=i/(w-1),b=j/(h-1);
   pts.push(m.x+step*i,e/10-245,step*j-m.y);
   const v=corners[0].map((_,q)=>(1-b)*((1-a)*corners[0][q]+a*corners[1][q])+b*((1-a)*corners[2][q]+a*corners[3][q]));
   uvs.push(v[0]/1280,1-v[1]/1024);
   if(i<w-1&&j<h-1){tri(k,k+w,k+1);tri(k+w,k+w+1,k+1)}
  });
  const vector=i=>pts.slice(3*i,3*i+3);
  for(const [i,j] of edgeSet.values()){
   const p=vector(i),q=vector(j),a=[p[0],-48,p[2]],b=[q[0],-48,q[2]];
   walls.push(...p,...q,...b,...p,...b,...a)
  }
  function geo(v){const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(v,3));gg.computeVertexNormals();return gg}
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
  mesh(g,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}));
  mesh(geo(walls),new T.MeshLambertMaterial({color:0x36727a,side:T.DoubleSide,emissive:0x081c2a}));
  for(const [height,ring] of m.models){
   const avg=q=>ring.reduce((a,p)=>a+p[q],0)/ring.length;
   const k=Math.round((avg(0)-m.x)/step)+w*Math.round((m.y-avg(1))/step);
   if(!z[k])continue;
   const top=z[k]/10-245+height;
   const poly=ring.map(([x,y])=>new T.Vector2(x,y));
   for(const tri of T.ShapeUtils.triangulateShape(poly,[]))for(const j of tri)buildings.push(ring[j][0],top,-ring[j][1]);
   ring.forEach(([x,y],i)=>{const [u,v]=ring[(i+1)%ring.length];buildings.push(x,top,-y,u,top,-v,x,-18,-y,x,-18,-y,u,top,-v,u,-18,-v)})
  }
  const blocks=mesh(geo(buildings),new T.MeshLambertMaterial({color:0xffe7b8,emissive:0x56492e,side:T.DoubleSide}));
  const light=new T.DirectionalLight(0xfff1ce,2.2);light.position.set(-1500,2300,1300);
  scene.add(light,new T.HemisphereLight(0xc8efff,0xa2cfd0,1.65));
  let yaw,tilt,mag,ex=2;
  const reset=()=>{yaw=.48;tilt=.85;mag=1};
  reset();
  function paint(){
   raf=0;
   const width=canvas.clientWidth,height=canvas.clientHeight;if(!height||!width||done)return;
   const sn=Math.sin(yaw),cs=Math.cos(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
   let l=1e5,r=-1e5,b=1e5,t=-1e5;
   for(let i=0;i<z.length;i++){
    if(!z[i])continue;
    const x=pts[i*3],d=pts[i*3+2],h=pts[i*3+1]*ex;
    const hor=x*cs-d*sn,v=-(x*sn+d*cs)*st;
    l=Math.min(l,hor);r=Math.max(r,hor);b=Math.min(b,v-48*ex*ct);t=Math.max(t,v+h*ct)
   }
   const mid=(r+l)/2,base=-(t+b)/2/st;
   const tx=mid*cs+base*sn,tz=-mid*sn+base*cs;
   const span=Math.max((r-l)*(width<540?1.11:1.23),(t-b)*1.20*width/height)/mag;
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8,1600/width));renderer.setSize(width,height,false);
   scene.scale.y=ex;
   camera.right=span/2;camera.left=-camera.right;camera.top=span*height/(2*width);camera.bottom=-camera.top;
   camera.position.set(tx+13000*Math.cos(tilt)*Math.sin(yaw),13000*Math.sin(tilt),tz+13000*Math.cos(tilt)*Math.cos(yaw));camera.lookAt(tx,0,tz);
   camera.updateProjectionMatrix();renderer.render(scene,camera)
  }
  function queue(){tilt=Math.max(.19,Math.min(1.54,tilt));mag=Math.max(.68,Math.min(3,mag));if(!raf)raf=requestAnimationFrame(paint)}
  ro=new ResizeObserver(queue);ro.observe(stage);
  let drag;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,tilt]};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.007;tilt=drag[3]+(e.clientY-drag[1])*.006;queue()};
  all('[data-cam]').forEach(b=>b.onclick=()=>{({left:()=>yaw-=.32,right:()=>yaw+=.32,up:()=>tilt+=.2,down:()=>tilt-=.2,in:()=>mag*=1.24,out:()=>mag/=1.24,reset})[b.dataset.cam]();queue()});
  $('#model').onclick=e=>{blocks.visible=!blocks.visible;e.target.setAttribute('aria-pressed',blocks.visible);queue()};
  $('#scale').onclick=e=>{ex=3-ex;e.target.setAttribute('aria-pressed',ex===2);e.target.textContent=tr('Höhen','Heights')+' ×'+ex;$('.note').textContent=tr('Ziehen zum Drehen. Höhenfaktor ','Drag to rotate. Height scale ')+ex+'×.';queue()};
  canvas.addEventListener('webglcontextlost',()=>{if(!done&&stage.isConnected)fallback()},{once:true});
  paint()
 }).catch(fallback)
}
}
function syncStatus(){
 const source=document.querySelector('header .orb-data');
 if(!source?.textContent||!hostApp.querySelector('#topic'))return;
 let line=hostApp.querySelector('.fileStatus');
 if(!line){line=document.createElement('div');line.className='fileStatus';hostApp.querySelector(':scope>details:not(.ss-dashboard-guide)')?.append(line)}
 const when=Date.parse(data?.imported);
 const warning=source.hasAttribute('data-warn')?tr('Aktualität prüfen','Check data freshness')+' · ':'';
 const text=warning+(Number.isFinite(when)
  ?tr('Import der Hauptdatei','Main data file imported')+' · '+new Intl.DateTimeFormat(tr('de-CH','en-GB'),{timeZone:'Europe/Zurich',dateStyle:'medium',timeStyle:'short'}).format(when)+' (CH)'
  :tr('Dateistand nicht verfügbar','File timestamp unavailable'));
 if(line.textContent!==text)line.textContent=text;
}
const globalBar=document.querySelector('header.ss-global-nav');
if(globalBar)new MutationObserver(syncStatus).observe(globalBar,{childList:true,subtree:true});
new MutationObserver(()=>{page();syncStatus()}).observe(hostApp,{childList:true});
page();syncStatus()
})();
