import {create} from './instrument.js';
const $=id=>document.getElementById(id),stage=$('stage'),canvas=$('sky'),ui=$('ui'),dialog=$('notes');
const params=new URLSearchParams(location.search),de=params.get('lang')!=='en',L=(a,b)=>de?a:b;
document.documentElement.lang=L('de-CH','en');
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a)),all=(sel,fn)=>ui.querySelectorAll(sel).forEach(fn);

const layers=[
 ['fe',L('Eisen','Iron'),'#ff976d'],['si',L('Silizium','Silicon'),'#66e9ef'],['ar',L('Argon','Argon'),'#aa99ff'],
 ['jets',L('Jets','Jets'),'#ffdf90'],['other',L('Weitere Strukturen','Other structures'),'#d4e6ff']
];
const styles={fekcorr:['fe',[1,.249,.085],.99],newsi:['si',[.07,.8,1],.82],newar:['ar',[.48,.32,1],.79],
 newjets:['jets',[1,.746,.27],1.45],newopt:['other',[.6,.72,.99],.86],newhetg:['other',[.75,.81,1],1.22],cco:['other',[1,.91,.65],2.1]};
const icons={
 back:'M21 12H3M10 5l-7 7 7 7',exit:'M4 20L20 4M5 4h15v15',
 cube:'M12 2 2.8 7v10l9.2 5 9.2-5V7L12 2Zm0 20V12M2.8 7l9.2 5 9.2-5M7.4 4.5l9.2 5v5',
 plate:'M3 4h18v16H3zM8 16l4-5 3 3 2-2 4 5M7.1 8h.1',
 information:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 17v-6m0-4v.5',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 eye:'M2 12Q12-2 22 12 12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 off:'M3 3l18 18M2 12Q12-2 22 12 12 26 2 12Z',
 reset:'M4 6v6h6M4 12a8.5 8.5 0 1 1 2 6',
 pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8z',
 split:'M3 4h18v16H3ZM12 2v20M8 10l-2 2 2 2m8-4 2 2-2 2',
 orbit:'M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM2 19C-1 14 20-1 22 5 25 10 4 25 2 19ZM12 12h.1'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(k==='pause'?3:1.55)+'" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const btn=(k,html,op='',cls='')=>'<button type="button" data-key="'+k+'" class="'+cls+'" '+op+'>'+html+'</button>';
const label=t=>'aria-label="'+t+'" title="'+t+'"',pressed=v=>'aria-pressed="'+!!v+'"';
const range=(id,title,x,min,max)=>'<input type="range" min="'+min+'" max="'+max+'" step="1" data-range="'+id+'" aria-label="'+title+'" value="'+x+'">';
const s={mode:[2,3].includes(+params.get('mode'))?+params.get('mode'):1,mm:clamp(Math.round(+params.get('ipd'))||63,45,75),
 live:new Set(layers.map(v=>v[0])),theta:.23,pitch:-.25,spin:!reduced,zoom:1,cut:0,sky:params.get('view')==='images',
 ready:false,current:8,split:false,line:.52,playing:false,norm:1,start:1,gain:1,panX:0,panY:0,probe:null};
let data,gpu,geo,loading='',last=0,raf=0,slide=0,epoch=0,entry=0;
const cache=new Map(),fingers=new Map();
const back=()=> './?lang='+L('de','en')+'&ipd='+s.mm+(params.has('t')?'&t='+clamp(Number(params.get('t'))||0,0,46):'');
const date=v=>new Intl.DateTimeFormat(L('de-CH','en-GB'),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(v.date+'Z'));
const langHref=()=>{let q=new URL(location.href);q.searchParams.set('lang',L('en','de'));q.searchParams.set('view',s.sky?'images':'model');q.searchParams.set('ipd',s.mm);q.searchParams.set('mode',s.mode);q.searchParams.set('year',data.images[s.current].date.slice(0,4));return q.pathname+q.search};
function plate(){
 const sky=s.sky,i=data.images[s.current],active=sky?s.playing:s.spin;
 const sub=L('Überrest einer Supernova','Supernova remnant');
 const play=sky?(active?'Pause':L('Zeitreise','Play epochs')):(active?L('Anhalten','Pause'):L('Drehen','Rotate'));
 const header='<div class="top"><div class="brand"><a class="back" href="'+back()+'" '+label(L('Zurück zu Letztes Licht','Back to Last Light'))+'>'+icon('back')+'<span>'+L('Letztes Licht','Last Light')+'</span></a><strong>'+icon('orbit')+'X-Ray Observatory</strong></div>'+
 '<div class="tab">'+btn('model',icon('cube')+L('3D-Modell','3D model'),pressed(!sky))+btn('images',icon('plate')+L('Röntgenbilder','X-rays'),pressed(sky))+'</div><div class="links"><a class="lang" href="'+langHref()+'">'+L('EN','DE')+'</a>'+
 (s.mode>1?btn('mode-1','← Mono','','miniBack'):btn('about',icon('information')+' '+L('Quellen','Sources'),'','info'))+(document.fullscreenEnabled?btn('full',icon('full'),label(L('Vollbild','Full screen'))):'')+'</div></div>';
 const legend='<div class="legend"><div class="micro">'+L('Schichten','Layers')+'</div>'+layers.map(([id,t,c])=>btn('layer-'+id,'<i></i>'+t+icon(s.live.has(id)?'eye':'off'),pressed(s.live.has(id))+' style="--c:'+c+'"')).join('')+'</div>';
 const meta='<div class="meta"><div class="micro">'+L('Aufnahme','Observation')+'</div><time>'+date(i)+'</time><div class="row">ObsID <a class="obs" href="'+i.source+'" aria-label="FITS '+i.id+'">'+i.id+' ↗</a></div><div class="row">'+L('Belichtung','Exposure')+'<output class="exposure">'+(i.exp/1000).toFixed(2)+' ks</output></div><div class="anno">'+L('Ereignisse im Pixel','Counts at pixel')+'</div><output class="probe">—</output></div>';
 const left='<div class="left"><div><div class="flag">'+(sky?'CHANDRA · ACIS':L('3D-Rekonstruktion','3D reconstruction'))+'</div><h1>Cassiopeia A</h1><div class="sub">'+sub+'</div></div>'+(sky?meta:legend)+'</div>';
 const side='<div class="right">'+(sky?'<div class="anno">N ↑ &nbsp; E ←</div>':'')+
 '<div class="adjust">'+btn('less','−',label(L('Verkleinern','Zoom out')))+'<output class="zoom">100%</output>'+btn('more','+',label(L('Vergrössern','Zoom in')))+btn('reset',icon('reset'),label(L('Ansicht zurücksetzen','Reset view')),'reset')+'</div>'+
 (sky?'<div class="compare" hidden><div class="mini">2000 ↔ <output class="toyear">2019</output></div>'+range('line',L('Bildgrenze','Divider'),Math.round(s.line*100),1,99)+'</div>':'')+'</div>';
 const scale=sky?'<div class="scalebar">1′</div><div class="twins" hidden><span>2000</span><span class="toyear">2019</span></div>':'';
 const scene='<div class="aperture">'+scale+'<output class="loading"></output></div>';
 const extra='<div class="extra">'+(sky?L('Punkt wählen zum Messen<br>Nach dem Zoomen ziehen','Select a pixel to measure<br>Drag after zooming'):L('Ziehen zum Drehen<br>Scrollen zum Zoomen','Drag to rotate<br>Scroll to zoom'))+'</div>';
 const dates='<div class="dates">'+data.images.map((v,j)=>btn('date-'+j,v.date.slice(0,4),pressed(j===s.current)+' '+label(date(v)))).join('')+'</div>';
 const playbtn=btn('rotate','<i>'+icon(active?'pause':'play')+'</i><b>'+play+'</b>',label(play),'rotation');
 const modes='<div class="modes">'+['MONO','HALF-SBS','FULL-SBS'].map((name,i)=>btn('mode-'+(i+1),'<kbd>'+(i+1)+'</kbd>'+name,pressed(s.mode===i+1))).join('')+'</div>';
 const ipd='<div class="adjust ipd">'+btn('ipdDown','−',label(L('Augenabstand verringern','Decrease IPD')))+'<output class="mm">'+s.mm+' mm</output>'+btn('ipdUp','+',label(L('Augenabstand erhöhen','Increase IPD')))+'</div>';
 const cut='<label class="mixer"><span class="micro">'+L('Schnitttiefe','Cut depth')+'</span>'+range('cut',L('Schnitttiefe','Cut depth'),s.cut,0,100)+'<output class="pct">'+s.cut+' %</output></label>';
 const footer='<div class="bottom">'+playbtn+(sky?dates+btn('split',icon('split')+L('Vergleich mit 2000','Compare to 2000'),pressed(s.split),'split'):cut+modes+ipd)+'</div>';
 return header+scene+left+side+extra+footer;
}
function paint(){
 let focus=document.activeElement?.dataset?.key,html=plate();
 ui.innerHTML='<section class="eye">'+html+'</section>'+(s.mode===1?'':'<section class="eye" aria-hidden="true">'+html+'</section>');
 if(s.mode!==1)all('.eye+.eye :is(a,input,button)',el=>el.tabIndex=-1);
 if(focus)ui.querySelector('[data-key="'+focus+'"]')?.focus({preventScroll:true});
 layout();sync()
}
function sync(){
 all('.zoom',e=>e.value=Math.round(s.zoom*100)+'%');
 all('.mm',e=>e.value=s.mm+' mm');all('.back',e=>e.href=back());
 all('.pct',e=>e.value=s.cut+' %');
 all('[data-range]',e=>{e.value=e.dataset.range==='line'?s.line*100:s.cut;e.style.setProperty('--pct',(e.value-e.min)*100/(e.max-e.min)+'%')});
 all('.loading',e=>e.value=loading);all('.lang',e=>e.href=langHref());
 all('.legend button',e=>{const ip=s.live.has(e.dataset.key.slice(6));e.setAttribute('aria-pressed',ip);e.setAttribute('aria-disabled',s.live.size===1&&ip)});
 const act=s.sky?s.playing:s.spin;
 all('.rotation',e=>{
 const title=s.sky?(act?'Pause':L('Zeitreise','Play epochs')):(act?L('Anhalten','Pause'):L('Drehen','Rotate'));
 e.ariaLabel=e.title=title;e.querySelector('i').innerHTML=icon(act?'pause':'play');e.querySelector('b').textContent=title
 });
 if(s.sky){
  const im=data.images[s.current];
  all('time',e=>e.textContent=date(im));all('.exposure',e=>e.value=(im.exp/1000).toFixed(2)+' ks');
  all('.obs',e=>{e.href=im.source;e.ariaLabel='FITS '+im.id;e.textContent=im.id+' ↗'});
  all('.dates button',e=>e.setAttribute('aria-pressed',+e.dataset.key.slice(5)===s.current));
  all('.split',e=>{e.disabled=s.current===0||!s.ready;e.setAttribute('aria-pressed',s.split)});
  all('.compare,.twins',e=>e.hidden=!s.split);all('.toyear',e=>e.textContent=im.date.slice(0,4));
  all('.scalebar',e=>{e.style.width=100*60/(data.pixel*data.size)*s.zoom+'%';e.hidden=s.zoom>4.7});
  probe()
 }
 wake()
}
function probe(){
 let a=s.probe;
 if(!s.sky||!s.ready||!a){all('.probe',e=>e.value='—');return}
 const {x,y}=a,idx=y*880+x;
 const vals=(s.split?'2000 · '+cache.get(0)[idx]+' / ':'')+data.images[s.current].date.slice(0,4)+' · '+cache.get(s.current)[idx];
 all('.probe',e=>e.value=vals);
 all('.aperture',e=>{const px=((x+.5)/880-.5-s.panX)*s.zoom,py=((y+.5)/880-.5-s.panY)*s.zoom;e.style.setProperty('--dotx',(50+100*px)+'%');e.style.setProperty('--doty',(50-100*py)+'%');e.classList.toggle('pin',Math.max(Math.abs(px),Math.abs(py))<.5)})
}
// Keep still frames and the ACIS pixel grid at full quality. Adapt only during rotation.
const motionScale=[1,1,1,1];
let resolution=1, slowFrames=0;
function layout(){
 let w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
 if(s.mode>1){const r=s.mode===2?16/9:32/9;w=Math.min(w,h*r);h=w/r}
 stage.style.width=w+'px';stage.style.height=h+'px';stage.classList.toggle('dual',s.mode!==1);stage.classList.toggle('images',s.sky);stage.classList.toggle('full',s.mode===3);
 const scale=Math.min(2,devicePixelRatio,Math.sqrt((s.mode===3?4147200:2700000)/(w*h)));
 resolution=!s.sky&&s.spin ? motionScale[s.mode] : 1;
 const W=Math.max(4,Math.round(w*scale*resolution/4)*4),H=Math.max(2,Math.round(h*scale*resolution/2)*2);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const a=ui.querySelector('.aperture');
 if(!a)return;
 const rect=a.getBoundingClientRect(),base=stage.getBoundingClientRect();
 const ratio=s.mode>1?16/9:w/h;
 geo={ratio,width:rect.height/h,x:(rect.x+rect.width/2-base.x)/w*(s.mode===1?1:2),y:1-(rect.y+rect.height/2-base.y)/h};
 wake()
}
function render(time){
 raf=0;if(!geo||document.hidden||dialog.open)return;
 const dt=last?Math.min(.08,(time-last)*.001):0;last=time;
 const spinning=s.spin&&!s.sky;
 if(spinning){
  s.theta+=.103*dt;
  if(haveModel&&dt>.026)slowFrames++;
  else slowFrames=Math.max(0,slowFrames-2);
  if(slowFrames>=9&&motionScale[s.mode]>.6){
   motionScale[s.mode]=Math.max(.6,motionScale[s.mode]*(dt > .046 ? .60 : .8));
   slowFrames=0;
  }
 }else slowFrames=0;
 if(resolution!==(spinning?motionScale[s.mode]:1))layout();
 gpu.draw(s,geo,styles);
 if(spinning)wake();else last=0;
 // Only redraw a still exposure when the image or controls change.
 if(s.sky&&s.playing&&s.ready&&!loading&&!slide){
  slide=setTimeout(()=>{
   slide=0;
   if(s.sky&&s.playing&&s.ready&&!loading&&!document.hidden&&!dialog.open)choose((s.current+1)%data.images.length)
  },1430)
 }else if((!s.sky||!s.playing)&&slide)stopSlide()
}
function stopSlide(){clearTimeout(slide);slide=0}
function wake(){if(!raf&&!document.hidden&&!dialog.open)raf=requestAnimationFrame(render)}
async function read(obj){
 let r=await fetch('./casa/'+obj.file);if(!r.ok)throw Error('HTTP '+r.status);
 const bytes=await r.arrayBuffer();
 if(bytes.byteLength!==obj.bytes)throw Error('Invalid length');
 if(crypto.subtle){
  const bits=await crypto.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(bits),x=>x.toString(16).padStart(2,'0')).join('')!==obj.digest)throw Error('Checksum')
 }
 return bytes
}
async function pixels(i){
 if(cache.has(i))return cache.get(i);
 const im=data.images[i],a=new Uint8Array(await read(im)),out=new Uint16Array(data.size*data.size);
 let n=0,total=0;
 for(let j=0;j<out.length;j++){
  let x=a[n++];if(x>=128)x=(x&127)+(a[n++]<<7);
  out[j]=x;total+=x
 }
 if(total!==im.events||n!==a.length)throw Error('FITS integrity');
 cache.set(i,out);return out
}
let haveModel=false;
function busy(msg){loading=msg;all('.loading',e=>e.value=loading)}
function fail(err){
 console.error(err);s.playing=s.spin=false;busy('');
 $('problem').hidden=false;$('problem').textContent=L('Die Messdaten konnten nicht dargestellt werden. ','The data could not be displayed. ')+err.message.slice(0,95)+' ';
 const again=document.createElement('button');again.textContent=L('Neu laden','Reload');again.onclick=()=>location.reload();$('problem').appendChild(again)
}
async function choose(index){
 const ticket=++epoch;stopSlide();
 if(!cache.has(index))busy(L('Aufnahme laden …','Loading observation …'));
 try{
  const ref=pixels(0);
  const [first,im]=await Promise.all([ref,index===0?ref:pixels(index)]);
  if(ticket!==epoch||!s.sky)return;
  gpu.texture(0,im,data.size);gpu.texture(1,first,data.size);
  s.start=15000000/data.images[0].events;s.norm=15000000/data.images[index].events;
  s.ready=true;s.current=index;if(index===0)s.split=false;busy('');sync()
 }catch(err){if(ticket===epoch)fail(err)}
}
async function switchTo(sky){
 ++epoch;s.sky=sky;s.playing=false;s.ready=false;s.split=false;s.probe=null;s.panX=s.panY=0;s.zoom=1;s.spin=!sky&&!reduced;s.cut=0;
 const requestId=++entry;
 s.mode=lastMode;
 $('problem').hidden=true;loading='';paint();
 if(sky){await choose(s.current);return}
 if(!haveModel){
  busy(L('3D-Modell laden …','Loading 3D model …'));
  try{
   const data3d=await read(data.mesh);if(requestId!==entry)return;
   gpu.upload(data3d,data.mesh.layers);haveModel=true;busy('');wake()
  }catch(err){if(requestId===entry)fail(err)}
 }
}
let lastMode=s.mode;
function mode(n){
 
 lastMode=s.mode=n;paint()
}
function pan(x,y){const lim=Math.max(0,.5-.5/s.zoom);s.panX=clamp(x,-lim,lim);s.panY=clamp(y,-lim,lim)}
function zoom(factor){s.zoom=clamp(factor*s.zoom,s.sky?1:.64,s.sky?3.4:2.05);pan(s.panX,s.panY);sync()}
function rotate(){if(s.sky){s.playing=!s.playing;s.split=false;stopSlide();if(s.playing&&s.current===data.images.length-1)choose(0)}else s.spin=!s.spin;sync()}
function action(k){
 if(k==='rotate')rotate();
 if(k==='model'&&s.sky)switchTo(false);
 if(k==='images'&&!s.sky)switchTo(true);
 if(k==='split'){if(!s.ready||s.current===0)return;s.playing=false;s.split=!s.split;sync()}
 if(k.startsWith('date-')){s.playing=false;choose(+k.slice(5))}
 if(k.startsWith('mode-'))mode(+k.slice(5));
 if(k.startsWith('layer-')){
  const item=k.slice(6);if(s.live.has(item)){if(s.live.size===1)return;s.live.delete(item)}else s.live.add(item);
  all('[data-key="'+k+'"] svg',e=>e.outerHTML=icon(s.live.has(item)?'eye':'off'));sync()
 }
 if(k==='less'||k==='more')zoom(k==='less'?1/1.19:1.19);
 if(k==='ipdUp'||k==='ipdDown'){s.mm=clamp(s.mm+(k==='ipdUp'?1:-1),45,75);sync()}
 if(k==='reset'){
  s.zoom=1;s.panX=s.panY=0;s.pitch=-.25;s.theta=.23;s.cut=0;s.line=.52;s.split=s.playing=false;
  s.probe=null;s.live=new Set(layers.map(v=>v[0]));s.spin=false;paint()
 }
 if(k==='about'){if(s.mode!==1){mode(1);return}sources()}
 if(k==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
}
ui.addEventListener('click',e=>{let k=e.target.closest('button')?.dataset.key;if(k)action(k)});
ui.addEventListener('input',e=>{
 let k=e.target.dataset.range;
 if(k==='cut')s.cut=+e.target.value;
 if(k==='line')s.line=+e.target.value*.01;
 sync()
});
function local(e){
 const n=s.mode===1?1:2,r=stage.getBoundingClientRect();
 const left=r.x+((e.clientX-r.x)>=r.width/2&&n===2?r.width/2:0);
 return {x:((e.clientX-left)/r.width*n-geo.x)*geo.ratio/geo.width,y:(1-(e.clientY-r.y)/r.height-geo.y)/geo.width}
}
function sample(e){
 let {x,y}=local(e);
 if(Math.max(Math.abs(x),Math.abs(y))>=.495)return;
 if(Math.max(Math.abs(x/s.zoom+s.panX),Math.abs(y/s.zoom+s.panY))>=.497)return;
 s.probe={x:Math.floor((x/s.zoom+.5+s.panX)*880),y:Math.floor((y/s.zoom+.5+s.panY)*880)};probe()
}
const distance=()=>{let [a,b]=fingers.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);
 const pt=local(e);
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,line:s.split&&Math.abs(pt.x+.5-s.line)<.054});
 if(s.sky){sample(e)}else {s.spin=false;sync()}
};
canvas.onlostpointercapture=e=>fingers.delete(e.pointerId);
canvas.onpointermove=e=>{
 let p=fingers.get(e.pointerId);if(!p)return;
 const prev=fingers.size===2?distance():0;
 let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(prev){zoom(distance()/prev);return}
 if(s.sky){
  if(p.line){s.line=clamp(local(e).x+.5,.01,.99);sync()}
  else if(s.zoom>1){const r=ui.querySelector('.aperture').getBoundingClientRect();pan(s.panX-dx/(r.width*s.zoom),s.panY+dy/(r.height*s.zoom));probe();wake()}else sample(e)
 }else {s.theta+=dx*.008*(s.mode===2?2:1);s.pitch=clamp(s.pitch+dy*.008,-1.56,1.56);wake()}
};
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-.0014*clamp(e.deltaY,-140,140)))},{passive:false});
canvas.ondblclick=()=>action('reset');
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||dialog.open||e.target.tagName==='INPUT'&&e.key.startsWith('Arrow'))return;
 if(['1','2','3'].includes(e.key))mode(+e.key);
 if(e.key==='Escape'&&s.mode>1)mode(1);
 if(e.key==='+'||e.key==='=')action('ipdUp');
 if(e.key==='-')action('ipdDown');
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();rotate()}
 if(e.key.startsWith('Arrow')){
  e.preventDefault();const h=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  const v=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0;
  if(s.sky){if(e.shiftKey){let a=s.probe||{x:440,y:440};s.probe={x:clamp(a.x+h,3,876),y:clamp(a.y+v,3,876)};probe()}else if(h){s.playing=false;choose(clamp(s.current+h,0,data.images.length-1))}else zoom(1+v*.1)}
  else{s.spin=false;s.theta+=h*.11;s.pitch=clamp(s.pitch+v*.11,-1.56,1.56);sync()}
 }
});
addEventListener('resize',layout);
document.addEventListener('visibilitychange',()=>{last=0;stopSlide();fingers.clear();if(!document.hidden)wake()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('WebGL'))});
dialog.onclose=()=>{last=0;wake()};
function sources(){
 const link=(u,t)=>'<a target="_blank" rel="noopener noreferrer" href="'+u+'">'+t+' ↗</a>';
 dialog.innerHTML='<form method="dialog"><button aria-label="'+L('Schliessen','Close')+'">×</button></form><div class="flag">CAS A · '+L('Daten und Methode','Data and method')+'</div><h2>Cassiopeia A</h2>'+
 '<p>'+L('Was hat sich in knapp zwanzig Jahren bewegt? Vergleiche den hellen Ring mit der punktförmigen Quelle nahe der Mitte. Besonders am äusseren Rand rücken die feinen Bögen nach aussen.','What moved in nearly twenty years? Compare the bright ring with the point source near the middle. Look for faint arcs moving outwards along the rim.')+'</p>'+
 '<h3>'+L('Röntgenbilder','X-ray observations')+'</h3><p>'+L('Neun ausgewählte Aufnahmen von Chandra mit dem Instrument ACIS. Jede Jahreszahl steht für eine einzelne Beobachtung. Der Zeitraffer zeigt die Beobachtungen in gleicher Länge. Die Abstände zwischen den Messungen sind unterschiedlich.','Nine selected Chandra ACIS observations. Each year stands for one observation. Playback gives each image equal time despite the irregular intervals between observations.')+'</p>'+
 '<p>'+L('Die Ausschnitte zeigen 880 × 880 Pixel zu je 0,492 Bogensekunden. Die Ausrichtung folgt den Himmelskoordinaten der FITS-Dateien. Norden ist oben, Osten links. Ein kleiner Versatz von etwa einem Pixel ist möglich.','Each 880 × 880 crop uses 0.492 arcseconds per pixel. Registration follows the FITS sky coordinates, with north up and east left. Offsets of about a pixel are possible.')+'</p>'+
 '<p>'+L('Die Farben zeigen die relative Helligkeit. Für den Vergleich gleichen wir die Summe der Zählwerte je Ausschnitt an, glätten über 3 × 3 Pixel und komprimieren den Kontrast. Der Messpunkt nennt die ursprüngliche Zahl der registrierten Ereignisse. Belichtungszeiten und Empfindlichkeit des Detektors unterscheiden sich. Aus den Farben lässt sich keine absolute Helligkeitsänderung ableiten. 1 ks entspricht 1’000 Sekunden.','Display colours encode relative brightness. We equalise the total counts in each crop, smooth over 3 × 3 pixels and compress contrast. The pixel readout gives original counts. Detector sensitivity and exposures vary. The colours cannot establish absolute flux changes. 1 ks is 1,000 seconds.')+'</p>'+
 '<p>'+data.imageCredit+' · '+link('https://chandra.harvard.edu/photo/2024/timelapse/',L('Zum Vergleich','Time-lapse reference'))+'</p>'+
 '<details><summary>'+L('Originaldateien · FITS','Original FITS files')+'</summary><ul>'+data.images.map(a=>'<li>'+link(a.source,date(a)+' · ObsID '+a.id)+' · '+a.exp+' s</li>').join('')+'</ul></details>'+
 '<h3>'+L('Räumliche Rekonstruktion','Spatial reconstruction')+'</h3><p>'+L('Ein separates Modell nach T. DeLaney und Team kombiniert Röntgen-, Infrarot- und sichtbares Licht. Die räumliche Tiefe beruht unter anderem auf Dopplerverschiebungen und Annahmen zur Ausdehnung. Das Modell gehört keinem einzelnen Jahr der Bildfolge an.','This separate model by T. DeLaney and colleagues combines X-ray, infrared and optical observations. Depth is inferred using Doppler shifts and expansion assumptions. It is not a reconstruction of any one year in the image series.')+'</p>'+
 '<p>'+L('Die Farben unterscheiden die Flächen des Modells. Sie kennzeichnen rekonstruierte Strukturen, keine Mengenanteile. Die Punkte im Hintergrund sind dekorativ. Die Jets sind gerichtete Auswürfe. Weitere Strukturen umfassen optische Filamente, HETG-Daten und die kompakte Quelle. Die Schnitttiefe gibt an, wie weit die vorderen Schichten ausgeblendet sind.','The colours identify reconstructed structures. They do not measure abundance. Background stars are decorative. Jets are directed ejecta. Other structures include optical filaments, HETG data and the central compact source. Cut depth controls how much foreground is clipped.')+'</p>'+
 '<p>'+L('Für die XREAL One Pro im 3D-Modell die Taste 2 drücken und die Brille auf Half-SBS stellen. Mit + und − den Augenabstand anpassen. Mit 1 oder Esc zurück zu Mono. Die Röntgenbilder bleiben zweidimensional.','For XREAL One Pro, press 2 in the model and set the glasses to Half-SBS. Use + and − to adjust eye separation. Press 1 or Esc for mono. The X-ray observations stay two-dimensional.')+'</p>'+
 '<p>'+data.modelCredit+'</p><p>'+link('https://chandra.harvard.edu/photo/2009/casa2/',L('Rekonstruktion','Reconstruction'))+' · '+link('https://chandra.harvard.edu/resources/illustrations/3d_files.html','VTK')+' · '+link('./casa/observations.json',L('Datenverzeichnis','Data manifest'))+'</p>';
 stopSlide();dialog.showModal();dialog.scrollTop=0
}
async function boot(){
 gpu=create(canvas);
 let response=await fetch('./casa/observations.json');
 data=await response.json();
 if(data.release!==1||data.images.length!==9||data.size!==880)throw Error('Manifest');
 s.current=data.images.findIndex(im=>im.date.startsWith(params.get('year')||'2019'));
 if(s.current<0)s.current=data.images.length-1;
 canvas.ariaLabel=L('Cassiopeia A. Modell mit den Pfeiltasten drehen oder Aufnahme wechseln.','Cassiopeia A. Arrow keys rotate the model or change observations.');
 await switchTo(s.sky)
}
boot().catch(fail);
