'use strict';
const $=id=>document.getElementById(id),text=(id,s)=>$(id).textContent=s,cv=$('earth'),ctx=cv.getContext('2d'),bg=document.createElement('canvas'),g=bg.getContext('2d'),hist=$('chart'),hc=hist.getContext('2d')
let de=new URLSearchParams(location.search).get('lang')!=='en',tr=(a,b)=>de?a:b
const rad=Math.PI/180,pi=Math.PI,tau=2*pi,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mint='#90f7e2',gold='#ffb66c',reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let lon=26,lat=13,zoom=1,W,H,R,X,Y,dpr,land=[],points=[],hits=[],chosen,visible=[],show=[true,true],end=0,minute=1440,playing=false,speed=1,previous=0,lastDraw=0,dirty=true,baseDirty=true,drag=null,sourceState={},error=false
const fmt=n=>n.toLocaleString(de?'de-CH':'en-GB'),date=t=>new Date(t*1000).toISOString(),hm=t=>date(t).slice(11,16),day=t=>new Date(t*1000).toLocaleDateString(de?'de-CH':'en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}),vec=(a,b)=>[Math.cos(a*rad)*Math.cos(b*rad),Math.cos(a*rad)*Math.sin(b*rad),Math.sin(a*rad)]
const info=(id,txt)=>{$(id).title=txt;$(id).setAttribute('aria-label',txt)}
function language(){
 document.documentElement.lang=de?'de':'en';document.title='Living Earth'+' · ORBIT | Sebastien Spiess'
 $('brand').href=de?'/de/':'/';$('projects').href=$('brand').href+'#overview';$('monitor').href='/monitor/'+(de?'?read=de':'')
 text('projects',tr('Projekte','Projects'))
 for(const x of ['en','de'])$(x).setAttribute('aria-pressed',x===document.documentElement.lang)
 text('title','Living Earth')
 text('desc',tr('Drehe die Erde und entdecke die letzten 24 Stunden.','Turn the globe and explore the last 24 hours.'))
 $('q').querySelector('span').textContent=tr('Erdbeben','Earthquakes');$('f').querySelector('span').textContent=tr('Wärmezellen','Heat cells')
 text('legend',tr('Weltweit bis zur gewählten Zeit. Wärme allein bestätigt keinen Brand.','Worldwide up to the selected time. Heat alone does not confirm a fire.'))
 text('hint',tr('Ziehen zum Drehen  ·  Punkt auswählen','Drag to rotate  ·  Select a point'))
 text('latest',tr('Zum Ende','Latest'));text('method',tr('Daten & Methode','Data & method'))
 text('explain',tr('Die letzten 24 Stunden vor dem Datenstand. USGS meldet Erdbeben. NASA FIRMS liefert Wärmemessungen. Pro 15 Minuten und 0,5°-Rasterzelle zeigt ein Punkt die mittlere Position zum letzten Messzeitpunkt. Eine Zelle kann in mehreren Intervallen erscheinen. Die Balkenhöhe ist logarithmisch und zeigt die Anzahl der Einträge pro Viertelstunde. Fehlende Signale sind kein Beleg für fehlende Ereignisse.','24 hours before the snapshot. USGS reports earthquakes. NASA FIRMS provides thermal detections. Each point represents a 0.5° grid cell over 15 minutes, plotted at the mean position and time of the last observation. Cells may appear in multiple intervals. Bar height shows the number of records per quarter hour on a logarithmic scale. Missing signals do not rule out events.'))
 text('notes2',tr('¹ Rot zeigt vom Smithsonian am 15.11.2026 als fortdauernd geführte Ausbrüche, auch mit Pausen. Orange markiert offene NASA-Meldungen, bei Überlappung als Rand. Grau zeigt weitere Katalogeinträge. Keine Echtzeitwarnung. Violett zeigt modellierte Einwohner pro km² für 2025, aggregiert auf 0,5° inklusive Wasserflächen. Keine Aussage zu Betroffenen. Earth Shield ist rein grafisch.','¹ Red marks eruptions listed as continuing by Smithsonian on 15 Nov 2026, including intermittent activity. Orange marks open NASA reports, as an outline for overlaps. Grey marks other catalogue entries. No real-time warning. Purple shows modelled 2025 residents per km² aggregated to 0.5° including water. This does not estimate affected people. Earth Shield is visual only.'))
 info('pulse',tr('Erdbebenringe animieren','Animate earthquake rings'));info('plus',tr('Vergrössern','Zoom in'));info('minus',tr('Verkleinern','Zoom out'));info('center',tr('Auswahl zentrieren','Centre on selection'));info('prev',tr('Vorheriges Signal','Previous signal'));info('next',tr('Nächstes Signal','Next signal'));info('time',tr('Zeit in UTC','Time in UTC'));info('speed',tr('Geschwindigkeit','Playback speed'));info('earth',tr('Globus mit Pfeiltasten drehen, Plus und Minus zum Zoomen','Globe. Rotate with arrow keys, use plus or minus to zoom'))
 legend();text('more',tr('Sonnenstand näherungsweise nach NOAA. Ringe markieren Erdbeben, keine Wellenausbreitung. Heatmap nach Messanzahl, abhängig vom Zoom. Offene Vulkanmeldungen sind keine Bestätigung eines Ausbruchs. ISS als Bodenpunkt mit Bahn ±20 Minuten, Elemente maximal sieben Tage vom Zeitpunkt entfernt. Kabel schematisch, nur laut Quelle aktive Systeme.','Approximate solar position after NOAA. Rings mark earthquakes, not wave propagation. Heatmap based on detection counts and zoom. Open volcano reports do not confirm eruptions. ISS ground track ±20 minutes, elements within seven days of the selected time. Schematic cables listed as active by the source.'))
 playLabel();status();dirty=true;if(end)update()
}
function status(){
 const warning=end&&(Date.now()/1000-end>7200||Object.values(sourceState).some(x=>x!=='online'))
 text('status',error?tr('Daten nicht verfügbar. Bitte neu laden.','Data unavailable. Please reload.'):!end?tr('Daten werden geladen …','Loading data …'):(warning?tr('Datenstand prüfen · ','Check snapshot · '):'')+'USGS + NASA FIRMS  /  '+tr('Stand ','As of ')+day(end)+' · '+hm(end)+' UTC')
 $('status').style.color=warning||error?gold:''
}
function resize(){
 dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;X=W/2;Y=H/2-(W>1000?12:0)
 for(const c of [cv,bg]){c.width=W*dpr;c.height=H*dpr;c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)}
 hist.width=hist.clientWidth*dpr;hist.height=hist.clientHeight*dpr;hc.setTransform(dpr,0,0,dpr,0,0)
 baseDirty=dirty=true
}
let ca,sa,cb,sb
function proj(v){
 const h=ca*v[0]+sa*v[1],z=cb*h+sb*v[2],u=-sa*v[0]+ca*v[1],v2=sb*h-cb*v[2]
 return [X+R*u,Y+R*v2,z]
}
function line(points,col,w){
 g.beginPath();let on=false
 for(let v of points){let [x,y,z]=proj(v);if(z>=0){on?g.lineTo(x,y):g.moveTo(x,y);on=true}else on=false}
 g.lineWidth=w;g.strokeStyle=col;g.stroke()
}
const grid=[]
for(let a=-165;a<=180;a+=15)grid.push(Array.from({length:91},(_,i)=>vec(i*2-90,a)))
for(let a=-75;a<90;a+=15)grid.push(Array.from({length:181},(_,i)=>vec(a,i*2-180)))
function circle(c,x,y,r,fill,stroke,w=1){c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function background(){
 ca=Math.cos(lon*rad);sa=Math.sin(lon*rad);cb=Math.cos(lat*rad);sb=Math.sin(lat*rad)
 R=Math.min(W*(W>1000?.242:.448),H*(W>1000?.416:.444))*zoom
 g.clearRect(0,0,W,H)
 let seed=9705,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<W*H/2400;i++)circle(g,rand()*W,rand()*H,rand()*.95+.18,'rgba(151,208,249,'+(.15+rand()*.62)+')')
 let halo=g.createRadialGradient(X,Y,R*.97,X,Y,R*1.25);halo.addColorStop(0,'#51dbfb6b');halo.addColorStop(.23,'#238be628');halo.addColorStop(1,'#09588f00');circle(g,X,Y,R*1.25,halo)
 for(const tilt of [-.32,.5]){
  g.beginPath();g.ellipse(X,Y,R*1.36,R*.51,tilt,0,tau);g.strokeStyle='#78cdda47';g.lineWidth=.8;g.stroke()
  circle(g,X+Math.cos(tilt)*R*1.36,Y+Math.sin(tilt)*R*1.36,2.4,mint)
 }
 circle(g,X,Y,R*1.055,null,'#86daf54a',.8)
 for(let i=0;i<120;i++){let a=i*tau/120;g.beginPath();g.moveTo(X+Math.cos(a)*R*1.052,Y+Math.sin(a)*R*1.052);g.lineTo(X+Math.cos(a)*R*(i%5?1.063:1.08),Y+Math.sin(a)*R*(i%5?1.063:1.08));g.strokeStyle=i%5?'#94d9ec40':'#9ce9ff94';g.stroke()}
 let sea=g.createRadialGradient(X-R*.34,Y-R*.45,R*.01,X,Y,R);sea.addColorStop(0,'#16435d');sea.addColorStop(.65,'#071e35');sea.addColorStop(.93,'#061528');sea.addColorStop(1,'#10466e')
 circle(g,X,Y,R,sea);g.save();g.clip()
 for(const ring of land){
  let start=-1,pts=ring.map(proj)
  for(let i=0;i<pts.length;i++)if(pts[i][2]>=0){start=i;break}
  if(start<0)continue
  g.beginPath();g.moveTo(pts[start][0],pts[start][1]);let prev=pts[start],gap=false
  for(let i=1;i<=pts.length;i++){
   let next=pts[(i+start)%pts.length];if(next[2]<0){gap=true;continue}
   if(gap){const a=Math.atan2(prev[1]-Y,prev[0]-X),b=Math.atan2(next[1]-Y,next[0]-X);g.arc(X,Y,R,a,b,Math.sin(b-a)<0);gap=false}
   g.lineTo(next[0],next[1]);prev=next
  }
  g.closePath();g.fillStyle='#175166';g.fill();g.strokeStyle='#64c7d5a8';g.lineWidth=.72;g.stroke()
 }
 for(let l of grid)line(l,'#81d9f12e',.65)
 let shade=g.createRadialGradient(X,Y,R*.5,X,Y,R);shade.addColorStop(0,'#05112500');shade.addColorStop(.86,'#03101a50');shade.addColorStop(1,'#43cfff55');circle(g,X,Y,R,shade);g.restore()
 if(switches.pop)population()
 circle(g,X,Y,R,null,'#92e6ffce',1.2);baseDirty=false
}
const switches={pop:false,shield:false,solar:true,vol:false,sat:false,cable:false,density:false}
const labels={pop:['Bevölkerung','Population'],shield:['Earth Shield','Earth Shield'],solar:['Tag / Nacht','Day / night'],vol:['Vulkane','Volcanoes'],sat:['ISS','ISS'],cable:['Seekabel','Sea cables'],density:['Wärmekarte','Heatmap']}
const colors={pop:'#df93ff',sat:'#bbacff',vol:'#ff8278',cable:'#65ceff'}
let groups={sat:[],vol:[],cable:[]},records=[],loading=false,cableError=false,cableDate='',segments=[]
const timeAt=()=>end-86400+minute*60
const volcanoTypes={'Tuff ring':'Tuffring','Lava dome':'Lavadom','Stratovolcano':'Schichtvulkan','Pyroclastic cone':'Pyroklastischer Kegel','Fissure vent':'Eruptionsspalte','Caldera':'Caldera','Cone':'Kegel','Shield(pyroclastic)':'Pyroklastischer Schild','Lava cone':'Lavakegel','Complex':'Vulkankomplex','Compound':'Zusammengesetzter Vulkan','Volcanic field':'Vulkanfeld','Tuff cone':'Tuffkegel','Maar':'Maar','Crater rows':'Kraterreihe','Explosion crater':'Explosionskrater','Shield':'Schildvulkan'}
let catalog=[],volFilter=0
function buildCatalog(reports){
 catalog=window.orbitVolcanoes.map(([id,name,lat,lon,h,country,kind,active])=>({
  id,name,h,country,kindName:kind,active,type:'vol',a:[0,lat,lon],v:vec(lat,lon)
 }))
 for(const a of reports){
  const id=Number(String(a[4]).match(/[?&]vn=(\d+)/)?.[1])
  let e=catalog.find(v=>v.id===id)
  if(!e)e=catalog.find(v=>a[3]?.toLowerCase().startsWith(v.name.toLowerCase()+' volcano')&&Math.abs(v.a[1]-a[1])<.15&&Math.abs(v.a[2]-a[2])<.15)
  if(!e){e={a,v:vec(a[1],a[2]),name:a[3],type:'vol'};catalog.push(e)}
  e.report=Math.max(e.report||0,a[0])
 }
 catalog.sort((a,b)=>Number(!!b.active)-Number(!!a.active)||Number(!!b.report)-Number(!!a.report)||a.name.localeCompare(b.name))
 groups.vol=catalog
}
function volcanicColor(e){return e.active?'#ff536a':e.report?'#ffac4e':'#adc1d2'}
function filters(){
 $('vf').hidden=!switches.vol
 $('popkey').hidden=!switches.pop
 text('perkm',tr('Einw./km² · 2025','People/km² · 2025'))
 text('shieldnote',switches.shield?tr('Earth Shield · visueller Effekt','Earth Shield · visual effect'):'')
 for(let i=0;i<3;i++){
  let b=$('vf'+i)
  b.setAttribute('aria-pressed',i===volFilter)
  b.textContent=[tr('Alle','All'),tr('Meldung','Report'),tr('Ausbruch','Eruption')][i]
 }
}
for(let i=0;i<3;i++)$('vf'+i).onclick=()=>{
 volFilter=i;pause();groups.vol=catalog.filter(e=>i===0||!!(i===1?e.report:e.active))
 chosen=groups.vol[0];focus();update()
}
const idx=(a,b)=>clamp(Math.floor((90-a)*2),0,359)*720+((Math.floor((b+180)*2)%720+720)%720)
const popArea=Array.from({length:360},(_,i)=>6371**2*.5*rad*(Math.sin((90-i*.5)*rad)-Math.sin((89.5-i*.5)*rad)))
function densityAt(i){return window.orbitPop[i]/popArea[Math.floor(i/720)]}
const popColors=['#615dcc77','#6955dfab','#8f56f8c0','#c674ffdf','#fb98fd','#fff2fe']
let popDots
function population(){
 if(!popDots){
  popDots=popColors.map(()=>[])
  window.orbitPop.forEach((n,i)=>{
   if(!n)return
   let k=densityAt(i)
   if(k>=1)popDots[k<5?0:k<20?1:k<100?2:k<500?3:k<1000?4:5].push(vec(89.75-.5*Math.floor(i/720),i%720*.5-179.75))
  })
 }
 g.save();circle(g,X,Y,R);g.clip()
 let size=Math.max(1.4,R*.0092)
 popDots.forEach((arr,i)=>{
  g.fillStyle=popColors[i];g.beginPath()
  for(const v of arr){
   let [x,y,z]=proj(v)
   if(z>0&&x>=0&&x<=W&&y>=0&&y<=H)g.rect(x-size/2,y-size/2,size,size)
  }
  g.fill()
 })
 g.restore()
}
function popHit(x,y){
 const u=(x-X)/R,v=(y-Y)/R,z=Math.sqrt(1-u*u-v*v)
 if(!Number.isFinite(z))return false
 const a=Math.asin(clamp(sb*z-cb*v,-1,1))/rad,b=lon+Math.atan2(u,cb*z+sb*v)/rad
 const i=idx(a,b)
 if(!window.orbitPop[i])return false
 const r=89.75-.5*Math.floor(i/720),l=i%720*.5-179.75
 chosen={type:'pop',name:'GHS-POP',v:vec(r,l),a:[0,r,l]};return true
}
function earthShield(t){
 rc.save();rc.globalAlpha=.6
 circle(rc,X,Y,R*1.126,null,'#50ffe690',1)
 const offset=reduced?.5:(t%1800)/1800
 for(let i=0;i<8;i++){
  const a=(i+offset)*pi/8,h=Math.cos(a),r=Math.sin(a)
  rc.beginPath()
  for(let j=0;j<=128;j++){
   const q=tau*j/128,x=r*Math.cos(q),d=r*Math.sin(q),y=sb*d-cb*h,z=cb*d+sb*h
   const px=X+R*1.126*x,py=Y+R*1.126*y
   if(z<0&&x*x+y*y<.79)rc.moveTo(px,py)
   else rc.lineTo(px,py)
  }
  rc.globalAlpha=.13+.49*r;rc.strokeStyle='#68ffec';rc.lineWidth=1.1;rc.stroke()
 }
 rc.restore()
}

