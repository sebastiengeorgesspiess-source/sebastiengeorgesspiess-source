/* Orbit. Natural Earth public domain land, 1:110m, sampled locally. */
(()=>{
'use strict';
const canvas=document.getElementById('orbit-globe'), button=document.getElementById('orbit-motion');
const px=Math.min(1.6,Math.max(1,(devicePixelRatio||1)*.52));
const scale=Math.round(px*760)/760;
canvas.width=Math.round(760*scale);canvas.height=Math.round(570*scale);
const ctx=canvas.getContext('2d');
if(!ctx)return;
const rad=Math.PI/180,tau=2*Math.PI,land=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8DwD4/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj/z////30AAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP///f///w8AAPQDgAEAAMADAAAAAAAAAAAAAABg3Nw//////wcAAB8AAAAAAAA4AAAAAAAAAAAAAAADgOEH/////wcAAAwAAAAAAAAwAAAAAAAAAAAAAAC8eZwDAP7//wcAAAAAAMAHAPD/DwD4AQAAAAAAAOADAAIAAPz//wMAAAAAAHAAAPz/AwAAAAAAAAAAAPBf8/MDAPj//wEAAAAAABjAwP///z/gAAAAA4ABAED8A/P/APD//wEAAAAAADjw/v///z//HwCAAPj/w9/834PhB9j//wAAAPA/AADj/v///////xM+A/z///8Px9+hD/D/DwAAAPz/Y/z//f//////////N/T///////+Bf/D/AQAAAP6/5///////////////GP7////////wJ+AfAH4AAD9++P//////////////IPD//////88GH+AfAAgAwJ////////////////9/AP7//////wN1CIAPAAAA+M////////////////8fAPzf/////wHwAwAGAAAA+M////////////////ADAPAB+P///wHwMwAAAAAA8I////////////9/YBwAAIAGgP///wPgfwAAAABwAAf///////////8fAB8AACAAAP///x/gfwAAAAAwYMf///////////8PAB8AAAQAAP7////5/wMAAABsQOj///////////8HAAcAAAAAgPz////5/wcAAADs+P////////////9/AAcAAAAAAPj////7/wMAAADg/f////////////9/AAEAAAAAAPz/////jwYAAAAw/v////////////+/AAAAAAAAAOD/////Gx8AAADg//////////////9fAAAAAAAAAOD/////nxAAAADA/////f/////////fAAAAAAAAAOD//////wAAAACA//9P/vj///////9PAAAAAAAAAOD/////EwAAAACA//wHfPz////////HAAAAAAAAAOD/////AQAAAAD8g/MD+Pj//////3/gAAAAAAAAAOD///9/AAAAAAD8Aeb//fH//////z8gAAAAAAAAAOD///9/AAAAAAD8IGT+//n//////xpgAAAAAAAAAMD///8/AAAAAAD8AMf+//D/////fzggAAAAAAAAAID///8fAAAAAABwfgB8/////////zE4AAAAAAAAAID///8fAAAAAADwfwBh/////////zA/AAAAAAAAAAD+//8HAAAAAAD4fwCA/////////4AHAAAAAAAAAAD8//8DAAAAAAD8/+OA/////////4EAAAAAAAAAAAD0//8DAAAAAAD+/+///////////wEAAAAAAAAAAADo/wkCAAAAAAD+//////z//////wEAAAAAAAAAAADYfwACAAAAAID///////n//////wAAAAAAAAAAAACgfwAWAAAAAMD///9//+H//////wAAAAAAAAAAAAAgfwAAAAAAAMD///9//jPg////fwEAAAAAAAAAAABAfgACAAAAAOD//////H/A////PwEAAAAAAEAAAAAAfAAYAAAAAOD//////f/A/+f/BwAAAAAAAAAAAAAAfDgwAAAAAOD/////+X8A/8N/AgAAAAAAAAAAAAAA+B1ACwAAAOD/////+T8A/4B/AwEAAAAAAAAAAAAA4B8AAAAAAOD/////8x8AfoB/AAMAAAAAAAAAAAAAgPwAAAAAAOD/////8wcAPoD+AAEAAAAAAAAAAAAAAPgAAAAAAOD/////7wAAHAD+AQMAAAAAAAAAAAAAAMAAAAAAAOD/////PwAAHAD8AQEAAAAAAAAAAAAAAIDAAgAAAMD/////HwMAHADggAIAAAAAAAAAAAAAAIDhfwAAAID//////wMAOABAAAoAAAAAAAAAAAAAAADy/wAAAID//////wEAKAAGAA4AAAAAAAAAAAAAAADw/wEAAAD//////wEAIAAMIAwAAAAAAAAAAAAAAADw/x8AAAB8+P///wAAAIAZYAAAAAAAAAAAAAAAAADw/z8AAAAAwP//fwAAAAAbOAAAAAAAAAAAAAAAAAD4/z8AAAAAwP//PwAAAAAefAAAAAAAAAAAAAAAAAD8/z8AAAAAwP//HwAAAAAcPycAAAAAAAAAAAAAAAD8//8BAAAAwP//DwAAAAAYPqIBAAAAAAAAAAAAAAD8//8DAAAAwP//BwAAAAA4vgEaAAAAAAAAAAAAAAD8//8/AAAAgP//BwAAAABwEBL/IAAAAAAAAAAAAAD8////AQAAAP//AwAAAABggALyEQAAAAAAAAAAAAD8////AQAAAP//AwAAAADABwDwAwEAAAAAAAAAAAD4////AQAAAP7/AwAAAAAAXBPwBgQAAAAAAAAAAADw////AAAAAP7/BwAAAAAAgAUADAQAAAAAAAAAAADw//9/AAAAAP7/BwAAAAAAAAABAAAAAAAAAAAAAADg//9/AAAAAP//BwEAAAAAAIDHAAAAAAAAAAAAAADg//8/AAAAAP//BwEAAAAAANDDAAAAAAAAAAAAAADA//8/AAAAAP//xwEAAAAAAPjHAQAAAAAAAAAAAAAA//8/AAAAAP//4QEAAAAAAP7fAQAAAAAAAAAAAAAA/v8/AAAAAP//4AEAAAAAAP7/AwAAAAAAAAAAAAAA/v8fAAAAAP5/4AAAAAAAgP//ByAAAAAAAAAAAAAA/v8fAAAAAP7/4AAAAAAA8P//D0AAAAAAAAAAAAAA/v8DAAAAAP7/4AAAAAAA8P//HwAAAAAAAAAAAAAA/v8AAAAAAPx/YAAAAAAA8P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA+P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA8P//PwAAAAAAAAAAAAAA/38AAAAAAPgfAAAAAAAA4P//PwAAAAAAAAAAAAAA/z8AAAAAAPAPAAAAAAAA4P//PwAAAAAAAAAAAAAA/x8AAAAAAPAHAAAAAAAA4A/+PwAAAAAAAAAAAAAA/w8AAAAAAPABAAAAAAAA4AP0HwAAAAAAAAAAAACA/wMAAAAAAAAAAAAAAAAAAADwDwAIAAAAAAAAAACA/wMAAAAAAAAAAAAAAAAAAADgDwAQAAAAAAAAAACA/wEAAAAAAAAAAAAAAAAAAADAAwBwAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAABwAcAAAAAAAAAADAHwAAAAAAAAAAAAAAAAAAAAAABgAEAAAAAAAAAADADwAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAIADAAAAAAAAAADADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAgwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAAADwAAAT4P/7/AQAAAAAAAAAAAAAACAAAAAAAAAAA8P8/4P//////BwAAAAAAAAAAAAAAPwAAAAAAABjw//8//v///////wMAAAAAAAAAAACAewAAAAD6//////8///////////8DAAAAAAAAOBAAeAAAAMD///////////////////8BAAAAwCcf8P//fwAAAOD//////////////////38AAADA////////BwAAAPz//////////////////x8AAMD///////8/AAAA+P///////////////////x8AABj///////8PAIAH/////////////////////38AAADA//////9/8PAD4P///////////////////wcAAAD+////////P8Dz/////////////////////w8AAAD8//////////////////////////////////8B/wcA/v//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////');
const pts=[],r=177;
for(let j=0;j<120;j++){
 const lat=(89.25-j*1.5)*rad;
 for(let i=0;i<240;i++){
 const k=j*240+i;
 if(!(land.charCodeAt(k>>3)&(1<<(k%8))))continue;
 const lon=(-179.25+i*1.5)*rad;
 pts.push([r*Math.cos(lat)*Math.sin(lon),r*Math.sin(lat),r*Math.cos(lat)*Math.cos(lon)]);
 }}
const glow=ctx.createRadialGradient(380,285,130,380,285,275);
glow.addColorStop(0,'#1e9bff80');glow.addColorStop(1,'#237eff00');
const sphere=ctx.createRadialGradient(-68,-92,4,0,0,178);
sphere.addColorStop(0,'#155688');sphere.addColorStop(.67,'#06192e');sphere.addColorStop(.95,'#092e4e');sphere.addColorStop(1,'#30a8c7');
const mint='#8bf5e2';
function arc(a,b,rot,start,end,color,width=1){
 ctx.beginPath();ctx.ellipse(0,0,a,b,rot,start,end);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
}
let time=0;
function draw(){
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,760,570);ctx.fillStyle=glow;ctx.fillRect(0,0,760,570);ctx.translate(380,285);
 for(let i=0;i<120;i++){
  const a=i*tau/120,d=i%10?226:236;
  ctx.beginPath();ctx.moveTo(221*Math.cos(a),221*Math.sin(a));ctx.lineTo(d*Math.cos(a),d*Math.sin(a));ctx.strokeStyle=i%10?'#a2edff68':mint;ctx.lineWidth=1.5;ctx.stroke();
 }
 arc(212,212,0,time,time+1.4,mint,2);arc(212,212,0,time+2,time+5,'#5caffba0',2);
 for(const tilt of [-.33,.4])arc(328,78,tilt,Math.PI,tau,'#90e4ff85',1.5);
 ctx.beginPath();ctx.arc(0,0,178,0,tau);ctx.fillStyle=sphere;ctx.fill();
 ctx.save();ctx.clip();ctx.rotate(-.25);
 const phi=time*.44-.32,cs=Math.cos(phi),sn=Math.sin(phi),sl=Math.sin(.32),cl=Math.cos(.32);
 const project=(x,y,z)=>[x*cs+z*sn,-y*cl+(z*cs-x*sn)*sl,y*sl+(z*cs-x*sn)*cl];
 ctx.strokeStyle='#76dcfa50';ctx.lineWidth=1.25;
 function grid(fn,n){
  ctx.beginPath();let pen=false;
  for(let i=0;i<=n;i++){
   const [x,y,z]=fn(i/n);if(z<0){pen=false;continue}
   if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y);pen=true;
  }ctx.stroke();
 }
 for(let i=-5;i<=5;i++){
  const lat=i*15*rad,a=r*Math.cos(lat),y=r*Math.sin(lat);
  grid(v=>project(a*Math.sin(tau*v),y,a*Math.cos(tau*v)),80);
 }
 for(let i=0;i<24;i++){
  const lon=i*15*rad,a=r*Math.sin(lon),b=r*Math.cos(lon);
  grid(v=>project(a*Math.sin(Math.PI*v),r*Math.cos(Math.PI*v),b*Math.sin(Math.PI*v)),40);
 }
 ctx.fillStyle='#a3fff2';
 for(const [a,b,d] of pts){
  const z=d*cs-a*sn,depth=b*sl+z*cl;if(depth<0)continue;
  ctx.globalAlpha=.34+.62*depth/r;
  ctx.fillRect(a*cs+d*sn-1.36,-b*cl+z*sl-1.36,2.72,2.72);
 }
 ctx.restore();arc(178,178,0,0,tau,'#90edff',2);
 for(const tilt of [-.33,.4]){
  arc(328,78,tilt,0,Math.PI,tilt<0?mint:'#8bcdff',1.7);
  const a=(time*(tilt<0?.8:1.3)+(tilt<0?2.5:.2))%tau;
  if(a>Math.PI&&Math.abs(Math.cos(a))<.53)continue;
  ctx.save();ctx.rotate(tilt);ctx.shadowBlur=20;ctx.shadowColor=mint;ctx.fillStyle='#edffff';ctx.beginPath();ctx.arc(328*Math.cos(a),78*Math.sin(a),5.5,0,tau);ctx.fill();ctx.restore();
 }
}
let paused=matchMedia("(prefers-reduced-motion: reduce)").matches,visible=true,frame=0,last=0;
function loop(now){
 if(now-last>=49){time+=Math.min(100,now-last)*.00024;draw();last=now}
 frame=requestAnimationFrame(loop);
}
function sync(){
 cancelAnimationFrame(frame);
 const de=document.documentElement.lang.startsWith('de');
 button.textContent=paused?(de?'\u25b7 Bewegung starten':'\u25b7 Start motion'):(de?'\u2161 Bewegung pausieren':'\u2161 Pause motion');
 const stop=paused||document.hidden||!visible||!document.body.classList.contains('overview');
 document.documentElement.classList.toggle('orbit-static',stop);
 if(!stop)frame=requestAnimationFrame(loop);
}
draw();canvas.parentElement.classList.add('ready');button.hidden=false;
button.addEventListener('click',()=>{paused=!paused;sync()});
document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
sync();
})();
