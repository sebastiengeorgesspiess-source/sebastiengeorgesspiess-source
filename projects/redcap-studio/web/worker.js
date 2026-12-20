'use strict';
let engine;
const unpack = s=>Uint8Array.from(atob(s), c=>c.charCodeAt(0));
async function init(){
  importScripts(ASSETS);
  const nativeFetch=self.fetch.bind(self);
  const wasm=new Blob([unpack(chunkA),unpack(chunkB)],{type:'application/wasm'});
  chunkA=chunkB=null;
  const files={'pyodide.asm.wasm':wasm,'python_stdlib.zip':unpack(stdlib),'pyodide-lock.json':lock};
  self.fetch=async url=>{
    let key=String(url).split('/').pop();
    if(!Object.hasOwn(files,key))throw Error('Local runtime file unavailable');
    return new Response(files[key]);
  };
  const py=await loadPyodide({indexURL:new URL('.',location.href).href});
  self.fetch=nativeFetch;
  stdlib=lock=null;
  py.FS.mkdir('/studio');
  py.unpackArchive(unpack(sources),'zip',{extractDir:'/studio'});
  sources=null;
  py.runPython("import sys, os\nos.chdir('/studio')\nsys.path.insert(0,'/studio')\n"+bootstrap);
  return py;
}
self.onmessage=async ({data})=>{
  try{
    const py=await (engine ||= init());
    if(data.init){postMessage({ready:true});return}
    const g=py.globals;
    g.set('endpoint',data.path);
    g.set('filename',data.name);
    g.set('payload',new Uint8Array(data.bytes));
    g.set('scan_json',JSON.stringify(data.scans));
    try{postMessage(JSON.parse(py.runPython('scans=json.loads(scan_json)\nhandle()')))}
    finally{py.runPython('del scans, scan_json, payload, filename, endpoint')}
  }catch(e){console.error(e.name, String(e.message).slice(0,220));postMessage({failed:true})}
};