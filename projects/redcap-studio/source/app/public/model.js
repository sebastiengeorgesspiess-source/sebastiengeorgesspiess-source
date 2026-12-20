/* Copyright (c) 2026 Sebastien Spiess. All rights reserved. */
(function(root){
'use strict';
const headers=['Variable / Field Name','Form Name','Section Header','Field Type','Field Label','Choices, Calculations, OR Slider Labels','Field Note','Text Validation Type OR Show Slider Number','Text Validation Min','Text Validation Max','Identifier?','Branching Logic (Show field only if...)','Required Field?','Custom Alignment','Question Number (surveys only)','Matrix Group Name','Matrix Ranking?','Field Annotation'];
const types=['text','notes','radio','dropdown','checkbox','yesno','truefalse','calc','slider','file','descriptive'];
function row(values={}){return headers.map((_,i)=>String(values[i]??''));}
function sample(){return [row({0:'record_id',1:'beispiel',3:'text',4:fwText('Datensatz-ID')}),row({0:'kontakt_erwuenscht',1:'beispiel',3:'yesno',4:'Ist ein Kontakt gewünscht?'}),row({0:'kontaktweg',1:'beispiel',3:'radio',4:'Welcher Kontaktweg wird bevorzugt?',5:'1, Telefon | 2, E-Mail',11:"[kontakt_erwuenscht] = '1'"})];}
function parse(text,{allowLegacy=false}={}){
 if(text.length>2*1024*1024)throw Error(fwText('Maximal 2 MB pro CSV-Datei.'));
 text=text.replace(/^\uFEFF/,'');
 const out=[];let line=[],value='',quoted=false,closed=false;
 const cell=()=>{line.push(value);value='';closed=false;};
 const end=()=>{cell();out.push(line);line=[];};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){value+='"';i++;}else{quoted=false;closed=true;}}else value+=c;continue;}
  if(c===','){cell();continue;}
  if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;end();continue;}
  if(closed)throw Error(fwText('Unerwartetes Zeichen nach einem geschlossenen CSV-Anführungszeichen.'));
  if(c==='"'){if(value!=='')throw Error('Anführungszeichen in einem ungeschützten CSV-Feld.');quoted=true;}
  else value+=c;
 }
 if(quoted)throw Error(fwText('Ein CSV-Anführungszeichen wurde nicht geschlossen.'));
 if(value!==''||line.length||closed)end();
 if(!out.length)throw Error(fwText('Die Datei ist leer.'));
 let blankTail=0;
 while(out.length>1){
  const t=out.at(-1);
  if((t.length!==1&&t.length!==out[0].length)||!t.every(x=>x===''))break;
  out.pop();blankTail++;
 }
 const legacy=allowLegacy&&out[0].length===17&&out[0].every((v,i)=>v===headers[i]);
 if(legacy){
  if(!out.every(r=>r.length===17))throw Error(fwText('Uneinheitliche Spaltenzahl im älteren Dictionary. Keine Spalte wurde verworfen.'));
  out.forEach((r,i)=>r.push(i?'':headers[17]));
 }
 if(out[0].length!==18||out[0].some((v,i)=>v!==headers[i]))throw Error(fwText('Erwartet wird die englische REDCap-CSV mit 18 Standardspalten, nicht ein Export von Datensätzen. Zusätzliche oder abweichende Spalten werden nicht verworfen.'));
 const data=out.slice(1);Object.defineProperty(data,'blankTail',{value:blankTail});
 if(data.length>3000)throw Error(fwText('Maximal 3000 Felddefinitionen.'));
 data.forEach((r,i)=>{if(r.length!==18)throw Error(`CSV-Zeile ${i+2}: ${r.length} statt 18 Spalten. Datei bleibt unverändert.`);});
 if(legacy)Object.defineProperty(data,'legacy17',{value:true});
 return data;
}
function csv(rows){return [headers,...rows].map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';}
function check(rows){
 const findings=[];const add=(level,index,message)=>findings.push({level,index,message});
 if(!rows.length)add('error',-1,fwText('Es sind keine Felder vorhanden.'));
 const names=new Map(),forms=new Set(),matrices=new Map();let lastForm='';
 rows.forEach((r,i)=>{
  if(r.length!==18){add('error',i,fwText('Die Felddefinition hat nicht 18 Spalten.'));return;}
  const [name,form,,type,label,choices,,validation,min,max,identifier,logic,required,align,,matrix,ranking,annotation]=r;
  if(!/^[a-z][a-z0-9_]*$/.test(name))add('error',i,'Variablenname: mit kleinem Buchstaben beginnen; danach a–z, Ziffern oder Unterstriche.');
  if(names.has(name))add('error',i,`Variablenname doppelt: ${name}.`);names.set(name,i);
  if(!/^[a-z][a-z0-9_]*$/.test(form))add('error',i,'Formularname: kleine Buchstaben, Ziffern und Unterstriche; mit Buchstaben beginnen.');
  if(form!==lastForm){if(forms.has(form))add('error',i,fwText('Die Felder eines Formulars müssen zusammenstehen.'));forms.add(form);lastForm=form;}
  if(!types.includes(type))add('error',i,fwText('Unbekannter Feldtyp oder zusätzliche Leerzeichen im Feldtyp.'));
  if(!label.trim())add('error',i,fwText('Eine Feldbeschriftung fehlt.'));
  if(['radio','dropdown','checkbox'].includes(type)){
   const codes=new Set();if(!choices.trim())add('error',i,fwText('Auswahlmöglichkeiten fehlen.'));
   else choices.split('|').forEach(part=>{const comma=part.indexOf(',');const code=part.slice(0,comma).trim();if(comma<1||!part.slice(comma+1).trim())add('error',i,fwText('Auswahlformat: Code, Beschriftung | Code, Beschriftung.'));else{if(codes.has(code))add('error',i,`Doppelter Auswahlcode: ${code}.`);codes.add(code);}});
  }
  if(type==='calc'&&!choices.trim())add('error',i,fwText('Berechnungsformel fehlt.'));
  if(type==='calc'||logic.trim()||annotation.trim())add('review',i,'Logik, Berechnung oder Action Tags im REDCap-Testprojekt prüfen; hier erfolgt keine Auswertung.');
  if(type==='slider'&&choices&&choices.split('|').length!==3)add('review',i,fwText('Slider-Beschriftungen und Skala in REDCap prüfen.'));
  if(['yesno','truefalse'].includes(type)&&choices)add('review',i,'Dieser Feldtyp hat feste Antwortcodes; zusätzliche Auswahlwerte prüfen.');
  for(const [v,label] of [[identifier,'Identifier'],[required,fwText('Pflichtfeld')],[ranking,fwText('Matrix-Ranking')]])if(!['','y'].includes(v))add('error',i,`${label}: nur leer oder y.`);
  if(align&&!['LV','RV','LH','RH'].includes(align))add('error',i,fwText('Ausrichtung: LV, RV, LH oder RH.'));
  if(validation==='signature'&&type!=='file')add('error',i,fwText('Signatur benötigt den Feldtyp file.'));
  if(min&&max&&/^(integer|number(?:_\d+dp)?)$/.test(validation)&&Number.isFinite(Number(min))&&Number.isFinite(Number(max))&&Number(min)>Number(max))add('error',i,fwText('Der Minimalwert ist grösser als der Maximalwert.'));
  if(validation||min||max)add('review',i,fwText('Validierungsart und Wertebereich mit der lokalen REDCap-Version abgleichen.'));
  if(matrix){
   if(!['radio','checkbox'].includes(type))add('error',i,fwText('Matrixfelder benötigen radio oder checkbox.'));
   if(!/^[a-z][a-z0-9_]*$/.test(matrix))add('error',i,fwText('Ungültiger Matrixname.'));
   const previous=matrices.get(matrix);
   if(previous&&(previous.index!==i-1||previous.form!==form||previous.type!==type||previous.choices!==choices||previous.ranking!==ranking))add('error',i,fwText('Matrixgruppe muss zusammenhängend sein und Formular, Typ, Auswahl sowie Ranking teilen.'));
   matrices.set(matrix,{index:i,form,type,choices,ranking});
  }else if(ranking)add('error',i,fwText('Matrix-Ranking ohne Matrixgruppe.'));
  if(r.some(v=>/<[^>]+>/.test(v)))add('review',i,fwText('HTML wird hier als Text angezeigt. Darstellung und eingebettete Inhalte separat in REDCap prüfen.'));
  if(r.some((v,j)=>j!==17&&/^[\s]*[=+@]/.test(v)))add('review',i,fwText('Möglicher Tabellenkalkulations-Ausdruck: CSV beim Öffnen in Excel als Text importieren.'));
 });
 if(rows.length&&(rows[0][3]!=='text'||rows[0][11]))add('error',0,fwText('Das erste Feld muss hier als Textfeld für die Datensatz-ID ohne Verzweigung angelegt sein.'));
 rows.forEach((r,i)=>{for(const source of [r[11],r[3]==='calc'?r[5]:'']){
  for(const match of source.matchAll(/\[([a-z][a-z0-9_]*)(?:\([^\]]*\))?\]/g))if(!names.has(match[1]))add('review',i,`Referenz [${match[1]}] ist kein Feld dieser Datei. Ereignis-/Spezialsyntax oder fehlendes Feld prüfen.`);
 }});
 return findings;
}
const api={headers,types,row,sample,parse,csv,check};root.DictionaryCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
