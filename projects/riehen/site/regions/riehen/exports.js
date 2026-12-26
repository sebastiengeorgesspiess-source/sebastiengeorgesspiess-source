'use strict';
function exportCell(value){const s=String(value??'');return '"'+(/^[\s]*[=+@-]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';}
function exportCSV(rows){return '\uFEFF'+rows.map(row=>row.map(exportCell).join(';')).join('\r\n');}
function exportDownload(content,name,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
function exportContext(root){
 const heading=root.querySelector('h2')?.textContent||document.title;
 const selection=[...root.querySelectorAll('select')].filter(s=>s.id!=='export-choice').map(s=>{const label=s.labels?.[0]?.cloneNode(true);label?.querySelectorAll('select,input,button').forEach(n=>n.remove());return (label?.textContent.trim()||s.id)+': '+(s.selectedOptions[0]?.textContent||s.value);});
 const links=[...root.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>/^https?:/.test(h));
 const context=[...root.querySelectorAll('.data-time,.source,.small,.note')].filter(el=>!el.closest('.export-tools')).map(el=>el.textContent.trim()).filter(Boolean);
 return {heading,selection,context,links:[...new Set(links)],time:new Date().toISOString(),page:location.href};
}
function exportChart(svg,root){
 const c=exportContext(root),copy=svg.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');
 copy.querySelectorAll('script,foreignObject').forEach(n=>n.remove());
 const originals=[svg,...svg.querySelectorAll('*')],clones=[copy,...copy.querySelectorAll('*')];
 // Preserve explicit chart colours/typography outside the site's stylesheet.
 originals.forEach((el,i)=>{const target=clones[i];if(!target)return;const style=getComputedStyle(el);['fill','stroke','stroke-width','font-family','font-size','font-weight','text-anchor'].forEach(k=>target.style.setProperty(k,style.getPropertyValue(k)));});
 const description=document.createElementNS('http://www.w3.org/2000/svg','desc');description.textContent=JSON.stringify(c);copy.prepend(description);
 const vb=svg.viewBox.baseVal;const w=vb.width||svg.clientWidth||800,h=vb.height||svg.clientHeight||400;
 const source=c.links.find(v=>v.includes('data.bs.ch'))||c.links[0]||c.page;
 const chartNote=svg.parentElement.querySelector('.small,.data-time')?.textContent?.trim()||svg.getAttribute('aria-label')||'';
 const lines=[c.heading,...c.selection,chartNote,c.page,t('Exportiert','Exported')+': '+c.time,t('Quelle / Einordnung','Source / context')+': '+source,t('Vollständiger Kontext in SVG-Metadaten und Originalansicht.','Full context in SVG metadata and original view.')];
 const wrapped=lines.flatMap(line=>{const limit=Math.max(25,Math.floor((w-24)/7)),parts=[];for(let i=0;i<line.length;i+=limit)parts.push(line.slice(i,i+limit));return parts;});
 const out=document.createElementNS('http://www.w3.org/2000/svg','svg');out.setAttribute('xmlns','http://www.w3.org/2000/svg');out.setAttribute('viewBox',`0 0 ${w} ${h+wrapped.length*20+30}`);out.setAttribute('width',w);out.setAttribute('height',h+wrapped.length*20+30);
 const bg=document.createElementNS(out.namespaceURI,'rect');bg.setAttribute('width','100%');bg.setAttribute('height','100%');bg.setAttribute('fill','#101c25');out.append(bg);copy.setAttribute('x','0');copy.setAttribute('y','0');copy.setAttribute('width',w);copy.setAttribute('height',h);out.append(copy);
 // Full context is also embedded in SVG metadata; visible footer avoids detached graphics.
 wrapped.forEach((line,i)=>{const text=document.createElementNS(out.namespaceURI,'text');text.setAttribute('x','12');text.setAttribute('y',h+22+i*20);text.setAttribute('fill','#e5eef3');text.setAttribute('font-size','12');text.textContent=line;out.append(text);});
 out.append(description.cloneNode(true));exportDownload(new XMLSerializer().serializeToString(out),`riehen-${tab}-chart.svg`,'image/svg+xml;charset=utf-8');
}
function exportTable(table,root){const c=exportContext(root),rows=[['Riehen',c.heading],['Export UTC',c.time],['Page',c.page],...c.selection.map(v=>['Selection',v]),...c.links.map(v=>['Source / related link',v]),['Note',t('Formatierte Tabellenwerte der aktuellen Ansicht. Leere Werte sind keine Nullwerte. Einheiten stehen in Tabellenüberschriften oder Einordnung.','Formatted table values from the current view. Empty values are not zero. Units appear in table headings or context.')],[]];table.querySelectorAll('tr').forEach(tr=>rows.push([...tr.cells].map(cell=>cell.textContent.trim())));exportDownload(exportCSV(rows),`riehen-${tab}-table.csv`,'text/csv;charset=utf-8');}
function exportUI(){
 if(typeof data==='undefined'||!data)return;const root=document.querySelector('#topic');if(tab==='outlook'||!root||root.querySelector('.export-tools')||!root.querySelector('h2'))return;
 const tools=document.createElement('details');tools.className='export-tools';tools.innerHTML=`<summary>${t('Exportieren & weitergeben','Export & share')}</summary><p>${t('Die aktuelle Ansicht drucken oder als PDF speichern. SVG-Grafiken enthalten einen Kontext-Fuss und Metadaten; CSV enthält die formatierten Tabellenwerte, Auswahl und Links. Karten externer Anbieter bitte beim Herausgeber exportieren.','Print the current view or save it as PDF. SVG charts include a context footer and metadata; CSV includes formatted table values, selection and links. Export third-party maps at their source.')}</p><div><button type="button" data-export="print">${t('Drucken / PDF','Print / PDF')}</button><button type="button" data-export="link">${t('Themenlink anzeigen','Show topic link')}</button><label>${t('Grafik oder Tabelle','Chart or table')}<select id="export-choice"></select></label><button type="button" data-export="file">${t('Auswahl herunterladen','Download selection')}</button></div><p class="export-message" role="status"></p><input class="export-link" readonly hidden aria-label="${t('Themenlink zum Kopieren','Topic link to copy')}"><small>${t('Der Themenlink öffnet das Thema, nicht individuelle Filter oder eine eingegebene Adresse. Der Export ist eine Momentaufnahme.','The topic link opens the topic, not individual filters or an entered address. An export is a snapshot.')}</small>`;root.append(tools);
 let targets=[];const choice=tools.querySelector('select');
 const refresh=()=>{targets=[...root.querySelectorAll('svg.chart,svg[role="img"],table')].filter(el=>!el.closest('[hidden]'));choice.replaceChildren();targets.forEach((el,i)=>{const option=document.createElement('option');option.value=i;const context=el.closest('section,article,.panel')?.querySelector('h2,h3')?.textContent||root.querySelector('h2')?.textContent||tab;option.textContent=(el.tagName.toLowerCase()==='table'?'CSV':'SVG')+' · '+(i+1)+' · '+(el.getAttribute('aria-label')||context).slice(0,100);choice.append(option);});tools.querySelector('[data-export="file"]').disabled=!targets.length;};
 tools.addEventListener('toggle',()=>{if(tools.open)refresh();});
 tools.querySelector('[data-export="print"]').onclick=()=>window.print();
 tools.querySelector('[data-export="link"]').onclick=()=>{const url=new URL(location.href);url.search='';url.searchParams.set('lang',lang);if(tab==='outlook'&&new URL(location.href).searchParams.has('atlas'))url.searchParams.set('atlas',new URL(location.href).searchParams.get('atlas'));url.hash=tab;const input=tools.querySelector('input');input.value=url.href;input.hidden=false;input.focus();input.select();};
 tools.querySelector('[data-export="file"]').onclick=()=>{const el=targets[Number(choice.value)];if(!el?.isConnected){refresh();return;}if(el.tagName.toLowerCase()==='table')exportTable(el,root);else exportChart(el,root);tools.querySelector('.export-message').textContent=t('Download angefordert. Bitte die Datei im Download-Ordner prüfen.','Download requested. Please check your downloads folder.');};
}
let printDetails=[];
if(typeof window!=='undefined'){
 window.addEventListener('beforeprint',()=>{if(tab==='outlook')return;printDetails=[...document.querySelectorAll('#topic details:not([open])')];printDetails.forEach(el=>el.open=true);});
 window.addEventListener('afterprint',()=>{printDetails.forEach(el=>el.open=false);printDetails=[];});
}
let exportPending=false;new MutationObserver(()=>{if(exportPending)return;exportPending=true;requestAnimationFrame(()=>{exportPending=false;exportUI();});}).observe(document.querySelector('#app'),{childList:true,subtree:true});
if(typeof module!=='undefined')module.exports={exportCell,exportCSV};
