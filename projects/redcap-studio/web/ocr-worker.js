'use strict';
// Only PNG output of our own canvas and fixed, same-origin language assets.
self.onmessage=async({data})=>{
 try{
  if(!['deu','eng'].includes(data.lang)||!(data.png instanceof ArrayBuffer)||data.png.byteLength>24000000)throw Error();
  importScripts('./tess-core-775a35df6f2a.js',data.lang==='deu'?'./print-deu-4d29caae6c1f.js':'./print-eng-51f11e2c6322.js');
  const core=await TesseractCore({print:()=>{},printErr:()=>{}});
  core.FS.writeFile('/'+data.lang+'.traineddata',Uint8Array.from(atob(self.trained),c=>c.charCodeAt(0)));self.trained=null;
  const api=new core.TessBaseAPI();
  if(api.Init(null,data.lang,1,'')!==0)throw Error();
  core.FS.writeFile('/input',new Uint8Array(data.png));
  if(api.SetImageFile(1,0)===1)throw Error();
  api.SetVariable('tessedit_pageseg_mode','6');
  api.Recognize(null);
  const text=api.GetUTF8Text().trim();
  api.End();
  self.postMessage({ok:true,text});
 }catch{self.postMessage({ok:false});}
};
