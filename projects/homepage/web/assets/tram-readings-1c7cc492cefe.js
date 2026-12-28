(()=>{
'use strict';
// The four readings share one validated snapshot across film, overview and detail.
const ids=['quakes','energy','region','study'];
const fixture={"version":1,"checked":1798456202,"retained":[],"quakes":{"number":41,"values":[[1798370869,57.8537,-32.8488,4.7],[1798372042,57.7208,-32.7721,5],[1798374544,32.9329,76.3612,4.9],[1798378857,37.7934989929199,-121.954002380371,2.62],[1798379948,49.5963,85.1826,4.5],[1798384936,61.466,-149.949,3.1],[1798395269,18.255,-66.1336,3.76],[1798396616,18.1203333333333,-66.6758333333333,2.51],[1798396736,37.7051666666667,-112.677666666667,2.57],[1798396972,51.584,-175.087,4],[1798403578,-6.5956,129.8352,4.7],[1798404430,40.4496650695801,-124.228164672852,3.4],[1798404627,-31.371,179.699,4.3],[1798405605,35.5881,26.5743,4.9],[1798406960,-3.3174,148.6842,5.8],[1798407608,12.5296,143.6892,5.1],[1798407814,-3.5039,148.8987,5.8],[1798408351,38.4978,-119.5005,2.7],[1798409046,35.644,26.53,5.3],[1798409499,36.5095,71.2612,5],[1798410637,35.527,26.6068,4.9],[1798414694,17.9425,-66.911,2.97],[1798416603,37.7936668395996,-121.954002380371,2.93],[1798416778,61.261,-151.362,2.5],[1798417509,37.7923316955566,-121.956169128418,2.54],[1798417748,35.4133,26.6232,4.3],[1798417975,61.82,-151.532,2.5],[1798418345,54.995,-157.611,3.4],[1798420247,60.278,-147.511,2.7],[1798421835,-5.3502,68.7262,4.6],[1798423839,-14.0998,-74.1448,4.6],[1798424351,51.6279,159.7549,4.3],[1798426198,-24.2844,-67.1706,4.4],[1798426453,55.478,-157.763,2.6],[1798438146,8.2981,-84.2061,4.4],[1798441725,-17.9939,-177.8961,5.6],[1798442465,-29.7404,-71.4942,4.5],[1798442532,59.149,-151.962,2.8],[1798443122,56.879,-156.08,2.5],[1798447448,-4.3142,153.3747,4.4],[1798453635,35.572,26.5551,5]],"at":1798455709},"energy":{"number":7869,"values":[8674,8146,7819,null,7975,7589,7989,7887,9132,8112,8040,7526,7492,7459,7923,7772,7710,7950,8185,8090,8746,8318,7790,7869],"at":1798448400},"region":{"number":4069,"pos":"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","at":1796860800},"study":{"number":24,"groups":[6,5,5,4,2,2],"at":1798456202}};
  const valid=m=>{
   const int=Number.isSafeInteger,inside=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
   if(m?.version!==1||!int(m.checked)||!Array.isArray(m.retained)||!m.retained.every(k=>ids.includes(k)))return false;
   for(const id of ids){
    const a=m[id];
    if(!a||!int(a.number)||a.number<0||!int(a.at)||!inside(a.at,946684800,m.checked+300))return false
   }
   const {quakes:q,energy:e,region:r,study:s}=m;
   return Array.isArray(q.values)&&q.values.length===q.number&&q.number<=2000&&q.values.every(row=>Array.isArray(row)&&row.length===4&&inside(row[0],q.at-86400,q.at)&&inside(row[1],-90,90)&&inside(row[2],-180,180)&&inside(row[3],-2,11))
    &&Array.isArray(e.values)&&e.values.length===24&&e.values[23]===e.number&&inside(e.number,1,100000)&&e.values.every(v=>v===null||inside(v,1,100000))
    &&typeof r.pos==='string'&&r.pos.length<=80000&&r.number<=30000&&atob(r.pos).length>1.8*r.number&&atob(r.pos).length%2===0
    &&Array.isArray(s.groups)&&s.groups.length<=40&&s.number<=2000&&s.groups.every(v=>int(v)&&v>0)&&s.groups.reduce((n,x)=>n+x,0)===s.number
  };

let current=fixture, slot='', busy=false, offline=false, retry=0;
const listeners=new Set(), locale=()=>document.documentElement.lang.startsWith('de')?'de-CH':'en-GB';
const L=(a,b)=>locale()==='de-CH'?a:b;
const zone='Europe/Zurich';
const clock=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
async function check(){
 if(document.hidden||busy||Date.now()<retry)return;
 // Six-hour Zurich slots. Allow one minute for the snapshot to be written.
 const parts=Object.fromEntries(clock.formatToParts(Date.now()-660000).map(p=>[p.type,p.value]));
 const next=[parts.year,parts.month,parts.day,Math.floor(Number(parts.hour)/6)].join('-');
 if(slot===next)return;
 busy=true;
 const ctl=new AbortController(),deadline=setTimeout(()=>ctl.abort(),5500);
 try{
  const res=await fetch('/data/intro-metrics.json?slot='+next,{signal:ctl.signal,cache:'no-cache',credentials:'omit',mode:'same-origin',priority:'low'});
  if(!res.ok)throw Error();
  const fresh=await res.json();
  if(!valid(fresh)||fresh.checked<current.checked)throw Error();
  current=fresh;slot=next;offline=false;retry=0;
 }catch{offline=true;retry=Date.now()+300000}
 finally{clearTimeout(deadline);busy=false}
 for(const fn of listeners)fn(current,offline);
}
const subscribe=fn=>{listeners.add(fn);fn(current,offline);return ()=>listeners.delete(fn)};
window.OrbitSamples={subscribe,get:()=>current};
document.addEventListener('visibilitychange',check);
window.addEventListener('online',()=>{retry=0;check()});
setInterval(check,60000);
check();

const accents=['#82caff','#8bf5e2','#86d9cf','#f3c98a'];
const catalog=['/monitor/','/energy/','/regions/riehen/','/recherche/'];
function plot(canvas,key,m,ink){
 // Draw once at high pixel density. Keep the source time axis and missing samples.
 const pen=canvas.getContext('2d');if(!pen)return;
 const w=192,h=72;
 pen.setTransform(3,0,0,3,0,0);
 pen.clearRect(0,0,w,h);
 pen.strokeStyle=ink;pen.fillStyle=ink;pen.lineCap='round';pen.lineJoin='round';
 const dot=(x,y,r)=>{pen.beginPath();pen.arc(x,y,r,0,2*Math.PI);pen.fill()};
 const line=(x,y,a,b)=>{pen.beginPath();pen.moveTo(x,y);pen.lineTo(a,b);pen.stroke()};
 pen.lineWidth=.7;pen.globalAlpha=.18;
 for(let i=0;i<3;i++)line(3,6+30*i,189,6+30*i);
 for(let i=0;i<=24;i++)line(3+7.75*i,66,3+7.75*i,i%6?64:61);
 if(key==='quakes'){
  const min=Math.min(1,...m.values.map(p=>p[3])),max=Math.max(6,...m.values.map(p=>p[3]));
  for(const [at,,,mag] of m.values){
   const x=3+186*(1-(m.at-at)/86400),y=61-52*(mag-min)/(max-min);
   pen.globalAlpha=.42;pen.lineWidth=.85;line(x,y,x,66);
   pen.globalAlpha=.96;dot(x,y,1.15+.24*mag);
   if(mag>=5){pen.globalAlpha=.23;dot(x,y,5)}
  }
 }else if(key==='energy'){
  const data=m.values.filter(Number.isFinite),lo=Math.min(...data),hi=Math.max(...data);
  const pts=m.values.map((v,i)=>v===null?null:[3+186*i/23,hi===lo?36:62-52*(v-lo)/(hi-lo)]);
  const gradient=pen.createLinearGradient(0,4,0,67);gradient.addColorStop(0,ink+'64');gradient.addColorStop(1,ink+'02');
  let a,b;pen.lineWidth=1.7;pen.globalAlpha=.98;
  for(const point of [...pts,null]){
   if(point){
    if(!a){pen.beginPath();pen.moveTo(...point);a=point}else pen.lineTo(...point);
    b=point;
   }else if(a){
    pen.stroke();pen.lineTo(b[0],66);pen.lineTo(a[0],66);pen.closePath();pen.fillStyle=gradient;pen.fill();a=null
   }
  }
  pen.fillStyle=ink;for(const p of pts)if(p)dot(...p,1.5);
  pen.globalAlpha=.23;dot(...pts[23],5);pen.globalAlpha=1;dot(...pts[23],2.7)
 }else if(key==='region'){
  const pos=atob(m.pos);
  pen.globalAlpha=.64;
  for(let i=0;i<pos.length;i+=2)pen.fillRect(46+.39*pos.charCodeAt(i),68-.254*pos.charCodeAt(i+1),1.15,1.15);
 }else{
  const step=186/m.groups.length,unit=58/Math.max(1,...m.groups);
  m.groups.forEach((n,i)=>{
   for(let j=0;j<n;j++){
    pen.globalAlpha=.36+(j+1)*.59/n;pen.fillRect(4+step*i,66-(j+1)*unit,step*.88,unit*.77)
   }
  });
 }
 pen.globalAlpha=1;
}
function readings(){
 const groups=document.getElementById('clusters');if(!groups)return;
 const paint=()=>{
  const labels=L(['Erdbeben · 24 h','MW · Netzlast Schweiz','Bäume in Riehen','Quellen im Kompass'],['Earthquakes · 24 h','MW · Swiss grid load','Trees in Riehen','Compass sources']);
  for(const group of groups.querySelectorAll('.group[data-catalog]')){
   const paths=group.dataset.catalog.split(' '),i=catalog.findIndex(path=>paths.includes(path));
   if(i<0)continue;
   const key=ids[i],m=current[key];
   let btn=group.querySelector('.orb-reading');
   if(!btn){
    btn=document.createElement('button');btn.type='button';btn.className='orb-reading';btn.dataset.sample=key;btn.setAttribute('aria-haspopup','dialog');
    btn.innerHTML='<span class="orb-number"><b></b><span class="orb-label"></span></span><canvas width="576" height="216" aria-hidden="true"></canvas><time></time>';
    group.querySelector('.choose').after(btn);
    btn.addEventListener('click',()=>{
     if(window.openReadout)window.openReadout(key,current,btn);
     else group.querySelector('.choose').click()
    });
   }
   const number=m.number.toLocaleString(locale());
   const at=new Date(m.at*1000);
   const date=new Intl.DateTimeFormat(locale(),{timeZone:zone,day:'2-digit',month:'2-digit',year:'numeric'}).format(at);
   const hour=new Intl.DateTimeFormat(locale(),{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(at);
   const stale=offline||current.retained.includes(key)||Date.now()/1000-current.checked>7*3600;
   const stamp=(stale?L('Letzter Stand','Last available')+' · ':'')+(i===0?L('bis ','to '):'')+date+(i<2?' · '+hour:'');
   btn.setAttribute('aria-label',number+' '+labels[i]+' · '+stamp+(i<2?L(' Uhr Zürich',' Zurich time'):'')+L(' · Daten erkunden',' · Explore data'));
   btn.querySelector('b').textContent=number;
   btn.querySelector('.orb-label').textContent=labels[i];
   const when=btn.querySelector('time');when.dateTime=at.toISOString();when.textContent=stamp;
   plot(btn.querySelector('canvas'),key,m,accents[i]);
  }
 };
 new MutationObserver(paint).observe(groups,{childList:true});
 subscribe(paint);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',readings,{once:true});
else readings();
})();
