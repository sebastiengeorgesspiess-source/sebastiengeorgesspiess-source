(()=>{
'use strict';
const $=id=>document.getElementById(id), de=()=>document.documentElement.lang.startsWith('de'), local=()=>de()?'de-CH':'en-GB';
const cats={"de": [["Offene Daten", 6], ["Wissenschaft", 5], ["Fakten & Methoden", 5], ["Digitale Spuren", 4], ["Klima & Energie", 2], ["Karten & Orte", 2]], "en": [["Open data", 6], ["Science", 5], ["Facts & methods", 5], ["Digital footprint", 4], ["Climate & energy", 2], ["Maps & places", 2]]},keys=['quakes','energy','region','study'],palette=['#82caff','#8bf5e2','#86d9cf','#f3c98a'];
const view=document.createElement('dialog');view.id='data-view';view.setAttribute('aria-labelledby','dv-title');
document.body.append(view);
const pref=$('direct');
try{pref.checked=localStorage.getItem('orbit.direct')==='1'}catch{$('visit').hidden=true}
pref.onchange=()=>{try{localStorage.setItem('orbit.direct',pref.checked?'1':'0')}catch{pref.checked=false;$('visit').hidden=true}};
let current,from,resume;
view.addEventListener('close',()=>{view.replaceChildren();if(from?.isConnected)from.focus({preventScroll:true});resume?.();from=resume=current=null});
view.onclick=e=>{if(e.target===view)view.close()};
const L=(a,b)=>de()?a:b;
const fmt=x=>x.toLocaleString(local(),{maximumFractionDigits:2});
const date=(x,time=true)=>new Intl.DateTimeFormat(local(),{timeZone:'Europe/Zurich',day:'2-digit',month:'short',year:'numeric',...(time?{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}:{})}).format(x*1000);
function open(key,data,origin,after){
 if(view.open)return;
 from=origin;resume=after;current=data;
 view.innerHTML='<div class="dv-inner"><div class="dv-top"><span>ORBIT &nbsp; / &nbsp; '+L('Daten erkunden','Explore data')+'</span><button class="dv-close" aria-label="'+L('Schliessen','Close')+'" autofocus>×</button></div><div class="dv-nav"></div><div id="dv-main"></div></div>';
 view.querySelector('.dv-close').onclick=()=>view.close();
 keys.forEach((k,i)=>{
  const b=document.createElement('button');b.textContent=L(['Erdbeben','Strom','Bäume','Quellen'],['Quakes','Grid','Trees','Sources'])[i];
  b.dataset.read=k;b.onclick=()=>show(k);view.querySelector('.dv-nav').append(b)
 });
 view.showModal();show(key,origin);
}
function show(key,origin){
 const index=keys.indexOf(key),m=current[key],root=$('dv-main');
 view.style.setProperty('--dv',palette[index]);
 view.querySelectorAll('[data-read]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.read===key)));
 const titles=L(['Erdbeben weltweit','Netzlast Schweiz','Bäume in Riehen','Quellen im Recherche-Kompass'],['Earthquakes worldwide','Swiss grid load','Trees in Riehen','Research Compass sources']);
 const refs=L([['USGS · ORBIT','/orbit/?lang=de','Zum aktuellen Globus'],['ENTSO-E','/energy/?read=de','Stromflüsse vergleichen'],['Baumkataster','/regions/riehen/?lang=de','Riehen entdecken'],['Recherche-Kompass','/recherche/de/','Alle Quellen erkunden']],[['USGS · ORBIT','/orbit/?lang=en','Open globe'],['ENTSO-E','/energy/','Compare power flows'],['Tree register','/regions/riehen/?lang=en','Explore Riehen'],['Research Compass','/recherche/','Explore sources']])[index];
 const late=Date.now()/1000-current.checked>7*3600||current.retained?.includes(key);
 const windowText=index<2?(index===0?'24 h · ':'')+date(m.at-(index===0?86400:82800))+' – '+date(m.at):date(m.at,false);
 root.innerHTML='<h2 id="dv-title">'+titles[index]+'</h2><div class="dv-meta">'+refs[0]+' · '+windowText+(index<2?' · '+L('Zürich','Zurich'):'')+'</div><div class="dv-row"><strong id="dv-total"></strong><div id="dv-actions"></div></div><div id="dv-viz"></div><p id="dv-info" role="status"></p><div class="dv-source"><span>'+L(late?'Letzter Stand':'Abgleich',late?'Last available':'Checked')+' · '+date(current.checked)+' '+L('Zürich','Zurich')+'</span><a href="'+refs[1]+'">'+refs[2]+' ↗</a></div>';
 const total=$('dv-total'),viz=$('dv-viz'),info=$('dv-info'),tools=$('dv-actions');
 total.textContent=fmt(m.number);
 function choose(labels,run){
  const buttons=labels.map((text,i)=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>apply(i);tools.append(b);return b});
  function apply(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));run(i)}
  apply(0)
 }
 function svg(content,labels){
  viz.innerHTML='<svg viewBox="0 0 660 187" preserveAspectRatio="none" aria-hidden="true"><path d="M10 25H650M10 73H650M10 121H650M10 169H650" stroke="currentColor" opacity=".15"/>'+content+'</svg><div class="dv-scale">'+labels.map(s=>'<span>'+s+'</span>').join('')+'</div>';
 }
 if(key==='quakes'){
  const top=Math.max(6,...m.values.map(v=>v[3])),base=Math.min(0,...m.values.map(v=>v[3])),y=v=>169-145*(v-base)/(top-base);
  svg('<path stroke="currentColor" stroke-dasharray="4 6" opacity=".6" d="M10 '+y(4.5)+'H650"/>'+m.values.map(([t,,,v])=>{
   const x=10+640*(t-m.at+86400)/86400;
   return '<g class="'+(v<4.5?'dv-low':'dv-high')+'"><path stroke="currentColor" opacity=".43" d="M'+x+' '+y(v)+'V169"/><circle fill="currentColor" cx="'+x+'" cy="'+y(v)+'" r="'+Math.max(2.7,v)+'"/></g>'
  }).join(''),['−24 h','−12 h',L('Ende','End')]);
  const sel=document.createElement('select');
  sel.setAttribute('aria-label',L('Einzelnes Beben auswählen','Select an earthquake'));
  viz.append(sel);
  let list=[];
  function point(){
   const event=m.values[+sel.value];
   viz.querySelectorAll('g').forEach((g,k)=>g.classList.toggle('dv-active',sel.value!==''&&k===+sel.value));
   if(sel.value!==''&&event){
    const [t,lat,lon,mag]=event;
    info.textContent=date(t)+' · '+L('Zürich','Zurich')+' · M '+fmt(mag)+' · '+Math.abs(lat).toFixed(2)+'° '+(lat<0?'S':'N')+' · '+Math.abs(lon).toFixed(2)+'° '+(lon<0?'W':L('O','E'));
   }
  }
  const dots=viz.querySelectorAll('g');
  dots.forEach((g,k)=>g.addEventListener('click',()=>{if(list.includes(k)){sel.value=k;point()}}));
  const n=m.values.filter(v=>v[3]>=4.5).length;
  choose(L(['Alle','Ab M 4,5'],['All','M ≥ 4.5']),i=>{
   list=m.values.map((v,j)=>j).filter(j=>!i||m.values[j][3]>=4.5).reverse();
   sel.replaceChildren(new Option(L('Einzelnes Beben auswählen','Select an earthquake'),''));
   for(const k of list){const e=m.values[k];sel.add(new Option(date(e[0])+' · M '+fmt(e[3]),k))}
   sel.disabled=!list.length;
   point();
   viz.classList.toggle('dv-cut',!!i);total.textContent=i?n+' / '+m.number:fmt(m.number);
   info.textContent=i?L(n+' Beben erreichen mindestens Magnitude 4,5. Der Zeitraum ist gleich geblieben.',n+' earthquakes reach magnitude 4.5 or higher in the same time window.'):L('Jeder Punkt ist ein erfasstes Beben. Je höher der Punkt, desto grösser die Magnitude. Die gestrichelte Linie markiert 4,5.','Each dot is a recorded earthquake. Height represents magnitude. The dashed line marks 4.5.')
   const initial=info.textContent;sel.onchange=()=>{point();if(sel.value==='')info.textContent=initial};
  });
 }else if(key==='energy'){
  const vs=m.values,ok=vs.filter(Number.isFinite),lo=Math.min(...ok),hi=Math.max(...ok),x=i=>10+640*i/23,y=v=>166-139*(v-lo)/(hi-lo||1);
  let d='',dots='';vs.forEach((v,i)=>{if(Number.isFinite(v)){d+=(i&&Number.isFinite(vs[i-1])?'L':'M')+x(i)+' '+y(v);dots+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3" fill="currentColor"/>'}});
  svg('<path fill="none" stroke="currentColor" stroke-width="3" d="'+d+'"/>'+dots+'<circle id="dv-pt" fill="#071522" stroke="currentColor" stroke-width="4" r="8"/>',['−23 h',fmt(lo)+' – '+fmt(hi)+' MW',L('Ende','End')]);
  const range=document.createElement('input');range.type='range';range.min=0;range.max=23;range.value=23;range.setAttribute('aria-label',L('Messstunde','Observation hour'));viz.append(range);
  range.oninput=()=>{const i=+range.value,v=vs[i],valid=Number.isFinite(v),pt=$('dv-pt');pt.setAttribute('cx',x(i));pt.setAttribute('cy',valid?y(v):0);pt.style.display=valid?'':'none';total.textContent=valid?fmt(v)+' MW':'—';
   info.textContent=date(m.at-3600*(23-i))+' · '+(valid?L('Gemeldete Netzlast','Reported grid load'):L('Kein Messwert','Missing observation'));range.setAttribute('aria-valuetext',info.textContent+' · '+total.textContent)};
  range.oninput();
 }else if(key==='region'){
  const cover=document.createElement('a');
  cover.href='/regions/riehen/baumkronen/?lang='+(de()?'de':'en');
  cover.textContent=L('Baumkronen vergleichen','Compare tree canopies')+' ↗';
  root.querySelector('.dv-source').append(cover);
  const c=document.createElement('canvas'),points=atob(m.pos);c.width=940;c.height=400;viz.append(c);
  choose(L(['Standorte','Raster'],['Locations','Grid']),grid=>{
   const pen=c.getContext('2d'),cells=new Uint16Array(256);
   pen.clearRect(0,0,940,400);pen.fillStyle=palette[2];
   for(let i=0;i<points.length;i+=2){
    const x=points.charCodeAt(i),y=points.charCodeAt(i+1);
    if(grid)cells[16*(y>>4)+(x>>4)]++;else{pen.globalAlpha=.72;pen.fillRect(170+2.34*x,390-1.49*y,3.5,3.5)}
   }
   const max=Math.max(...cells);
   if(grid)cells.forEach((n,i)=>{if(!n)return;pen.globalAlpha=.1+.9*Math.sqrt(n/max);pen.fillRect(170+i%16*37.44,368-Math.floor(i/16)*23.84,35,22)});
   info.textContent=grid?L('Heller heisst mehr Einträge pro Feld. Im dichtesten Feld liegen '+max+' Punkte. Das Raster zeigt keine Kronenfläche.','Brighter cells contain more records. The busiest cell has '+max+' points. This is not a canopy measurement.'):L('Jeder Punkt steht für einen Eintrag im Kataster. Die Lage ist vereinfacht. Mehrere Punkte können sich überlagern.','Each dot represents one register entry. Locations are simplified and dots may overlap.')
  })
 }else{
  const groups=cats[de()?'de':'en'],matches=groups.length===m.groups.length&&groups.every((a,i)=>a[1]===m.groups[i]);
  const peak=Math.max(1,...m.groups);
  viz.innerHTML=m.groups.map((v,i)=>'<div class="dv-cat"><span>'+ (matches?groups[i][0]:L('Gruppe ','Group ')+(i+1))+'</span><i style="--v:'+v/peak+'"></i><b>'+v+'</b></div>').join('');
  choose(L(['Anzahl','Anteil'],['Count','Share']),i=>{viz.querySelectorAll('b').forEach((b,j)=>b.textContent=i?fmt(Math.round(1000*m.groups[j]/(m.number||1))/10)+' %':m.groups[j]);info.textContent=L('Die Verteilung beschreibt die Auswahl im Kompass. Mehr Quellen bedeuten nicht automatisch mehr unabhängige Belege.','The breakdown covers the sources in the directory. Multiple sources can rely on the same evidence.')});
 }
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&viz.animate){
  const b=viz.getBoundingClientRect(),a=origin?.querySelector('canvas')?.getBoundingClientRect();
  const start=a?.width?'translate('+(a.x+a.width/2-b.x-b.width/2)+'px,'+(a.y+a.height/2-b.y-b.height/2)+'px) scale('+Math.max(.18,a.width/b.width)+')':'translateY(7px)';
  viz.animate([{opacity:.17,transform:start},{opacity:1,transform:'none'}],{duration:a?.width?480:260,easing:'cubic-bezier(.16,.7,.22,1)'})
 }
}
window.openReadout=open;
$('data-open').onclick=async e=>{
 const btn=e.currentTarget;
 if(btn.getAttribute('aria-busy')==='true')return;
 btn.setAttribute('aria-busy','true');
 try{const data=window.OrbitSamples.get();
 if(!document.querySelector('#basel'))open('quakes',data,btn)
 }catch{btn.textContent=L('Daten fehlen · Erneut versuchen','No data · Try again')}finally{btn.removeAttribute('aria-busy')}
};
})();