function legend(){
 filters()
 for(let id in switches){
  text(id,tr(...labels[id]));$(id).setAttribute('aria-pressed',switches[id])
 }
 text('legend',switches.vol?tr('Grau · Katalog / Orange · offene Meldung / Rot · fortdauernd am 15.11.26¹','Grey · catalogue / Orange · open report / Red · continuing on 15 Nov 2026¹'):switches.density?tr('Gelb bis Weiss = viele Messungen im Bildausschnitt, keine Temperatur.','Yellow to white = many detections in view, not temperature.'):tr('Wärme allein bestätigt keinen Brand.','Heat alone does not confirm a fire.'))
 text('context',[
  switches.vol?fmt(groups.vol.length)+' · '+tr('GVP 15.11.2026 + offene EONET-Meldungen','GVP 15 Nov 2026 + open EONET reports'):'',
  switches.sat?(groups.sat.length?tr('ISS · berechnet','ISS · modelled'):tr('Keine aktuellen Bahndaten','No recent orbital data')):'',
  switches.cable?(loading?tr('Lade Kabel …','Loading cables …'):cableError?tr('Kabel nicht verfügbar','Cables unavailable'):'TeleGeography · CC BY-NC-SA 3.0 · '+(cableDate||tr('Momentaufnahme','Snapshot'))):''
 ].filter(Boolean).join(' / '))
}
function position(rec,t){
 try{
  const d=new Date(t*1000),p=satellite.propagate(rec,d)?.position
  if(!p)return
  const {latitude,longitude,height}=satellite.eciToGeodetic(p,satellite.gstime(d))
  if(Number.isFinite(latitude+longitude+height))return [t,latitude/rad,longitude/rad,height]
 }catch{}
}
function moveSatellites(){
 const t=timeAt()
 groups.sat=switches.sat?records.filter(o=>Math.abs(o.epoch-t)<604800).filter(o=>{
  const a=position(o.rec,t);if(!a)return false
  o.a=a;o.v=vec(a[1],a[2]);return true
 }):[]
}
async function cables(){
 loading=true;cableError=false;legend()
 try{
  const [geo,health]=await Promise.all([get('/internet/api/cables'),get('/internet/api/health').catch(()=>null)])
  cableDate=health?.sources?.cables?.source_date?.slice(0,10)||''
  groups.cable=geo.features.filter(f=>f.properties.reported_status==='active').flatMap(f=>{
   const paths=f.geometry.coordinates.filter(l=>l.length>1)
   if(!paths.length)return []
   const line=paths.reduce((a,b)=>a.length>b.length?a:b),[b,a]=line[Math.floor(line.length/2)]
   return [{type:'cable',name:f.properties.name,a:[0,a,b],v:vec(a,b),lines:paths.map(l=>l.map(([x,y])=>vec(y,x)))}]
  })
  if(!groups.cable.length)throw Error()
 }catch{cableError=true}
 loading=false
}
for(const id in switches)$(id).onclick=async()=>{
 if(!end)return
 switches[id]=!switches[id]
 if(switches.density)show[1]=true
 if(id==='cable'&&switches.cable&&!groups.cable.length&&!loading)await cables()
 if(id==='pop'){baseDirty=true;if(switches.pop&&chosen?.type==='sat')chosen=null}
 if(id==='shield'){lastPulse=0;rc.clearRect(0,0,W,H)}
 if(id==='sat')moveSatellites()
 if(groups[id]&&switches[id]&&groups[id].length){
  pause();chosen=groups[id][0];focus()
 }
 if(id==='density'&&switches.density)chosen=points.findLast(o=>o.kind===1&&o.m<=minute)
 update()
}
function shadeEarth(){
 const d=new Date(timeAt()*1000),y=d.getUTCFullYear(),mins=d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60
 const a=tau*(+d-Date.UTC(y,0,1)-43200000)/(Date.UTC(y+1,0,1)-Date.UTC(y,0,1)),c=Math.cos,s=Math.sin
 const eq=229.18*(.000075+.001868*c(a)-.032077*s(a)-.014615*c(2*a)-.040849*s(2*a))
 const dec=.006918-.399912*c(a)+.070257*s(a)-.006758*c(2*a)+.000907*s(2*a)-.002697*c(3*a)+.00148*s(3*a)
 const [x,y0,z]=proj(vec(dec/rad,180-(mins+eq)/4))
 ctx.save();ctx.translate(X,Y);ctx.rotate(Math.atan2(y0-Y,x-X))
 ctx.beginPath();ctx.arc(0,0,R,pi/2,1.5*pi)
 ctx.ellipse(0,0,Math.abs(R*z),R,0,1.5*pi,pi/2,z>0)
 ctx.fillStyle='#00021ca8';ctx.fill()
 ctx.beginPath();ctx.ellipse(0,0,Math.abs(R*z),R,0,1.5*pi,pi/2,z>0)
 ctx.strokeStyle='#ffdea580';ctx.lineWidth=1;ctx.shadowBlur=10;ctx.shadowColor=gold;ctx.stroke();ctx.restore()
 if(z>0){circle(ctx,x,y0,9,'#ffd48338');circle(ctx,x,y0,3,'#fff4b7')}
}
const glow=document.createElement('canvas'),brush=glow.getContext('2d')
glow.width=glow.height=60
const ink=brush.createRadialGradient(30,30,0,30,30,30)
ink.addColorStop(0,'#ffb72d99');ink.addColorStop(.38,'#ff480b51');ink.addColorStop(1,'#fd226000');brush.fillStyle=ink;brush.fillRect(0,0,60,60)
function underlay(){
 if(switches.solar&&end)shadeEarth()
 if(switches.density){
  ctx.save();circle(ctx,X,Y,R);ctx.clip();ctx.globalCompositeOperation='lighter'
  for(const e of visible)if(e.kind===1){
   const [x,y,z]=proj(e.v);if(z<0)continue
   ctx.globalAlpha=Math.min(.45,.028*Math.sqrt(e.a[3]));ctx.drawImage(glow,x-10,y-10,20,20)
  }
  ctx.restore()
 }
 segments=[]
 if(switches.cable)for(const e of groups.cable){
  ctx.beginPath()
  for(const l of e.lines){
   let last
   for(const p of l){
    const [x,y,z]=proj(p);if(z<0){last=null;continue}
    if(last){ctx.lineTo(x,y);segments.push([...last,x,y,e])}else ctx.moveTo(x,y)
    last=[x,y]
   }
  }
  ctx.strokeStyle=chosen===e?'white':'#65ceffb8';ctx.lineWidth=chosen===e?2.7:1;ctx.stroke()
 }
}
function overlay(){
 if(switches.vol)for(const e of groups.vol.slice().sort((a,b)=>(!!a.active*2+!!a.report)-(!!b.active*2+!!b.report))){
  let [x,y,z]=proj(e.v);if(z<0)continue
  hits.push([x,y,e])
  if(!e.active&&!e.report){circle(ctx,x,y,zoom>1.6?3:1.85,'#b0c1d4bb');continue}
  ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x+6,y+5);ctx.lineTo(x-6,y+5);ctx.closePath();ctx.fillStyle=volcanicColor(e);ctx.fill();if(e.active&&e.report){ctx.strokeStyle=gold;ctx.lineWidth=1.5;ctx.stroke();continue};ctx.strokeStyle='#280820';ctx.stroke()
 }
 if(switches.sat)for(const e of groups.sat){
  if(e===chosen){
   ctx.beginPath();let pen=false
   for(let n=-20;n<=20;n++){
    const p=position(e.rec,timeAt()+n*60);if(!p){pen=false;continue}
    const [x,y,z]=proj(vec(p[1],p[2]));if(z<0){pen=false;continue}
    pen?ctx.lineTo(x,y):ctx.moveTo(x,y);pen=true
   }
   ctx.strokeStyle=colors.sat;ctx.lineWidth=1.6;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([])
  }
  const [x,y,z]=proj(e.v);if(z<0)continue
  hits.push([x,y,e]);ctx.save();ctx.translate(x,y);ctx.rotate(-.48);ctx.fillStyle=colors.sat
  for(let i of [-1,1])ctx.fillRect(i*7-3,-2,6,4)
  ctx.fillStyle='#fff';ctx.fillRect(-3,-4,6,8);ctx.restore()
 }
}
function cableHit(x,y){
 let best=7
 for(let [u,v,a,b,e] of segments){
  const dx=a-u,dy=b-v,t=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1),0,1),dist=Math.hypot(x-u-t*dx,y-v-t*dy)
  if(dist<best){chosen=e;best=dist}
 }
 return best<7
}
function special(e,row){
 const a=e.a,k=e.type
 text('signal',k==='pop'?'GHS-POP / 2025':k==='vol'?'GVP · '+(e.id||'EONET'):k==='sat'?'SATNOGS / SGP4':'TELEGEOGRAPHY')
 $('signal').style.color=k==='vol'?volcanicColor(e):colors[k];text('place',e.name)
 let url
 if(k==='pop'){
  text('place',tr('Bevölkerung','Population'))
  row(tr('Raster','Grid'),'0.5° × 0.5°')
  row(tr('Einwohner ca.','Est. residents'),fmt(window.orbitPop[idx(a[1],a[2])]))
  url='https://human-settlement.emergency.copernicus.eu/ghs_pop2023.php'
 }else if(k==='vol'){
  if(!e.id)text('signal','NASA EONET');if(e.country)text('coords',e.country+' · '+$('coords').textContent)
  const type=(e.kindName||'–').replace(/\(e?s\)/g,'')
  row(tr('Typ','Type'),de?volcanoTypes[type.replace('?','')]||type:type)
  if(e.h!=null)row(tr('Höhe','Elevation'),fmt(e.h)+' m')
  if(e.id)row('GVP · 15.11.26',e.active?tr('Ausbruch¹','Eruption¹'):tr('Katalog','Catalogue'))
  if(e.report)row(tr('EONET ab','EONET from'),day(e.report))
  url=e.id?'https://volcano.si.edu/volcano.cfm?vn='+e.id:'https://eonet.gsfc.nasa.gov/'
 }else if(k==='sat'){
  row(tr('Höhe ca.','Est. height'),Math.round(a[3])+' km');row('UTC',hm(a[0]));row(tr('Bahndaten','Elements'),day(e.epoch))
  url='https://db.satnogs.org/api/tle/?norad_cat_id='+e.id
 }else{
  text('coords',tr('Schematischer Verlauf','Schematic route'))
  row(tr('Datenstand','Snapshot'),cableDate||'–');row('Status',tr('Aktiv laut Quelle','Listed active'))
  url='https://github.com/JesseCallahanBryant/undersea-cables'
 }
 $('source').href=url;text('source',tr('Quelle','Source')+' ↗')
}
function draw(){
 if(baseDirty)background()
 ctx.clearRect(0,0,W,H);ctx.drawImage(bg,0,0,W,H);hits=[];underlay()
 for(let kind of [1,0]){
  ctx.fillStyle=kind?gold:mint;ctx.strokeStyle=mint;ctx.lineWidth=1.3;ctx.beginPath()
  for(let e of visible){
   if(e.kind!==kind)continue
   let [x,y,z]=proj(e.v);if(z<0||x<0||x>W||y<0||y>H)continue
   hits.push([x,y,e]);if(kind&&switches.density)continue;let r=kind?Math.min(3,1.05+Math.log2(e.a[3]+1)*.23):Math.max(3,e.a[3]||4)
   ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,tau)
   if(!kind)circleDot(x,y,1.6)
  }
  if(kind){ctx.globalAlpha=.69;ctx.fill();ctx.globalAlpha=1}else ctx.stroke()
 }
 function circleDot(x,y,r){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,tau)}
 overlay()
 if(chosen){let [x,y,z]=proj(chosen.v);if(z>=0){let col=chosen.type==='vol'?volcanicColor(chosen):colors[chosen.type]||(chosen.kind?gold:mint);circle(ctx,x,y,17,col+'14',col+'72');circle(ctx,x,y,10,'#071220ad','#fff',1.4);circle(ctx,x,y,4,col);ctx.beginPath();ctx.moveTo(x+11,y-11);ctx.lineTo(x+29,y-29);ctx.lineTo(x+55,y-29);ctx.strokeStyle=col;ctx.stroke()}}
 chart();dirty=false
}
function chart(){
 const w=hist.clientWidth,h=hist.clientHeight,bins=Array.from({length:96},()=>[0,0])
 for(const e of points)if(show[e.kind])bins[Math.min(95,Math.floor(e.m/15))][e.kind]++
 const peak=Math.max(1,...bins.map(([a,b])=>a+b)),v=minute/1440*w
 hc.clearRect(0,0,w,h)
 bins.forEach(([a,b],i)=>{let x=i*w/96,bw=Math.max(1,w/96-2),y=h-3-(h-11)*Math.log1p(a+b)/Math.log1p(peak);hc.globalAlpha=x>v?.27:1;hc.fillStyle=b?gold:a?mint:'#284454';hc.fillRect(x,y,bw,h-y);if(a){hc.fillStyle=mint;hc.fillRect(x,y,bw,4)}})
 hc.globalAlpha=1;hc.fillStyle='#fff';hc.fillRect(Math.min(w-2,v),0,2,h);circle(hc,clamp(v,4,w-4),4,4,'white')
}
function focus(){if(chosen){lat=chosen.a[1];lon=chosen.a[2]}else{lon=26;lat=13}baseDirty=dirty=true}
function placeName(place){
 if(!de||!place)return place
 const dirs={N:'nördlich',S:'südlich',E:'östlich',W:'westlich',NE:'nordöstlich',SE:'südöstlich',SW:'südwestlich',NW:'nordwestlich'}
 return place.replace(/^(\d+) km ([NESW]+) of /,(_,dist,d)=>dist+' km '+(dirs[d]||d.replace('E','O'))+' von ').replace('central Mid-Atlantic Ridge','Zentraler Mittelatlantischer Rücken')
}
function card(){
 const e=chosen, a=e?.a,k=e?.kind
 $('source').hidden=!e;$('next').disabled=$('prev').disabled=!e
 text('signal',!e?tr('AUSWAHL','SELECTION'):k?'NASA FIRMS / VIIRS':'USGS / '+tr('SEISMIK','SEISMIC'))
 $('signal').style.color=k?gold:mint
 text('place',!e?(!show.some(Boolean)?tr('Ebene auswählen','Choose a layer'):tr('Noch kein Signal','No signal yet')):k?tr('Wärmesignal','Heat signal'):(placeName(a[5])||tr('Erdbeben','Earthquake')))
 text('coords',!e?tr('Zeit oder Ebene ändern','Change time or layer'):[Math.abs(a[1]).toFixed(2)+'° '+(a[1]>=0?'N':'S'),Math.abs(a[2]).toFixed(2)+'° '+(a[2]>=0?(de?'O':'E'):'W')].join('  ·  '))
 const dl=$('detail');dl.replaceChildren();if(!e)return
 function row(label,v){const key=document.createElement('dt'),value=document.createElement('dd');key.textContent=label;value.textContent=v;dl.append(key,value)}
 if(e.type){
  special(e,row);$('prev').disabled=$('next').disabled=(groups[e.type]?.length||0)<2
  if(switches.pop&&['pop','vol'].includes(e.type))popRow()
  return
 }
 function popRow(){const n=densityAt(idx(a[1],a[2]));row(tr('Dichte 2025','Density 2025'),n===0?'–':(n<1?'<1':fmt(Math.round(n)))+' /km²')}
 if(switches.pop)popRow()
 row(tr('Zeit','Time'),(de?date(a[0]).slice(8,10)+'.'+date(a[0]).slice(5,7)+'.':date(a[0]).slice(5,10))+' '+hm(a[0])+' UTC')
 if(k){row(tr('Messungen','Detections'),fmt(a[3]));row(tr('Raster','Cell'),'0.5° / 15 min')}
 else{row('Magnitude',a[3]==null?'–':'M '+Number(a[3]).toFixed(1));row(tr('Tiefe','Depth'),a[4]==null?'–':Math.round(a[4])+' km')}
 $('source').href=k?'https://firms.modaps.eosdis.nasa.gov/map/#d:24hrs;@'+a[2]+','+a[1]+',7z':String(a[6]).startsWith('https://earthquake.usgs.gov/')?a[6]:'https://earthquake.usgs.gov/'
 text('source',tr('Quelle','Source')+' ↗')
}
function update(){
 const now=end-86400+minute*60
 visible=points.filter(e=>show[e.kind]&&e.m<=minute)
 quakeList=visible.filter(e=>e.kind===0);const count=quakeList.length
 for(let k of [0,1]){let el=$(k?'f':'q');el.setAttribute('aria-pressed',show[k]);el.querySelector('b').textContent=show[k]?fmt(k?visible.length-count:count):'–'}
 moveSatellites()
 if(playing&&chosen?.type==='sat'&&!drag&&!reduced)focus()
 if(chosen?.type&&(!switches[chosen.type]||chosen.type!=='pop'&&!groups[chosen.type].includes(chosen)))chosen=null
 if(!chosen?.type&&(!visible.includes(chosen)||playing))chosen=visible.at(-1)||['vol','sat','cable'].flatMap(k=>switches[k]?groups[k]:[])[0]
 legend()
 text('stamp',day(now)+' · UTC');text('clock',hm(now));$('time').value=minute;$('time').setAttribute('aria-valuetext',day(now)+' '+hm(now)+' UTC')
 $('ticks').replaceChildren(...[0,6,12,18,24].map(hour=>{const s=document.createElement('span');s.textContent=hm(end-86400+hour*3600);return s}))
 card();dirty=true
}
function playLabel(){text('play',playing?'Ⅱ':'▶');info('play',playing?'Pause':tr('Abspielen','Play'))}
function pause(){playing=false;playLabel()}
$('play').onclick=()=>{if(playing)return pause();if(minute>=1440)minute=0;playing=true;previous=performance.now();playLabel();update()}
$('time').oninput=()=>{pause();minute=Number($('time').value);update()}
$('latest').onclick=()=>{pause();minute=1440;update()}
$('speed').onclick=()=>{speed=speed===4?1:speed*2;text('speed',speed+'×')}
for(let k of [0,1])$(k?'f':'q').onclick=()=>{show[k]=!show[k];if(k&&!show[k])switches.density=false;if(show[k])chosen=points.findLast(e=>e.kind===k&&e.m<=minute);if(end)update()}
for(const l of ['en','de'])$(l).onclick=()=>{de=l==='de';history.replaceState(null,'','?lang='+l);language()}
for(const [id,delta] of [['prev',-1],['next',1]])$(id).onclick=()=>{const list=chosen?.type?groups[chosen.type]:visible.filter(e=>e.kind===chosen?.kind);if(!list?.length)return;pause();chosen=list[(list.indexOf(chosen)+delta+list.length)%list.length];focus();card()}
function magnify(k){zoom=clamp(zoom*k,.74,3);baseDirty=dirty=true}
$('plus').onclick=()=>magnify(1.26);$('minus').onclick=()=>magnify(1/1.26);$('center').onclick=()=>{zoom=1;focus()}
cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,lon,lat};cv.setPointerCapture(e.pointerId)}
cv.onpointermove=e=>{if(!drag)return;lon=drag.lon-(e.clientX-drag.x)*72/R;lat=clamp(drag.lat+(e.clientY-drag.y)*72/R,-89,89);baseDirty=dirty=true}
cv.onpointercancel=()=>drag=null
cv.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){let min=19;if(switches.cable&&cableHit(e.offsetX,e.offsetY))min=6;for(let [x,y,pt] of hits){let dist=Math.hypot(x-e.offsetX,y-e.offsetY);const score=dist+(pt.type?0:switches.pop?5:3);if(score<=min&&dist<=(pt.type?9:switches.pop?4:15)){min=score;chosen=pt}}if(min<19||switches.pop&&popHit(e.offsetX,e.offsetY)){pause();card();dirty=true}}drag=null}
cv.onkeydown=e=>{if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','+','-'].includes(e.key))return;e.preventDefault();if(e.key==='+'||e.key==='-')magnify(e.key==='+'?1.25:.8);else{lat=clamp(lat+(e.key==='ArrowUp'?8:e.key==='ArrowDown'?-8:0),-89,89);lon+=e.key==='ArrowLeft'?-10:e.key==='ArrowRight'?10:0;baseDirty=dirty=true}}
const ripples=$('ripples'),rc=ripples.getContext('2d')
let quakeList=[],lastPulse=0,pulsing=!reduced
$('pulse').setAttribute('aria-pressed',pulsing)
$('pulse').onclick=()=>{
 pulsing=!pulsing;$('pulse').setAttribute('aria-pressed',pulsing)
 rc.clearRect(0,0,W,H)
}
function frame(t){if(playing&&t-previous>85){const dt=Math.min(t-previous,300);previous=t;minute=Math.min(1440,minute+dt*.048*speed);if(!reduced&&!drag){lon+=dt*.003;baseDirty=true}update();if(minute===1440)pause()}if(dirty&&t-lastDraw>24){draw();lastDraw=t;lastPulse=0}
 if((pulsing||switches.shield)&&(lastPulse===0||t-lastPulse>66)&&W){
  lastPulse=t
  if(ripples.width!==cv.width||ripples.height!==cv.height){ripples.width=cv.width;ripples.height=cv.height;rc.setTransform(dpr,0,0,dpr,0,0)}
  rc.clearRect(0,0,W,H)
  if(switches.shield)earthShield(t)
  if(pulsing)for(const e of quakeList){const [x,y,z]=proj(e.v);if(z<0)continue;const f=(t/2300+e.m/59)%1;rc.globalAlpha=(1-f)*.65;circle(rc,x,y,5+14*f,null,mint)}
 }
 requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
new ResizeObserver(resize).observe(cv);new ResizeObserver(resize).observe(hist);resize();language();requestAnimationFrame(frame)
async function get(url){const r=await fetch(url);if(!r.ok)throw Error();return r.json()}
async function load(){
 for(const id in switches)$(id).disabled=true
 try{
  const [data,map]=await Promise.all([get('/monitor/api/orbit'),get('/assets/cyber-continents.bf5287202d.json')])
  land=map.flatMap(pair=>pair[1].map(path=>path.map(([lon,lat])=>vec(lat,lon))))
  buildCatalog(data.volcanoes)
  const names={25544:'ISS'}
  if(window.satellite)for(const [id,l1,l2] of data.satellites){if(id!==25544)continue
   try{const rec=satellite.twoline2satrec(l1,l2);records.push({rec,id,name:names[id]||String(id),type:'sat',epoch:(rec.jdsatepoch-2440587.5)*86400})}catch{}
  }
  end=data.end;for(const id in switches)$(id).disabled=false;sourceState=data.sources
  points=[data.earthquakes,data.heat].flatMap((rows,kind)=>rows.map(a=>({a,kind,v:vec(a[1],a[2]),m:clamp((a[0]-end+86400)/60,0,1440)}))).sort((a,b)=>a.m-b.m)
  chosen=points.filter(e=>!e.kind&&e.a[2]>-28&&e.a[2]<84&&e.a[1]>-35&&e.a[1]<58).at(-1)||points.find(e=>!e.kind)||points.at(-1)
  if(chosen&&Math.abs(chosen.a[2]-lon)>65)focus()
  $('time').disabled=$('play').disabled=false;update();baseDirty=true
 }catch{error=true}status()
}
load()
