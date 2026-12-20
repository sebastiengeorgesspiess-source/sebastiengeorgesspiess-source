const fs=require('node:fs'), assert=require('node:assert/strict'),vm=require('node:vm');
const source=fs.readFileSync('app/public/app.js','utf8');
function node(tag,textContent){return {tag,textContent,children:[],append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},setAttribute(k,v){this[k]=v}}}
const editor=vm.runInNewContext('('+source.slice(source.indexOf('function choiceEditor'),source.indexOf('function renderEditor'))+')',{node,fwEnglish:()=>false});
let changes=0;
const raw={value:', Nie | , Oft',parentElement:{},oninput(){changes++}};
const [,msg,list,toggle]=editor(raw).children;
const field=(r,c)=>list.children[r].children[c].children[0];
function set(r,c,v){const input=field(r,c);input.value=v;input.oninput()}
assert.equal(field(0,0)['aria-invalid'],'true');
set(0,0,'0');set(1,0,'0');assert.equal(field(1,0)['aria-invalid'],'true');
set(1,0,'1');assert.equal(raw.value,'0, Nie | 1, Oft');
set(1,1,'nie');assert.equal(field(0,1)['aria-invalid'],'true');
set(1,1,'Oft, sehr oft');assert.equal(field(0,1)['aria-invalid'],'false');
toggle.onclick();assert.equal(raw.parentElement.hidden,false);
raw.value+=' | 2, Immer';toggle.onclick();assert.equal(field(2,1).value,'Immer');
assert.equal(changes,5);
console.log('PASS editor: empty, zero, duplicate codes and labels, comma, raw mode, add row');
