(()=>{
'use strict'
const root=document.getElementById('ransomware'),jump=document.getElementById('rw-jump')
let data,geo,failed=false,lang='',scope='ch',hours=720,health=0,lon=8,lat=49,drag,paths=[],picked='CH'
const de=()=>document.documentElement.lang.startsWith('de'),t=(a,b)=>de()?a:b
const fmt=n=>n.toLocaleString(de()?'de-CH':'en-GB')
const dt=n=>new Date(n*1000).toLocaleString(de()?'de-CH':'en-GB',{timeZone:'Europe/Zurich',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
const el=id=>root.querySelector('#rw-'+id)
const esc=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
const view=()=>data.windows[hours][health]
const region=c=>c==='?'?t('Ohne Land','Unknown country'):new Intl.DisplayNames([de()?'de':'en'],{type:'region'}).of(c)||c
const sectors={'Not Found':'Unbekannt','Professional Services':'Dienstleistungen','Healthcare':'Gesundheitswesen','Retail & E-Commerce':'Handel','Technology':'Technologie','Manufacturing':'Produktion','Other':'Sonstige','Financial Services':'Finanzwesen','Transportation':'Transport','Government & Defense':'Staat und Verteidigung','Education':'Bildung','Agriculture and Food Production':'Agrar und Lebensmittel','Energy & Utilities':'Energie und Versorgung','Hospitality':'Gastgewerbe'}
const swissDirectory=new Map([["rbmelectricite.ch",["RBM Electricité SA","St-Aubin FR","https://www.rbmelectricite.ch/contact/"]],["zogg-ag.ch",["Zogg AG","Samstagern ZH","https://www.local.ch/de/d/samstagern/8833/zimmerei/zogg-ag-iKRp9yrnGqp3KB66NcBI7w"]],["sk-aesthetics.ch",["SK-AESTHETICS – Dermatologisches Zentrum","Rapperswil-Jona SG","https://sk-aesthetics.ch/kontakt/"]],["wuk.ch",["web updates kmu GmbH (wuk)","Baden AG","https://wuk.ch/kontakt/"]],["networking-baden.ch",["NetWorking Baden","Baden AG","https://www.networking-baden.ch/datenschutzerklaerung/"]],["mybat.ch",["MyBat","Martigny VS","https://mybat.ch/"]],["fzr.ch",["FZR Fahrzeug-Zubehör Reusszopf AG","Luzern LU","https://www.fzr.ch/de/site/impressum"]],["rolf maier & co ag",["Rolf Maier & Co AG","Schweiz · AG","https://beck-maier.ch/datenschutzerklaerung/"]],["elektro-ruppen",["Elektro Ruppen AG","Wallis VS","https://elektro-ruppen.ch/"]],["f. hoffmann-la roche ag",["F. Hoffmann-La Roche AG","Basel BS","https://www.roche.ch/kontakt"]],["csbe – ict ausbildungszentrum bern",["CsBe – ICT Ausbildungszentrum Bern","Bern BE","https://www.csbe.ch/ict-ausbildungszentrum-bern/impressum"]],["maerki baumann & co. ag",["Maerki Baumann & Co. AG","Zürich ZH","https://www.maerki-baumann.ch/de/contact"]],["druckerei bloch ag",["Druckerei Bloch AG","Arlesheim BL","https://www.blo.ch/impressum/"]],["btee sa",["BTEE SA","Sembrancher VS","https://www.sembrancher.ch/entreprise/btee-sa.html"]],["digitec galaxus",["Digitec Galaxus AG","Zürich ZH","https://www.galaxus.ch/de/guide/47"]],["baudirektion kanton zürich",["Baudirektion Kanton Zürich","Zürich ZH","https://www.zh.ch/de/baudirektion.html"]],["transocean ltd",["Transocean Ltd.","Steinhausen ZG","https://investor.deepwater.com/investor-faqs/"]],["ubs.com",["UBS","Zürich ZH","https://www.ubs.com/global/de/our-firm/governance/ubs-group-ag.html"]],["novartis.com",["Novartis","Basel BS","https://www.novartis.com/contacts/investor-contacts"]],["swiss.com",["SWISS","Basel BS","https://kids.swiss.com/en/imprint"]],["zoo.ch",["Zoo Zürich","Zürich ZH","https://zoo.ch/en/legal-notice"]],["gubelin.com",["Haus Gübelin","Luzern LU","https://gubelin.com/de/pages/location/boutique-lucerne-schwanenplatz"]],["mammut.com",["Mammut","Seon AG","https://www.mammut.com/ch/de/legal/legal-notice"]],["agrola.ch",["AGROLA","Winterthur ZH","https://agrola.ch/de/agrola/datenschutz"]],["laderach.com",["Läderach","Schweiz","https://www.netzwoche.ch/news/2026-12-11/chocolatier-laederach-meldet-abfluss-von-kundendaten"]],["nestle.com",["Nestlé","Vevey VD","https://www.nestle.com/ask-nestle/our-company/answers/is-nestle-a-swiss-company"]],["bodum.com",["BODUM","Baar ZG","https://www.bodum.com/de/de/showroom"]],["jm-contactless.ch",["JM Contactless","Martigny VS","https://jm-contactless.ch/"]],["baldegg.ch",["Waldgasthaus Baldegg","Baden AG","https://www.baldegg.ch/"]],["bio-senf.ch",["Bio-Senf","Schweiz","https://bio-senf.ch/kontakt/"]],["asivbsa.swiss",["ASi-VBSA","Schweiz","https://www.asivbsa.swiss/fr/"]],["sportagon.ch",["Sportagon GmbH","Schweiz","https://sportagon.ch/"]],["selvi.ch",["Selvi & Cie","Genève GE","https://www.selvi.ch/en/contact/"]],["knappe.ch",["Markus Knappe, Innovative Elektrotechnik","Bubikon ZH","https://www.help.ch/firma/CHE-108.216.082/markus-knappe-innovative-elektrotechnik-bubikon"]],["dureco.ch",["Dureco AG","Horw LU","https://www.dureco.ch/"]],["bringhen.ch",["Bringhen Group","Schweiz","https://shop.bringhen.ch/"]],["fifa.com",["FIFA","Zürich ZH","https://legal.fifa.com/en/organisation/contact-fifa"]],["swica.ch",["SWICA","Schweiz","https://www.swica.ch/"]],["mobiliar.ch",["Die Mobiliar","Schweiz","https://www.mobiliar.ch/"]],["unibas.ch",["Universität Basel","Basel BS","https://www.unibas.ch/"]],["transa.ch",["Transa","Zürich ZH","https://www.transa.ch/de/datenschutz/"]],["axpo.com",["Axpo","Baden AG","https://www.axpo.com/ch/de/impressum.html"]],["aleno.me",["aleno AG","Zürich ZH","https://www.aleno.me/en/impressum"]]])
let directory=null,query='',international=false,limit=40
const aliasesById={"transocean ltd":" deepwater.com transocean ltd. transocean ltd","f. hoffmann-la roche ag":" roche.com roche.ch f. hoffmann-la roche ag","digitec galaxus":" galaxus.ch digitec.ch digitec galaxus digitec galaxus ag","btee sa":" bteesa.com app.bteesa.com btee sa","csbe – ict ausbildungszentrum bern":" csbe.ch csbe – ict ausbildungszentrum bern","druckerei bloch ag":" blo.ch druckerei bloch ag","maerki baumann & co. ag":" maerki-baumann.ch maerki baumann & co. ag","rolf maier & co ag":" beck-maier.ch rolf maier & co ag","elektro-ruppen":" elektro-ruppen.ch elektro-ruppen elektro ruppen ag","rbmelectricite.ch":" rbmelectricite.ch rbm electricité sa","zogg-ag.ch":" zogg-ag.ch zogg ag","sk-aesthetics.ch":" sk-aesthetics.ch sk-aesthetics – dermatologisches zentrum","wuk.ch":" wuk.ch web updates kmu gmbh (wuk)","networking-baden.ch":" networking-baden.ch networking baden","mybat.ch":" mybat.ch mybat","fzr.ch":" fzr.ch fzr fahrzeug-zubehör reusszopf ag","baudirektion kanton zürich":" baudirektion kanton zürich","ubs.com":" ubs.com ubs ubs ag ubs group ag","novartis.com":" novartis.com novartis novartis ag","swiss.com":" swiss.com swiss international air lines swiss international air lines ag swiss airlines","zoo.ch":" zoo.ch zoo zürich zoo zurich ag","gubelin.com":" gubelin.com haus gübelin gübelin guebelin.ch","mammut.com":" mammut.com mammut sports group ag mammut sports group","agrola.ch":" agrola.ch agrola agrola ag agrola energy club","laderach.com":" laderach.com läderach laederach laederach.ch","nestle.com":" nestle.com nestle nestle sa nestle - partial nestle s.a.","bodum.com":" bodum.com bodum bodum ag","jm-contactless.ch":" jm-contactless.ch jm contactless","baldegg.ch":" baldegg.ch waldgasthaus baldegg","bio-senf.ch":" bio-senf.ch bio-senf","asivbsa.swiss":" asivbsa.swiss asivbsa asi-vbsa","sportagon.ch":" sportagon.ch sportagon gmbh","selvi.ch":" selvi.ch selvicie selvi & cie","knappe.ch":" knappe.ch markus knappe innovative elektrotechnik","dureco.ch":" dureco.ch the dureco ag dureco ag","bringhen.ch":" bringhen.ch bringhen group","fifa.com":" fifa.com fifa fifa (fédération internationale de football association)","swica.ch":" swica.ch swica","mobiliar.ch":" mobiliar.ch die mobiliar schweizerische mobiliar","unibas.ch":" unibas.ch universität basel university of basel","transa.ch":" transa.ch transa backpacking ag","axpo.com":" axpo.com axpo axpo holding ag","aleno.me":" aleno.me aleno ag"}
const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function displayDate(ts,mode){return mode===0?new Date(ts*1000).toLocaleDateString(de()?'de-CH':'en-GB',{timeZone:'UTC'}):dt(ts)}

// Profiles use the public 30-day directory. Never infer confirmation from a tracker match.
const orgKey=s=>s.trim().normalize('NFC').toLowerCase()
const orgHash=n=>'organisation.html?lang='+t('de','en')+'#org='+encodeURIComponent(orgKey(n))
const panel=document.getElementById('orb-profile')
let europeReports=[],profiles=new Map(),loaded=false,lastView=''
if(panel)document.documentElement.lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'de'
const publishers={"unispital-basel.ch":"Universitätsspital Basel","usz.ch":"Universitätsspital Zürich","insel.ch":"Inselspital Bern","ksa.ch":"Kantonsspital Aarau","ksw.ch":"Kantonsspital Winterthur","luks.ch":"Luzerner Kantonsspital","ksgr.ch":"Kantonsspital Graubünden","hug.ch":"Hôpitaux universitaires de Genève","chuv.ch":"CHUV","eoc.ch":"Ente Ospedaliero Cantonale","hopitalduvalais.ch":"Hôpital du Valais","hirslanden.ch":"Hirslanden","stgag.ch":"Spital Thurgau","solothurnerspitaeler.ch":"Solothurner Spitäler","swissgrid.ch":"Swissgrid","alpiq.com":"Alpiq","repower.com":"Repower","ewb.ch":"Energie Wasser Bern","ekz.ch":"Elektrizitätswerke des Kantons Zürich","ewz.ch":"ewz","romande-energie.ch":"Romande Energie","groupe-e.ch":"Groupe E","aet.ch":"Azienda Elettrica Ticinese","iwb.ch":"IWB","abb.com":"ABB","schindler.com":"Schindler Group","georgfischer.com":"Georg Fischer","buhlergroup.com":"Bühler Group","sulzer.com":"Sulzer","stadlerrail.com":"Stadler Rail","geberit.com":"Geberit","bucherindustries.com":"Bucher Industries","rieter.com":"Rieter","ruag.ch":"RUAG","sika.com":"Sika","clariant.com":"Clariant","ems-group.com":"EMS-Chemie","givaudan.com":"Givaudan","lonza.com":"Lonza","bachem.com":"Bachem","dottikon.com":"Dottikon ES","zkb.ch":"Zürcher Kantonalbank","raiffeisen.ch":"Raiffeisen Schweiz","postfinance.ch":"PostFinance","bkb.ch":"Basler Kantonalbank","blkb.ch":"Basellandschaftliche Kantonalbank","bekb.ch":"Berner Kantonalbank","lukb.ch":"Luzerner Kantonalbank","bcv.ch":"Banque Cantonale Vaudoise","bcge.ch":"Banque Cantonale de Genève","bancastato.ch":"Banca dello Stato del Cantone Ticino","juliusbaer.com":"Julius Bär","vontobel.com":"Vontobel","pictet.com":"Pictet","lombardodier.com":"Lombard Odier","swissquote.com":"Swissquote","migrosbank.ch":"Migros Bank","axpo.com":"Axpo","bedag.ch":"Bedag Informatik AG","galliker.com":"Galliker","bpk.ch":"Bernische Pensionskasse (BPK)","nestle.com":"Nestlé","galaxus.ch":"Digitec Galaxus AG","unibas.ch":"Universität Basel","swica.ch":"SWICA","mobiliar.ch":"Die Mobiliar","abacus.ch":"Abacus Research AG","maerki-baumann.ch":"Maerki Baumann & Co. AG","ubs.com":"UBS","unibe.ch":"Universität Bern","ethz.ch":"ETH Zürich","epfl.ch":"EPFL","zh.ch":"Kanton Zürich","bs.ch":"Kanton Basel-Stadt","be.ch":"Kanton Bern","vd.ch":"État de Vaud","ge.ch":"État de Genève","ti.ch":"Repubblica e Cantone Ticino","aleno.me":"aleno AG","zoo.ch":"Zoo Zürich","transa.ch":"Transa","novartis.com":"Novartis","roche.com":"F. Hoffmann-La Roche AG","swisscom.ch":"Swisscom","sbb.ch":"SBB","post.ch":"Schweizerische Post","planzer.ch":"Planzer","mammut.com":"Mammut","laderach.com":"Läderach","laederach.com":"Läderach","rolex.com":"Rolex","swiss.com":"SWISS","newsroom.swiss.com":"SWISS","gubelin.com":"Haus Gübelin","pksnb.ch":"Pensionskasse Spital Netz Bern","blvk.ch":"BLVK","publica.ch":"PUBLICA","srgssr.ch":"SRG SSR","kantonsspitalbaden.ch":"Kantonsspital Baden","schweiz.bkw.com":"BKW"}
function backup27(m){
 const portals={'srgssr.ch':'100014224','sbb.ch':'100004918','planzer.ch':'100012279','nestle.com':'100002065','novartis.com':'100000772'}
 return '<details><summary>'+t('Medienrecherche bei fehlendem Direktzugriff','Media search for unavailable sites')+'</summary><p>'+t('Die Medienfeeds laufen unabhängig vom Direktzugriff. Diese Links öffnen eine zusätzliche manuelle Suche. Archive können veraltet sein. Suchtreffer bestätigen keinen Vorfall.','Media feeds run independently. These links open an additional manual search. Archives may be outdated. Search results do not confirm an incident.')+'</p>'+m.filter(h=>Object.hasOwn(publishers,h)).map(h=>{
 const n=publishers[h],q=encodeURIComponent('"'+(h==='bancastato.ch'?'BancaStato':n)+'" (Cyberangriff OR Datenleck OR cyberattaque OR ransomware OR "attacco informatico") when:30d')
 const extra=portals[h]?'https://www.presseportal.ch/de/nr/'+portals[h]:h==='ruag.ch'?'https://www.vbs.admin.ch/de/ruag-firma':''
 return '<p><b>'+esc(n)+'</b> · <a rel="noreferrer" href="https://news.google.com/search?q='+q+'&amp;hl=de&amp;gl=CH&amp;ceid=CH:de">'+t('Medien, 30 Tage','Media, 30 days')+' ↗</a>'+(extra?' · <a rel="noreferrer" href="'+extra+'">'+(portals[h]?'Presseportal':'VBS')+' ↗</a>':'')+'</p>'
 }).join('')+'</details>'
}
function coverage26(){
 const m=audit?.missing||[],partial=audit?.incomplete||[]
 return '<div class="cover26"><b>'+auditLine()+'</b><p>'+t('Erreichbar bedeutet, dass mindestens eine öffentliche Seite gelesen wurde. Die Prüfung erfasst nur einen Teil der Mitteilungen.','Reachable means at least one public page was read. Checks cover only a subset of notices.')+'</p><p>'+t('Zurückgehalten wegen widersprüchlicher oder instabiler Angaben','Withheld for inconsistent or unstable evidence')+' · '+esc(audit?.held??'–')+'</p>'+[[m,t('Nicht erreichbar','Unavailable')],[partial,t('Teilweise erreichbar','Partly accessible')]].map(([arr,label])=>'<details><summary>'+label+' · '+arr.length+'</summary><p>'+arr.map(h=>esc(publishers[h]||h)).join(' · ')+'</p></details>').join('')+backup27(m)+'<p>'+t('Archiv pro Organisation seit ','Organisation archive since ')+esc(archive26?.since||'–')+t(' mit ausgewählten früheren Belegen. Gleiche Quellen und gleichlautende Gruppennennungen pro Tag werden zusammengeführt.',' with selected earlier evidence. Identical source links and duplicate claims by a group per day are merged.')+'</p></div>'
}
function feed26(h){
 const x={...{"tagesanzeiger.ch":["TA Schweiz","https://www.tagesanzeiger.ch/"],"wirtschaft.tagesanzeiger.ch":["TA Wirtschaft","https://www.tagesanzeiger.ch/"],"digital.tagesanzeiger.ch":["TA Digital","https://www.tagesanzeiger.ch/"],"zuerich.tagesanzeiger.ch":["TA Zürich","https://www.tagesanzeiger.ch/"],"bazonline.ch":["Basler Zeitung","https://www.bazonline.ch/"],"tdg.ch":["Tribune de Genève","https://www.tdg.ch/"],"24heures.ch":["24 heures","https://www.24heures.ch/"],"derbund.ch":["Der Bund","https://www.derbund.ch/"]},'eco.rts.ch':['RTS Économie','https://www.rts.ch/info/economie/'],'eco.rsi.ch':['RSI Economia','https://www.rsi.ch/info/economia/'],'news.ictjournal.ch':['ICTjournal News','https://www.ictjournal.ch/'],'ticino.rsi.ch':['RSI Ticino','https://www.rsi.ch/info/ticino-grigioni-e-insubria/']}
 return x[h]||[h,'https://'+(h==='cybersecurity.ch'?'':'www.')+h+'/']
}
let archive26
function cut26(){
 const now=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'})
 const d=new Date(now+'T00:00Z');d.setUTCFullYear(d.getUTCFullYear()-1)
 if(!now.endsWith('-02-29'))d.setUTCDate(d.getUTCDate()+1)
 return d.getTime()/1000
}
let audit=null
const bank='Maerki Baumann & Co. AG',bankUrl='https://www.maerki-baumann.ch/de/unsere-bank/medienmitteilungen/cyber-angriff-externer-it-dienstleister'
const bpk='Bernische Pensionskasse (BPK)',bpkUrl='https://bpk.ch/hauptnavigation/cybervorfall/cybervorfall-bei-pk-softech-ag'
const evidenceTitle=k=>({reviewed:t('Geprüft · kein Hinweis auf Datenabfluss','Reviewed · no evidence of data loss'),supplier:t('Betroffen über Dienstleister','Affected via supplier'),risk:t('Dienstleister · Risiko offen','Supplier · exposure unclear'),deny:t('Direktangriff dementiert','Direct attack denied'),confirmed:t('Vorfall bestätigt','Incident confirmed')})[k]
function statements(person){
 const cutoff=cut26()
 function record(n,day,url,key,note,automatic=false,partner='',extra='',media=false){
  const ts=Date.parse(day+'T12:00:00Z')/1000
  if(!Number.isFinite(ts)||ts<=cutoff||day>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'}))return
  const p=person(n),old=p.events.get(url),auto=t('Automatisch erkannt','Automatically classified')
  if(old){
   if(automatic&&old[4]!==key&&!(key==='supplier'&&old[4]==='confirmed')&&!(key==='risk'&&old[4]==='deny'))return
   if(automatic&&!old[3].includes(auto))old[3]+=' · '+auto
   if(key==='risk'&&old[4]==='deny')old[5]='risk'
   return
  }
  const link=partner?' · <a href="'+esc(orgHash(partner))+'">'+esc(partner)+' ↗</a>':''
  p.events.set(url,[ts,day.split('-').reverse().join('.'),evidenceTitle(key)+(extra?' · '+evidenceTitle(extra):''),esc(note)+' <a rel="noreferrer" href="'+esc(url)+'">'+esc(new URL(url).hostname)+' ↗</a>'+link+(automatic?' · '+auto:'')+(media?' · '+t('Medienbericht','Media report'):''),key==='supplier'?'confirmed':key,key==='supplier'?key:extra,automatic,partner])
 }
 record('IWB','2026-07-15','https://www.iwb.ch/ueber-uns/newsroom/medienmitteilungen/artikel~_adressdaten-bei-dienstleister-von-iwb-entwendet~','supplier',t('IWB meldete den Diebstahl von Kundenadressen und technischen Zählerangaben bei einem Dienstleister. Verbrauchs- und Bankdaten waren laut IWB nicht enthalten.','IWB reported theft of address and meter data at a provider. Consumption and banking data were excluded according to IWB.'))
 record('SRG SSR','2026-09-28','https://www.srgssr.ch/de/news-medien/news/srg-von-cybervorfall-betroffen','confirmed',t('Die SRG meldete unbefugten Zugriff auf Daten von SRF-Mitarbeitenden. Eine missbräuchliche Nutzung war zu diesem Zeitpunkt nicht belegt.','SRG reported unauthorised access to SRF employee data. It had no evidence of misuse at the time.'))
 record('PK Softech AG','2026-10-23','https://www.edoeb.admin.ch/de/edoeb-leitete-nach-cyberangriff-auf-softwarelieferant-abklaerungen-ein','confirmed',t('Der EDÖB bestätigt die Meldung eines Cyberangriffs durch PK Softech AG. Die Mitteilung trifft keine Aussage zur Betroffenheit einzelner Kunden.','The Swiss data protection authority confirms that PK Softech AG reported a cyberattack. The notice does not identify individual customers as affected.'))
 record('BLVK','2026-10-27','https://blvk.ch/de/die-blvk/aktuelles/cyberangriff-fragen-und-antworten/','risk',t('Die BLVK meldete einen Abfluss beim Anbieter PK Softech. Ob BLVK-Daten betroffen sind, war am 27. Oktober offen.','BLVK reported data loss at PK Softech. Exposure of BLVK data was unresolved on 27 October.'),false,'PK Softech AG')
 record('Pensionskasse Spital Netz Bern','2026-12-16','https://www.pksnb.ch/neue-informationen-zum-sicherheitsvorfall-bei-der-pk-softech-ag/','reviewed',t('PK Softech ist Partner der Verwaltungsstelle PFS. Laut Pensionskasse ergaben die Kontrollen keine Hinweise auf abgeflossene Versichertendaten. Die Ermittlungen liefen weiter.','PK Softech works with the fund administrator PFS. The fund reported no indication of member data loss. Investigations were ongoing.'),false,'PK Softech AG')
 record('PUBLICA','2026-12-07','https://www.publica.ch/de/cyberangriff-auf-softwarelieferanten','risk',t('Beim Softwarelieferanten wurden Daten entwendet. PUBLICA geht davon aus, dass Testdaten betroffen sein könnten. Die produktiven Systeme seien nicht betroffen.','Data was stolen at the software supplier. PUBLICA said test data might be affected and production systems were unaffected.'))
 record(bank,'2026-12-01',bankUrl,'supplier',t('Maerki Baumann bestätigt die Entwendung archivierter Bankdaten bei einem externen IT-Dienstleister. Laut Bank blieben das zentrale IT-System, Konten und Zugangsdaten unberührt. Eine Täterschaft bestätigt die Mitteilung nicht.','Maerki Baumann confirms theft of archived bank data at an external IT provider. The bank says its central IT system, accounts and login credentials were unaffected. The statement does not establish attribution.'))
 record(bpk,'2026-12-10',bpkUrl,'risk',t('Die BPK meldet einen Vorfall bei PK Softech AG. Sie geht davon aus, dass Versichertendaten nicht betroffen sind. Die Abklärung war noch offen.','BPK reports an incident at PK Softech AG. It believes insured members’ data were unaffected. The assessment was ongoing.'),false,'PK Softech AG')
 record('Zoo Zürich','2026-12-17','https://www.blick.ch/wirtschaft/zoo-zuerich-hack-bei-aleno-gefaehrdet-besucherdaten/s6e0f97','risk',t('Laut Blick informiert der Zoo über einen Vorfall bei aleno. Das Risiko betrifft Reservierungsdaten. Kein Beleg für einen direkten Angriff auf den Zoo.','Blick reports that the zoo notified customers of an incident at aleno. The risk concerns booking data. This does not establish a direct attack on the zoo.'),false,'aleno AG','',true)
 const recent=audit&&Date.now()/1000-audit.asof<32400?audit.statements:[]
 const past=(archive26?.statements||[]).filter(r=>Date.parse(r.day+'T12:00Z')/1000<Date.now()/1000-2592000)
 for(const r of [...recent,...past]){
  if(!Object.hasOwn(publishers,r.host)||publishers[r.host]!==r.name||!/^\d{4}-\d{2}-\d{2}$/.test(r.day)||!Array.isArray(r.types))continue
  let u
  try{u=new URL(r.url)}catch{continue}
  if(u.protocol!=='https:'||u.hostname.replace(/^www\./,'')!==r.host||u.username||u.password||u.port||u.search||u.hash)continue
  const key=['deny','supplier','confirmed','risk'].find(k=>r.types.includes(k))
  if(!key)continue
  if(r.customers?.length&&!r.types.includes('confirmed'))continue
  let note={deny:t('Die Organisation bestreitet einen direkten Angriff.','The organisation denies a direct attack.'),confirmed:t('Die Organisation meldet einen eigenen Sicherheitsvorfall. Umfang und Täterschaft sind separat zu prüfen.','The organisation reports a security incident. Scope and attribution require separate evidence.'),supplier:t('Die Organisation meldet einen Datendiebstahl bei einem Dienstleister.','The organisation reports data theft at a provider.'),risk:t('Die Organisation nennt ein mögliches Risiko über einen Dienstleister.','The organisation reports possible exposure via a provider.')}[key]
  const extra=key==='deny'&&r.types.includes('risk')?'risk':''
  if(extra)note+=t(' Ein Risiko beim Dienstleister bleibt offen.',' Exposure at the provider remains possible.')
  record(r.name,r.day,r.url,key,note,true,'',extra)
  for(const [host,kind] of r.customers||[]){
   if(!Object.hasOwn(publishers,host)||!['supplier','risk'].includes(kind))continue
   record(publishers[host],r.day,r.url,kind,r.name+t(' nennt die Organisation ausdrücklich in der Mitteilung zum Vorfall.',' explicitly names this organisation in the incident statement.'),true,r.name)
  }
 }
}
function auditLine(){
 if(!audit)return t('Originalquellen · Abrufstatus nicht verfügbar','Official sources · check unavailable')
 return (Date.now()/1000-audit.asof>18000?'⚠ ':'')+t('Originalquellen','Official sources')+' · '+audit.reachable+'/'+audit.total+' '+t('Webauftritte erreichbar','sites reachable')+' · '+esc(dt(audit.asof))+' Zürich'
}
function collectProfiles(firms,others,news,fresh){
 const next=new Map(),profileCC=new Map()
 for(const [cc,list] of Object.entries(data?.listings?.byCountry||{}))for(const [,title] of list)profileCC.set(orgKey(title),cc)
 function person(name){
  const k=orgKey(name)
  if(!next.has(k))next.set(k,{name,events:new Map(),groups:new Set(),countries:new Set()})
  return next.get(k)
 }
 function claim(p,ts,g,mode){
  const key='g:'+g.toLowerCase()+':'+new Date(ts*1000).toISOString().slice(0,10)
  if(p.events.has(key))return
  p.groups.add(g.toLowerCase())
  const href='threat-map.html?lang='+t('de','en')+'&group='+encodeURIComponent(g)+'&country='+encodeURIComponent(profileCC.get(orgKey(p.name))||'CH')+'#archive'
  const label=t('Unbestätigte Nennung','Unverified claim')
  const origin=mode===2?t('Zwei Tracker, eine Behauptung','Two trackers, one claim'):mode===0?'Ransomware.live':t('Gruppenmeldung','Group listing')
  const mitre=({akira:'G1024',play:'G1040',incransom:'G1032'})[fold(g)]
  const note=typeof mitre==='string'?'<p><a rel="noreferrer" href="https://attack.mitre.org/groups/'+mitre+'/">'+t('Gruppenprofil bei MITRE ATT&amp;CK','MITRE ATT&amp;CK group profile')+' ↗</a></p>':''
  p.events.set(key,[ts,esc(displayDate(ts,mode)),label,'<a href="'+esc(href)+'">'+esc(g)+' ↗</a> · '+origin+note,'claim'])
 }
 for(const [id,entries] of firms){
  const [n,place,ref]=swissDirectory.get(id),p=person(n)
  p.place=place;p.ref=ref
  for(const [ts,,g,m] of entries)claim(p,ts,g,m)
 }
 const cutoff=cut26()
 for(const [ts,n,g] of others)if(ts>cutoff)claim(person(n),ts,g,1)
 for(const [when,n,url,note,media,cc] of news){
  if(cc){person(n).place=region(cc);person(n).ref=url}
  if(n==='DGFiP'){person(n).place=t('Frankreich · CNIL','France · CNIL');person(n).ref=url}
  if(n==='Digitec Galaxus AG'&&!media){
   person(n).events.set(url,[Date.parse(when+'T12:00Z')/1000,'18.12.2026',t('Stellungnahme · Direktangriff dementiert · Dienstleisterrisiko offen','Statement · direct attack denied · possible supplier exposure'),esc(note)+' <a href="'+esc(url)+'">'+t('Originalmitteilung','Official statement')+' ↗</a>','deny','risk'])
   continue
  }
  const ts=Date.parse(when+'T12:00Z')/1000
  person(n).events.set(url,[ts,when.split('-').reverse().join('.'),media?t('Medienbericht','Media report'):t('Vorfall bestätigt','Incident confirmed'),esc(note)+' <a rel="noreferrer" href="'+esc(url)+'">'+esc(media||t('Originalmitteilung','Official statement'))+' ↗</a>',media?(media==='Global Exploits'?'claim':'media'):'confirmed'])
 }
 statements(person)
 const mergedLinks=new Map()
 for(const o of [archive26?.links,fresh?press.links:null])for(const [n,arr] of Object.entries(o||{}))mergedLinks.set(n,[...(mergedLinks.get(n)||[]),...arr])
 for(const [n,links] of mergedLinks){
  for(const [ts,url] of links){
   if(ts<=cutoff||!/^https:\/\/(www\.)?((?:netzwoche|inside-it|it-markt|srf|ictjournal|cybersecurity|rsi|rts|computerworld|watson|blick|finews|tagesanzeiger|tdg|bazonline|derbund|24heures)\.ch|swisscybersecurity\.net)\/[a-z0-9/-]+(?:\.html)?$/.test(url))continue
   const p=person(n)
   if(!p.events.has(url))p.events.set(url,[ts,esc(dt(ts)),t('Automatischer Medienhinweis · ungeprüft','Automatic media match · unverified'),'<a rel="noreferrer" href="'+esc(url)+'">'+esc(new URL(url).hostname)+' ↗</a>','hint'])
  }
 }
 for(const [id,[n,place,ref]] of swissDirectory){
  const p=next.get(orgKey(n))
  if(p){p.place=place;p.ref=ref}
 }
 if(data?.listings?.at>Date.now()/1000-86400)for(const [cc,rows] of Object.entries(data.listings.byCountry)){
  if(cc!=="CH")continue
  for(const [ts,n,g] of rows){
   const p=next.get(orgKey(n))
   if(p&&ts>cutoff&&p.groups.has(g.toLowerCase()))p.countries.add(cc)
  }
 }
 profiles=next
 if(panel)queueMicrotask(openProfile)
}
function registerEntry(n){
 const z=directory?.zefix
 if(!z||!Number.isInteger(z.checked)||Date.now()/1000-z.checked>=172800||z.checked>Date.now()/1000+120)return null
 const hit=z.matches?.[n]
 if(!hit||!/^CHE[0-9]{9}$/.test(hit.uid)||!/^\d+$/.test(hit.number)||!['uid','seat','name','alias'].includes(hit.kind))return null
 return hit
}
function registerCard(p){
 const hit=registerEntry(p.name)
 if(!hit)return ''
 const uid=hit.uid.replace(/^CHE([0-9]{3})([0-9]{3})([0-9]{3})$/,'CHE-$1.$2.$3')
 const reason={uid:t('UID aus Impressum oder Firmendokument','UID from legal notice or company document'),alias:t('Zugeordneter Firmenname und Sitz','Associated legal name and seat'),seat:t('Firmenname und Sitz','Legal name and seat'),name:t('Nur Namensgleichheit · Zuordnung offen','Name match only · identity unverified')}[hit.kind]
 const checked=directory.zefix.checked
 return '<section class="op-reg"><div class="op-top"><span>CH / ZEFIX</span><a rel="noreferrer" href="https://www.zefix.ch/'+t('de','en')+'/search/entity/list/firm/'+hit.number+'">'+uid+' ↗</a></div><strong>'+esc(hit.name)+'</strong><div>'+t('Sitz','Registered seat')+' · '+esc(hit.seat)+'</div><p>'+reason+' · '+t('Abgleich','Checked')+' '+esc(dt(checked))+' Zürich'+(Date.now()/1000-checked>90000?t(' · Aktualisierung verzögert',' · Refresh delayed'):'')+'</p><small>'+t('Der Registereintrag belegt weder einen Angriff noch die Betroffenheit dieser Rechtseinheit.','This register entry does not establish that an attack occurred or that this legal entity was affected.')+' <a href="https://opendata.swiss/de/dataset/zefix-zentraler-firmenindex" rel="noreferrer">'+t('Quelle · Bundesamt für Justiz','Source · Federal Office of Justice')+' ↗</a></small></section>'
}
function openProfile(){
 let key
 try{key=decodeURIComponent(location.hash.slice(5))}catch{key=''}
 const p=profiles.get(key)
 if(!loaded||(!data&&!failed))return
 document.title=(p?.name||'ORBIT')+' · Cyber Observatory'
 document.getElementById('op-back').href='./?lang='+t('de','en')+'#rl-official'
 document.getElementById('op-lang').href='?lang='+t('en','de')+location.hash
 document.getElementById('op-lang').textContent=t('EN','DE')
 const countryName=p?.countries.size===1?new Intl.DisplayNames([t('de','en')],{type:'region'}).of([...p.countries][0]):''
 const place=p?.place?'<a href="'+esc(p.ref)+'" rel="noreferrer">'+esc(p.place)+' ↗</a>':countryName?esc(countryName)+t(' · laut Tracker',' · tracker attribution'):t('Standort ungeprüft','Location unverified')
 const scopeNote=p?.name==='Ziegler'?t('Der Tracker nennt «Ziegler» und die Schweiz ohne Domain. Die Zuordnung zur Ziegler (Schweiz) AG ist offen.','The tracker lists Ziegler and Switzerland without a domain. The identification of Ziegler (Schweiz) AG remains unverified.'):p?.name==='JM Contactless'?t('Kestuboua ist eine App von JM Contactless. Die App wird nicht als eigene Organisation gezählt.','Kestuboua is an app by JM Contactless and is not counted separately.')+' <a href="https://privacy.jmco.ch/">Kestuboua ↗</a>':''
 const list=p?[...p.events.values()].sort((a,b)=>b[0]-a[0]):[]
 const body='<div class="op-top"><span>ORBIT &nbsp; / &nbsp; '+t('ORGANISATION · 12 MONATE','ORGANISATION · 12 MONTHS')+'</span><span>CH</span></div><h1 id="op-name">'+(p?esc(p.name):t('Profil nicht verfügbar','Profile unavailable'))+'</h1>'+
 (!p?'<p>'+t('Kein passender Eintrag im aktuellen Datenstand.','No matching entry in the current dataset.')+'</p>':'<div class="op-place">'+esc(industry(p.name))+' · '+place+'</div>'+registerCard(p)+(scopeNote?'<p>'+scopeNote+'</p>':'')+'<div class="op-stats"><div><b>'+list.length+'</b>'+t('Einträge','Entries')+'</div><div><b>'+p.groups.size+'</b>'+t('Gruppen','Groups')+'</div><div><b>'+new Date(list[0][0]*1000).toLocaleDateString(t('de-CH','en-GB'),{timeZone:'Europe/Zurich'})+'</b>'+t('Zuletzt erfasst','Last recorded')+'</div></div>'+chartProfile(list)+'<p>'+t('Die Chronik zeigt Quellenmeldungen. Mehrere Einträge können denselben Vorfall betreffen. Eine Bestätigung belegt keine Täterschaft.','Several reports may describe one incident. Confirmation does not establish attribution. A listing alone does not establish a breach.')+'</p><ol>'+list.map(([ts,when,label,html,type,extra,auto])=>'<li data-ym="'+month26(ts)+'" class="op-'+type+'"><time>'+when+' · '+source26(type,html,auto)+'</time><strong>'+label+'</strong><div>'+html+'</div></li>').join('')+'</ol>'+links26(p)+qualityProfile()+'<button type="button" data-copy>'+t('Profillink kopieren','Copy profile link')+'</button><span role="status"></span>')
 if(lastView!==body){panel.innerHTML=body;lastView=body}
}
if(panel)window.addEventListener('hashchange',openProfile)
if(panel)panel.addEventListener('click',async e=>{
 if(e.target.hasAttribute('data-copy')){
  const u=new URL(location.href);u.searchParams.set('lang',t('de','en'))
  const msg=panel.querySelector('[role=status]')
  try{await navigator.clipboard.writeText(u.href);msg.textContent=t(' Kopiert',' Copied')}catch{msg.textContent=u.href}
 }
})

function month26(ts){return new Date(ts*1000).toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'}).slice(0,7)}
const monthLabel=m=>new Date(m+'-15T12:00Z').toLocaleDateString(t('de-CH','en-GB'),{year:'numeric',month:'long',timeZone:'Europe/Zurich'})
function chartProfile(list){
 const months={},start=new Date(cut26()*1000)
 for(let d=new Date(month26(start.getTime()/1000)+'-01T12:00Z');month26(d/1000)<=month26(Date.now()/1000);d.setUTCMonth(d.getUTCMonth()+1))months[month26(d/1000)]=[]
 for(const row of list)months[month26(row[0])]?.push(row)
 const peak=Math.max(1,...Object.values(months).map(a=>a.length))
 return '<section class="timeline26"><div class="cap26"><h2>'+t('Chronik','Timeline')+'</h2><button type="button" data-month="">'+t('Alle Monate','All months')+'</button></div><div class="roll26">'+Object.entries(months).map(([m,rows])=>{
 const label=monthLabel(m)+' · '+rows.length
 return '<button type="button" title="'+esc(label)+'" aria-label="'+esc(label)+'" aria-pressed="false" data-month="'+m+'" '+(rows.length?'':'disabled')+'><b>'+(rows.length||'·')+'</b><i style="height:'+Math.max(2,rows.length*54/peak)+'px"></i>'+m.slice(5)+'<small>'+m.slice(2,4)+'</small></button>'
 }).join('')+'</div><p id="out26" aria-live="polite">'+t('Monat auswählen, um die Meldungen zu filtern.','Select a month to filter reports.')+'</p><small>'+t('Rollierende zwölf Monate mit anteiligen Randmonaten. Ältere Einträge sind nur teilweise verfügbar. Lücken bedeuten keine Entwarnung.','Rolling twelve months with partial boundary months. Historical coverage is incomplete. Gaps do not mean there were no incidents.')+'</small></section>'
}
if(panel)panel.addEventListener('click',e=>{
 const b=e.target.closest('[data-month]');if(!b)return
 const m=b.getAttribute('aria-pressed')==='true'?'':b.dataset.month
 let count=0
 for(const it of panel.querySelectorAll('li[data-ym]')){it.hidden=!!m&&it.dataset.ym!==m;if(!it.hidden)count++}
 for(const x of panel.querySelectorAll('.roll26 button'))x.setAttribute('aria-pressed',String(x.dataset.month===m))
 $('out26').textContent=(m?monthLabel(m):t('Alle Monate','All months'))+' · '+count+(count===1?t(' Meldung',' report'):t(' Meldungen',' reports'))
})
function source26(type,html,auto){
 if(type==='claim')return t('Unbestätigte Behauptung','Unverified claim')
 if(type==='hint')return t('Automatischer Hinweis · ungeprüft','Automatic match · unverified')
 if(type==='media'||html.includes('www.blick.ch/'))return t('Fach- oder Nachrichtenmedium','News coverage')
 if(html.includes('edoeb.admin.ch'))return t('Behörde · EDÖB','Authority · FDPIC')
 return auto?t('Originalquelle · maschinell zugeordnet','Primary source · machine matched'):t('Originalquelle · redaktionell geprüft','Primary source · reviewed')
}
function links26(p){
 const set=new Set()
 for(const [key,e] of p.events)if(e[7]&&profiles.has(orgKey(e[7])))set.add(e[7])
 for(const other of profiles.values())if([...other.events.values()].some(e=>e[7]===p.name))set.add(other.name)
 return !set.size?'':'<aside class="related26"><h2>'+t('Verknüpfte Organisationen','Related organisations')+'</h2><p>'+t('Die Quellen nennen einen Zusammenhang. Die Auswirkungen sind pro Organisation ausgewiesen.','Sources describe a connection. Impact is shown separately for each organisation.')+'</p>'+[...set].map(n=>'<a href="'+esc(orgHash(n))+'">'+esc(n)+' ↗</a>').join('')+'</aside>'
}
function qualityProfile(){
 return '<details open><summary>'+t('Wie belastbar ist die Quelle?','How reliable is the evidence?')+'</summary><p>'+t('Hoch · Eine offizielle Mitteilung belegt nur den dort bestätigten Sachverhalt. Ein Dementi bezieht sich auf die konkrete Aussage.','High · An official statement supports only the facts it confirms. A denial applies to the specific claim.')+'</p><p>'+t('Mittel · Ein redaktioneller Bericht liefert Kontext. Weitere Tracker können dieselbe Ursprungsmeldung übernehmen.','Medium · Editorial coverage provides context. Trackers can repeat the same underlying report.')+'</p><p>'+t('Offen · Gruppennennungen, Zweitverzeichnisse und automatische Medientreffer sind keine unabhängige Bestätigung.','Unverified · Group claims, secondary directories and automatic media matches do not independently confirm an incident.')+'</p></details><p class="op-foot">'+t('Quellen und Einordnung','Sources and context')+' · <a href="./?lang='+t('de','en')+'#rw-rl">Cyber Observatory ↗</a></p>'
}


let rlData,press
function buildProfiles(){
 const available=rlData&&Date.now()/1000-rlData.asof<86400
 const ready=directory&&Date.now()/1000-directory.asof<86400&&(!available||directory.asof>=rlData.asof-120)
 const rows=[...(ready?directory.local:available?rlData.items:[]),...(archive26?.claims||[])].filter(([ts,d])=>swissDirectory.has(d)&&ts>cut26()).sort((a,b)=>b[0]-a[0])
 const firms=new Map()
 for(const row of rows){if(!firms.has(row[1]))firms.set(row[1],[]);firms.get(row[1]).push(row)}
 const candidates=[]
 if(ready&&data?.listings?.at>Date.now()/1000-86400){
  const pairs=new Set(data.listings.byCountry.CH?.map(([ts,n,g])=>fold(n)+'|'+fold(g))||[])
  const known=new Set([...swissDirectory].flatMap(([id,[name]])=>[fold(id),fold(name)]))
  for(const row of directory.world){
   const [ts,n,g]=row,k=fold(n)
   if(k!=='ziegler'||g.toLowerCase()!=='2027 dataleaks'||new Date(ts*1000).toISOString().slice(0,10)!=='2026-12-11'||!pairs.has(k+'|'+fold(g))||known.has(k)||k.length<4||/cheservices|jettly/i.test(n)||candidates.some(c=>fold(c[1])===k&&fold(c[2])===fold(g)))continue
   candidates.push(row)
  }
 }
 const news=[
 ['2026-12-16','Axpo','https://www.axpo.com/ch/de/newsroom/medienmitteilungen.html',t('Axpo meldete einen Cyberangriff. Laut Mitteilung vom 16. Dezember blieben Netze, Kraftwerke und Stromversorgung unbeeinträchtigt.','Axpo reported a cyberattack on 16 December. The company said its grids, power plants and electricity supply were unaffected.')],
 ['2026-12-16','Bedag Informatik AG','https://www.bedag.ch/de/aktuelles/meldungen/2026/cybervorfall-bei-der-bedag.php',t('Bedag bestätigte den Vorfall. Ein möglicher Datenabfluss war zum Zeitpunkt der Mitteilung noch in Abklärung.','Bedag confirmed the incident. Possible data loss was still under investigation at the time of the statement.')],
 ['2026-12-11','Galliker','https://www.galliker.com/ueber-galliker/news-stories/update-zum-datenaustausch',t('Galliker berichtete über die Wiederherstellung seiner Systeme nach dem IT-Sicherheitsvorfall vom 1. Dezember.','Galliker reported on restoring systems following the IT security incident on 1 December.')],
 ['2026-12-10','PK Softech AG','https://bpk.ch/hauptnavigation/cybervorfall/cybervorfall-bei-pk-softech-ag',t('Die Bernische Pensionskasse bestätigte einen Vorfall bei ihrem Anbieter PK Softech. Ob Daten der Kasse betroffen waren, war offen.','The Bernese pension fund confirmed an incident at its supplier PK Softech. The impact on pension fund data was unclear.')],
 ['2026-12-10','Nestlé','https://www.nestle.com/ask-nestle/our-company/answers/cyber-security-incident',t('Nestlé bestätigt einen unbefugten Zugriff auf Unternehmensdaten. Die Mitteilung schreibt den Zugriff keiner Gruppe zu.','Nestlé confirms unauthorised access to company data. The statement does not attribute it to any group.')],
 ['2026-12-18','Digitec Galaxus AG','https://www.galaxus.ch/de/page/hacker-drohung-gegen-galaxus-das-musst-du-wissen-44777',t('Galaxus verneint einen direkten Angriff und verweist auf einen früheren Servicepartner.','Galaxus denies a direct breach and points to a former service partner.')],
 ['2026-12-17','aleno AG','https://www.blick.ch/wirtschaft/zoo-zuerich-hack-bei-aleno-gefaehrdet-besucherdaten/s6e0f97',t('Der Zoo Zürich informierte über einen Vorfall beim Anbieter seines Reservierungssystems aleno.','Zoo Zürich reported a breach at its reservation system provider aleno.')],
 ['2026-12-16','Haus Gübelin','https://watch.effinitive.com/country/CH',t('Global Exploits berichtet über einen Vorfall an einer Datenschnittstelle.','Global Exploits reported an incident involving a data interface.')],
 ['2026-12-16','Mammut','https://watch.effinitive.com/country/CH',t('Laut Global Exploits betraf der unbefugte Zugriff einen externen Dienstleister.','Global Exploits reported unauthorised access at an external service provider.')],
 ['2026-12-15','AGROLA Energy Club','https://watch.effinitive.com/country/CH',t('Global Exploits meldete einen Zugriff auf Kundendaten im Energy Club Shop.','Global Exploits reported access to customer data in the Energy Club shop.')],
 ['2026-12-19','Rolex','https://www.blick.ch/wirtschaft/hackerangriff-auf-rolex-kunden-erhalten-warnmail-wegen-datenleck/3zvq3j6',t('Rolex bestätigte Blick einen Datenvorfall. Namen und E-Mail-Adressen waren betroffen.','Rolex confirmed a data breach to Blick involving names and email addresses.')],
 ['2026-12-18','Transa','https://www.watson.ch/schweiz/digital/357588854-auch-transa-gehackt-moeglicherweise-sind-kundendaten-abgeflossen',t('Transa meldete laut Watson einen Angriff. Ob Kundendaten abgeflossen sind, war zum Zeitpunkt der Meldung offen.','Watson reported an attack disclosed by Transa. Customer data exposure was still under investigation.')],
 ['2026-12-18','Transports publics de la région lausannoise (tl)','https://www.it-markt.ch/news/2026-12-18/cyberangriff-trifft-lausanner-verkehrsbetriebe',t('Die Verkehrsbetriebe reagierten auf einen Cyberangriff mit Einschränkungen bei digitalen Diensten.','The transport operator restricted digital services following a cyberattack.')],
 ['2026-12-16','Feldschlösschen','https://www.it-markt.ch/news/2026-12-16/hacker-erbeuten-daten-von-4850-feldschloesschen-geschaeftskunden',t('Laut IT-Markt betraf der Datenabfluss über das Bestellportal Geschäftskunden.','IT-Markt reported a data leak affecting business customers of the ordering portal.')],
 ['2026-12-11','Bedag Informatik AG','https://www.netzwoche.ch/news/2026-12-11/cyberkriminelle-greifen-it-infrastruktur-der-bedag-an',t('Bedag nahm nach einem Angriff einzelne Anwendungen der Berner Kantonsverwaltung vom Netz.','Bedag took selected applications used by the Canton of Bern offline after an attack.')],
 ['2026-12-11','Läderach','https://www.netzwoche.ch/news/2026-12-11/chocolatier-laederach-meldet-abfluss-von-kundendaten',t('Die Netzwoche berichtet über den Abfluss von Kundendaten bei zwei Webangeboten.','Netzwoche reported a customer data leak involving two websites.')],

 ['2026-12-17','Galliker','https://www.inside-it.ch/cyberangriff-trifft-galliker-20261216',t('Laut Galliker war der Vorfall kein Ransomware-Angriff. Der Betrieb normalisierte sich weitgehend.','Galliker said the incident did not involve ransomware. Operations largely returned to normal.')],
 ['2026-11-26','Planzer','https://www.inside-it.ch/planzer-meldet-datendiebstahl-20261126',t('Der Logistiker meldete den Diebstahl von Daten zu Transportaufträgen.','The logistics company reported the theft of shipment information.')],
 ['2026-12-17','Universität Basel','https://www.unibas.ch/de/Aktuell/Update.html',t('Angriff auf das Forschungsportal Universe. Täterschaft laut Mitteilung vom 18.12. unbekannt.','Attack on the Universe research portal. Perpetrator unknown in the 18 Dec notice.')],
['2026-12-14','SWICA','https://www.swica.ch/de/ueber-swica/ueber-uns/news-medien/news/information-it-vorfall',t('Laut SWICA blieben Kundendaten und Kernsysteme vom IT-Vorfall unberührt.','SWICA reported that customer data and core systems were unaffected.')],
['2026-12-11','Die Mobiliar','https://www.mobiliar.ch/ueber-uns/medien/medienmitteilung/mobiliar-schraenkt-nach-cyberangriff-digitale-kundendienste-ein',t('Die Mobiliar meldete unbefugte Zugriffe und schränkte digitale Kundendienste ein.','The insurer reported unauthorised access and restricted digital customer services.')],
 ['2026-12-14','Abacus Research AG','https://www.abacus.ch/cyberangriff',t('Abacus meldete einen Ransomware-Angriff. Die Verschlüsselung der Server konnte verhindert werden.','Abacus reported a ransomware attack. Server encryption was prevented.')]]
 const fresh=press&&Date.now()/1000-press.asof<86400
 const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'})
 const profileNews=[]
 for(const [when,n,url,note,media] of [
 ['2026-12-10','Nestlé','https://therecord.media/nestle-data-breach-two-groups-claim-hack',t('Berichterstattung zur Stellungnahme von Nestlé.','Coverage of the company statement.'),'The Record'],
 ['2026-12-18','Digitec Galaxus AG','https://www.srf.ch/news/wirtschaft/cyberangriffe-und-datenlecks-erneuter-datendiebstahl-bei-galaxus-servicepartner',t('SRF berichtet über den betroffenen Servicepartner.','SRF reports on the service provider.'),'SRF'],
 ['2026-11-26','Planzer','https://www.ictjournal.ch/news/2026-11-26/des-cybercriminels-derobent-des-donnees-de-planzer',t('Französischsprachige Berichterstattung zum Datendiebstahl.','French-language coverage of the reported theft.'),'ICTjournal']
 ])if(Date.parse(when+'T12:00Z')/1000>cut26())profileNews.push([when,n,url,note,media])
 const grouped=new Map()
 for(const entry of news){
  const [when,name,url,note]=entry
  const key=when+'|'+name.toLowerCase().replace(/\s+/g,' ').trim()
  const prev=grouped.get(key)
  const official=!url.includes('watch.effinitive.com')&&!/^https:\/\/www\.(inside-it|netzwoche|it-markt|blick|watson)\.ch\//.test(url)
  if(!prev||official)grouped.set(key,entry)
 }
 for(const [when,name,url,note] of grouped.values()){
  const ts=Date.parse(when+'T12:00:00Z')/1000
  if(when>day||ts<cut26())continue
  const media=({'watch.effinitive.com':'Global Exploits','www.blick.ch':'Blick','www.watson.ch':'Watson','www.inside-it.ch':'inside-it.ch','www.netzwoche.ch':'Netzwoche','www.it-markt.ch':'IT-Markt'})[new URL(url).hostname]
  profileNews.push([when,name,url,note,media])

 }
 collectProfiles(firms,candidates,profileNews,fresh)
}
const focus=[["0","Universitätsspital Basel","unispital-basel.ch","BS","universitaetsspital-basel,usb-basel"],["0","Universitätsspital Zürich","usz.ch","ZH","universitaetsspital-zuerich,unispital-zuerich"],["0","Inselspital Bern","insel.ch","BE","inselspital,insel-gruppe"],["0","Kantonsspital Aarau","ksa.ch","AG","kantonsspital-aarau"],["0","Kantonsspital Baden","ksb.ch","AG","kantonsspital-baden"],["0","Kantonsspital Winterthur","ksw.ch","ZH","kantonsspital-winterthur"],["0","Luzerner Kantonsspital","luks.ch","LU","luzerner-kantonsspital"],["0","Kantonsspital Graubünden","ksgr.ch","GR","kantonsspital-graubuenden"],["0","Hôpitaux universitaires de Genève","hug.ch","GE","hopitaux-universitaires-de-geneve"],["0","CHUV","chuv.ch","VD","chuv"],["0","Ente Ospedaliero Cantonale","eoc.ch","TI","ente-ospedaliero-cantonale"],["0","Hôpital du Valais","hopitalduvalais.ch","VS","hopital-du-valais,spital-wallis"],["0","Hirslanden","hirslanden.ch","","hirslanden"],["0","Spital Thurgau","stgag.ch","TG","spital-thurgau"],["0","Solothurner Spitäler","solothurnerspitaeler.ch","SO","solothurner-spitaeler"],["1","Swissgrid","swissgrid.ch","AG","swissgrid"],["1","BKW","bkw.ch","BE","bkw"],["1","Alpiq","alpiq.com","VD","alpiq"],["1","Repower","repower.com","GR","repower-ag"],["1","Energie Wasser Bern","ewb.ch","BE","energie-wasser-bern"],["1","Elektrizitätswerke des Kantons Zürich","ekz.ch","ZH","elektrizitaetswerke-des-kantons-zuerich"],["1","ewz","ewz.ch","ZH","elektrizitaetswerk-der-stadt-zuerich"],["1","Romande Energie","romande-energie.ch","VD","romande-energie"],["1","Groupe E","groupe-e.ch","FR","groupe-e"],["1","Azienda Elettrica Ticinese","aet.ch","TI","azienda-elettrica-ticinese"],["1","IWB","iwb.ch","BS","industrielle-werke-basel"],["2","ABB","abb.com","ZH","abb-schweiz,abb-gruppe"],["2","Schindler Group","schindler.com","LU","schindler-gruppe,schindler-group"],["2","Georg Fischer","georgfischer.com","SH","georg-fischer"],["2","Bühler Group","buhlergroup.com","SG","buehler-group,buehler-gruppe"],["2","Sulzer","sulzer.com","ZH","sulzer-ag"],["2","Stadler Rail","stadlerrail.com","TG","stadler-rail"],["2","Geberit","geberit.com","SG","geberit"],["2","Bucher Industries","bucherindustries.com","ZH","bucher-industries"],["2","Rieter","rieter.com","ZH","rieter-holding"],["2","RUAG","ruag.ch","","ruag"],["3","Sika","sika.com","ZG","sika-ag"],["3","Clariant","clariant.com","BL","clariant"],["3","EMS-Chemie","ems-group.com","GR","ems-chemie"],["3","Givaudan","givaudan.com","GE","givaudan"],["3","Lonza","lonza.com","BS","lonza"],["3","Bachem","bachem.com","BL","bachem"],["3","Dottikon ES","dottikon.com","AG","dottikon-es"],["4","Zürcher Kantonalbank","zkb.ch","ZH","zuercher-kantonalbank"],["4","Raiffeisen Schweiz","raiffeisen.ch","SG","raiffeisen-schweiz,raiffeisen-suisse"],["4","PostFinance","postfinance.ch","BE","postfinance"],["4","Basler Kantonalbank","bkb.ch","BS","basler-kantonalbank"],["4","Basellandschaftliche Kantonalbank","blkb.ch","BL","basellandschaftliche-kantonalbank,blkb"],["4","Berner Kantonalbank","bekb.ch","BE","berner-kantonalbank"],["4","Luzerner Kantonalbank","lukb.ch","LU","luzerner-kantonalbank"],["4","Banque Cantonale Vaudoise","bcv.ch","VD","banque-cantonale-vaudoise"],["4","Banque Cantonale de Genève","bcge.ch","GE","banque-cantonale-de-geneve"],["4","Banca dello Stato del Cantone Ticino","bancastato.ch","TI","bancastato"],["4","Julius Bär","juliusbaer.com","ZH","julius-baer,julius-bar"],["4","Vontobel","vontobel.com","ZH","vontobel"],["4","Pictet","pictet.com","GE","banque-pictet"],["4","Lombard Odier","lombardodier.com","GE","lombard-odier"],["4","Swissquote","swissquote.com","VD","swissquote"],["4","Migros Bank","migrosbank.ch","ZH","migros-bank,banque-migros"]]
const industries=[['Spitäler','Hospitals'],['Stromversorgung','Electricity'],['Industrie','Industry'],['Chemie','Chemicals'],['Banken','Banking']]
for(const [,name,domain,ct] of focus){
 swissDirectory.set(domain,[name,ct?'CH · '+ct:'CH','https://'+domain+'/'])
 aliasesById[domain]=domain
}
aliasesById['jm-contactless.ch']='jm-contactless.ch jmco.ch kestuboua app.kestuboua.ch'
const branch=[
 ['Vorsorge','Pensions',/^(Bernische Pensionskasse|BLVK|PUBLICA|Pensionskasse Spital Netz Bern)/],
 ['Banken','Banking',/^(UBS$|Maerki Baumann|Selvi & Cie)/],
 ['Versicherungen','Insurance',/^(SWICA$|Die Mobiliar|Zurich Schweiz)/],
 ['Stromversorgung','Electricity',/^Axpo$/],
 ['Finanzen & Versicherungen','Finance & insurance',/^(UBS$|Maerki Baumann|Die Mobiliar|SWICA$|Selvi & Cie|PostFinance|Raiffeisen Schweiz|Zurich Schweiz|Zürcher Kantonalbank)/],
 ['Gesundheit & Pharma','Healthcare & pharma',/^(F\. Hoffmann|Novartis|SK-AESTHETICS|Inselspital)|spital\b|Hôpitaux/],
 ['Bildung & Forschung','Education & research',/^(CsBe|Universit|ETH Zürich|EPFL)/],
 ['Technologie & IT','Technology & IT',/^(PK Softech AG|web updates|aleno AG|JM Contactless|MyBat$|Bedag |Abacus |Swisscom)/],
 ['Staat & Verwaltung','Public sector',/^(Baudirektion |Kanton |Stadt |Schweizerische? Bundesverwaltung|Repubblica e Cantone|État de |Ville de )/],
 ['Verkehr & Logistik','Transport & logistics',/^(Transports publics|Planzer|Galliker|SWISS$|SBB$|Schweizerische Post)/],
 ['Handel & Konsum','Retail & consumer goods',/^(Dureco AG|Digitec |BODUM|Transa$|Mammut$|Haus Gübelin|Rolex$|Migros$|Coop Schweiz|FZR Fahrzeug|Sportagon GmbH)/],
 ['Bau & Handwerk','Construction & trades',/^(Elektro Ruppen|RBM Electricité|Zogg AG|Bringhen Group|Markus Knappe)/],
 ['Lebensmittel & Gastronomie','Food & hospitality',/^(Rolf Maier & Co AG|Nestlé$|Feldschlösschen|Bio-Senf|Läderach|Waldgasthaus)/],
 ['Beratung','Consulting',/^BTEE SA$/],
 ['Energie','Energy',/^(AGROLA|Axpo$|Transocean Ltd)/],
 ['Sport & Kultur','Sports & culture',/^(FIFA$|Zoo Zürich$)/],
 ['Druck & Medien','Printing & media',/^(Druckerei Bloch AG|SRG SSR|SRF$)/]]
function industry(n){const item=focus.find(x=>x[1]===n);if(item)return industries[item[0]][de()?0:1];const row=branch.find(x=>x[2].test(n));return row?row[de()?0:1]:t('Nicht zugeordnet','Unassigned')}
const coords={ZH:[483,-30],BE:[317,142],LU:[386,68],UR:[484,153],SZ:[504,69],GL:[553,88],ZG:[457,39],FR:[203,159],SO:[290,22],BS:[295,-66],BL:[310,-34],SH:[471,-101],SG:[587,28],GR:[661,180],AG:[380,-17],TG:[557,-58],TI:[500,276],VD:[124,190],VS:[310,286],NE:[143,80],GE:[31,278],JU:[217,-6]}
const names={ZH:'Zürich',BE:'Bern',LU:'Luzern',UR:'Uri',SZ:'Schwyz',OW:'Obwalden',NW:'Nidwalden',GL:'Glarus',ZG:'Zug',FR:'Fribourg',SO:'Solothurn',BS:'Basel-Stadt',BL:'Basel-Landschaft',SH:'Schaffhausen',AR:'Appenzell Ausserrhoden',AI:'Appenzell Innerrhoden',SG:'St. Gallen',GR:'Graubünden',AG:'Aargau',TG:'Thurgau',TI:'Ticino',VD:'Vaud',VS:'Valais',NE:'Neuchâtel',GE:'Genève',JU:'Jura'}
const $=id=>document.getElementById(id)
const mapPage=!!$('archive'),filters={q:'',sector:'',ct:'',status:'',group:'',days:'30'}
let all=[],shown=12
if(mapPage)document.documentElement.lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'de'
const statuses=()=>({reviewed:t('Kein Abflusshinweis','No evidence of data loss'),supplier:t('Bestätigt über Dienstleister','Confirmed via provider'),risk:t('Dienstleisterrisiko','Supplier risk'),deny:t('Direktangriff dementiert','Direct attack denied'),confirmed:t('Vorfall bestätigt','Incident confirmed'),media:t('Medienbericht','Media report'),hint:t('Medienhinweis','Press match'),claim:t('Unbestätigt','Unverified')})
function options(items,value){return items.map(([k,l])=>'<option value="'+esc(k)+'"'+(value===k?' selected':'')+'>'+esc(l)+'</option>').join('')}
function select(id,label,items){return '<label>'+label+'<select id="sf-'+id+'">'+options([['',t('Alle','All')],...items],filters[id])+'</select></label>'}
const distinct=values=>[...new Set(values)].sort((a,b)=>a.localeCompare(b)).map(a=>[a,a])
function sources(){
 const ext=(name,url)=>'<a rel="noreferrer" href="'+esc(url)+'">'+esc(name)+' ↗</a>'
 const feed=press?.sources||[],up=press?.feeds||[]
 return '<details class="swSources"><summary>'+t('Quellen & Methode','Sources & methodology')+' · '+up.length+'/'+feed.length+' '+t('Medienfeeds beim letzten Abruf erreichbar','media feeds reachable')+'</summary>'+coverage26()+'<p>'+t('Alle vier Stunden prüfen wir ausgewählte offizielle Websites und dort verlinkte Mitteilungen. Automatische Treffer benötigen zweimal dieselbe datierte Aussage. Zwei Abrufe derselben Quelle sind keine unabhängigen Belege. Nicht jede Seite ist erreichbar oder maschinenlesbar.','Every four hours we check selected official sites and linked notices. Automatic matches require the same dated statement twice. Two reads are not independent evidence. Coverage is incomplete.')+'</p><p>'+t('Bestätigte Betroffenheit über Dienstleister zählt als bestätigter Vorfall. Mögliche Risiken zählen separat. Ein Dementi kann sich auf einen direkten Angriff beschränken.','Confirmed supplier impact counts as a confirmed incident. Possible exposure is separate. A denial can refer only to a direct attack.')+'</p><h3>'+t('Medienabgleich alle vier Stunden','Media checks every four hours')+'</h3><p>'+feed.map(h=>ext((up.includes(h)?'':'⚠ ')+feed26(h)[0],feed26(h)[1])).join(' · ')+'</p><p>'+t('Automatische Treffer aus Artikeladressen bleiben ungeprüft. Gleiche Links zählen pro Profil einmal. Behörden- und Firmenmitteilungen werden separat eingeordnet.','Automatic article URL matches remain unverified. Identical links count once per profile. Official statements are classified separately.')+'</p><h3>'+t('Gruppenmeldungen & Firmenabgleich','Group claims & company matching')+'</h3><p>'+[ext('RansomLook · CC BY 4.0','https://www.ransomlook.io/'),ext('Ransomware.live','https://www.ransomware.live/'),ext('Zefix','https://www.zefix.ch/'),ext('UID','https://www.uid.admin.ch/'),ext('Wikidata','https://www.wikidata.org/')].join(' · ')+'</p><p>'+t('Zefix prüft Firmenangaben. UID-Suche und Wikidata dienen zur manuellen Recherche. Branchen sind redaktionell zugeordnet. Eine Gruppe kann dieselbe Organisation mehrfach nennen.','Zefix checks company details. UID lookup and Wikidata are manual references. Sectors are editorial categories. A group may name an organisation more than once.')+'</p><h3>'+t('Behörden & technische Referenzen','Authorities & technical references')+'</h3><p>'+[ext('BACS','https://www.bacs.admin.ch/de'),ext('GovCERT','https://www.bacs.admin.ch/en/govcert'),ext('SWITCH-CERT','https://www.switch.ch/de/cert'),ext('abuse.ch','https://abuse.ch/'),ext('CISA KEV','https://www.cisa.gov/known-exploited-vulnerabilities-catalog'),ext('CERT-EU','https://cert.europa.eu/')].join(' · ')+'</p></details>'
}
function show(){
 lang=document.documentElement.lang
 buildProfiles()
 if(panel)return
 const labels=statuses()
 all=[...profiles.values()].map(p=>{
 const id=[...swissDirectory].find(([,v])=>v[0]===p.name)?.[0]
 const ct=(p.place==="CH"?null:p.place)?.match(/\b([A-Z]{2})$/)?.[1]||'?'
 return {p,ct,sector:industry(p.name),keywords:fold([p.name,id||'',aliasesById[id]||'',p.name==='JM Contactless'?'kestuboua app.kestuboua.ch':p.name==='Ziegler'?'Ziegler (Schweiz) AG':'',...p.groups].join(' ')),events:[...p.events].sort((a,b)=>b[1][0]-a[1][0])}
 })
 if(mapPage){
 $('back').textContent=t('← Übersicht','← Overview');$('back').href='./?lang='+lang
 $('language').href='?lang='+t('en','de');$('language').textContent=t('EN','DE')
 $('mapTitle').textContent=t('Schweizer Kantonskarte','Swiss canton map')
 }else{
 jump.textContent=t('Organisationen suchen ↓','Find organisations ↓');jump.href='#rw-rl'
 $('threat-link').textContent=t('Karte & Archiv ↗','Map & archive ↗')
 }
 const stamp=directory?.asof||rlData?.asof
 root.innerHTML='<div class="swWrap"><div class="swTop"><span><b>✚</b> CH &nbsp; / &nbsp; '+t('LAGEBILD · ALLE 4 H','SITUATION REPORT · EVERY 4 H')+'</span><span>'+(stamp?(Date.now()/1000-stamp>18000?'⚠ ':'')+esc(dt(stamp))+' · Zürich':t('Daten fehlen','Data missing'))+'</span></div><div id="rw-rl"><div class="swFilters"><label>'+t('Organisation suchen','Find an organisation')+'<input id="sf-q" type="search" placeholder="'+t('Name, Domain oder Gruppe','Name, domain or group')+'" value="'+esc(filters.q)+'"></label>'+select('sector',t('Branche','Sector'),distinct(all.map(a=>a.sector)))+select('ct',t('Kanton','Canton'),[...Object.entries(names).sort((a,b)=>a[1].localeCompare(b[1])),['?',t('Offen','Unknown')]])+select('status',t('Quellenstatus','Source status'),Object.entries(labels))+'<label>'+t('Zeitraum','Period')+'<select id="sf-days">'+options([['1','24 h'],['7',t('7 Tage','7 days')],['30',t('30 Tage','30 days')],['year',t('12 Monate','12 months')]],filters.days)+'</select></label><button data-reset>'+t('Zurücksetzen','Reset')+'</button></div></div><div class="swBoard"><div id="swMap"></div><div id="swStats"></div></div><div id="rl-official"></div>'+sources()+'</div>'
 for(const k of Object.keys(filters)){
 const input=$('sf-'+k)
 if(input)input.oninput=()=>{filters[k]=input.value;shown=12;paint()}
 }
 paint()
}
function paint(){
 const f=filters,labels=statuses(),now=Date.now()/1000,cut=f.days==='year'?cut26():now-86400*Number(f.days)
 const list=all.filter(a=>(!f.sector||f.sector===a.sector)&&a.keywords.includes(fold(f.q))).map(a=>({...a,ev:a.events.filter(([key,e])=>e[0]>cut&&(!f.status||f.status===e[4]||f.status===e[5])&&(!f.group||key.startsWith('g:'+f.group+':')))})).filter(a=>a.ev.length).sort((a,b)=>b.ev[0][1][0]-a.ev[0][1][0])
 const rows=list.filter(a=>!f.ct||a.ct===f.ct)
 const count=(array)=>array.reduce((o,k)=>(o[k]=(o[k]||0)+1,o),Object.create(null))
 const counts=count(list.map(a=>a.ct)),peak=Math.max(1,...Object.keys(names).map(c=>counts[c]||0))
 const groups=count(rows.flatMap(a=>[...new Set(a.ev.filter(([k])=>k.startsWith('g:')).map(([k])=>k.slice(2,-11)))]))
 const sectors=count(rows.map(a=>a.sector))
 const map=geo?'<svg viewBox="-16 -142 854 575" role="group" aria-label="'+t('Organisationen pro Kanton','Organisations by canton')+'">'+Object.entries(geo).map(([c,d])=>{
 const n=counts[c]||0,label=names[c]+' · '+n
 return '<path fill-rule="evenodd" role="button" tabindex="0" aria-label="'+label+'" aria-pressed="'+(f.ct===c)+'" data-ct="'+c+'" fill="'+(n?'hsl(170 55% '+(28+47*n/peak)+'%)':'#152e43')+'" d="'+d+'"><title>'+label+'</title></path>'
 }).join('')+Object.entries(coords).map(([c,[x,y]])=>'<text x="'+x+'" y="'+y+'">'+c+'</text>').join('')+'</svg>':'<p>'+t('Karte nicht verfügbar. Bitte Kantonsfilter verwenden.','Map unavailable. Use canton selector.')+'</p>'
 $('swMap').innerHTML='<div class="swHead"><strong>'+t('Organisationen nach Kanton','Organisations by canton')+'</strong><span>'+(names[f.ct]||t('Schweiz','Switzerland'))+'</span></div>'+map+'<div class="swScale">0 <i></i> '+peak+' <span>'+t('Ohne Kanton','Unassigned')+' · '+(counts['?']||0)+'</span></div><small>'+t('Schweizer Sitz oder Bezug der Organisation, kein Angriffsort. Die Karte zeigt alle Kantone zum Vergleich.','Known base or location, not attack location. All cantons shown for comparison.')+' <a href="https://github.com/interactivethings/swiss-maps">Bundesamt für Statistik (BFS), GEOSTAT · 2021 ↗</a></small>'
 const rank=(obj,key,title)=>'<h3>'+title+'</h3>'+Object.entries(obj).sort((a,b)=>Number(a[0]===t('Nicht zugeordnet','Unassigned'))-Number(b[0]===t('Nicht zugeordnet','Unassigned'))||b[1]-a[1]).slice(0,4).map(([k,v])=>'<button data-'+key+'="'+esc(k)+'" aria-pressed="'+(f[key]===k)+'"><span>'+esc(k)+'</span><i style="--size:'+100*v/Math.max(...Object.values(obj))+'%"></i>'+v+'</button>').join('')
 const total=rows.reduce((n,a)=>n+a.ev.length,0)
 $('swStats').innerHTML='<div class="swKpi">'+[[rows.length,t('Organisationen','Organisations')],[total,t('Meldungen','Reports')],[Object.keys(groups).length,t('Gruppen','Groups')]].map(([v,l])=>'<div><b>'+v+'</b>'+l+'</div>').join('')+'</div>'+rank(sectors,'sector',t('Branchen','Sectors'))+(Object.keys(groups).length?rank(groups,'group',t('Von Gruppen genannt','Named by groups')):'')+'<p>'+t('Balken zählen Organisationen. Eine Nennung belegt keinen Angriff. Eine Bestätigung gilt nur für den beschriebenen Vorfall, nicht automatisch für die Täterschaft.','Bars count organisations. A claim is not proof. A confirmed incident does not establish who was responsible.')+'</p>'
 $('rl-official').innerHTML='<div class="swHead"><h2 aria-live="polite">'+t('Organisationen','Organisations')+' · '+rows.length+'</h2>'+(f.group?'<button data-group="'+esc(f.group)+'">'+esc(f.group)+' ×</button>':'')+'<a href="threat-map.html?lang='+lang+'#archive">'+t('Gruppenarchiv · 12 Monate','Group archive · 12 months')+' ↗</a></div>'+(!rows.length?'<p>'+t('Keine passenden Einträge.','No matches.')+'</p>':'')+rows.slice(0,shown).map(({p,sector,ct,ev})=>{
 const [ts,date,label,html,type]=ev[0][1]
 const official=ev.find(([,e])=>e[4]==='reviewed'||e[4]==='deny'||e[4]==='confirmed'||e[4]==='risk')
 const direct=official?'<a class="direct" rel="noreferrer" href="'+esc(official[0])+'">'+(official[0].includes('blick.ch/')?t('Medienquelle','Media source'):t('Originalquelle','Original source'))+' ↗</a>':''
 const claims=ev.filter(([k])=>k.startsWith('g:')).map(([k,e])=>esc(k.slice(2,-11))+' · '+esc(e[1].split(',')[0]))
 const seen=[...new Set(ev.flatMap(([,e])=>e[5]==='supplier'?['supplier']:e[5]?[e[4],e[5]]:[e[4]]))].filter(k=>k!=='hint'||ev.every(a=>a[1][4]==='hint'))
 return '<div class="swLine"><a class="swRow" href="'+esc(orgHash(p.name))+'"><span><strong>'+esc(p.name)+(p.name==='Ziegler'?t(' · Schweiz, Zuordnung offen',' · Switzerland, identity unclear'):'')+'</strong><small>'+esc(sector)+' · '+(ct==='?'?t('Kanton offen','Canton unknown'):ct)+(registerEntry(p.name)?' · Zefix':'')+'</small></span><span>'+seen.map(k=>'<em class="sw-'+k+'">'+labels[k]+'</em>').join(' ')+'<small>'+claims.join(' / ')+'</small></span><time datetime="'+new Date(ts*1000).toISOString()+'">'+esc(date)+'</time><b>↗</b></a>'+direct+'</div>'
 }).join('')+(rows.length>shown?'<button data-more>'+t('Weitere anzeigen','Show more')+' · '+(rows.length-shown)+'</button>':'')
}
root.addEventListener('click',e=>{
 const btn=e.target.closest('[data-ct],[data-group],[data-sector],[data-reset],[data-more]')
 if(!btn)return
 if('more' in btn.dataset)shown+=12
 else{
 shown=12
 if('reset' in btn.dataset)for(const k of Object.keys(filters))filters[k]=k==='days'?'30':''
 for(const k of ['ct','sector','group'])if(k in btn.dataset)filters[k]=filters[k]===btn.dataset[k]?'':btn.dataset[k]
 for(const k of Object.keys(filters))if($('sf-'+k))$('sf-'+k).value=filters[k]
 }
 const target=Object.keys(btn.dataset)[0],value=btn.dataset[target],focus=btn.matches(':focus-visible')
 paint()
 if(focus)([...root.querySelectorAll('button,path')].find(n=>n.dataset[target]===value)||$('sf-ct')).focus({preventScroll:true})
})
root.addEventListener('keydown',e=>{if(e.target.matches('path[data-ct]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}})
async function get(url){try{const r=await fetch(url,{cache:'no-store'});if(r.ok)return await r.json()}catch{}return null}
async function refresh(){
 const [a,d,p,r,s,h,g]=await Promise.all(['trio','directory','press','ransomlook','statements','profiles'].map(n=>get('./rw/'+n+'.json')).concat(panel||window.orbitSwissCantons))
 if(Array.isArray(s?.statements)&&Number.isInteger(s.asof)&&Number.isInteger(s.total)&&Number.isInteger(s.reachable))audit=s
 if(Array.isArray(h?.claims)&&Array.isArray(h?.statements))archive26=h
 data=a||data;directory=d||directory;press=p||press;rlData=r||rlData;if(!panel)geo=g||geo
 failed=!data;loaded=true
 if(!panel&&(!directory&&!rlData||[directory,rlData].every(d=>!d||Date.now()/1000-d.asof>86400))){root.textContent=t('Daten nicht verfügbar','Data unavailable');return}
 show()
}
new MutationObserver(()=>{if(lang!==document.documentElement.lang){filters.sector='';if(loaded)show()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
refresh().then(()=>{if(['#rl-official','#rw-rl','#archive','#ransomware'].includes(location.hash))document.querySelector(location.hash)?.scrollIntoView()})
setInterval(()=>{if(!document.hidden&&!root.contains(document.activeElement)&&!root.querySelector('details[open]'))refresh()},300000)
})()
