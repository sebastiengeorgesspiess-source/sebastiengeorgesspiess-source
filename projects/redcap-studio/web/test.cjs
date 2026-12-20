const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined,headless:true});
 try{
 const page=await b.newPage();
 const base='http://127.0.0.1:8843/';
 const problems=[];
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,280))});
 page.on('pageerror',e=>{console.log(e.message.slice(0,180));problems.push(e.message)});
 page.on('request',r=>{if(r.method()!=='GET'||(!r.url().startsWith(base)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:')))problems.push(r.method()+r.url().slice(0,105))});
 page.on('response',r=>{if(r.status()>399)console.log(r.status(),r.url().slice(0,120))});
 await page.goto(base+'studio.html');await page.waitForFunction(()=>/Bereit|fehlgeschlagen|Ready|failed/.test(document.querySelector('#engine-state').textContent),null,{timeout:60000});
 console.log(await page.locator('#engine-state').innerText(),await page.locator('body').innerText().then(x=>x.slice(0,420)),problems);
 if(!/Bereit|Ready/.test(await page.locator('#engine-state').innerText()))throw Error('boot');
 const ev=fn=>page.evaluate(fn);
 console.log(await ev(async()=>Object.keys(await(await studioWeb.call('/api/library')).json())));
 for(const key of ['fragebogen.txt','fragebogen.docx','vorlage.xlsx','fragebogen.pdf']){
 const row=await page.evaluate(async k=>{
 const f=new File([Uint8Array.from(atob(studioSamples[k]),c=>c.charCodeAt(0))],k);
 const {project:p}=await(await request('/api/extract',f)).json();
 const rep=await(await request('/api/check',JSON.stringify(p))).json();
 return [p.fields.length,rep.ready,p.fields.map(x=>x.row[0]).join(',')];
 },key);assert.equal(row[0],9);assert.equal(row[1],false);assert.equal(row[2],'record_id,besuchsdatum,kontaktart,dauer_min,themen,andere_themen,rueckfrage,klaerung,rueckmeldeweg');console.log(key,'OK')}
const [recipe,approved]=JSON.parse(require('node:child_process').execFileSync('python',['-IB','fixture.py'],{encoding:'utf8'}));
 const pack=await page.evaluate(async ([recipe,approved])=>{
 const api=async(path,value)=>request('/api/'+path,JSON.stringify(value));
 const {project:p}=await(await api('compose',recipe)).json();
 if(p.fields.length!==7)throw Error('compose');
 let blocked=false;
 try{await api('package',p)}catch{blocked=true}
 if(!blocked)throw Error('premature export');
 const csv=await(await api('dictionary',approved)).text();
 const zip=await(await api('package',approved)).arrayBuffer();
 return [csv,btoa(String.fromCharCode(...new Uint8Array(zip)))];
 },[recipe,approved]);
 assert(pack[0].includes('study_id'));assert.equal(Buffer.from(pack[1],'base64').subarray(0,2).toString(),'PK');console.log('export',pack[0].length);
 assert(await page.evaluate(csv=>{
 const r=StudyTools.readCSV(csv),ann='@ONTOLOGY={"dataElement":{"coding":[{"system":"https://example.org","code":"test"}]}}';
 r[1][17]=ann;
 return StudyTools.readCSV(DictionaryCore.csv(r))[1][17]===ann;
 },pack[0]));console.log('ROME CSV OK');
 const scan=await b.newPage();
 await scan.setContent('<canvas width=1200 height=1400></canvas>');
 await scan.evaluate(()=>{let c=document.querySelector('canvas'),g=c.getContext('2d');c.style.width='680px';g.fillStyle='#fff';g.fillRect(0,0,1200,1400);g.fillStyle='black';g.font='36px Arial';['Fragebogen Kontakt','1. Wann fand der Besuch statt?','Variable: besuchsdatum','Datum: JJJJ-MM-TT','2. Wie war der Kontakt?','1, Telefon','2, Video'].forEach((l,i)=>g.fillText(l,68,120+80*i))});
 const file=await scan.pdf({format:'A4'});await scan.close();;
 const result=await page.evaluate(async b64=>{
 const file=new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],'scan.pdf');
 const png=(await(await request('/api/page',file,{'X-Page':'1'})).json()).png;
 const p=(await(await request('/api/extract',file)).json()).project;
 return [png.length,p.fields.length,JSON.stringify(p).includes('Telefon'),JSON.stringify(p).includes('OCR')];
 },file.toString('base64'));console.log('OCR',result);assert(result[0]>1000&&result[1]>=3&&result[2]&&result[3]);
 await page.locator('#file').setInputFiles('.cache/fragebogen.docx');
 await page.waitForFunction(()=>document.body.dataset.screen==='fields',null,{timeout:10000});
 console.log('ui',await ev(()=>project.fields.length));assert.deepEqual(problems,[]);
 await page.locator('#lang-en').click();assert.equal(await ev(()=>document.documentElement.lang),'en');
 const check=await page.evaluate(async b64=>{
 let f=new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],'scan.pdf');
 return (await(await request('/api/extract',f)).json()).project.fields.length
 },file.toString('base64'));console.log('eng scan',check);assert(check>=2);
 assert.deepEqual(problems,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1})
