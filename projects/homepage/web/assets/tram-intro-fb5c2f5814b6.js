(()=>{
'use strict';
const beamQuery=new URLSearchParams(location.search).get('perf');
const beamMode=(beamQuery!=='original'&&(/Android|XREAL/i.test(navigator.userAgent)||navigator.userAgentData?.platform==='Android'));
const html=document.documentElement;
if(!window.HTMLDialogElement||!Element.prototype.attachShadow)return;
const auto=html.classList.contains('alpine-loading');
html.classList.remove('alpine-loading');
const anchor=document.getElementById('orbit-motion');
if(!anchor)return;
const lang=()=>html.lang.startsWith('de');
const files={
 "alps.png": "/assets/basel-alps-123a3529c9c5.png",
 "cloud.webp": "/assets/basel-cloud-dcd39e88010a.webp",
 "dawn.webp": "/assets/basel-dawn-cc92dbef9f25.webp",
 "day.webp": "/assets/basel-day-94c33ab06cf4.webp",
 "hemisphere.jpg": "/assets/basel-hemisphere-2004319c0110.jpg",
 "night.webp": "/assets/basel-night-3bb29a9ae733.webp",
 "portrait-motion.mp4": "/assets/basel-portrait-klar-9cda90095429.mp4",
 "portrait.jpg": "/assets/basel-portrait-klar-21f7960af39d.jpg",
 "portrait.mp4": "/assets/basel-portrait-04ce9f19cbb4.mp4",
 "portrait.webm": "/assets/basel-portrait-1379fd38e41d.webm",
 "rhine-motion.mp4": "/assets/basel-rhine-klar-671be0240617.mp4",
 "rhine.jpg": "/assets/basel-rhine-klar-82c59c7c814b.jpg",
 "rhine.mp4": "/assets/basel-rhine-06f719c4d6a6.mp4",
 "rhine.webm": "/assets/basel-rhine-a58823b8e7fb.webm"
};
let active=false;
const launch=document.createElement('button');
launch.type='button';
launch.style.cssText='display:block;margin:10px auto;padding:8px 16px;color:#a0ede7;background:#071625;border:1px solid #366371;border-radius:24px;font:500 15px/1.4 system-ui;cursor:pointer';
function label(){launch.textContent=lang()?'Intro abspielen':'Play introduction'}
label();
new MutationObserver(label).observe(html,{attributes:true,attributeFilter:['lang']});
launch.id="play-basel";anchor.after(launch);
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t){t=clamp(t);return t*t*(3-2*t)}
const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const arrow=svg('M3 12h18m-7-7 7 7-7 7');
const soundOn=svg('M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14');
const soundOff=svg('M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5');
const pause=svg('M8 5v14 M16 5v14');
const play=svg('M6 4l13 8-13 8z');
const replay=svg('M4 10a8 8 0 1 1 1 7M4 4v6h6');
const mark='/assets/project-art/profile-data-observatories.webp';
let font;
function openFilm(manual=false){
 if(active)return;
 active=true;
 const de=lang(),l=(a,b)=>de?a:b;
 const host=document.createElement('div');
 host.id='basel';const root=host.attachShadow({mode:'open'});
 const $=id=>root.getElementById(id);
 const cut=(innerWidth/innerHeight<.86)?'portrait':'rhine';
 const sourceLabel=l('Quellen','Credits');
 const preview=new URLSearchParams(location.search).get("film")==="preview";
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData;
 const projectLabel=l('Projekte','Projects');
 const data={...window.OrbitSamples.get()};
 const topicTitle=l('Themen entdecken','Explore topics');


 root.innerHTML=`<style>:host{all:initial;display:block;color-scheme:dark}
*{box-sizing:border-box}
dialog{--pad:clamp(24px,5.6vw,112px);--paper:#fbfaf3;--teal:#a4e7eb;--title:"Rhine Display",Georgia,serif;position:fixed;inset:0;overflow:hidden;color:var(--paper);background:#030b15;border:0;width:100%;height:100%;margin:0;padding:0;max-height:none;max-width:none;isolation:isolate;font:500 16px/1.45 system-ui,sans-serif;}
dialog::backdrop{background:transparent}dialog.landing{opacity:0;transition:opacity 1.12s cubic-bezier(.46,0,.34,1);pointer-events:none}dialog.landing #finish,dialog.landing #console{transition:opacity .5s;opacity:0!important}
video,canvas,.fill{position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none}
video{object-fit:cover;object-position:50% 22%}
#grade{background:radial-gradient(ellipse 63% 54% at 86% 18%,#ffbf7252,transparent 74%),linear-gradient(180deg,#11244010,transparent 50%,#00112633 65%,#020f1ecc),linear-gradient(55deg,#041b29aa,transparent 38%)}
#fallback{background:radial-gradient(ellipse 60% 80% at 70% 45%,#215471,#041629 55%,#020915);opacity:0}
#fallback img{position:absolute;width:min(66.2vw,99.75vh);mask-image:radial-gradient(circle closest-side,black 79%,transparent 100%);left:71%;top:49%;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 60px #66c7ff33}
#veil{background:linear-gradient(#0111248c,transparent 19%,transparent 76%,#010814c9)}
header,footer{position:absolute;left:var(--pad);right:var(--pad);display:flex;align-items:center;gap:18px}
header{top:max(env(safe-area-inset-top),3.7vh);justify-content:space-between}
footer{bottom:max(env(safe-area-inset-bottom),3.8vh);gap:clamp(12px,1.65vw,32px)}
button,a{font:inherit;color:inherit;border:0;border-radius:0;background:none;padding:0;cursor:pointer;text-decoration:none;transition:color .2s}
button{display:inline-flex;align-items:center;justify-content:center;gap:.6em;min-height:44px;min-width:44px}
button:hover,a:hover{color:var(--teal)}
:focus-visible{outline:3px solid #ffdf9c;outline-offset:5px}
svg{display:block;flex:none;width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
#brand{display:flex;align-items:center;gap:14px;font:600 clamp(19px,1.85vw,31px)/1 var(--title);text-shadow:0 2px 12px #012}
#brand img{width:clamp(40px,3.4vw,64px);height:auto;border-radius:50%}
#skip{height:46px;padding:0 16px 0 18px;background:#0416278a;border:1px solid #fffffe61;border-radius:3px;font-size:15px}
#skip:hover{background:#072235}
#place{position:absolute;left:var(--pad);bottom:16%;text-shadow:0 3px 25px #0016267a}
#place h2{margin:0 0 .1em -.035em;font:600 clamp(64px,min(9.6vw,14vh),158px)/.94 var(--title);letter-spacing:-.045em}
.meta{display:flex;align-items:center;gap:16px;text-transform:uppercase;letter-spacing:.175em;font:600 clamp(11px,1vw,15px)/1.65 system-ui;letter-spacing:.17em}
.meta:before{content:"";width:clamp(32px,4vw,78px);height:1px;background:currentColor}
#finish{position:absolute;top:49%;left:calc(var(--pad) * 1.23);transform:translateY(-50%);width:44vw;opacity:0;pointer-events:none}

#seal{display:block;width:clamp(68px,min(7vw,12vh),134px);margin-left:-.6vw;border-radius:50%;mix-blend-mode:screen}
#signature{font-size:clamp(12px,1.02vw,18px);font-weight:500;margin:1.3em 0 1em;color:#a3e6ef;text-transform:uppercase;letter-spacing:.28em}
h1{margin:0 0 0 -.036em;font:600 min(7vw,12.3vh)/.87 var(--title);letter-spacing:-.047em}
#toggle{justify-content:flex-start}
#sound{font-size:15px;white-space:nowrap}
#timeline{display:flex;align-items:center;position:relative;flex:auto;height:44px;min-width:25px}
input{color:white;background:none;width:100%;height:100%;margin:0;accent-color:var(--teal);cursor:pointer;appearance:none;-webkit-appearance:none}
input::-webkit-slider-runnable-track{height:2px;background:linear-gradient(to right,#baf7f8 var(--t),#ffffff5e var(--t))}
input::-webkit-slider-thumb{appearance:none;background:#f2fcff;width:10px;height:10px;border-radius:50%;margin-top:-4px;box-shadow:0 0 8px #cff8ff66}
input::-moz-range-track{height:2px;background:#ffffff6e}
input::-moz-range-progress{height:2px;background:#baf7f8}
#clock{font:500 13px/1 monospace;color:#e0eff2}
#ref{font-size:14px;color:#cbd7e0;min-width:28px}
#notes{position:absolute;right:var(--pad);bottom:calc(9vh + 36px);width:min(390px,86%);max-height:68%;overflow:auto;background:#081725f7;color:#e4eff5;border:1px solid #487077;padding:18px 24px;font-size:15px}
#notes button{float:right}
#notes h3{margin:.45em 0 1em}
#notes a{text-decoration:underline;text-underline-offset:.22em;color:#a4e7eb}
#notes p{margin:.9em 0}
[hidden]{display:none!important}
@media(max-aspect-ratio:103/100){
 #finish{width:100%;left:0;top:56%;transform:none;text-align:center}
 #seal{position:absolute;width:46px;top:-52px;left:50%;transform:translateX(-50%);margin:0}
 #signature{font-size:clamp(11px,2.7vw,16px);margin:.3em 0 .96em}
 h1{margin:0;font-size:min(13.3vw,8.1vh)}
 
 #place{bottom:15%}
 #place h2{font-size:min(22vw,11.6vh)}
 #fallback img{top:29.6%;left:50%;width:min(110vw,57vh)}
}
@media(max-width:670px),(max-height:520px){
 dialog{--pad:clamp(14px,5vw,25px)}
 #sound span,#ref span,#clock{display:none}
 #brand{gap:8px;font-size:20px}
 #brand img{width:34px}
 header{gap:6px;top:max(env(safe-area-inset-top),2vh)}
 #skip{padding:0 10px;font-size:14px;gap:5px}
 #skip svg{width:16px}
 footer{bottom:max(env(safe-area-inset-bottom),1.5vh);gap:9px}
 .meta{font-size:10px;gap:8px;letter-spacing:.1em}
 #ref{min-width:35px}
}
@media(min-width:671px) and (min-height:521px){#ref svg{display:none}}
@media(max-height:660px) and (max-aspect-ratio:103/100){#seal{display:none}#finish{top:54%}}
@media(max-height:540px) and (min-aspect-ratio:103/100){#seal{display:none}#signature{margin:.7em 0}#place{bottom:21%}}
@media(max-width:350px),(max-height:300px){#brand span{display:none}#place .meta{letter-spacing:0}#signature{font-size:10px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
@media(forced-colors:active){input{appearance:auto}button{border:1px solid ButtonText}}
#toggle .watch{font-size:15px;white-space:nowrap;margin-left:4px}
#toggle:has(.watch){border:1px solid #ffffff75;padding:0 14px;background:#00111b73;border-radius:3px}
@media(max-width:370px){#toggle .watch{display:none}#toggle:has(.watch){padding:0;border:0;background:none;justify-content:center}}
@media(max-height:430px) and (max-aspect-ratio:103/100){#finish{top:46%}h1{font-size:7vh}#signature{margin-bottom:4px}}
@media(max-height:340px){#place{bottom:24%}#place h2{font-size:15vh}#signature{margin-bottom:5px}}

dialog.first #skip:focus-visible{outline:none}
@media(max-aspect-ratio:103/100) and (min-height:661px){#seal{top:-48px;width:40px}}
@media(max-height:470px) and (min-aspect-ratio:103/100){#finish{top:50%}}
@media(min-aspect-ratio:236/100){video{object-position:center 8%}}
@media(max-width:530px) and (max-height:490px){.meta:before{display:none}}

#brand{font-size:clamp(21px,2.38vw,45px);font-weight:600}
#brand img{mask-image:radial-gradient(circle,#000 50%,transparent 72%)}
#skip{font-size:clamp(16px,1.55vw,24px);font-weight:600;border:0;padding:0 6px;background:none;text-shadow:0 1px 6px #011}
#skip:hover{background:none}
#skip svg{transform:rotate(-45deg)}
#veil{background:linear-gradient(#010c1a9c,transparent 20%,transparent 77%,#010911cd)}
#stillFlight{background-size:cover;background-position:center center}
#notes{z-index:8}
#atmos{position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,#010a14 0%,#020c17f5 11%,#010e1bdc 26%,transparent 39%),linear-gradient(90deg,#00091699,transparent 61%);}
.arrived #finish{top:34%;left:var(--pad);max-width:50%;text-shadow:0 2px 18px #010d19}
.arrived #finish h1{font-size:min(7.3vw,11.45vh);line-height:.91}
.arrived #seal{display:inline-block;vertical-align:middle;width:min(4.3vw,7.6vh);margin:0 .72em 0 -.32em;mask-image:radial-gradient(circle,#000 45%,transparent 73%)}
.arrived #signature{text-transform:none;display:inline-block;vertical-align:middle;margin:0;font:600 clamp(17px,1.67vw,32px)/1 var(--title);color:#ebf6fa;letter-spacing:.012em}
.arrived #finish h1{margin-top:.25em}
#console{position:absolute;bottom:max(calc(env(safe-area-inset-bottom) + 55px),calc(3.8vh + 62px));left:var(--pad);right:var(--pad);max-height:35%;overflow:hidden auto;scrollbar-width:thin;scrollbar-color:#68aab8 #02111e}
#datum{display:flex;align-items:center;gap:12px;font:500 clamp(11px,.86vw,14px)/1.4 ui-monospace,monospace;letter-spacing:.04em;color:#d7e6ee;margin:3px 0 1.2vh}
#datum:after{content:'';height:1px;flex:1;background:linear-gradient(90deg,#b0d7f277,transparent)}
#meters{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(215px,100%),1fr));gap:12px clamp(14px,2vw,45px)}
.meter{--ink:#99deff;position:relative;display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:auto auto 1fr;align-items:center;justify-content:stretch;align-content:start;gap:.7vh 9px;text-align:left;padding:1.5vh 1px 1vh;border-top:1px solid color-mix(in srgb,var(--ink) 70%,transparent);color:#f3faff;transition:background-color .25s}
.meter:hover,.meter:focus-visible{color:white;background:#16405f82}
.meter:focus-visible{outline-offset:-3px}
.meter strong{grid-column:1/3;display:block;font-size:clamp(16px,1.39vw,28px);line-height:1.22;font-weight:530;letter-spacing:-.018em;text-wrap:balance;overflow-wrap:anywhere}
.meter svg{margin-right:5px;justify-self:end;width:20px;height:20px;transform:rotate(-45deg);color:var(--ink)}
.meter:hover svg{transform:translate(2px,-2px) rotate(-45deg)}
.meter b{font:450 clamp(25px,2.6vw,54px)/1.16 var(--title);font-variant-numeric:lining-nums;color:var(--ink)}
.meter small{grid-column:2/4;font:450 clamp(12px,.99vw,19px)/1.25 system-ui;letter-spacing:.012em;color:#c7dce6;text-wrap:balance}
.meter canvas{position:relative;grid-column:1/-1;height:clamp(38px,7.3vh,94px);align-self:end;width:100%;min-width:0}
#notes{max-height:76%;overflow:auto}
@media(max-width:920px),(max-aspect-ratio:103/100){
 #console{bottom:calc(max(2.1vh,env(safe-area-inset-bottom)) + 55px);max-height:40%}
 #meters{grid-template-columns:1fr 1fr;gap:8px 18px}
 .meter canvas{height:4.3vh}.meter{padding:.7vh 2px;gap:.4vh 6px}
 .meter b{font-size:24px}
 .meter strong{font-size:16px}
 #datum{margin:3px 0 .9vh}
 #atmos{background:linear-gradient(0deg,#020a14 1%,#030e1bf7 30%,#010e1bb8 43%,transparent 65%),linear-gradient(150deg,#000815ed,transparent 55%)}
}
@media(max-aspect-ratio:103/100){
 .arrived #finish{left:var(--pad);width:auto;text-align:left;top:calc(5.8vh + 20px);max-width:95%}
 .arrived #finish h1{font-size:min(10.9vw,7.5vh)}
 .arrived #seal{position:static;transform:none;width:min(8vw,5.4vh)}
}
@media(max-width:600px){
 #brand{font-size:clamp(18px,5vw,25px)}#skip{font-size:15px}
 #meters{grid-template-columns:1fr;gap:0}
 .meter{grid-template-columns:1fr 17% auto 17px;grid-template-rows:auto auto;gap:2px 9px;padding:clamp(6px,1vh,14px) 0;min-height:50px}
 .meter strong,.meter small{grid-column:1}
 .meter strong{font-size:clamp(15px,4vw,18px)}.meter small{font-size:12px}
 .meter canvas,.meter svg,.meter b{grid-row:1/3}
 .meter canvas{grid-column:2;align-self:center;height:32px}
 .meter b{grid-column:3;font-size:24px;min-width:2.24em;text-align:right}
 .meter svg{grid-column:4;width:16px;margin-right:4px}
 #console{max-height:42%;bottom:calc(max(1.5vh,env(safe-area-inset-bottom)) + 48px)}
}
@media(max-width:368px){.meter canvas{display:none}.meter{grid-template-columns:1fr 0 auto 17px;column-gap:5px}}
@media(max-height:580px) and (min-aspect-ratio:103/100){
 #brand{font-size:18px}#skip{font-size:15px} #console{bottom:calc(max(1.2vh,env(safe-area-inset-bottom)) + 46px);max-height:40%}
 .arrived #finish{top:27%}
 .arrived #seal{display:none}
 #meters{grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr));gap:9px}
 #datum{font-size:10px;margin-bottom:3px}
 .meter{grid-template-columns:auto 1fr auto;grid-template-rows:1fr auto;gap:2px 4px;min-height:46px;padding:4px 1px}
 .meter canvas{display:none}.meter strong{font-size:14px;grid-column:1/3}.meter small{grid-column:2/4;font-size:11px}
 .meter b{grid-column:1;grid-row:2;font-size:20px}.meter svg{width:14px;grid-column:3;grid-row:1}
}
@media(max-height:400px){.arrived #finish h1{font-size:9vh}}
@media(max-height:290px){.arrived #finish{display:none}#console{max-height:44%}}
@media(forced-colors:active){#console{background:Canvas}.meter{color:ButtonText}}

#reading{position:absolute;top:49%;left:var(--pad);width:37%;transform:translateY(-50%);pointer-events:none}
#reading .meta{font:500 clamp(12px,1.13vw,21px)/1.4 monospace;letter-spacing:.1em;color:#a9deed}
#reading h2{font:600 min(5.7vw,10vh)/1 var(--title);letter-spacing:-.033em;margin:.22em 0 .26em}
#reading b{font-weight:600;color:#ffd291;font-variant-numeric:lining-nums}
#reading canvas{position:relative;width:100%;height:clamp(92px,19vh,230px)}
#reading small{display:flex;justify-content:space-between;font:500 clamp(11px,1vw,17px)/1.5 monospace;color:#cee4ee}
@media(max-aspect-ratio:103/100){
 #reading{top:57%;left:8%;width:84%;transform:none}
 #reading h2{font-size:min(11.75vw,6.5vh)}
 #reading canvas{height:min(15vh,165px)}
}
@media(max-height:510px){#reading canvas{height:12vh} #reading small{font-size:10px}#reading .meta{font-size:10px}}
@media(max-width:600px){.meter svg{width:14px;margin-right:5px}}

.light #grade,.light #atmos,.light #veil{display:none}
.light :is(#finish,#brand,#skip,#place){text-shadow:none}
.light :is(#brand img,#seal){mask-image:none}
.light #lines{z-index:1}
.light :is(#finish,#reading,#place,header,footer,#console){z-index:2}
.light #notes{z-index:5}
.light #finish{opacity:1}
.meter{padding:0;display:flex;flex-direction:column;align-items:stretch;gap:0;min-width:0}
.meter:hover{background:none}
.meter button{display:flex;align-items:center;justify-content:space-between;gap:7px;min-width:0;min-height:44px;text-align:left;line-height:1.2;color:inherit;padding:5px 3px;border:0;border-radius:4px;background:none;cursor:pointer}
.meter button:hover,.meter button:focus-visible{background:#38638552;outline:1px solid var(--ink);outline-offset:-1px}
.meter .go-value{display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto 1fr;flex:1;gap:6px 10px}
.meter small{grid-column:2}
.meter canvas{grid-row:2;grid-column:1/-1}
.meter b{border-bottom:1px dashed currentColor}
@media(max-width:600px) and (min-height:511px){
#console{max-height:52%;bottom:max(calc(env(safe-area-inset-bottom) + 56px),calc(3vh + 54px))}
.meter{display:grid;grid-template-columns:1.15fr 1fr;grid-template-rows:auto;column-gap:8px;min-height:0}
.meter .go-topic{padding:7px 0}.meter strong{font-size:clamp(14px,3.85vw,18px)}
.meter .go-topic svg{width:13px;min-width:13px;margin:0}
.meter .go-value{grid-template-columns:1fr auto;grid-template-rows:auto auto;gap:1px 5px;padding:6px 1px}
.meter .go-value canvas{display:block;grid-column:1;grid-row:1;width:100%;height:21px}
.meter .go-value b{grid-column:2;grid-row:1;font-size:21px;line-height:1.05;text-align:right;min-width:0}
.meter .go-value small{grid-column:1/-1;grid-row:2;text-align:right;font-size:12px;line-height:1.2;text-wrap:initial}
}
@media(max-height:510px){.meter button{min-height:35px}.meter .go-value{grid-template-rows:1fr}.meter b{grid-row:1}.meter .go-value small{grid-column:2}#console{max-height:40%}}
@media(min-width:601px) and (max-width:950px){.meter .go-value{gap:1px 8px}.meter button{min-height:35px}.meter canvas{height:3vh}#console{max-height:42%}}
.meter .go-value small{font-family:"Segoe UI",Arial,sans-serif}
#datum{justify-content:space-between}
#datum:after{flex:none;background:none;width:auto;height:auto;color:#c7dfe9;font:500 clamp(11px,.95vw,15px)/1.3 "Segoe UI",Arial,sans-serif;letter-spacing:0;content:"${l('Zahl wählen · Daten erkunden','Select a number to explore')}"}
@media(max-width:760px){#datum{letter-spacing:0;gap:5px}#datum:after{content:"${l('Zahl antippen','Tap a number')}"}}
@media(max-width:355px){#datum:after{display:none}}

@media(min-width:951px) and (min-height:511px){
 #meters{grid-template-columns:repeat(4,minmax(0,1fr))}
 .meter .go-topic{align-items:center;min-height:54px}
 .meter .go-value{grid-template-columns:auto minmax(0,1fr)}
}
@media(min-width:601px) and (max-width:950px) and (min-height:511px){
 #meters{grid-template-columns:repeat(2,minmax(0,1fr))}
 #console{max-height:46%}
}
@media(max-width:600px) and (min-height:511px){.meter .go-topic{padding-right:6px}.meter .go-value{min-width:0;grid-template-columns:minmax(0,1fr) auto}.meter .go-value b{min-width:0}.meter .go-value canvas{position:static}.meter .go-value small{max-width:100%;min-width:0}.meter .go-topic svg{transform:rotate(-45deg);margin-right:4px}}
@media(min-width:601px) and (max-height:665px){.meter .go-topic{min-height:35px}.meter .go-value{padding-top:1px}.meter canvas{height:4vh}#console{max-height:45%}}
@media(min-width:601px) and (max-width:950px) and (max-height:620px){.meter canvas{display:none}.meter .go-value{grid-template-rows:auto}}

 #baselHome{position:absolute;pointer-events:none;z-index:3;color:#fffcf4;left:var(--pad);text-shadow:0 2px 18px #060807ad}
 #baselHome{opacity:0;top:calc(100% + 15px);left:0;white-space:nowrap;display:flex;align-items:center;gap:15px;font:500 clamp(11px,1vw,14px)/1.4 monospace;letter-spacing:.08em;text-transform:uppercase}
 #baselHome svg{width:97px;height:25px;stroke:#f7c27f;stroke-width:1.42;stroke-linecap:round;stroke-linejoin:round;fill:none}
 #atmos{background:linear-gradient(0deg,#020a14 0%,#020c17f5 14%,#010e1be6 26%,transparent 45%),linear-gradient(90deg,#000a19e3 0%,#00112270 38%,transparent 68%),linear-gradient(#01091466,transparent 30%)}
 @media(max-aspect-ratio:103/100){
 #baselHome{left:0;right:auto;top:calc(100% + 10px);font-size:11px;gap:10px;text-shadow:0 2px 6px #000}
 #baselHome svg{width:62px}
 #atmos{background:linear-gradient(0deg,#020a14 1%,#030e1bf9 31%,#010e1bb8 47%,transparent 63%),linear-gradient(160deg,#010914fd,#000b1a83 23%,transparent 46%)}
 }
 @media(max-height:710px) and (max-aspect-ratio:103/100),(max-height:670px){#baselHome{display:none}}
 
 video{transform:translateZ(0);backface-visibility:hidden}
 #atmos,#grade,#veil{will-change:opacity;contain:strict}
 #lines{pointer-events:none;contain:strict}
 #timeline{contain:layout}
 @media(max-width:600px){#finish,#place,#reading{will-change:opacity}}
 
 footer{bottom:calc(env(safe-area-inset-bottom) + max(25px,3.8vh))}
 #ref{min-height:25px;white-space:nowrap;position:absolute;top:100%;left:50%;transform:translateX(-50%);padding:0 4px;gap:0;letter-spacing:.017em;font:400 12px/1.1 system-ui,sans-serif;color:#bbcad5;text-shadow:0 1px 4px #020d1b}
 #ref span{display:inline}
 #ref .cr{color:#c1d6de;font-weight:600;margin-right:12px}
 #ref .auth+.auth::before{content:"·";margin:0 8px}
 #ref:hover,#ref:focus-visible{text-decoration:underline;text-underline-offset:3px;color:white}
 #console{bottom:calc(env(safe-area-inset-bottom) + max(73px,3.8vh + 51px))}
 @media(max-width:550px){#ref{font-size:11px;letter-spacing:0}#ref .cr{margin-right:8px}#ref .auth+.auth::before{margin:0 4px}}
 @media(max-width:345px){#ref .cr{display:none}}
 @media(max-height:460px){#console{max-height:calc(100% - 90px - 42vh)}}
 dialog{width:100vw}
 #plate-stack{background:#030b15}
 .arrived #finish h1{font-family:Georgia,"Times New Roman",serif;font-weight:400;line-height:1;letter-spacing:-.045em;font-size:min(7vw,11vh);font-kerning:normal}
 @media(max-width:940px){
  .arrived #finish h1{white-space:nowrap;font-size:clamp(24px,min(10vw,10vh),68px);line-height:1.02}
  .arrived #finish h1 br{display:none}
  .arrived #finish h1 span+br+span{margin-left:.205em}
  .arrived #finish{max-width:90%;width:auto}
 }
 @media(max-width:940px) and (min-height:640px){
  .arrived #finish{top:18%;transform:translateY(-40%)}
 }
 #finish h1 span{display:inline-block;transform-origin:50% 50%}
 #handover{position:absolute;z-index:1;pointer-events:none;inset:0;width:100%;height:100%;stroke:none}
 dialog.joining{background:transparent}
 dialog.joining #plate-stack{will-change:opacity}
 dialog.joining #finish{z-index:2}
 dialog.joining #finish h1 span{will-change:transform}
 dialog.joining header,dialog.joining footer{z-index:3}
 dialog.timing footer{border-radius:10px;background:#03101bfa;padding:3px 12px;box-shadow:0 15px 0 10px #03101bf5}
 dialog.timing #skip{background:#04101fe6;padding:0 12px;border-radius:5px}
 @media(max-width:550px){dialog.timing footer{padding:0 3px}}
 </style>
 <dialog class="first" autofocus aria-label="${l('Intro abspielen','Play introduction')}">
 <div class="fill" id="plate-stack"><video id="film" aria-hidden="true" playsinline preload="${reduced&&!manual?'none':'auto'}" poster="${files[cut+'.jpg']}"></video>
 <div class="fill" id="grade"></div><div class="fill" id="fallback" hidden><img alt="" id="still"></div>
 <div class="fill" id="stillFlight" hidden></div><canvas id="earth" aria-hidden="true"></canvas>
 <div class="fill" id="veil"></div><div id="atmos" class="fill"></div>
 </div><section id="place"><h2>Basel</h2><div class="meta">${l('Schweiz','Switzerland')} &nbsp;·&nbsp; 47°33′ N &nbsp; 7°35′ E</div></section>
 <section id="reading" inert hidden>
  <div class="meta">USGS &nbsp; / &nbsp; 24 h</div>
  <h2><b id="count"></b> <span id="noun"></span></h2>
  <canvas id="trace" width="1100" height="330" aria-hidden="true"></canvas>
  <small><span id="windowStart"></span><span>Magnitude</span><span id="windowEnd"></span></small>
 </section>
 <section id="finish" inert>
 <img alt="" src="${mark}" id="seal"><div id="signature">Sébastien Spiess</div>
 <h1><span>Data</span><br><span>Observatories</span></h1><div id="baselHome" aria-hidden="true"><svg viewBox="0 0 128 28"><path id="ink" pathLength="100" stroke-dasharray="100" d="M1 14H112 M115 14a5 5 0 1 1 10 0a5 5 0 1 1 -10 0"/></svg>Basel &nbsp; · &nbsp; 47°33′ N &nbsp; 7°35′ E</div>
 </section>
 <canvas id="lines" aria-hidden="true"></canvas>
 <svg aria-hidden="true" id="handover"></svg><header><div id="brand"><img alt="" src="${mark}"><span>Sébastien Spiess</span></div>
 <button id="skip" title="${l('Intro überspringen','Skip introduction')} (Esc)">${projectLabel}${arrow}</button></header>
 <nav id="console" hidden aria-label="${topicTitle}">
 <div id="datum"></div>
 <div id="meters"></div></nav>

 <footer>
 <button id="toggle"></button>
 <div id="timeline"><input id="seek" type="range" min="0" max="28" step=".05" value="0" aria-label="${l('Filmposition','Playback position')}"></div>
 <span id="clock"></span>
 <button id="sound"></button>
<button id="ref" aria-controls="notes" aria-expanded="false" aria-label="${sourceLabel}"><span class="cr">${sourceLabel}</span><span class="auth">SwissHumanity Stories / Pexels</span><span class="auth">NASA</span><span class="auth">USGS</span></button>
 </footer>
 <aside id="notes" hidden><button id="back" aria-label="${l('Schliessen','Close')}">${svg('M5 5l14 14m0-14L5 19')}</button><h3>${sourceLabel}</h3>
 <p>${l('Die beiden Ansichten von Basel stammen aus demselben Flug über den Rhein. Die Farben wurden für den Film angepasst.','Both views of Basel come from the same flight over the Rhine. The footage was colour graded for this film.')} <a href="https://www.pexels.com/de-de/video/strasse-natur-dorf-brucke-3881511/" rel="noopener noreferrer" target="_blank">SwissHumanity Stories · Pexels</a></p>
 <p>${l('Der Globus zeigt Satellitenbilder. Die orangefarbenen Punkte verorten Erdbeben. Die Bögen und der Blick über die Alpen sind künstlerische Darstellungen. Die Punktwolke zeigt ein überhöhtes Geländemodell des Aletschgebiets.','The globe uses satellite imagery. Orange dots locate earthquakes. The arcs and the Alpine vista are illustrations. The point cloud uses exaggerated elevation data from the Aletsch area.')}</p>
 <p>${l('Abgleich täglich um 00.10, 06.10, 12.10 und 18.10 Uhr. Alle Zeiten gelten für die Schweiz. Die Datenstände können je nach Quelle abweichen.','Checked daily at 00:10, 06:10, 12:10 and 18:10 Zurich time. Individual sources have their own reporting times.')}</p><div id="measured"></div>
 <p><a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener noreferrer">Mapzen Terrain Tiles</a> · EU-DEM, Copernicus, SRTM / GMTED2010, USGS · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener noreferrer">${l('Nachweise','Attribution')}</a></p>
 <p>NASA Earth Observatory · <a rel="noopener noreferrer" target="_blank" href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/">Blue Marble</a> · <a rel="noopener noreferrer" target="_blank" href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/">Black Marble</a> · Reto Stöckli, Joshua Stevens, Suomi NPP VIIRS</p>
 <p>${l('Musik','Music')} · Meridian · VSCO 2 CE</p></aside>
 </dialog>`;
 const dialog=root.querySelector('dialog'),video=$('film'),earth=$('earth'),lines=$('lines'),ctx=lines.getContext('2d');
 // The 30 fps plates contain the optics alone. Data, type, and navigation stay independent.
 const ar0=innerWidth/innerHeight;
 const h264=video.canPlayType('video/mp4; codecs="avc1.64001f, mp4a.40.2"');
 const frameRatio=cut==='portrait'?640/1384:16/9;
 const fits=()=>true;
 const motion=true;
 let plate=motion;
 function layout(){
  const height=plate?Math.max(h,w/frameRatio):h,width=plate?height*frameRatio:w;
  return {width,height,dx:(w-width)/2,dy:(h-height)*(cut==='portrait'?.32:.5)}
 }
 const pauseHome=document.createElement('style');
 // Keep the document laid out for immediate return but suspend covered animations.
 pauseHome.textContent='body > :not(#basel):not(#data-view){visibility:hidden!important}body > :not(#basel):not(#data-view),body > :not(#basel):not(#data-view) *{animation-play-state:paused!important}';
 const controller=new AbortController(),{signal}=controller;

 const world=document.getElementById('world'),display=world?.style.display,overflow=html.style.overflow;
 let renderer,frame=0,waiting=false,ready=false,flat=false,resumeNotes=false,end=false,seekResume=false,autoplayPending=false;
 let w=0,h=0,scale=1,lineScale=1,overlayPainted=false;
 function close(){
  if(signal.aborted)return;
  controller.abort();pauseHome.remove();stopTick();video.pause();video.removeAttribute('src');video.load();
  renderer?.dispose();dialog.close();host.remove();html.style.overflow=overflow;
  if(world)world.style.display=display;
  active=false;
  (manual&&!end?launch:(targetTitle||anchor)).focus({preventScroll:true});
 }
 function fail(error){
  if(error instanceof Error)console.warn(error.message);
  if(signal.aborted||flat)return;
  flat=true;ready=true;earth.hidden=true;$('fallback').hidden=false;
  $('still').src=files['hemisphere.jpg'];
  if(waiting&&!document.hidden){waiting=false;start()}else draw();
 }
 function init(){
  if(plate||renderer||flat)return;
  try{
   renderer=planet(earth);if(!renderer){fail();return}
   earth.addEventListener('webglcontextlost',fail,{signal,once:true});
   Promise.all(['day','night','cloud','dawn','alps'].map(async n=>{
    const img=new Image();img.src=files[n+(n==='alps'?'.png':'.webp')];await img.decode();return img;
   })).then(async images=>{
    if(signal.aborted||flat)return;
    await renderer.start(images,()=>signal.aborted||flat);
    if(signal.aborted||flat)return;
    ready=true;draw();
    if(waiting&&!document.hidden){waiting=false;start()}
   }).catch(fail);
  }catch{fail()}
 }
 function resize(){
  layoutDirty=true;
  w=dialog.clientWidth;h=dialog.clientHeight;if(!w||!h)return;
  if(motion&&plate&&!fits(w/h)){
   plate=false;ready=!!renderer;init()
  }
  scale=Math.min(devicePixelRatio||1,w<h ? 1.35 : 1.55,Math.sqrt(1490000/(w*h)));
  lineScale=lightFrame?1:Math.min(devicePixelRatio||1,w<h ? 1.5 : 2,Math.sqrt(2480000/(w*h)));
  if(beamMode&&plate)lineScale=Math.min(1.25,(lightFrame?620:1024*plateLevel)/Math.max(w,h));
  else{earth.width=Math.round(w*scale);earth.height=Math.round(h*scale)}
  lines.width=Math.round(w*lineScale);lines.height=Math.round(h*lineScale);
  ctx.setTransform(lineScale,0,0,lineScale,0,0);draw();
 }
// Orthographic view. The same camera projects the geographical overlay.
function camera(t,w,h){
 const small=w/h<1.03, travel=ease((t-6.45)/6.1);
 const radius=small?Math.min(w*.414,h*.214):Math.min(w*.249,h*.375);
 const r=radius*Math.pow((1.95*h)/radius,1-travel);
 const top=mix(.40*h,small?h*.296-radius:h*.49-radius,travel);
 return {r,x:w*mix(.49,small?.5:.713,travel),y:top+r,
         lat:mix(.43,.63,travel),lon:mix(-.32,.23,travel),small};
}
function planet(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,depth:true,powerPreference:'low-power'});
 if(!gl) return;
 const program=gl.createProgram();
 const parallel=gl.getExtension('KHR_parallel_shader_compile');
 const next=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 function shader(kind,code){
  const s=gl.createShader(kind);
  gl.shaderSource(s,'#version 300 es\n'+code);
  gl.compileShader(s);
  if(!parallel&&!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s);
 }
 shader(gl.VERTEX_SHADER,`void main(){
   vec2 uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
   gl_Position=vec4(uv*2.-1.,0.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform vec2 viewport;
 uniform vec3 ball;
 uniform vec2 angle;
 uniform float time;
 uniform sampler2D day,night,cloud,grain;
 out vec4 color;
 const float pi=3.14159265;
 float sat(float x){return clamp(x,0.,1.);}
 float noise(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return textureLod(grain,(i+f+.5)/256.,0.).r;
 }
 float vapor(vec2 q){
    const mat2 rot=mat2(1.68,1.09,-1.09,1.68);
    float s=0.,a=.52;
    for(int i=0;i<6;++i){
      s+=a*noise(q); q=rot*q+vec2(11.4,7.9); a*=.49;
    }
    return s;
 }
 vec3 heavens(vec2 p,vec2 q){
   vec2 grid=p*viewport.y/3.2;
   vec2 id=floor(grid);
   vec3 h=textureLod(grain,(id+.5)/256.,0.).rgb;
   vec2 u=fract(grid)-.5;
   float stars=smoothstep(.984,1.,h.r)*exp(-dot(u,u)*28.)*(.45+.45*h.g);
   vec3 sky=mix(vec3(.005,.018,.041),vec3(.027,.093,.139),exp(-1.75*length(q+.42)));
   return sky+stars*vec3(.75,.87,1.);
 }

// A source-point mask in geographic coordinates, attached to the spinning sphere.
vec3 digital(vec3 c,vec2 uv,float z,vec3 lights,vec3 dayRGB,float cloudlight){
 float a=6.283185*(uv.x-.521084);
 float b=3.141593*(.5-uv.y);
 float radius=acos(clamp(.7381*sin(b)+.6747*cos(b)*cos(a),-.99999,.99999));
 float delta=(time-11.45)*.61-radius;
 float front=smoothstep(-.15,.015,delta)*(1.-smoothstep(15.,17.45,time));
 float pulse=exp(-50.*abs(delta))*.46;
 vec2 grid=uv*vec2(650.,325.);
 float r=length(fract(grid)-.5);
 float point=1.-smoothstep(.045,.25,r);
 float land=1.-smoothstep(.013,.085,dayRGB.b-dayRGB.r);
 float city=max(0.,lights.r-.105);
 vec3 light=vec3(.20,.77,.96)*(.07+.64*land+cloudlight*.25+length(dayRGB)*.3);
 vec3 data=c*.27+vec3(.005,.028,.045)+light*(point+.12)*smoothstep(0.,.68,z);
 data+=vec3(1.,.60,.17)*max(city*2.6-.055,0.)*(.79+.65*point);
 data+=vec3(.09,.39,.63)*pow(1.-z,2.);
 return mix(c,data,front*.90)+pulse*vec3(.4,.88,1.);
}
 vec3 earth(vec2 p){
    vec2 q=(gl_FragCoord.xy-ball.xy)/ball.z;
    float r=length(q),dt=r-1.,az=angle.x;
    vec3 L=normalize(vec3(.87,.54,-.19));
    float edge=sat(.46+.78*dot(q/max(.01,r),L.xy));
    vec3 space=heavens(p,q);
    float shine=exp(-max(0.,dt)*17.)*.38+exp(-max(0.,dt)*133.)*.84;
    vec3 air=vec3(.17,.56,1.)*(edge*.9+.10);
    space+=air*shine;
    vec3 c=space;
    if(r<1.){
       float z=sqrt(max(0.,1.-r*r));
       vec3 n=vec3(q,z);
       vec3 land=vec3(q.x,q.y*cos(az)+z*sin(az),z*cos(az)-q.y*sin(az));
       vec2 uv=vec2((atan(land.x,land.z)+angle.y)/6.28318531+.5,.5-asin(clamp(land.y,-1.,1.))/pi);
       float lod=clamp(log2(3200./(ball.z*5.5*max(.1,z))),0.,4.);
       vec3 d=textureLod(day,uv,lod).rgb;
       vec3 lights=textureLod(night,uv,lod).rgb;
       vec2 wind=vec2(.00018*time,0.);
       float clouds=textureLod(cloud,uv+wind,lod*.75).r;
       float shadow=textureLod(cloud,uv+wind-vec2(.0013,-.0007),lod*.75).r;
       float nl=dot(n,L)-.46*smoothstep(14.18,17.37,time);
       float light=smoothstep(-.18,.32,nl);
       float ocean=smoothstep(.0,.081,d.b-d.r);
       float spec=pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),58.)*ocean;
       vec3 oceanBlue=vec3(.019,.125,.215);
       vec3 lit=mix(d*vec3(.93,1.,1.15),oceanBlue,.66*ocean);
       lit*=1.-shadow*.41;
       lit+=spec*vec3(1.,.80,.57)*.66;
       lit=mix(lit,vec3(1.,.98,.95),pow(clouds,.89)*.89);
       lit*=.25+.84*sqrt(sat(nl));
       lit*=mix(vec3(1.28,.65,.43),vec3(1.),smoothstep(-.14,.32,nl));
       float city=max(0.,lights.r-.12);
       vec3 dark=vec3(.012,.041,.072)+d*vec3(.074,.126,.138);
       dark+=vec3(1.,.71,.39)*pow(city,1.17)*2.1*(1.-.46*clouds);
       dark+=vec3(.11,.16,.215)*clouds;
       c=mix(dark,lit,light);
       if(time>11.30&&time<17.45)c=digital(c,uv,z,lights,d,clouds);
       c+=air*(.52*pow(1.-z,2.4)+.64*pow(1.-z,12.));
       c=mix(space,c,smoothstep(0.,1.25,-dt*ball.z));
    }
    float a=mix(.126,.85,smoothstep(7.,12.4,time));
    vec2 sun=normalize(vec2(a,1.))*1.006;
    vec2 v=(q-sun)*ball.z/viewport.y;
    float f=length(v);
    float dawn=1.-smoothstep(8.1,11.7,time);
    float glow=dawn*(.49*exp(-f*6.)+.85*exp(-f*34.)+1.8*exp(-f*168.)+.17*exp(-abs(v.y)*400.-abs(v.x)*8.));
    c+=glow*vec3(1.,.74,.46);
    return c;
 }

uniform vec4 gate;
uniform sampler2D approach;
vec3 horizon(vec2 uv,vec2 p){
 vec2 st=gate.xy+vec2(p.x,-p.y)*gate.w;
 vec3 c=texture(approach,st/vec2(1672.,941.)).rgb;
 // optical locator, calibrated to the light in the Alpine view
 vec2 delta=(st-vec2(1227.,437.))/941.;
 float r=length(delta);
 float ignite=smoothstep(16.8,18.4,time);
 float flash=exp(-pow(abs(time-18.9)*1.87,2.0));
 float rad=.13*(time-18.65);
 float ring=exp(-430.*abs(r-rad))*smoothstep(18.8,19.25,time)*(1.-smoothstep(.09,.35,r));
 float glint= .26+.06*sin(time*4.)+flash*.58;
 c+=vec3(1.,.61,.25)*ignite*(glint*(exp(-r*32.)+.79*exp(-r*114.)+exp(-abs(delta.y)*903.-abs(delta.x)*9.))+.65*ring);
 float mobile=1.-smoothstep(.58,1.14,viewport.x/viewport.y);
 float quiet=smoothstep(20.4,24.,time);
 c*=1.-quiet*mix(.67*(1.-smoothstep(.07,.52,uv.x)),.44*smoothstep(.56,.97,uv.y),mobile);
 return c;
}

 void main(){
    vec2 p=(gl_FragCoord.xy-.5*viewport)/viewport.y;
    vec2 uv=gl_FragCoord.xy/viewport;
    if(time>16.42){vec3 dst=horizon(uv,p);if(time<18.18)dst=mix(earth(p),dst,smoothstep(16.42,18.18,time));color=vec4(dst,1.);return;}
    if(time>9.24){color=vec4(earth(p),1.);return;}
    float t=time-6.55;
    vec2 drift=vec2(.11*t,.43*t);
    vec2 s=p*mix(2.2,1.19,smoothstep(-1.8,.3,t));
    float flow=vapor(s+drift+8.1);
    float foam=vapor(s*2.+drift*1.3+flow*.62);
    float fog=.64*flow+.36*foam;
    float slope=t<0.?uv.y:1.-uv.y;
    float opacity=smoothstep(.12,.78,1.32-abs(t)*.62+.78*(slope-.5)+1.20*(fog-.48));
    opacity=max(opacity,1.-smoothstep(.38,.72,abs(t)));
    opacity*=smoothstep(4.05,4.72,time)*(1.-smoothstep(8.84,9.24,time));
    vec3 body=mix(vec3(.48,.59,.70),vec3(1.,.988,.935),smoothstep(.07,.83,fog+.18*uv.y));
    body+=vec3(.15,.089,.02)*exp(-length(p-vec2(.28,.17))*2.);
    if(time<6.55)color=vec4(body,opacity);
    else color=vec4(mix(earth(p),body,opacity),1.);
 }`);
 gl.linkProgram(program);

// Terrain sampling in the Jungfrau–Aletsch region. Every vertex references
// a terrain height. The exaggeration and lens are artistic, not survey scale.
const topography=gl.createProgram();
function compileHill(type,src){
 const obj=gl.createShader(type);gl.shaderSource(obj,'#version 300 es\n'+src);gl.compileShader(obj);
 gl.attachShader(topography,obj);gl.deleteShader(obj)
}
compileHill(gl.VERTEX_SHADER,`
precision highp float;
uniform vec2 grid;
uniform vec2 dims;
uniform float epoch;
uniform sampler2D heights;
uniform highp int dots;
out vec4 v;
float elevation(vec2 p){return textureLod(heights,clamp(p,vec2(.005),vec2(.995)),.52).r;}
void main(){
 int cols=int(grid.x);
 vec2 a=vec2(gl_VertexID%cols,gl_VertexID/cols)/(grid-1.);
 float travel=smoothstep(18.,25.,epoch);
 float frontZ=a.y;
 vec2 u=vec2(.05+.88*a.x,.06+.64*frontZ+.13*a.x);
 float peak=elevation(u);
 float light=clamp(.4+3.7*(peak-elevation(u-vec2(.004,.005))),0.,1.);
 float portrait=1.-smoothstep(.62,1.25,dims.x/dims.y);
 float x=(a.x-.5)*(1.08+frontZ*.65)+.705+.03*travel;
 float y=.77+frontZ*.32-.24*(x-.5)-(.055+.154*peak)*(.61+.88*frontZ)-.044*travel;
 y-=portrait*.094;
 float h=1.38-frontZ*.53;
 float dist=distance(vec2(x,y),vec2(.735,.456-portrait*.16));
 float wave=(epoch-18.75)*.26-dist;
 float gain=smoothstep(-.06,.09,wave)*smoothstep(.12,.67,x)*smoothstep(.0,.24,frontZ);
 float filament=exp(-34.*abs(wave));
 gain*=smoothstep(.41,.75, y+portrait*.094+.24*(x-.56));
 gain*=.99;
 float iso=1.-smoothstep(.025,.18,abs(fract(peak*11.5+.5)-.5));
 vec3 rgb=mix(vec3(.05,.30,.44),vec3(.59,.97,1.),light*.71+peak*.46);
 rgb*=.68+.62*peak+.41*light+filament+iso*.97;
 rgb+=vec3(.0,.24,.41)*iso;
 float drift=fract(sin(dot(floor(a*grid),vec2(24.1,81.4)))*4913.3);
 if(dots==1){
  y-=.012*filament*drift;
  v=vec4(rgb,gain*(.8+drift*.2));
 }else v=vec4(vec3(.008,.068,.104)*(.55+light*.58)+vec3(.008,.096,.146)*iso*gain,gain*.7);
 gl_Position=vec4((2.*x-1.)*h,(1.-2.*y)*h,(.87-1.7*frontZ)*h,h);
 gl_PointSize=clamp((1.23+frontZ*1.4+peak*.65+filament*.87)*dims.x/1366.,1.35,4.15);
}
`);
compileHill(gl.FRAGMENT_SHADER,`
precision highp float;
in vec4 v;
uniform highp int dots;
out vec4 frag;
void main(){
 if(v.a<.013)discard;
 float a=v.a;
 if(dots==1)a*=(1.-smoothstep(.23,.51,length(gl_PointCoord-.5)));
 frag=vec4(v.rgb,a);
}
`);
gl.linkProgram(topography);
let hillLoc=null,hillIndex,triangles,nx=0,ny=0;
function readySlope(){
 if(!gl.getProgramParameter(topography,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(topography));
 hillLoc=Object.fromEntries(['grid','dims','epoch','heights','dots'].map(n=>[n,gl.getUniformLocation(topography,n)]));
 nx=canvas.width<800?178:358;ny=canvas.width<800?102:165;
 const list=[];
 for(let y=0;y<ny-1;y++){
  for(let x=0;x<nx;x++)list.push(y*nx+x,(y+1)*nx+x);
  list.push(65535)
 }
 triangles=list.length;hillIndex=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,hillIndex);
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(list),gl.STATIC_DRAW)
}
function relief(w,h,t){
 if(!hillLoc||t<18.65)return;
 gl.useProgram(topography);gl.enable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 gl.uniform2f(hillLoc.grid,nx,ny);gl.uniform2f(hillLoc.dims,w,h);gl.uniform1i(hillLoc.heights,4);
 gl.uniform1f(hillLoc.epoch,t);gl.uniform1i(hillLoc.dots,0);
 gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,1.5);
 gl.drawElements(gl.TRIANGLE_STRIP,triangles,gl.UNSIGNED_SHORT,0);
 gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.uniform1i(hillLoc.dots,1);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
 gl.drawArrays(gl.POINTS,0,nx*ny);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(program)
}
 let loc;
 const textures=[];
 function texture(slot,name,im){
  const tex=gl.createTexture();textures.push(tex);
  gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,tex);
  if(im)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  else{
   const values=new Uint8Array(256*256*4);
   let state=4736;
   for(let i=0;i<values.length;i++){state=(Math.imul(1664525,state)+1013904223)>>>0;values[i]=state>>>24}
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,values);
  }
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(im)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(gl.getUniformLocation(program,name),slot);
 }
 return {
   async start(images,cancel){
    while(parallel&&!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR)){
      if(cancel()||gl.isContextLost())return;
      await next();
    }
    if(cancel())return;
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    loc=Object.fromEntries(['viewport','ball','time','angle','gate'].map(n=>[n,gl.getUniformLocation(program,n)]));
    for(let i=0;i<images.length;i++){
      if(cancel()||gl.isContextLost())return;
      texture(i,['day','night','cloud','approach','heights'][i],images[i]);await next();
    }
    if(cancel())return;
    texture(6,'grain');readySlope();
   },
   draw(t,c,scale){
    const {width:w,height:h}=canvas;
    gl.viewport(0,0,w,h);gl.uniform2f(loc.viewport,w,h);
    gl.uniform3f(loc.ball,c.x*scale,h-c.y*scale,c.r*scale);
    gl.uniform2f(loc.angle,c.lat,c.lon);gl.uniform1f(loc.time,t);
    const g=roomGate(w,h);gl.uniform4f(loc.gate,g.x,g.y,g.width,g.height);
    gl.drawArrays(gl.TRIANGLES,0,3);relief(w,h,t);
   },
   dispose(){textures.forEach(tex=>gl.deleteTexture(tex));gl.deleteProgram(topography);if(hillIndex)gl.deleteBuffer(hillIndex);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 };
}
// Continue the globe camera into a much lower orbit. Keep the point in the
// Swiss foreland on the same sightline throughout the change of scale.
function descend(c,t,w,h){
 if(t<=14.1)return c;
  const g=roomGate(w,h), lens=g.height;
  const d=ease((t-14.1)/2.75);
  const r=c.r*Math.pow((3420*h/lens)/c.r,d);
  const x=mix(c.x,w*.5+(1843-g.x)*h/lens,d*d);
  const y=r+mix(c.y-c.r,h*(.5+(99-g.y)/lens),d);
  const [u,v]=project(origin,c);
  const fx=mix(c.x+u*c.r,w*.5+(1227-g.x)*h/lens,d);
  const fy=mix(c.y-v*c.r,h*.5+(437-g.y)*h/lens,d);
 const nx=clamp((fx-x)/r,-.61,.61),ny=clamp((y-fy)/r,-.62,.956);
 const nz=Math.sqrt(Math.max(.002,1-nx*nx-ny*ny));
 const latitude=origin[0]*Math.PI/180;
 const lat=Math.atan2(nz,ny)-Math.acos(clamp(Math.sin(latitude)/Math.hypot(ny,nz),-.99999,.99999));
 const lon=origin[1]*Math.PI/180-Math.atan2(nx,nz*Math.cos(lat)-ny*Math.sin(lat));
 return {x,y,r,lat,lon,small:c.small};
}
function roomGate(w,h){
 const ar=w/h,wide=ease((ar-.61)/.9),height=Math.min(928,1650/ar);
 return {x:Math.min(1669-ar*height*.5,mix(1120,836,wide)),y:470,width:ar*height,height}
}

