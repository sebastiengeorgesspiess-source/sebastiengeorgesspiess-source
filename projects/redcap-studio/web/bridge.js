'use strict';
const studioWeb=(()=>{
 let runtime,queue=Promise.resolve();
 const en=()=>document.documentElement.lang.startsWith('en');
 const msg=(de,eng)=>en()?eng:de;
 function state(text){const el=document.getElementById('engine-state');if(el)el.textContent=text}
 const err=()=>Error(msg('Lokaler Start fehlgeschlagen. Bitte Seite neu laden.','Local start failed. Reload this page.'));
 function ask(data){
   if(!runtime)runtime=new Worker('WORKER');
   const w=runtime;
   return new Promise((resolve,reject)=>{
     function fail(){clearTimeout(timer);w.terminate();runtime=null;state(err().message);reject(err())}
     let timer=setTimeout(fail,90000);
     w.onerror=fail;
     w.onmessage=({data})=>{clearTimeout(timer);if(data.failed)return fail();resolve(data)};
     w.postMessage(data);
   });
 }
 async function page(bytes,num,ocr){
   const pdf=await import('./pdfjs-522ad2c83bc8.js');
   pdf.GlobalWorkerOptions.workerSrc=new URL('pdfworker-b4c8353ded0d.js',document.baseURI).href;
   const owner=pdf.getDocument({data:new Uint8Array(bytes.slice(0)),useWorkerFetch:false,disableFontFace:true,useSystemFonts:false,enableXfa:false,useWasm:false,stopAtErrors:true,maxImageSize:8000000,isEvalSupported:false});
   try{
     const doc=await owner.promise;
     const p=await doc.getPage(num), v=p.getViewport({scale:1});
     const canvas=document.createElement('canvas'),viewport=p.getViewport({scale:(ocr?2400:1650)/Math.max(v.width,v.height)});
     canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
     await p.render({canvas,canvasContext:canvas.getContext('2d'),viewport}).promise;
     if(!ocr)return canvas.toDataURL().split(',')[1];
     const png=await (await new Promise(r=>canvas.toBlob(r))).arrayBuffer();
     const w=new Worker('OCRFILE');
     try{return await new Promise((resolve,reject)=>{
       const timer=setTimeout(()=>reject(err()),45000);
       w.onerror=()=>{clearTimeout(timer);reject(err())};
       w.onmessage=({data})=>{clearTimeout(timer);if(!data.ok||typeof data.tsv!=='string'||data.tsv.length>2000000)return reject(err());resolve(data.tsv)};
       w.postMessage({lang:en()?'eng':'deu',png},[png]);
     })}finally{w.terminate()}
   }finally{await owner.destroy()}
 }
 const ready=()=>state(msg('Bereit · Verarbeitung im Browser','Ready · Processing in your browser'));
 async function run(path,body='',extra={}){
   if(!runtime){state(msg('Lokale Verarbeitung wird geladen …','Loading local processing …'));await ask({init:true});ready()}
   if(path==='init')return;
   if(body.size>8388608)throw Error(msg('Maximal 8 MB pro Datei','Maximum 8 MB per file'));
   const bytes=await new Blob([body]).arrayBuffer();
   if(path==='/api/page')return Response.json({png:await page(bytes,Number(extra['X-Page']),false)});
   const input={path,bytes,name:body.name||'fragebogen.txt',scans:{}};
   for(let n=0;n<=12;n++){
     const res=await ask(input);
     if(res.scan){
       state(msg('Texterkennung · Seite ','Text recognition · Page ')+res.scan);
       try{input.scans[res.scan]=await page(bytes,res.scan,true)}finally{ready()}
       continue
     }
     if(res.error)throw Error(res.error);
     if(res.binary)return new Response(Uint8Array.from(atob(res.binary),c=>c.charCodeAt(0)),{headers:{'Content-Type':path==='/api/package'?'application/zip':'text/csv'}});
     return Response.json(res.value);
   }
   throw Error(msg('Zu viele Scans','Too many scans'))
 }
 function call(...args){queue=queue.catch(()=>{}).then(()=>run(...args));return queue}
 addEventListener('DOMContentLoaded',()=>{
   for(const a of document.querySelectorAll('a[data-example]')){
     a.download=a.dataset.example;
     a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(studioSamples[a.download]),c=>c.charCodeAt(0))]));
   }
   const update=()=>{document.getElementById('quick-link').href='./?lang='+(en()?'en':'de');if(runtime&&/Bereit|Ready/.test(document.getElementById('engine-state').textContent))ready()};
   new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});update();
   call('init').catch(()=>{});
 });
 return {call};
})();
