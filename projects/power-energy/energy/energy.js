/* Power & Energy 1.0.0. Source timestamps and missing values stay explicit. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const finite = v => typeof v === 'number' && Number.isFinite(v);
  const fmt = (v, digits = 2) => finite(v) ? (Math.abs(v)<.5*10**(-digits)?0:v).toLocaleString('en-GB', {maximumFractionDigits:digits, minimumFractionDigits:digits}) : '—';
  const escape = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const COLORS = ['#75ddc1','#7dbff5','#edbf77','#bba3ec','#ec9295','#83cfed','#aebec9','#e4d989'];
  const params = new URLSearchParams(location.search);
  let country = ['ch','de','fr'].includes(params.get('country')) ? params.get('country') : 'ch';
  let view = ['recent','history','future'].includes(params.get('view')) ? params.get('view') : 'recent';
  let data, selectedRows = [], selectedIndex = 0, seq = 0;
  const timestamp = row => new Date(row.timestamp).getTime();
  function displayTime(iso) {
    if (!iso) return 'Not available';
    return new Intl.DateTimeFormat('en-GB', {timeZone:data?.power?.timezone || 'Europe/Zurich',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(new Date(iso));
  }
  function generation(row) {
    const ids = data?.power?.generation_ids || [];
    return ids.length && ids.every(id => finite(row.values[id]) && row.values[id] >= 0) ? ids.reduce((sum,id) => sum + row.values[id],0)/1000 : null;
  }
  function group(id) {
    if (id.includes('pumped') || id.includes('battery')) return 'Storage discharge';
    if (id.startsWith('hydro')) return 'Hydro';
    if (id.startsWith('wind')) return 'Wind';
    if (id.startsWith('fossil')) return 'Fossil fuels';
    if (id === 'nuclear') return 'Nuclear';
    if (id === 'solar') return 'Solar';
    if (id === 'biomass') return 'Biomass';
    return 'Other generation';
  }
  const groupColors = {'Hydro':'#7dbff5','Nuclear':'#bba3ec','Solar':'#edbf77','Wind':'#75ddc1','Fossil fuels':'#ec9295','Biomass':'#99be77','Storage discharge':'#83cfed','Other generation':'#aebec9'};
  function updateStatus() {
    if(view==='future') {$('status').textContent='Global and regional outlook · IEA Electricity 2026 · reviewed 11 September 2026 · no country-level forecast.';return;}
    if(!data)return;
    const downloaded=data.power?.retrieved_at;
    $('status').textContent=`${data.name} · Generation data downloaded: ${displayTime(downloaded)}. This is the download time, not the measurement time.`;
  }
  function showView(next) {
    view = next;
    ['recent','history','future'].forEach(id => $(id).hidden = id !== view);
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    $('country').disabled = view === 'future';
    const url = new URL(location.href); url.searchParams.set('country', country); url.searchParams.set('view', view); history.replaceState({}, '', url);
    updateStatus();
    requestAnimationFrame(renderCharts);
  }
  function empty(id, message) { $(id).innerHTML = `<div class="empty">${escape(message)}</div>`; }
  function lineChart(id, rows, series, unit, highlight) {
    if (!rows.length || !series.some(s => rows.some(r => finite(s.value(r))))) return empty(id, 'No reported values available for this period.');
    const w = Math.max($(id).clientWidth,320), h = $(id).clientHeight || 280;
    const left=55,right=15,top=18,bottom=38;
    const start=timestamp(rows[0]), end=timestamp(rows.at(-1)) || start+1;
    const values=series.flatMap(s=>rows.map(s.value).filter(finite));
    const min=Math.min(0,...values), max=Math.max(1,...values)*1.08;
    const x=t=>left+(t-start)/Math.max(1,end-start)*(w-left-right), y=v=>h-bottom-(v-min)/(max-min)*(h-top-bottom);
    let svg=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(unit)} over time. Numeric values are available in the data table.">`;
    for(let i=0;i<=4;i++){const v=min+(max-min)*i/4;svg+=`<line class="grid" x1="${left}" y1="${y(v)}" x2="${w-right}" y2="${y(v)}"/><text text-anchor="end" x="${left-9}" y="${y(v)+4}">${fmt(v, v<20&&v>-20?1:0)}</text>`;}
    const step = rows.length>1 ? Math.min(...rows.slice(1).map((r,i)=>timestamp(r)-timestamp(rows[i])).filter(v=>v>0)) : 3600000;
    series.forEach(s=>{
      let d='', pen=false, previous=null;
      for(const r of rows){const v=s.value(r), t=timestamp(r);if(!finite(v)){pen=false;previous=t;continue;}if(previous!==null&&t-previous>step*1.51)pen=false;d+=`${pen?'L':'M'}${x(t).toFixed(2)},${y(v).toFixed(2)} `;pen=true;previous=t;}
      svg+=`<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.4"/>`;
    });
    const ticks=w<600?1:3;
    for(let i=0;i<=ticks;i++){let t=start+(end-start)*i/ticks;const date=new Intl.DateTimeFormat('en-GB',{timeZone:data?.power?.timezone||'Europe/Zurich',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(t));svg+=`<text x="${x(t)}" y="${h-9}" text-anchor="${i===0?'start':i===ticks?'end':'middle'}">${escape(date)}</text>`;}
    if(highlight){let tx=x(timestamp(highlight));svg+=`<line x1="${tx}" x2="${tx}" y1="${top}" y2="${h-bottom}" stroke="#efbe79" stroke-dasharray="4 4"/>`;}
    $(id).innerHTML=svg+'</svg>';
  }
  function bars(id, labels, series, unit, stacked=false) {
    const w=Math.max($(id).clientWidth,320),h=$(id).clientHeight||280,left=62,right=12,top=24,bottom=50;
    const max=Math.max(1,...labels.map((_,i)=>stacked?series.reduce((s,a)=>s+(finite(a.values[i])?a.values[i]:0),0):Math.max(0,...series.map(a=>a.values[i]).filter(finite))))*1.1;
    const y=v=>h-bottom-v/max*(h-top-bottom), band=(w-left-right)/Math.max(1,labels.length);
    let svg=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(unit)}. See numeric values below.">`;
    for(let i=0;i<=4;i++){const v=max*i/4;svg+=`<line class="grid" x1="${left}" x2="${w-right}" y1="${y(v)}" y2="${y(v)}"/><text text-anchor="end" x="${left-9}" y="${y(v)+4}">${fmt(v,0)}</text>`;}
    labels.forEach((label,i)=>{let base=0;series.forEach((s,j)=>{let v=s.values[i];if(!finite(v))return;let bw=band*.74/(stacked?1:series.length), x=left+i*band+band*.13+(stacked?0:j*bw);svg+=`<rect x="${x}" y="${y(v+base)}" width="${Math.max(1,bw-1)}" height="${y(0)-y(v)}" fill="${s.color}"><title>${escape(label)} · ${escape(s.name)}: ${fmt(v,1)} ${escape(unit)}</title></rect>`;if(stacked)base+=v;});if(labels.length<=8||i%Math.ceil(labels.length/(w<600?4:9))===0)svg+=`<text x="${left+(i+.5)*band}" y="${h-24}" text-anchor="middle">${escape(label)}</text>`;});
    $(id).innerHTML=svg+'</svg>';
  }
  function atTime(section,time,ids) {
    if(!section?.data) return null;
    const delta=section.interval_minutes*60000;
    return section.data.find(r=>timestamp(r)<=time&&timestamp(r)+delta>time&&ids.every(id=>finite(r.values[id])))||null;
  }
  function chooseInterval() {
    if(!selectedRows.length)return;
    const row=selectedRows[selectedIndex];const total=generation(row), t=timestamp(row);
    $('generation').textContent=finite(total)?fmt(total)+' GW':'—';$('load').textContent=finite(row.values.load)?fmt(row.values.load/1000)+' GW':'—';
    $('interval-time').textContent=displayTime(row.timestamp);
    const mixed={};for(const id of data.power.generation_ids){const name=group(id);if(finite(row.values[id]))mixed[name]=(mixed[name]||0)+row.values[id]/1000;}
    $('mix').innerHTML = !finite(total)?'<p>Some generation values are missing. A complete mix cannot be calculated.</p>':Object.entries(mixed).sort((a,b)=>b[1]-a[1]).map(([name,v])=>`<div class="mix-row"><div class="mix-label"><span>${escape(name)}</span><b>${fmt(v)} GW · ${fmt(total?v/total*100:0,1)}%</b></div><div class="track"><div class="fill" style="width:${total?v/total*100:0}%;--swatch:${groupColors[name]}"></div></div></div>`).join('');
    const flowIds=(data.flows?.series||[]).filter(s=>s.id!=='sum').map(s=>s.id);
    const flow=atTime(data.flows,t,['sum',...flowIds]);
    $('net').textContent=flow?fmt(Math.abs(flow.values.sum))+' GW':'—';$('net-label').textContent=flow?(flow.values.sum>=0?'Net imports':'Net exports'):'Net cross-border flow';$('net-time').textContent=flow?data.flows.interval_minutes+' min · '+displayTime(flow.timestamp):'No matching complete flow interval';
    $('flow-status').textContent=flow?displayTime(flow.timestamp)+' · '+data.flows.interval_minutes+'-minute interval':'No complete flow report matches this generation interval.';
    $('flows').innerHTML=flow?(data.flows.series||[]).filter(s=>s.id!=='sum').map(s=>{const v=flow.values[s.id], zero=Math.abs(v)<.005;return `<div class="flow-row"><span>${escape(s.name)}</span><span class="flow-bar">${zero?'Near zero':v>0?'→ '+escape(data.name):'← '+escape(data.name)}</span><strong>${v>0&&!zero?'+':''}${fmt(v)} GW</strong></div>`;}).join(''):'<p class="hint">Missing is not zero. Try an earlier interval.</p>';
    const price=atTime(data.price,t,['day_ahead_price']);$('price').textContent=price?fmt(price.values.day_ahead_price)+' €':'—';$('price-time').textContent=price?'Per MWh · '+displayTime(price.timestamp):'No matching price interval';
    lineChart('power-chart',selectedRows,[{color:'#75ddc1',value:generation},{color:'#edf5fc',value:r=>finite(r.values.load)?r.values.load/1000:null}],'GW',row);
  }
  function table(id,headers,rows) {$(id).innerHTML=`<table><thead><tr>${headers.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${escape(v??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;}
  function renderRecent() {
    ['generation','load','net','price'].forEach(id=>$(id).textContent='—');
    ['mix','flows','recent-table','price-table','flow-table'].forEach(id=>$(id).innerHTML='');
    selectedRows=[];$('interval').disabled=true;
    const rows=data?.power?.data||[];
    if(!rows.length){['power-chart','mix','flows','price-chart'].forEach(id=>empty(id,'This source is unavailable.'));return;}
    // Anchor to latest interval with a complete generation vector and load,
    // not to a future/null timestamp at the end of an upstream array.
    const last=[...rows].reverse().find(r=>finite(generation(r))&&finite(r.values.load));
    if(!last){empty('power-chart','No complete generation and demand interval.');return;}
    const end=timestamp(last), start=end-Number($('range').value)*3600000;
    selectedRows=rows.filter(r=>timestamp(r)>start&&timestamp(r)<=end);
    selectedIndex=selectedRows.length-1;$('interval').max=selectedIndex;$('interval').value=selectedIndex;$('interval').disabled=false;
    const lag=Math.max(0,(Date.now()-timestamp(last))/3600000);
    $('recent-label').textContent=`Latest complete generation & demand interval starts: ${displayTime(last.timestamp)} · ${data.power.interval_minutes} minutes · about ${fmt(lag,0)} hours ago. Not live data.`;
    chooseInterval();
    const prices=(data.price?.data||[]).filter(r=>timestamp(r)>start&&timestamp(r)<=end);
    lineChart('price-chart',prices,[{color:'#edbf77',value:r=>r.values.day_ahead_price}],'EUR/MWh');
    table('recent-table',['Time (source offset)','Public generation (GW)','Grid demand (GW)'],[...selectedRows].reverse().map(r=>[r.timestamp,fmt(generation(r),3),fmt(finite(r.values.load)?r.values.load/1000:null,3)]));
    table('price-table',['Delivery interval starts','Price (EUR/MWh)'],[...prices].reverse().map(r=>[r.timestamp,fmt(r.values.day_ahead_price)]));
    const borders=data.flows?.series||[];
    table('flow-table',['Interval starts',...borders.map(s=>s.name+' (GW)')],(data.flows?.data||[]).filter(r=>timestamp(r)>start&&timestamp(r)<=end).reverse().map(r=>[r.timestamp,...borders.map(s=>fmt(r.values[s.id],3))]));
  }
  function renderHistory() {
    const history=data?.history, rows=history?.data||[];
    if(!rows.length){empty('history-chart','Monthly history is not available.');$('history-legend').innerHTML='';$('history-table').innerHTML='';$('history-status').textContent=history?.error||'History has not loaded.';return;}
    const mix=$('history-metric').value==='mix';
    const groups=[...new Set(Object.keys(history.series||{}).map(group))];
    const series=mix?groups.map(name=>({name,color:groupColors[name],values:rows.map(r=>r.mix_gwh?Object.entries(r.mix_gwh).filter(([id])=>group(id)===name).reduce((s,[,v])=>s+v,0):null)})):[{name:'Public generation',color:'#75ddc1',values:rows.map(r=>r.generation_gwh)},{name:'Grid demand',color:'#7dbff5',values:rows.map(r=>r.load_gwh)}];
    bars('history-chart',rows.map(r=>r.period),series,'GWh',mix);
    $('history-legend').innerHTML=series.map(s=>`<span><i style="--swatch:${s.color}"></i>${escape(s.name)}</span>`).join('');
    $('history-status').textContent=`${data.name} · ${rows[0].period} to ${rows.at(-1).period} · refreshed ${displayTime(history.retrieved_at)}${history.error?' · '+history.error:''}`;
    table('history-table',['Month','Generation (GWh)','Demand (GWh)','Generation coverage','Demand coverage'],rows.map(r=>[r.period,fmt(r.generation_gwh,1),fmt(r.load_gwh,1),fmt(r.generation_coverage*100,1)+'%',fmt(r.load_coverage*100,1)+'%']));
  }
  function renderFuture() {
    bars('outlook-chart',['2025 · estimate','2030 · forecast'],[{name:'Global demand',color:'#edbf77',values:[28200,33600]}],'TWh');
    $('outlook-regions').innerHTML=[['World',3.6],['European Union',2.3],['China',4.9],['India',6.4],['Southeast Asia',5.3]].map(([name,v])=>`<div class="mix-row"><div class="mix-label"><span>${name}</span><b>+${v.toFixed(1)}% / year</b></div><div class="track"><div class="fill" style="width:${v/7*100}%;--swatch:#edbf77"></div></div></div>`).join('');
  }
  function renderSources() {
    let html='<table><thead><tr><th>Source section</th><th>Retrieved</th><th>Source / state</th></tr></thead><tbody>';
    for(const [key,label] of [['power','Generation & demand'],['flows','Physical flows'],['price','Day-ahead prices'],['history','Monthly history']]){const s=data?.[key];const url=s?.source_url||s?.source_urls?.[0];html+=`<tr><td>${label}</td><td>${s?.retrieved_at?escape(displayTime(s.retrieved_at)):'Not available'}</td><td>${url?`<a href="${escape(url)}" target="_blank" rel="noopener">Original API ↗</a>`:'—'}${s?.error?' · '+escape(s.error):''}</td></tr>`;}
    $('source-status').innerHTML=html+'</tbody></table>';
  }
  function renderCharts(){if(view==='future')renderFuture();else if(data&&view==='history')renderHistory();else if(data)renderRecent();}
  async function loadData() {
    const request=++seq;$('reload').disabled=true;$('status').textContent='Loading '+$('country').selectedOptions[0].text+'…';$('failure').hidden=true;
    data=null;selectedRows=[];$('interval').disabled=true;
    $('price-zone').textContent='Price zone: '+({ch:'Switzerland',de:'Germany–Luxembourg',fr:'France'}[country])+'.';
    ['generation','load','net','price'].forEach(id=>$(id).textContent='—');
    ['recent-label','interval-time','net-time','price-time','history-status'].forEach(id=>{if($(id))$(id).textContent='Loading selected country…';});
    ['recent-table','history-table','price-table','flow-table','history-legend','source-status'].forEach(id=>$(id).innerHTML='');
    ['power-chart','mix','flows','price-chart','history-chart'].forEach(id=>empty(id,'Loading selected country…'));
    try {
      const response=await fetch('data/'+country+'.json?v='+Date.now(),{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);
      const next=await response.json();if(request!==seq)return;if(next.country!==country)throw Error('Country mismatch');data=next;
      updateStatus();
      if(data.errors?.length){$('failure').hidden=false;$('failure').textContent='Some source sections could not refresh. Available values retain their original dates; see Data & methods.';}
      if(Date.now()-Date.parse(data.checked_at)>2*3600000){$('failure').hidden=false;$('failure').textContent='This snapshot has not refreshed for more than two hours. Values below are dated reports, not current measurements. See Data & methods for source timestamps.';}
      renderSources();renderCharts();
    }catch(error){if(request!==seq)return;data=null;$('failure').hidden=false;$('failure').textContent='The snapshot could not be loaded. Please use Reload data or the original source links below.';$('status').textContent='No data loaded for '+country.toUpperCase();['generation','load','net','price'].forEach(id=>$(id).textContent='—');['power-chart','mix','flows','price-chart','history-chart'].forEach(id=>empty(id,'Data unavailable.'));$('recent-table').innerHTML='';$('history-table').innerHTML='';renderSources();}
    finally{if(request===seq)$('reload').disabled=false;}
  }
  function download(name,rows) {const csv=rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  $('country').value=country;
  $('country').addEventListener('change',()=>{country=$('country').value;showView(view);loadData();});
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
  $('reload').addEventListener('click',loadData);$('range').addEventListener('change',renderRecent);$('history-metric').addEventListener('change',renderHistory);
  $('interval').addEventListener('input',()=>{selectedIndex=Number($('interval').value);chooseInterval();});
  $('export-recent').addEventListener('click',()=>{if(!data)return;download('energy-'+country+'-reported.csv',[['country','timestamp','generation_GW','load_GW','retrieved_at','source','licence'],...selectedRows.map(r=>[country,r.timestamp,generation(r),finite(r.values.load)?r.values.load/1000:null,data.power.retrieved_at,data.power.source_url,data.power.license])]);});
  $('export-history').addEventListener('click',()=>{if(!data?.history?.data)return;download('energy-'+country+'-monthly.csv',[['country','month','generation_GWh','load_GWh','generation_coverage','load_coverage','retrieved_at','source','licence'],...data.history.data.map(r=>[country,r.period,r.generation_gwh,r.load_gwh,r.generation_coverage,r.load_coverage,data.history.retrieved_at,data.history.source_urls.join(' | '),data.history.license])]);});
  let resize;window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(renderCharts,150);});
  setInterval(()=>{if(!document.hidden)loadData();},30*60*1000);
  showView(view);loadData();
})();