// Decorative geodesics, not live traffic. Positions use the sphere's camera above.
const origin=[47.56,7.59],destinations=[[40.7,-74],[64,-21.9],[30,31.2],[6.5,3.38],[-1.3,36.8],[25.2,55.3],[28.6,77.2],[55.8,37.6],[59.9,10.75],[38.7,-9.1],[14.7,-17.46],[36.8,10.18]];
function project(pair,c){
 const phi=pair[0]*Math.PI/180,theta=pair[1]*Math.PI/180-c.lon;
 const x=Math.sin(theta)*Math.cos(phi),y=Math.sin(phi),z=Math.cos(theta)*Math.cos(phi);
 return [x,y*Math.cos(c.lat)-z*Math.sin(c.lat),y*Math.sin(c.lat)+z*Math.cos(c.lat)];
}
function connections(ctx,t,c){
 const {x,y,r}=c,a=project(origin,c),px=x+a[0]*r,py=y-a[1]*r;
 function dot(x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()}
 ctx.save();ctx.globalAlpha=ease((t-9.2)/1.4)*(1-ease((t-14.1)/2.17));
 ctx.lineWidth=.85;
 for(const [i,p] of destinations.entries()){
  const span=ease((t-9.56-.115*i)/2.8);
  if(span===0)continue;
  const b=project(p,c);
  const omega=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1));
  const coord=f=>{
   const s=Math.sin((1-f)*omega),m=Math.sin(f*omega);
   const k=r*(1+.16*omega*Math.sin(f*Math.PI))/Math.sin(omega);
   return [x+k*(a[0]*s+b[0]*m),y-k*(a[1]*s+b[1]*m)];
  };
  const end=coord(span);
  const gradient=ctx.createLinearGradient(px,py,...end);
  gradient.addColorStop(0,'rgba(238,254,253,.89)');gradient.addColorStop(.55,'rgba(134,228,243,.63)');gradient.addColorStop(1,'rgba(151,226,255,.23)');
  ctx.strokeStyle=gradient;ctx.beginPath();ctx.moveTo(px,py);
  for(let j=1;j<=48;j++)ctx.lineTo(...coord(j/48*span));
  ctx.stroke();
  dot(...end,1.65,'#cbf9ff');dot(...end,4,'#78eefb20');
  if(span>.98)dot(...coord(((t-9.56)*.39+i*.38)%1),1.35,'#f9fffa');
 }
 const wave=((t-9.2)*.72)%1;
 ctx.strokeStyle='rgba(255,211,146,'+(1-wave)+')';ctx.beginPath();ctx.arc(px,py,4+wave*17,0,Math.PI*2);ctx.stroke();
 dot(px,7,'#e9994945');dot(px,3.4,'#ffde98');dot(px,1.7,'#fff');
 if(!c.small&&c.r>184&&t>11.7){
  ctx.globalAlpha=ease((t-11.7)/.85)*(1-ease((t-14.0)/1.2));
  ctx.beginPath();ctx.moveTo(px-5,py-5);ctx.lineTo(px-40,py-39);ctx.lineTo(px-93,py-39);
  ctx.strokeStyle='#f9eace9c';ctx.stroke();
  ctx.fillStyle='#fff6de';ctx.shadowColor='#041323';ctx.shadowBlur=5;
  ctx.font='600 11px system-ui';ctx.fillText('B A S E L',px-92,py-47);
 }
 ctx.restore();
}
function gather(ctx,t,mark){
 const a=ease((t-10.6)/2.42);
 if(a<=0||a>=1)return;
 const rect=mark.getBoundingClientRect(),r=rect.width*.4;
 if(!rect.width)return;const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
 ctx.save();ctx.translate(cx,cy);ctx.globalAlpha=Math.sin(a*Math.PI);
 for(let i=0;i<168;i++){
   const angle=i*2.4+4.5*a;
   const phi=(i%3)*Math.PI/3+.15;
   const spread=(1-a)**2*(32+(i*79)%239);
   const u=(r+spread)*Math.cos(angle),v=(r*.34+spread)*Math.sin(angle);
   const x=u*Math.cos(phi)-v*Math.sin(phi),y=u*Math.sin(phi)+v*Math.cos(phi);
   ctx.fillStyle=i%5===0?'#ffd19b':'#92e9ff';
   ctx.fillRect(x,y,1.5,1.5);
 }
 ctx.restore();
}
 function initMetrics(update){
  const zone='Europe/Zurich',locale=de?'de-CH':'en-GB';
  const fmt=options=>new Intl.DateTimeFormat(locale,{timeZone:zone,...options});
  const short=fmt({day:'numeric',month:'short'});
  const date=fmt({day:'2-digit',month:'2-digit',year:'numeric'});
  const hour=fmt({hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const clock=at=>date.format(at*1000)+' · '+hour.format(at*1000);
  const ids=['quakes','energy','region','study'];
  function display(offline){
   const since=data.quakes.at-86400;
   $('windowStart').textContent=short.format(since*1000);
   $('windowEnd').textContent=short.format(data.quakes.at*1000);
   $('count').textContent=data.quakes.number;
   $('noun').textContent=de?'Erdbeben':data.quakes.number===1?'earthquake':'earthquakes';
   const late=Date.now()/1000-data.checked>7*3600;
   const stale=offline||late||data.retained.length;
   $('datum').textContent=(stale?l('Letzter Stand','Last available'):l('Abgleich','Checked'))+' · '+clock(data.checked)+' '+l('Uhr','Zurich');
   const lines=[
    l('USGS über ORBIT · 24 Stunden bis ','USGS via ORBIT · 24 hours to ')+clock(data.quakes.at),
    l('Schweizer Netzlast · ENTSO-E · ','Swiss grid load · ENTSO-E · ')+clock(data.energy.at)+(data.energy.values.includes(null)?l(' · Lücken in der Messreihe',' · Gaps in measurements'):''),
    l('Baumkataster Riehen · ','Riehen tree inventory · ')+date.format(data.region.at*1000),
    l('Recherche-Kompass · Quellen gezählt am ','Research Compass · sources counted on ')+clock(data.study.at)
   ];
   const note=$('measured');note.replaceChildren();
   for(let i=0;i<ids.length;i++){
    const p=document.createElement('p');p.textContent=lines[i]+(data.retained.includes(ids[i])?l(' · letzter gültiger Wert',' · last valid value'):'');note.append(p)
   }
   if(offline||late){
    const p=document.createElement('p');
    p.textContent=l('Der aktuelle Abgleich ist nicht verfügbar. Die Anzeigen zeigen die zuletzt gespeicherten Daten.','Current update unavailable. The figures show the last saved data.');note.prepend(p)
   }
  }
  const disconnect=window.OrbitSamples.subscribe((fresh,offline)=>{
   if(signal.aborted)return;
   const changed=fresh.checked!==data.checked;
   Object.assign(data,fresh);display(offline);
   if(changed){update();if(video.paused||video.ended)draw()}
  });
  signal.addEventListener('abort',disconnect,{once:true})
 }
 function initTopics(){
  const clusters=document.getElementById('clusters'),box=$('meters');
  if(!clusters)return;
  const entries=[
   ['/monitor/','quakes','#ffce8e',l('Erdbeben · 24 h','Earthquakes · 24 h')],
   ['/energy/','energy','#86e5ec',l('MW · Netzlast Schweiz','MW · Swiss grid load')],
   ['/regions/riehen/','region','#9fe2bb',l('Bäume in Riehen','Trees in Riehen')],
   ['/recherche/','study','#b8beff',l('Quellen im Recherche-Kompass','Research Compass sources')]
  ];
  function update(){
   const fragment=document.createDocumentFragment();
   for(const group of clusters.querySelectorAll('.group')){
    const trigger=group.querySelector('button.choose[data-topic]'),title=group.querySelector('strong')?.textContent.trim();
    if(!trigger||!title)continue;
    const paths=group.dataset.catalog?.split(' ')||[];
    const [,key,ink,unit]=entries.find(([path])=>paths.includes(path))||['','projects','#a0dcf5',projectLabel];
    const m=data[key]||{number:Number(group.dataset.size)||paths.length};
    const button=document.createElement('div');
    button.className='meter';button.dataset.metric=key;
    button.style.setProperty('--ink',ink);
    button.innerHTML='<strong></strong>'+arrow+'<b></b><small></small><canvas width="690" height="152" aria-hidden="true"></canvas>';
    button.querySelector('strong').textContent=title;
    const late=key==='energy'&&(data.retained.includes(key)||Date.now()/1000-m.at>43200);
    button.querySelector('small').textContent=key==='energy'
      ? l('Netzlast','Grid load')+' · MW · '+new Intl.DateTimeFormat(de?'de-CH':'en-GB',{timeZone:'Europe/Zurich',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(m.at*1000)+(late?l(' · älter',' · older'):'')
      : unit;
    button.querySelector('b').textContent=m.number.toLocaleString(de?'de-CH':'en-GB');
    const theme=document.createElement('button');
    theme.className='go-topic';
    theme.type='button';
    theme.setAttribute('aria-label',title+' · '+group.dataset.size+' '+projectLabel);
    theme.append(button.querySelector('strong'),button.querySelector('svg'));
    theme.onclick=()=>{close();trigger.click()};
    const metric=document.createElement('button');
    metric.className='go-value';
    metric.type='button';
    metric.setAttribute('aria-label',button.querySelector('b').textContent+' '+button.querySelector('small').textContent+l(' · Daten erkunden',' · Explore data'));
    metric.append(button.querySelector('b'),button.querySelector('small'),button.querySelector('canvas'));
    button.append(theme,metric);
    metric.onclick=()=>{
      if(key==='projects'||!window.openReadout){theme.click();return}
      const replay=!video.paused||waiting;
      stop();
      window.openReadout(key,data,metric,()=>{if(!signal.aborted&&replay&&!document.hidden)start()});
    };
    const c=button.querySelector('canvas').getContext('2d');
    paint(c,key,m,ink);
    fragment.append(button)
   }
   const focus=root.activeElement, focused=Array.from(box.children).findIndex(item=>item.contains(focus));
   box.replaceChildren(fragment);
   if(focused>=0)box.children[focused]?.querySelector(focus.classList.contains("go-value")?".go-value":".go-topic")?.focus({preventScroll:true})
  }
  const observer=new MutationObserver(update);
  observer.observe(clusters,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-size','data-catalog']});
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});update();initMetrics(update)
 }
 function paint(c,key,m,ink){
  c.lineCap='round';c.fillStyle=ink;c.strokeStyle=ink;
  function dot(x,y,r){c.beginPath();c.arc(x,y,r,0,6.29);c.fill()}
  function line(x,y,dx,dy){c.beginPath();c.moveTo(x,y);c.lineTo(dx,dy);c.stroke()}
  c.globalAlpha=.21;c.lineWidth=1;
  for(let i=0;i<=24;i++)line(i*28+9,144,i*28+9,i%6?139:133);
  for(let y=16;y<146;y+=64)line(9,y,681,y);
  c.globalAlpha=.95;
  if(key==='region'){
   const points=atob(m.pos);
   c.globalAlpha=.67;
   for(let i=0;i<points.length;i+=2){
    const x=points.charCodeAt(i),y=points.charCodeAt(i+1);
    dot(110+x*1.88,146-y*.56,1.95)
   }
  }else if(key==='quakes'){
   for(const [dt,,,mag] of m.values){
    const x=9+672*(1-(m.at-dt)/86400),y=clamp(136-(mag-2)*23,10,130);
    c.globalAlpha=.3;c.lineWidth=2;line(x,y,x,144);
    c.globalAlpha=.94;dot(x,y,2+mag*.9);
   }
  }else if(key==='energy'){
   const good=m.values.filter(Number.isFinite),lo=Math.min(...good),hi=Math.max(...good);
   const xy=m.values.map((v,i)=>v===null?null:[9+672*i/23,137-(v-lo)*114/(hi-lo||1)]);
   c.lineWidth=3.3;c.lineJoin='round';
   const gradient=c.createLinearGradient(0,15,0,144);gradient.addColorStop(0,ink+'69');gradient.addColorStop(1,ink+'00');
   let first=null,last=null;
   for(const point of [...xy,null]){
    if(point){
     if(!first){c.beginPath();c.moveTo(...point);first=point}
     else c.lineTo(...point);
     last=point;
    }else if(first){
     c.stroke();c.lineTo(last[0],144);c.lineTo(first[0],144);c.closePath();c.fillStyle=gradient;c.fill();first=null
    }
   }
   c.fillStyle=ink;for(const point of xy)if(point)dot(...point,3.6);dot(...xy.at(-1),7.5)
  }else if(m.groups){
   const step=684/m.groups.length,scale=126/Math.max(...m.groups,1);
   m.groups.forEach((n,i)=>{for(let j=0;j<n;j++){
    c.globalAlpha=.32+.61*j/Math.max(n-1,1);c.fillRect(10+i*step,143-(j+.76)*scale,step*.87,scale*.72)
   }})
  }else{
   const cols=Math.ceil(m.number/3)||1;
   for(let i=0;i<m.number;i++)dot(22+(i%cols)*648/cols,30+45*Math.floor(i/cols),Math.min(11,250/cols))
  }
 }
 function fallbackPlate(t){
  const still=$('stillFlight');still.hidden=t<16.42;if(still.hidden)return;
  const g=roomGate(w,h);
  still.style.backgroundImage='url('+files['dawn.webp']+')';
  still.style.backgroundSize=1672*h/g.height+'px '+941*h/g.height+'px';
  still.style.backgroundPosition=(w*.5-g.x*h/g.height)+'px '+(h*.5-g.y*h/g.height)+'px';
  still.style.opacity=ease((t-16.42)/1.76)
 }
 function scan(t,dt){
  return ease((t-10.12-(1-(data.quakes.at-dt)/86400)*2.12)/.27)
 }
 function readout(t){
  const visible=t>9.86&&t<15.21;
  const view=$('reading');view.hidden=!visible;
  if(!visible)return;
  view.inert=false;view.style.opacity=ease((t-9.86)/1.04)*(1-ease((t-14.42)/.79));
  const c=$('trace').getContext('2d'),m=data.quakes;
  c.clearRect(0,0,1100,330);
  const ymax=Math.max(6,...m.values.map(q=>q[3]));
  const y=v=>302-Math.max(.12,v)*264/ymax;
  c.font='500 29px monospace';c.fillStyle='#9bb6c6';c.strokeStyle='#c4e0ea50';c.lineWidth=1.6;
  for(const mag of [2,4,6]){
   c.beginPath();c.moveTo(52,y(mag));c.lineTo(1095,y(mag));c.stroke();c.fillText(mag,5,y(mag)+11)
  }
  for(let i=0;i<=24;i++){
   const x=53+i*42.7;
   c.beginPath();c.moveTo(x,299);c.lineTo(x,299+(i%6===0?19:8));c.stroke()
  }
  const p=ease((t-10.12)/2.39);
  for(const [dt,,,mag] of m.values){
   const k=scan(t,dt);if(k===0)continue;
   const x=53+1024.8*(1-(m.at-dt)/86400);
   c.globalAlpha=k;c.strokeStyle='#f7cca090';c.lineWidth=2;c.beginPath();c.moveTo(x,298);c.lineTo(x,y(mag));c.stroke();
   c.beginPath();c.fillStyle='#ffd496';c.arc(x,y(mag),6+mag*.6,0,6.29);c.fill()
  }
  c.globalAlpha=1;
  if(p<1){c.fillStyle='#b9e4ffaf';c.fillRect(53+1024.8*clamp((t-10.12)/2.12),12,1.7,283)}
 }
 
 // Light moving through the four photographic plates. All coordinates follow the video crop.
 const pi2=2*Math.PI;
 function flare(x,y,r,strength,warm=true){
  if(strength<=0||r<.1)return;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(strength);
  const col=warm?'255,169,65':'87,181,255',g=ctx.createRadialGradient(x,y,0,x,y,r);
  for(const [p,c] of [[0,'rgba(255,249,220,1)'],[.065,'rgba('+col+',.88)'],[.26,'rgba('+col+',.2)'],[1,'rgba('+col+',0)']])g.addColorStop(p,c);
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()
 }
 function cloudPlate(){
  let seed=1017;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const c=document.createElement('canvas');c.width=384;c.height=208;
  const a=c.getContext('2d');
  a.globalCompositeOperation='lighter';
  for(let i=0;i<400;i++){
   const x=rand()*384,y=rand()*215,r=3+rand()**2*31;
   const g=a.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'rgba(249,249,248,.33)');g.addColorStop(1,'rgba(239,249,255,0)');
   a.fillStyle=g;a.fillRect(x-r,y-r,r*2,r*2)
  }return c
 }
 let mist=null;
 function air(t){
  const {dx,dy,width:fw,height:fh}=layout(),tall=cut==='portrait',size=Math.min(w,h);
  const a=ease((t-.31)/1.34)*(1-ease((t-3.82)/1.45));
  if(a>0){
   const x=dx+fw*(tall?.643-.106*t:.580-.0357*t),y=dy+fh*(.515+.0122*t);
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.95*a;
   const L=Math.min(w*.52,fw*.29),H=-fh*(tall?.025:.092),grad=ctx.createLinearGradient(x,y,x+L,y+H);
   grad.addColorStop(0,'#ffe3a7');grad.addColorStop(.24,'#ffa03c80');grad.addColorStop(1,'#ff891300');
   ctx.lineWidth=1.2;ctx.strokeStyle=grad;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+L*.44,y+H*.55,x+L,y+H);ctx.stroke();
   for(let j=0;j<16;j++){
    const v=(j/16+t*.32)%1;ctx.globalAlpha=a*(1-v)*.63;ctx.fillStyle='#ffcc79';
    ctx.fillRect(x+L*v,y+H*v*(1.10-.10*v),1.4,1.4)
   }
   ctx.restore();flare(x,y,Math.max(19,size*.05),a*.88)
  }
  const u=(t-3.72)/5.75,alpha=ease(u*3)*(1-ease((u-.5)*2));
  if(alpha>0&&!lightFrame){
   mist??=cloudPlate();
   ctx.save();ctx.globalCompositeOperation='screen';
   const x=w*(.66-.12*u),y=h*(.1+.16*u);
   for(let j=0;j<3;j++){
    const depth=.6+(j*.33+u*.72)%1,scale=2.12/depth;
    ctx.globalAlpha=alpha*.14*ease((depth-.6)*6)*(1-ease((depth-1.41)*6));
    ctx.drawImage(mist,x*(1-scale)+w*(j-1)*.06,y*(1-scale)-h*.07,w*scale,h*scale)
   }
   ctx.translate(x,y);
   const g=ctx.createRadialGradient(0,0,0,0,0,h*.96);
   g.addColorStop(0,'#ffd392');g.addColorStop(1,'#d6efff00');ctx.fillStyle=g;
   for(let j=0;j<21;j++){
    const angle=1.25+.053*j+.06*Math.sin(u*4+j*.65);
    ctx.globalAlpha=alpha*(.011+.034*Math.pow(Math.sin(5*j+u*3),2));
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,h,angle,angle+.13+.07*Math.sin(j));ctx.fill()
   }
   ctx.restore();flare(x,y,size*.43,alpha*.32);
  }
 }
 // A sparse spherical grid, clipped on the far side of the planet. No invented events.
 function survey(t,cam){
  const gain=ease((t-8.5)/2.3)*(1-ease((t-13.2)/2.85));if(!gain||cam.r>4*Math.max(w,h)||lightFrame)return;
  ctx.save();ctx.globalCompositeOperation='screen';
  ctx.strokeStyle='#a7e2ff';ctx.lineWidth=.72;ctx.fillStyle='#ddf8ff';
  ctx.beginPath();
  for(let m=0;m<17;m++){
   let last=false;
   for(let q=0;q<=60;q++){
    const [x,y,z]=project(m<12?[-90+3*q,m*30]:[(m-14)*30,q*6],cam);
    if(z>.08){const u=cam.x+cam.r*x,v=cam.y-cam.r*y;
     if(!last)ctx.moveTo(u,v);else ctx.lineTo(u,v);
     if(q%(m<12?10:5)===0){ctx.globalAlpha=.48*gain;ctx.fillRect(u-.85,v-.85,1.7,1.7)}
    }last=z>.08
   }
  }
  ctx.globalAlpha=.18*gain;ctx.stroke();ctx.restore()
 }
 function ion(t){
  const gain=ease((t-18.3)/1.7)*(1-ease((t-22.05)/1.45));
  if(gain<=0||lightFrame)return;
  const r=$('seal').getBoundingClientRect();if(!r.width)return;
  const k=ease((t-18.3)/2.6),rad=r.width*(.5+.76*(1-k)),x=r.left+.5*r.width,y=r.top+.5*r.height;
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';ctx.lineWidth=.82;
  for(let j=0;j<3;j++){
   const phi=j*Math.PI/3-.51+(1-k)*.8,a=t*(1.42+j*.2)+j*2.09;
   ctx.save();ctx.rotate(phi);ctx.strokeStyle=j===2?'#ffc988':'#82dfff';ctx.globalAlpha=gain*.47;
   ctx.beginPath();ctx.ellipse(0,0,rad,rad*.37,0,a-2.4,a);ctx.stroke();
   flare(rad*Math.cos(a),rad*.37*Math.sin(a),rad*.33,gain*.86,j===2);
   ctx.restore()
  }
  ctx.restore();flare(x,y,rad*.9,gain*.54,false)
 }
 let bed;
 function wind(){
  if(bed||video.muted||!window.AudioContext)return;
  try{
   const ac=new AudioContext(),noise=ac.createBuffer(1,3*ac.sampleRate,ac.sampleRate),d=noise.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*2;
   const src=ac.createBufferSource(),f=ac.createBiquadFilter(),amp=ac.createGain(),p=ac.createStereoPanner();
   amp.gain.value=0;src.buffer=noise;src.loop=true;f.type='lowpass';f.Q.value=.35;
   src.connect(f).connect(p).connect(amp).connect(ac.destination);src.start();bed={ac,f,p,amp};
   signal.addEventListener('abort',()=>ac.close(),{once:true})
  }catch{}
 }
 function soundscape(t){
  if(!bed)return;
  const {ac,f,p,amp}=bed,now=ac.currentTime,push=Math.exp(-((t-5.55)**2)/2.4)+.65*Math.exp(-((t-17.9)**2)/3.6);
  p.pan.setTargetAtTime(.62*Math.sin(t*.79),now,.15);
  f.frequency.setTargetAtTime(180+push*700,now,.09);
  amp.gain.setTargetAtTime(video.muted||video.paused||video.seeking?0:.075*push,now,.1)
 }
 // Compose the outgoing type directly over the site. Only measure on entry/resize.
 // The movie clock drives every phase, including reverse seeking and frame pauses.
 const targetTitle=document.querySelector('#home h1');
 const globe=document.getElementById('orbit-globe');
 const stage=$('plate-stack'),trail=$('handover');
 const canJoin=()=>!reduced&&world&&globe&&document.body.classList.contains('overview')
    &&targetTitle?.children.length===2&&document.querySelectorAll('#clusters .orb-reading').length===4;
 const cues=['--rest-in','--word-in','--globe-in','--globe-size','--tag-in'];
 const wordNodes=[...$('finish').querySelectorAll('h1 span')];
 const rootStyle=world?.style||document.documentElement.style;
 const step=(t,start,span)=>ease((t-start)/span);
 const cleanPoint=el=>{const {x,y,width,height}=el.getBoundingClientRect();return [x+width/2,y+height/2,width,height]};
 let joined=false,layoutDirty=true,paths=[],titles=[],groups=[];
 // Reserve just the desktop scrollbar, without resizing viewport units.
 const pageStyle=document.body.style;
 const shelf=pageStyle.marginRight;
 function reserveScroll(){
   const size=document.createElement('div');
   size.style.cssText='position:fixed;top:-200px;width:100px;height:100px;visibility:hidden;overflow:scroll;contain:strict';
   document.body.append(size);
   const px=size.offsetWidth-size.clientWidth;size.remove();
   if(px)pageStyle.marginRight=px+'px'
 }
 function unjoin(){
   if(!joined)return;
   joined=false;layoutDirty=true;html.classList.remove('orbit-in');pageStyle.marginRight=shelf;
   dialog.classList.remove('joining','timing');trail.replaceChildren();stage.style.opacity='';
   lines.style.opacity='';
   for(const p of cues)rootStyle.removeProperty(p);
   pageStyle.removeProperty('--rest-in');
   for(const e of groups)for(const p of ['--card-in','--card-dy','--link-in','--trace-cut'])e.style.removeProperty(p);
   for(const el of wordNodes)el.style.transform='';
   for(const el of [$('seal'),$('signature'),$('baselHome'),$('finish').querySelector('h1'),dialog.querySelector('header'),dialog.querySelector('footer')])el.style.opacity='';
 }
 signal.addEventListener('abort',unjoin,{once:true});
 const resetLayout=()=>{layoutDirty=true};
 document.fonts?.ready.then(resetLayout);
 function ray(a,b,color,bend,index){
   const [ax,ay]=a,[bx,by]=b,dx=bx-ax;
   const count=40;
   // A shallow arch around the type; render once as an SVG and reveal by path length.
   const side=bx<ax?-1:1;
   const narrow=w<=940&&index>0;
   const edge=side===1?w-5:5;
   const shoulder=narrow?edge:ax+dx*(index>=3?1.03:.47);
   const path='M'+ax+' '+ay+' C'+shoulder+' '+(ay+bend)+' '+(narrow?edge:bx-dx*.25)+' '+(by+bend*.16)+' '+bx+' '+by;
   const make=(tag,attrs)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const k of Object.keys(attrs))el.setAttribute(k,attrs[k]);
    trail.append(el);return el
   };
   const guide=make('path',{d:path,stroke:color,'stroke-width':.9,fill:'none',pathLength:1,'stroke-dasharray':'1 1'});
   const head=make('path',{d:path,stroke:color,'stroke-width':1.8,fill:'none',pathLength:1,'stroke-dasharray':'.086 1.2'});
   const spot=make('g',{fill:color});
   let previous=-1;
   for(const [r,alpha] of [[17,.026],[10,.062],[5,.18],[2.1,1]]){
    const dot=make('circle',{r,opacity:alpha});spot.append(dot)
   }
   const length=guide.getTotalLength();
   const points=Array.from({length:count+1},(_,i)=>guide.getPointAtLength(i/count*length));
   return t=>{
    const p = step(t,index===0?22.03:23.58+(index-1)*.195,index===0?1.87:1.55);
    if(previous===p)return;previous=p;
    const g=step(p,0,.08)*(1-step(p,.8,.2));
    const k=p*count,j=Math.min(count-1,Math.floor(k)),q=points[j],r=points[j+1];
    spot.setAttribute('transform','translate('+mix(q.x,r.x,k-j)+' '+mix(q.y,r.y,k-j)+')');
    spot.style.opacity=g;guide.setAttribute('stroke-dashoffset',1-p);guide.style.opacity=.39*g;
    head.setAttribute('stroke-dashoffset',.086-p);head.style.opacity=g;
   }
 }
 function mapStage(){
   groups=[...document.querySelectorAll('#clusters .group')];
   for(const e of groups)e.style.setProperty('--card-dy','0px');
   for(const e of wordNodes)e.style.transform='';
   rootStyle.setProperty('--globe-size',1);
   trail.replaceChildren();trail.setAttribute('viewBox','0 0 '+w+' '+h);
   const [x,y,width]=cleanPoint(globe),r=width*178/760;
   const start=cleanPoint($('seal'));
   if(!start[2]){start[0]=.15*w;start[1]=h*.4}
   const narrow=w<=940;
   paths=[ray(start,[x-r*.75,y+r*.66],'#b4edff',-Math.min(130,h*.17),0)];
   groups.forEach((el,i)=>{
     const [gx,gy,gw]=cleanPoint(el.querySelector('.orb-reading'));
     const side=i%2?1:-1;
     const end=narrow?[side<0?gx-gw/2:gx+gw/2,gy]:[gx-side*gw*.46,gy];
     const src=[x+side*r*.93,y+(i>=2?.38:-.33)*r];
     if(narrow){
      src[0]=x+side*r;src[1]=y;
      end[0]=i%2?Math.min(w-10,end[0]):Math.max(10,end[0]);
     }
     paths.push(ray(src,end,getComputedStyle(el).getPropertyValue('--tone').trim(),narrow?-12:(i<2?-36:45),i+1));
   });
   titles=wordNodes.map((part,i)=>{
    const from=cleanPoint(part),to=cleanPoint(targetTitle.children[i]);
    return [to[0]-from[0],to[1]-from[1],to[2]/(from[2]||1)]
   });
   layoutDirty=false;
 }
 function compose(t){
   if(layoutDirty)mapStage();
   const small=w<=940,frame=step(t,22.34,3.19),title=step(t,22.14,small?1.85:2.82);
   const swap=Number(t>=25.37);
   stage.style.opacity=1-frame;lines.style.opacity=1-step(t,21.99,1.67);
   const fade=1-step(t,22.1,1.15);
   $('signature').style.opacity=fade;$('seal').style.opacity=fade;$('baselHome').style.opacity=fade;
   $('finish').querySelector('h1').style.opacity=1-swap;
   for(let i=0;i<titles.length;i++){
    const [dx,dy,s]=titles[i];
    wordNodes[i].style.transform='translate3d('+(dx*title)+'px,'+(dy*title)+'px,0) scale('+mix(1,s,title)+')'
   }
   rootStyle.setProperty('--word-in',swap);
   rootStyle.setProperty('--tag-in',step(t,24.78,.94));
   rootStyle.setProperty('--globe-in',step(t,small?23.2:22.7,small?1.18:1.38));
   rootStyle.setProperty('--globe-size',mix(1.42,1,step(t,22.53,2.39)));
   pageStyle.setProperty('--rest-in',step(t,25.22,2.24));
   for(const path of paths)path(t);
   groups.forEach((card,i)=>{
    const k=t-i*.195,show=step(k,23.98,1.8);
    card.style.setProperty('--card-in',show);
    card.style.setProperty('--card-dy',(1-show)*13+'px');
    card.style.setProperty('--link-in',step(k,25.33,1.46));
    card.style.setProperty('--trace-cut',100*(1-step(k,24.64,1.65))+'%')
   });
   const scrubbing=video.paused&&!video.ended||seekResume||!$('notes').hidden;
   dialog.classList.toggle('timing',scrubbing&&t>23.8);
   dialog.querySelector('header').style.opacity=scrubbing?1:1-step(t,23.6,1.53);
   dialog.querySelector('footer').style.opacity=scrubbing?1:1-step(t,24.53,1.54)
 }
 function handover(t){
   if(t<21.44&&!joined)return false;
   if(joined&&!document.body.classList.contains('overview')){unjoin();return false}
   // Seeking back into the film hides and suspends the underlying page again.
   if(t<21.44||(!joined&&!canJoin())){
    if(joined){unjoin();document.head.append(pauseHome);world.style.display='none'}
    return false
   }
   if(!joined){
    joined=true;
    reserveScroll();
    html.classList.add('orbit-in');world.style.display=display;
    if(window.scrollY!==0)window.scrollTo({top:0,behavior:'instant'});
    dialog.classList.add('joining');pauseHome.remove();
   }
   compose(t);return true
 }
 function land(){
  if(signal.aborted||!$('notes').hidden||seekResume)return;
  if(joined||reduced){close();return}
  pauseHome.remove();if(world)world.style.display=display;
  dialog.classList.add('landing');
  dialog.inert=true;setTimeout(close,1170)
 }

 function register(t,cam){
  ctx.save();
  if(t<16.5){
   connections(ctx,t,cam);
   
   ctx.fillStyle='#ffc681';ctx.strokeStyle='#ffb06190';
   for(const [dt,lat,lon,mag] of data.quakes.values){
    const [i,j,k]=project([lat,lon],cam);if(k<0)continue;
    const x=cam.x+cam.r*i,y=cam.y-cam.r*j;
    ctx.globalAlpha=scan(t,dt)*ease(k*3)*(1-ease((t-14.3)/1.6));ctx.beginPath();ctx.arc(x,y,Math.max(1,mag*.54),0,6.29);ctx.fill();
    ctx.beginPath();ctx.arc(x,y,Math.max(1,mag)*(1.7+.44*Math.sin(t*3+dt)),0,6.29);ctx.stroke()
   }
  }else{
   const {width,height,dy}=layout();
   const g=roomGate(width,height);
   const px=w/2+(1227-g.x)*height/g.height,py=dy+height/2+(437-g.y)*height/g.height;
   ctx.globalAlpha=ease((t-17.9)/1.35)*(1-ease((t-20.15)/.8));
   const size=Math.min(w,h);
   const rad=size*.077;
   ctx.translate(px,py);
   ctx.strokeStyle='#fed297c7';ctx.lineWidth=.78;
   for(let k=0;k<48;k++){
    const phi=k*Math.PI/24,q=rad+(k%6===0?6:1.6);
    ctx.beginPath();ctx.moveTo(rad*Math.sin(phi),rad*Math.cos(phi));ctx.lineTo(q*Math.sin(phi),q*Math.cos(phi));ctx.stroke()
   }
   ctx.globalAlpha*=.77;
   for(let k=0;k<7;k++){
    const length=(.21+.068*k)*size,sign=k%2?-1:1,bend=(.085+.05*(k%3))*size;
    const curve=u=>[sign*length*u,-4*bend*u*(1-u)+length*.082*u];
    const a=ease((t-18.85-k*.13)/2.05);
    if(a<=0)continue;
    const grad=ctx.createLinearGradient(0,0,length*sign,0);grad.addColorStop(0,'#ffd694');grad.addColorStop(.63,'#9be5ffbd');grad.addColorStop(1,'#76dbff00');ctx.strokeStyle=grad;
    ctx.beginPath();for(let i=0;i<=58;i++)ctx.lineTo(...curve(i/58*a));ctx.stroke();
    const p=a<1?a:((t-20.9-k*.13)*.3)%1;
    ctx.fillStyle='rgba(226,252,255,'+(1-p)+')';ctx.beginPath();ctx.arc(...curve(p),1.55,0,6.29);ctx.fill()
   }
   if(w>910&&h>550){
    ctx.strokeStyle='#fff2cbbf';ctx.beginPath();ctx.moveTo(0,-rad-10);ctx.lineTo(0,-rad-39);ctx.lineTo(25,-rad-64);ctx.lineTo(124,-rad-64);ctx.stroke();
    ctx.font='600 12px monospace';ctx.shadowColor='#010913';ctx.shadowBlur=6;ctx.fillStyle='#fff6da';
    ctx.fillText('B A S E L',28,-rad-72);
    ctx.font='11px monospace';ctx.fillText('47.56°N  7.59°E',28,-rad-48);
   }
  }
  ctx.restore()
 }


 // On slow compositors combine the contrast masks into one small raster.
 let plateLevel=1, windowStart=0, delivered=0, dropped=0, fastSeconds=0;
 function tuneOverlay(at){
  if(!beamMode||!plate||lightFrame||!ready||video.seeking)return;
  if(!windowStart||at-windowStart>2400){windowStart=at;delivered=0;dropped=video.getVideoPlaybackQuality?.().droppedVideoFrames||0;return}
  delivered++; const dt=at-windowStart;
  if(dt<1050)return;
  const count=video.getVideoPlaybackQuality?.().droppedVideoFrames||0;
  const rate=delivered*1000/dt;
  const stressed=count-dropped>=3||(byVideo&&rate<22);
  fastSeconds=!stressed&&rate>=27?fastSeconds+1:0;
  const next=stressed?Math.max(.66,plateLevel-.17):fastSeconds>=4?Math.min(1,plateLevel+.17):plateLevel;
  windowStart=at;delivered=0;dropped=count;
  if(next!==plateLevel){plateLevel=next;fastSeconds=0;resize()}
 }
 let lightFrame=false,behind=0,prevFrame=0;
 function leanFilm(){
   if(!plate||lightFrame)return;
   lightFrame=true;dialog.classList.add('light');
   lineScale=Math.min(1,620/Math.max(w,h));lines.width=Math.round(w*lineScale);lines.height=Math.round(h*lineScale);
   ctx.setTransform(lineScale,0,0,lineScale,0,0);
 }
 function tint(t){
   const a=ease((t-17.4)/4.35);
   const shade=ctx.createLinearGradient(0,0,0,h);
   shade.addColorStop(0,'rgba(1,12,24,.56)');
   shade.addColorStop(.25,'rgba(1,12,24,'+(.06+.39*a)+')');
   shade.addColorStop(.42,'rgba(1,12,24,0)');
   if(w<h)shade.addColorStop(.60,'rgba(1,12,24,'+(.12+.72*a)+')');
   shade.addColorStop(.76,'rgba(1,12,24,'+(.19+.71*a)+')');
   shade.addColorStop(1,'rgba(1,12,24,'+(.85+.14*a)+')');
   ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
 }
 function draw(){
  if(signal.aborted||!w||!h)return;
  const elapsed=video.ended?28:video.currentTime, t=elapsed, show=t>4&&ready;
  const {width:vw,height:vh,dx,dy}=layout();
  const cam=descend(camera(t,vw,vh),t,vw,vh);
  cam.x+=dx;cam.y+=dy;
  if(video.ended||video.paused||video.seeking||Math.abs(Number($('seek').value)-elapsed)>.075){  $('seek').value=elapsed;$('seek').style.setProperty('--t',(Math.min(elapsed,28)/28*100)+'%');}
  const sec=elapsed>=27.95?28:Math.floor(elapsed); if($('clock').dataset.tick!==String(sec)){ $('clock').dataset.tick=String(sec);$('clock').textContent='0:'+String(sec).padStart(2,'0')+' / 0:28';
  $('seek').setAttribute('aria-valuetext',Math.floor(elapsed)+l(' von 28 Sekunden',' of 28 seconds')); }

  $('place').style.opacity=ease((t-.55)/1.23)*(1-ease((t-3.45)/1.15));
  $('baselHome').style.opacity=ease((t-20.37)/1.25);
  $('ink').style.strokeDashoffset=100*(1-ease((t-20.38)/1.71));
  $('place').style.transform='translateY('+(-8*ease(t/4))+'px)';
  $('brand').style.opacity=1-ease((t-4.17)/1.3);
  $('grade').style.opacity=1-ease((t-4.28)/1.84);
  $('veil').style.opacity=1;
  video.style.opacity=t>6.68&&ready&&!plate?'0':'1';
  const pending=!ready&&t>=6.45;
  $('fallback').hidden=!(pending||flat);
  if(plate){earth.hidden=true}
  else if(flat||pending){
    if(!$('still').getAttribute('src'))$('still').src=files['hemisphere.jpg'];
    fallbackPlate(t);
    $('fallback').style.opacity=ease((t-4.65)/1.92);
  }else{
    if(video.paused&&t>16.1)fallbackPlate(t);
    else $('stillFlight').hidden=true;
    earth.style.opacity=show?'1':'0';
    if(show){
      renderer.draw(t,cam,scale);
      // After a seek, WebKit may attach the composited layer one frame late.
      if(video.paused)requestAnimationFrame(()=>{
       if(!signal.aborted&&!flat&&video.paused&&video.currentTime===elapsed)
        renderer.draw(t,descend(camera(t,w,h),t,w,h),scale)
      });
    }
  }
  if(overlayPainted)ctx.clearRect(0,0,w,h);
  overlayPainted=true;soundscape(t);
  if(lightFrame&&t<23.75)tint(t);
  lines.style.visibility=overlayPainted?'visible':'hidden';
  const final=t>16;
  dialog.classList.toggle('arrived',final);
  $('finish').inert=t<18.6;
  $('finish').hidden=!final;
  $('finish').style.opacity=ease((t-18.52)/2.2);
  if(t>=18.5&&t<21.2)gather(ctx,t-7.9,$('seal'));
  readout(t);
  $('atmos').style.opacity=ease((t-17.4)/4.35);
  if(!reduced){if(t<9.5&&!lightFrame)air(t);if(t>8.5&&t<16.1)survey(t,cam);if(t>18.3)ion(t)}
  if(t>=9.2&&t<20.96)register(t,cam);
  const integrated=handover(t);
  const active=t>=21.48&&!integrated;
  $('console').hidden=!active;
  if(active){
   $('datum').style.opacity=ease((t-21.48)/1.23);
   const items=$('meters').children;
   for(let i=0;i<items.length;i++){
    const m=items[i],progress=ease((t-21.5-i/Math.max(items.length-1,1)*1.48)/1.23);
    m.style.opacity=progress;
    m.inert=progress<.3;
    m.style.transform='translateY('+10*(1-progress)+'px)'
   }
  }
 }

 function controls(){
  const ended=end||video.ended||video.currentTime>=27.998;
  const paused=video.paused&&!waiting;
  const name=ended?l('Noch einmal ansehen','Replay'):paused?l('Film starten','Play'):l('Pause','Pause');
  $('toggle').setAttribute('aria-label',name);$('toggle').title=name;
  $('toggle').innerHTML=ended?replay:paused?play+((preview||reduced)&&video.currentTime<.01?'<span class="watch">'+name+'</span>':''):pause;
  const sound=video.muted?l('Ton einschalten','Turn sound on'):l('Ton ausschalten','Turn sound off');
  $('sound').setAttribute('aria-label',sound);$('sound').title=sound;
  $('sound').innerHTML=(video.muted?soundOff:soundOn)+'<span>'+(video.muted?l('Ton aus','Sound off'):l('Ton an','Sound on'))+'</span>';
 }
 let last=-1;
 // In the Android player, synchronise overlay work with decoded video frames.
 const byVideo=beamMode&&!!video.requestVideoFrameCallback&&!!video.cancelVideoFrameCallback;
 function scheduleTick(){frame=byVideo?video.requestVideoFrameCallback(tick):requestAnimationFrame(tick)}
 function stopTick(){if(byVideo)video.cancelVideoFrameCallback(frame);else cancelAnimationFrame(frame);frame=0}
 function tick(){
  frame=0;
  if(signal.aborted||video.paused)return;
  if(beamMode)tuneOverlay(performance.now());
  if(plate&&!lightFrame){
   const now=performance.now();
   behind=now-prevFrame>58?behind+1:Math.max(0,behind-1);prevFrame=now;
   if(behind>4)leanFilm()
  }
  if(video.currentTime>=4&&!ready){
   waiting=true;video.pause();
   setTimeout(()=>{if(!ready&&!signal.aborted)fail()},4200);return;
  }
  if(byVideo||video.currentTime-last>=.028||last>video.currentTime){last=video.currentTime;draw()}
  else if(joined)compose(video.currentTime);
  scheduleTick();
 }
 function stop(){waiting=false;autoplayPending=false;video.pause();controls()}
 async function start(){
  if(signal.aborted||document.hidden||!$('notes').hidden)return;
  if(end||video.ended||video.currentTime>=27.95){end=false;video.currentTime=0}
  if(!ready&&!renderer)setTimeout(()=>{if(!signal.aborted)init()},250);
  try{await video.play()}
  catch(e){
   if(signal.aborted||e.name==='AbortError')return;
   if(e.name==='NotAllowedError'&&!video.muted){
    video.muted=true;try{await video.play()}catch{controls()}
   }else controls()
  }
 }
 function toggle(){if(video.paused&&!waiting)start();else stop()}
 function notes(open){

  $('notes').hidden=!open;$('ref').setAttribute('aria-expanded',String(open));
  if(open){resumeNotes=!video.paused||waiting;stop();$('back').focus()}
  else{$('ref').focus();if(resumeNotes)start()}
 }
 try{
  if(!font){font=new FontFace('Rhine Display','url(/assets/cormorant-garamond-600-normal-ae062b6d5ae3.woff2)',{weight:'600'});document.fonts.add(font);font.load().catch(()=>{})}
  document.body.append(host);dialog.showModal();document.head.append(pauseHome);
  dialog.addEventListener('keydown',()=>dialog.classList.remove('first'),{signal,once:true});
  html.style.overflow='hidden';if(world)world.style.display='none';
  // Native dialog cancellation can become non-cancelable after a second Escape.
  function dismissTop(){
   if(!$('notes').hidden)notes(false);else close()

  }
  dialog.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.isComposing)return;
    e.preventDefault();e.stopPropagation();
    if(!e.repeat)dismissTop();
  },{signal});
  dialog.oncancel=e=>{if(e.cancelable){e.preventDefault();dismissTop()}else close()};
  dialog.addEventListener('close',close,{signal});
  $('skip').onclick=close;initTopics();

  $('toggle').onclick=toggle;
  $('sound').onclick=()=>{video.muted=!video.muted;wind();soundscape(video.currentTime);controls();if(!video.muted&&video.paused&&!end&&video.currentTime<.1)start()};
  $('ref').onclick=()=>notes($('notes').hidden);$('back').onclick=()=>notes(false);
  $('seek').onpointerdown=()=>{seekResume=!video.paused||waiting;stop()};
  $('seek').oninput=()=>{if(!plate&&!renderer&&!flat)init();if(!video.readyState&&video.preload==='none')video.preload='auto';end=false;video.currentTime=Number($('seek').value);draw();controls()};
  window.addEventListener('pointerup',()=>{if(seekResume){seekResume=false;start()}},{signal});
  window.addEventListener('resize',resize,{signal});
  window.addEventListener('pagehide',stop,{signal});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stop();seekResume=false}
    else if(autoplayPending){autoplayPending=false;start()}
  },{signal});
  dialog.addEventListener('pointerdown',()=>{wind();if(bed?.ac.state==='suspended')bed.ac.resume()},{signal});
  video.onwaiting=()=>{if(bed)bed.amp.gain.setTargetAtTime(0,bed.ac.currentTime,.1)};
  video.onplay=controls;
  video.onplaying=()=>{if(!frame)scheduleTick();controls()};
  video.onpause=()=>{if(signal.aborted)return;stopTick();frame=0;controls();draw()};
  video.onended=()=>{end=true;draw();controls();land()};
  video.onseeked=()=>{draw();controls()};video.onerror=()=>{
   if(signal.aborted)return;
   if(beamMode&&video.getAttribute('src')!==files[cut+'-motion.mp4']){
    video.src=files[cut+'-motion.mp4'];if((!reduced&&!preview)||manual)start()
   }else close()
  };
  if(motion){video.style.objectPosition=cut==='portrait'?'50% 32%':'center';ready=true}
  video.src=beamMode?({"rhine": "/assets/beam-rhine-9eb02e237ab1.mp4", "portrait": "/assets/beam-portrait-861435fa023c.mp4"})[cut]:files[cut+'-motion.mp4'];video.volume=.71;if(preview&&new URLSearchParams(location.search).get('muted')==='1')video.muted=true;
  resize();controls();if(!reduced)setTimeout(()=>{if(!signal.aborted)init()},100);
  if((!reduced&&!preview)||manual){
    if(document.hidden)autoplayPending=true;else start();
  }
 }catch(err){close();console.warn('Basel intro',err)}
}
launch.onclick=()=>openFilm(true);
if(auto)openFilm();
})();
