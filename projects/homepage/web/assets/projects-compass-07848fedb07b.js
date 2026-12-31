(()=>{
'use strict'
const {pages,items,photos}={"pages":[["/commissions/neural-network-lab/","Neural Network, Live 1.0","en","Train a small neural network in the browser and inspect its decision boundary, weights, activations and generalisation gap."],["/notes/the-checklist-is-not-the-control/","The checklist is not the control. · Notes & Analysis","en","Three supplier-review traps—and how to turn a yes/no answer into scoped evidence, a tested outcome and an accountable decision."],["/privacy/","Privacy & Data Processing","en","Privacy and data-processing information for Sebastien Spiess Data Observatories."],["/","Sebastien Spiess | Data Observatories & Practical Tools","en","Independent data observatories, analysis and interactive tools by Sebastien Spiess. Explore dashboards, explanatory notes and commissioned work."],["/monitor/","Disaster Monitor 2.0","en","Near-real-time global disaster intelligence from NASA EONET, NASA FIRMS and USGS with explicit source status and evidence classification."],["/monitor/methods/","Methods | Disaster Monitor 2.0","en","Methods, evidence classes, source definitions and limitations for the Global Command and Disaster Monitor."],["/nexus/","Global Conflict Nexus | Observed Conflict Intelligence","en","Scientific exploration of observed ACLED weekly Admin-1 conflict aggregates, reported fatalities, temporal change and geographic concentration."],["/nexus/methods/","Methods & Evidence | Global Conflict Nexus","en","Methods, aggregation rules, limitations and reproducibility documentation for Global Conflict Nexus."],["/hfo/","Human Futures Observatory | Population, Climate, Water & Food","en","Explore evidence-based futures for population, heat exposure, water availability and food systems with observations, projections and documented scientific sources."],["/climate/","Climate Extremes & Earth System Observatory | Global Data","en","Explore observed climate change, country heat exposure, hazard signals, ocean warming, glacier loss and assessed IPCC outlooks through 2100."],["/health/","Global Pathogen & Health Security Observatory | One Health Evidence","en","Explore official WHO outbreak intelligence with country immunization, hospital capacity and health expenditure indicators from trusted global sources."],["/health/methods/","Methods Paper | Global Pathogen & Health Security Observatory","en","Methods, provenance, limitations and reproducibility statement for the Global Pathogen and Health Security Observatory."],["/internet/","Fragile Internet Earth","en","Scientific observatory of physical internet infrastructure, measured conditions, BGP routing and disruptions."],["/internet/methods/","Methods | Fragile Internet Earth","en","Methods, evidence classes, sources, transformations and limitations for the Fragile Internet Earth observatory."],["/machine-room/","The Machine Room · AI Proliferation & Control Observatory","en","Interactive, source-linked evidence on documented AI models, a mixed security and incident corpus, data-centre electricity demand and model trends and public service status."],["/agent-governance/","Agent Governance Lab | Interactive AI Agent Security Architecture","en","Give an AI agent a job, configure its access and safeguards, replay agentic threats and export a structured architecture assessment."],["/security/","Security Policy Data Observatories","en","How to report a suspected security vulnerability affecting sebastienspiess.ch and its public data observatories."],["/collections/intelligence/","Global Intelligence Observatories","en","Explore natural hazards, conflict, internet infrastructure and cyber security using public sources and aggregated server data."],["/collections/systems/","Earth, Human & Machine Systems","en","Scientific observatories for physical climate change, human futures, global health, electricity and AI systems."],["/regions/","Regional Observatories","en","Place-based scientific observatories integrating local, national and global evidence."],["/regions/mauritius/","Mauritius Island Systems Observatory","en","Bilingual evidence dashboard for climate, water, development, property, migration, trade and infrastructure across Mauritius."],["/commissions/","Client Work & Commissions","en","Dashboards, data visualisations and data systems by Sebastien Spiess. Explore the Bristol project and discuss your own."],["/commissions/bristol-climate/","Bristol Climate & Ground Conditions | Scientific Workbench","en","Interactive Bristol and South England climate, hydrology and geological evidence workbench with explicit provenance, comparison and uncertainty."],["/about/","About Sebastien Spiess | Dashboards & Data Visualisation","en","Independent dashboards and data visualisations by Sebastien Spiess, an IT professional based in Switzerland. Explore the work or discuss a project."],["/research/","Data Observatories · Systems & Sources","en","Methods and sources for independent observatories, with links to energy, regional analysis and research tools."],["/changelog/","Changelog","en","Key additions and important data corrections across the dashboards and Notes."],["/notes/","Notes & Analysis Data Observatories","en","Evidence-led essays about data, artificial intelligence, infrastructure, climate and the limits of what visualisations can claim."],["/notes/ai-is-exploding/","AI Is Exploding. But What Exactly Is Growing? · Notes & Analysis","en","Model releases, AI incidents and data-centre electricity demand are different signals. A visual guide to measuring AI proliferation without turning uncertainty into a takeover forecast."],["/notes/maps-can-mislead/","A Map Can Mislead Without a False Number · Notes & Analysis","en","Totals, rates, class breaks, missing values and boundaries can turn the same geographic observations into incompatible stories. A practical guide to trustworthy maps."],["/agent-governance/control-lost/","Intelligence. Consciousness. Autonomy.","en","Explore AI capability, goal-directed action, autonomy, permissions, technical access and consciousness through evidence and a travel example."],["/bot-observatory/","Bot Observatory","en","Explore automated traffic on this site by category, time and country. See which requests Cloudflare blocked and how the server recorded suspicious activity."],["/collections/methods/","Methods & Tools | Research, evidence and risk","en","Explore research tools, review a supplier or AI agent, and practise checking evidence with interactive examples."],["/contact/","Contact & Project Enquiries","en","Contact Sebastien Spiess about commissioned data dashboards, data visualisation, collaboration, corrections or responsible security disclosure."],["/cyber-observatory/","Cyber Observatory","en","Compare daily CISA catalogue changes, Swiss cyber news and advisories for healthcare, finance and industry. Explore server activity separately."],["/data-licenses/2026-10-27/","Data licences and reuse conditions","en","Source-specific reuse conditions for seven observatory datasets. Version 27 October 2026; no blanket licence is applied to third-party data."],["/denkwerkstatt/","Denkwerkstatt · Annahmen prüfen","de","Fehler erkennen und besser prüfen: neun Lernaufgaben, durchgerechnete Beispiele, wissenschaftliche Quellen und ein persönliches Entscheidungsblatt."],["/energy/","Power & Energy","en","Explore electricity generation, grid demand, cross-border flows and wholesale prices in Switzerland, Germany and France. Historical data and published outlooks stay separate."],["/ic-tprm/","Third-Party Assurance","en","Understand supplier exposure, cloud dependencies and business consequences. Learn how evidence and recurring reviews support third-party assurance."],["/ic-tprm/methods/","Third-Party Assurance: Methods & Evidence","en","Learn how to assess supplier controls, interpret assurance evidence, test recovery and organise recurring reviews with practical templates."],["/ic-tprm/review/","Third-Party Assurance: Service Evidence Review","en","Review supplier controls with ten guided questions. Identify evidence gaps and download an improvement plan, scope checklist and evidence register."],["/ic-tprm/technical/","Third-Party Assurance: Technical Demonstrations","en","Constructed access, monitoring and continuity demonstrations with documented methods and limitations for third-party assurance."],["/impressum.html","Legal Notice & Privacy","en","Legal notice and privacy information for the independent data systems published by Sebastien Spiess in Switzerland."],["/machine-room/providers/","AI Provider Operations Observatory | The Machine Room","en","Official public AI-provider status, 30-day published incident evidence and a transparent synthetic telemetry laboratory within The Machine Room."],["/mobile-follow-up/de.html","Mobile Follow-up · Hausbesuche ohne Netz dokumentieren","de","Einen fiktiven Besuch offline erfassen und einen Rückruf melden. Sieben Tage im Browser oder 30 Tage mit Windows."],["/mobile-follow-up/","Mobile Follow-up · Home visits beyond mobile coverage","en","Try one fictional offline visit and request a callback when back online. Seven-day browser trial or 30-day Windows pilot."],["/notes/ai-is-exploding/de.html","KI boomt. Aber was genau wächst? · Notes & Analysen","de","Modellveröffentlichungen, Vorfallberichte und Strombedarf sind unterschiedliche Signale. Eine Einführung in die sachgerechte Einordnung des KI-Wachstums."],["/notes/cyber-risk-beyond-the-count/de.html","Die Zahl ist nicht das Risiko. · Notes & Analysis","de","Wie sich Cyberangriffe verändern, was die Zahlen wirklich sagen und wo wirksame Abwehr beginnt."],["/notes/cyber-risk-beyond-the-count/","The count is not the risk. · Notes & Analysis","en","How cyberattacks are changing, what the numbers really measure and where effective defence begins."],["/notes/intelligence-is-not-consciousness/de.html","Intelligent zu sein ist nicht dasselbe wie bewusst zu sein. · Notes & Analysen","de","Was eine KI kann, was sie tun darf und ob sie etwas empfindet, sind unterschiedliche Fragen. Eine Einführung in Fähigkeit, Autonomie und Bewusstsein."],["/notes/intelligence-is-not-consciousness/","Being intelligent is not the same as being conscious. · Notes & Analysis","en","What an AI can do, what it may do and whether it feels anything are different questions. A short guide to capability, autonomy and consciousness."],["/notes/maps-can-mislead/de.html","Eine Karte kann irreführen, ohne eine falsche Zahl zu enthalten. · Notes & Analysen","de","Wie Bezugsgrössen, Farbklassen, Datenlücken und Gebietsgrenzen die Aussage einer Karte verändern. Ein Leitfaden für vertrauenswürdige Karten."],["/notes/the-checklist-is-not-the-control/de.html","Die Checkliste ist nicht die Kontrolle. · Notes & Analysen","de","Drei Fallen bei der Lieferantenprüfung – und wie aus einer Ja-Nein-Antwort konkrete Nachweise, ein getestetes Ergebnis und eine verantwortete Entscheidung werden."],["/notes/the-loop-is-the-system/de.html","Das Modell ist nicht das System. · Notes & Analysen","de","Eine interaktive Einführung in KI-Agentenschleifen, Sicherheitsgrenzen, Berechtigungen, Überprüfung, Abbruchregeln und Wiederherstellung."],["/notes/the-loop-is-the-system/","The Model Is Not the System · Notes & Analysis","en","An interactive guide to AI agent loops, security boundaries, permissions, verification, stopping rules and recovery."],["/notes/updated-today/de.html","Heute aktualisiert. Aber wann gemessen? · Notes & Analysis","de","Ein neues Datum kann einen alten Messwert aktuell erscheinen lassen. Was müssen wir wissen, bevor wir uns auf eine Zahl verlassen?"],["/notes/updated-today/","Updated today. But when was it measured? · Notes & Analysis","en","A fresh timestamp can make an old result look current. What should a dashboard tell us before we trust the number?"],["/recherche/de/","Recherche-Kompass","de","Gute Fragen brauchen gute Quellen. Ein kostenloser Recherche-Kompass für offene Daten, Wissenschaft, Faktenprüfung und den eigenen digitalen Fussabdruck."],["/recherche/","Research Compass","en","Good questions need good sources. A free research compass for open data, science, verification and your own digital footprint."],["/redcap-studio/bausteine/","Formularwerkstatt · REDCap Studienaufbau","de","REDCap-Instrumente kombinieren, Fragen aus Excel übernehmen und Prüffälle für den Testimport erstellen. Vorlagen lokal prüfen, optional Text für externe KI freigeben."],["/redcap-studio/de.html","REDCap Formularwerkstatt","de","Erstelle ein REDCap Data Dictionary aus Bausteinen, prüfe die Codes und exportiere die CSV für einen Testimport."],["/redcap-studio/","REDCap Form Studio","en","Build a REDCap Data Dictionary from reusable questions, review codes and export a CSV for a test import."],["/regions/riehen/","Riehen verstehen · Heute und morgen","de","Riehen verstehen: Wohnumfeld, Umweltmessungen, Veränderungen und klar gekennzeichnete Zukunftsszenarien. Unabhängiges Regional-Dashboard."],["/research/glossary/","Evidence & Data Glossary","en","Normative definitions used across the Sebastien Spiess Data Observatories."],["/threat-explorer/","Threat Intelligence Explorer","en","Explore public OTX threat reports and CISA known exploited vulnerabilities with sources, timestamps and clear limitations."],["/tools/","Tools","de","Werkzeuge für Studienvorbereitung, Recherche und Datenprüfung sowie klar gekennzeichnete Prototypen."],["/commissions/evidence-court/","The Evidence Court","en"],["/commissions/signal-observatory/","Signal Observatory","en"],["/tools/klangpause/","Klangpause","de"],["/tools/#raumfenster","Raumfenster","de"],["/commissions/bristol-climate/case-study/","Bristol case study","en"]],"items":[[36,0,"Power & Energy","Strom und Energie","When does Switzerland import electricity from its neighbours?","Wann importiert die Schweiz Strom aus den Nachbarländern?","energy","Strompreis Schweiz Strommix Import power"],[33,0,"Cyber Observatory","Cyber Observatory","Check Swiss security advisories and see what this site blocked.","Lies Schweizer Sicherheitsmeldungen und prüfe, welche Anfragen diese Seite blockiert hat.","cyber","Cybersecurity Bots attacks Schutz Schweiz"],[60,1,"REDCap Form Studio","REDCap Formularwerkstatt","Turn reusable questions into a CSV for a REDCap test import.","Erstelle ein Data Dictionary aus Bausteinen und prüfe es vor dem Testimport.","form","studie template medizin daten dictionary excel PDF CSV Manuskript"],[44,1,"Mobile Follow-up","Nachsorge Mobil","Log a visit offline and flag a callback when back online. Fictional cases only.","Hausbesuche offline erfassen und Rückrufe bei Empfang melden. Nur fiktive Fälle.","field","Spital Klinik healthcare nachsorge"],[4,0,"Disaster Monitor","Naturgefahren","Explore reported earthquakes, heat detections and severe weather on a world map.","Finde gemeldete Erdbeben, Hitzesignale und Unwetter auf einer Weltkarte."],[6,0,"Global Conflict Nexus","Konflikte im Zeitverlauf","Compare reported conflicts by region and time period.","Vergleiche gemeldete Konflikte nach Region und Zeitraum."],[9,0,"Climate & Earth Systems","Klima und Erdsystem","Compare measurements of warming, ice and oceans with climate scenarios.","Vergleiche Messreihen zu Erwärmung, Eis und Ozeanen mit Klimaszenarien."],[8,0,"Human Futures","Bevölkerung und Klima","Explore how heat exposure, water and food supply could change.","Welche Folgen könnten Hitze und Wasserknappheit für den Alltag haben?"],[10,0,"One Health","One Health","Read WHO notices alongside vaccination coverage and access to care.","Vergleiche WHO-Meldungen mit Impfquoten und dem Zugang zur Versorgung."],[12,0,"Fragile Internet Earth","Internet-Infrastruktur","Explore subsea cables, landing stations and connections.","Erkunde Unterseekabel, Anlandestationen und Netzknoten."],[14,0,"The Machine Room","The Machine Room","Compare AI model releases, incident reports and electricity demand.","Vergleiche KI-Modelle, gemeldete Vorfälle und den Strombedarf von Rechenzentren."],[61,0,"Riehen","Riehen","Explore trees, groundwater and energy plans in a Swiss municipality.","Erkunde Bäume, Grundwasser und Energieplanung in Riehen."],[20,0,"Mauritius","Mauritius","Compare cyclones, rainfall and water resources across the islands.","Vergleiche Zyklone, Regen und Wasserressourcen auf den Inseln."],[22,0,"Bristol & South England","Bristol und Südengland","Check where rainfall and river records overlap and what the geology adds.","Welche Messreihen zu Regen und Abfluss passen räumlich und zeitlich zusammen?"],[57,1,"Research Compass","Recherche-Kompass","Choose a question and find original sources, datasets and archives.","Finde Originalquellen, Daten und Archive für deine Frage."],[37,1,"Third-Party Assurance","Lieferanten prüfen","Identify dependencies and missing evidence for a service you rely on.","Finde Abhängigkeiten und fehlende Nachweise bei einem IT-Dienstleister."],[15,2,"Agent Governance Lab","KI-Agenten im Test","Change permissions and compare safeguards in fictional scenarios.","Ändere Berechtigungen und vergleiche Schutzmassnahmen in einer Simulation."],[29,2,"Intelligence & Autonomy","Intelligenz und Autonomie","Explore what AI can do and what permissions change.","Erkunde, was KI kann und welche Rolle Berechtigungen spielen."],[35,2,"Denkwerkstatt","Denkwerkstatt","Test how a change in the base rate affects a warning.","Prüfe, wie die Grundhäufigkeit die Aussagekraft einer Warnung verändert."],[0,2,"Neural Network, Live","Neuronale Netze","Train a small network and test it on samples it has never seen.","Trainiere ein kleines Netz und prüfe es mit neuen Beispielen."],[65,2,"The Evidence Court","The Evidence Court","Break a claim into parts and see how well each one is supported.","Zerlege eine Behauptung und prüfe, wie gut jeder Teil belegt ist."],[66,2,"Signal Observatory","Signal Observatory","Compare recorded earthquakes with earlier weeks. Check historical thresholds.","Vergleiche Erdbeben mit früheren Wochen. Prüfe historische Schwellenwerte."],[67,2,"Klangpause","Klangpause","Compare sounds and record your own impressions.","Vergleiche Klänge und halte deine Eindrücke fest."],[68,2,"Raumfenster","Raumfenster","An early XREAL prototype. Image output is still being tested.","Ein früher XREAL-Prototyp. Die Bildausgabe wird noch erprobt."]],"photos":{"4":"/assets/project-art/post-06-global-command-monitor.webp","6":"/assets/project-art/post-07-global-conflict-nexus.webp","12":"/assets/project-art/post-03-fragile-internet-earth.webp","9":"/assets/project-art/post-04-climate-planetary-change.webp","8":"/assets/project-art/post-08-humanity-futures.webp","14":"/assets/project-art/post-02-machine-room.webp","10":"/assets/project-art/post-09-global-health-security.webp","22":"/assets/project-art/post-10-bristol-climate.webp","20":"/assets/project-art/post-05-mauritius-observatory.webp","61":"/regions/riehen/riehen-cover.webp","33":"/assets/project-art/post-11-cyber-observatory.2e0a6a6f8a.jpg","36":"/assets/project-art/power-energy-v1.png","37":"/ic-tprm/third-party-assurance-poster-v2.jpg","29":"/assets/project-art/intelligence-dimensions-v2.webp"}}
const illustrations=[
'<g stroke-width="1.4"><path d="m28 76 12-44L46 8l7 24 12 44m-28-40L14 41l32-18 32 18-23-5M45 10 22 26h48L45 10m-23 17v8m48-8v8M14 41v9m64-9v9m-42-7 23 15-30 16m27-31L33 58l31 16M24 76h46"/><path opacity=".4" d="M3 46Q9 55 14 50M78 50q5 5 12-4M6 68q14 2 26-13M60 55q14 15 29 13"/></g>',
'<circle cx="46" cy="46" r="36" stroke-dasharray="2 4"/><circle cx="46" cy="46" r="26" opacity=".55"/><circle cx="46" cy="46" r="14" opacity=".7"/><path d="M46 3v13M46 76v13M3 46h13M76 46h13M46 46 74 19"/><path d="M46 46 74 19a39 39 0 0 1 11 27Z" fill="currentColor" stroke="none" opacity=".14"/><g fill="currentColor"><circle cx="34" cy="36" r="2.4"/><circle cx="60" cy="64" r="2"/><circle cx="64" cy="28" r="2.7"/></g>',
'<rect x="20" y="11" width="48" height="64" rx="4"/><path d="M28 80h40a6 6 0 0 0 6-6V18M31 24h26M31 31h11M31 43l3 3 6-7M45 43h12M31 57l3 3 6-7M45 57h12"/><circle cx="66" cy="69" r="13" fill="#102427"/><path d="m60 69 4 4 8-9"/>',
'<path d="m7 61 25-8 29 9 24-8v17l-24 8-29-8-25 8zM32 53v18M61 62v17" opacity=".55"/><path d="M21 52C15 45 6 37 9 29a13 13 0 0 1 25 1c1 6-5 13-13 22ZM66 41C60 33 52 25 54 17a13 13 0 0 1 25 3c0 6-5 12-13 21Z"/><circle cx="21" cy="32" r="4"/><path d="M60 20a6 6 0 1 1 12 0a6 6 0 1 1-12 0M21 56q2 8 14 3t14-14q3-11 15-2" stroke-dasharray="3 4"/>'];

const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const base='',pairs={60:59,44:43,57:56,27:45,28:50,1:51,47:46,49:48,53:52,55:54}
pages.push(['/orbit/','ORBIT · Living Earth','en'])
items.push([70,2,'ORBIT · Living Earth','ORBIT · Living Earth','Explore 24 hours of earthquakes, heat detections and the ISS.','Erkunde Erdbeben, Wärmesignale und die ISS im Verlauf von 24 Stunden.'])
photos[70]='/assets/project-art/profile-data-observatories.webp'
pages.push(["/hologram/", "Lorenz / Hologram", "en", "Rotate the cloud of light. Blue and amber trace two paths through the same system."]);
items.push([71, 3, "Lorenz / Hologram", "Lorenz / Hologramm", "Rotate the cloud of light. Blue and amber trace two paths through the same system.", "Drehe die Lichtwolke. Blau und Bernstein zeigen, wie zwei Bahnen durch denselben Raum verlaufen."]);
photos[71]="/assets/lab-hologram-19828e31a75b.jpg";
pages.push(["/faden/", "Silk flight", "en", "A seam opens in the silk. As the last threads give way, a robot begins to dance."]);items.push([72, 3, "Silk flight", "Seidenflug", "A seam opens in the silk. As the last threads give way, a robot begins to dance.", "Ein Riss wandert durch die Seide. Zwischen den letzten Fäden beginnt ein Roboter zu tanzen."]);photos[72]="/orbit-studio/covers/faden.webp";
pages.push(["/unwatched/", "Unwatched", "en", "A sculpture that only opens when you back away."]);items.push([73, 3, "Unwatched", "Unwatched", "A sculpture that only opens when you back away.", "Eine Skulptur, die sich erst öffnet, wenn du dich zurückziehst."]);photos[73]="/orbit-studio/covers/unwatched.webp";
pages.push(['','','en','']);


pages.push(["/forest/", "Understory", "en", "Follow the path on your own or start a guided walk. Drag to look up into the treetops."]);
items.push([75, 3, "Understory", "Understory", "Follow the path on your own or start a guided walk. Drag to look up into the treetops.", "Erkunde den Wald selbst oder starte den Spaziergang. Ziehe am Bild, um in die Baumkronen zu schauen."]);
photos[75]="/assets/lab-forest-5549f9aa77df.jpg";
for(const [id,en,de] of [
[35,'Change how often an event occurs. How much can you trust a warning now?','Verändere, wie häufig ein Ereignis eintritt. Wie verlässlich ist eine Warnung dann noch?'],
[67,'Listen to two sounds and compare how they affect your concentration.','Höre zwei Klänge und vergleiche, wie gut du dich dabei konzentrieren kannst.'],
[68,'Try offline scenes on XREAL glasses. This prototype still has display issues.','Teste räumliche Szenen mit einer XREAL-Brille. Beim Prototyp kann die Bildausgabe noch ausfallen.']]){
 const r=items.find(a=>a[0]===id);if(r){r[4]=en;r[5]=de}
}
pages.push(["/zero-g-glass-museum/", "Zero-G Glass Museum", "en", "Hold still to align seven layers of glass. Engrave them with a local file that stays in your browser. XREAL One Pro \u00b7 2 Half-SBS / 3 Full-SBS."]);
items.push([76, 3, "Zero-G Glass Museum", "Zero-G Glass Museum", "Hold still to align seven layers of glass. Engrave them with a local file that stays in your browser. XREAL One Pro \u00b7 2 Half-SBS / 3 Full-SBS.", "Sieben Glasscheiben richten sich in Ruhe aus. Eine eigene Datei pr\u00e4gt die Gravur direkt im Browser. XREAL One Pro \u00b7 2 Half-SBS / 3 Full-SBS."]);
photos[76]="/assets/lab-zero-g-glass-museum-38ac67305f8b.jpg";
pages.push(["/sog/", "Free fall", "en", "Dive into a funnel of light. What makes it feel deep?"]);items.push([77, 3, "Free fall", "Freier Fall", "Dive into a funnel of light. What makes it feel deep?", "Gleite durch einen Trichter aus Licht. Was lässt die Tiefe spürbar werden?"]);photos[77]="/orbit-studio/covers/sog.webp";
pages.push(['','','en','']);
pages.push(["/letztes-licht/", "Last Light", "en", "Fly through a supernova, then explore nine Chandra images and the 3D reconstruction of Cassiopeia A. XREAL One Pro \u00b7 2 Half-SBS / 3 Full-SBS."]);
items.push([79, 3, "Last Light", "Letztes Licht", "Fly through a supernova, then explore nine Chandra images and the 3D reconstruction of Cassiopeia A. XREAL One Pro \u00b7 2 Half-SBS / 3 Full-SBS.", "Fliege durch eine Supernova und erkunde Cassiopeia A auf neun Chandra-Aufnahmen und im 3D-Modell. XREAL One Pro \u00b7 2 Half-SBS / 3 Full-SBS."]);
photos[79]="/assets/lab-letztes-licht-4f0de92d9cd3.jpg";
pages.push(["/hochwasser/", "High Water", "en", "Restore emergency power and reach the beacon before the flood. Three minutes to cross an abandoned tidal station. XREAL One Pro \u00b7 2 Half-SBS \u00b7 1 Mono."]);
items.push([80, 3, "High Water", "Hochwasser", "Restore emergency power and reach the beacon before the flood. Three minutes to cross an abandoned tidal station. XREAL One Pro \u00b7 2 Half-SBS \u00b7 1 Mono.", "Starte den Notstrom und erreiche das Leuchtfeuer vor der Flut. Ein begehbares Gezeitenkraftwerk mit drei Minuten Zeit. XREAL One Pro \u00b7 2 Half-SBS \u00b7 1 Mono."]);
photos[80]="/hochwasser/island.jpg";
pages.push(["/orbit-spatial-lab/","ORBIT Spatial Lab","en","Lung research"]);
items.push([81,3,"ORBIT Spatial Lab","ORBIT Spatial Lab","Compare breathing curves across visits and explore example CT scans. A research prototype for the XREAL Beam Pro.","Vergleiche Atemkurven \u00fcber mehrere Visiten und erkunde CT-Beispiele. Ein Forschungsprototyp f\u00fcr den XREAL Beam Pro."]);
photos[81]="/orbit-spatial-lab/Verlauf.png";
pages.push(["/phantom/", "PHANTOM · Live 360°", "en", "Turn your live portrait or control the bust with your expressions. Your camera image stays on your device. XREAL One Pro · Half-SBS."]);
items.push([82, 3, "PHANTOM · Live 360°", "PHANTOM · Live 360°", "Turn your live portrait or control the bust with your expressions. Your camera image stays on your device. XREAL One Pro · Half-SBS.", "Drehe dein Live-Porträt oder steuere die Büste mit deiner Mimik. Dein Kamerabild bleibt auf deinem Gerät. XREAL One Pro · Half-SBS."]);
photos[82]="/xreal/media/phantom2.webp";

pages[83]=["/aether/", "AETHER", "en", "Hear wind on Mars, send a picture as sound or sculpt a recording."];items.push([83, 3, "AETHER", "AETHER", "Hear wind on Mars, send a picture as sound or sculpt a recording.", "Höre den Marswind, sende ein Bild als Tonfolge oder forme aus Klang eine Skulptur."]);photos[83]="/aether/cover.webp";
pages[84]=["/druck/", "Counterpressure", "en", "Hold the gold dot. A hand reaches for your fingertip from the other side."];items.push([84, 3, "Counterpressure", "Gegendruck", "Hold the gold dot. A hand reaches for your fingertip from the other side.", "Halte den goldenen Punkt gedrückt. Eine Hand legt sich von der anderen Seite an deine Fingerspitze."]);photos[84]="/orbit-studio/covers/druck.webp";
pages[85]=["/riehen-2200/", "Riehen 2100", "en", "Riehen in 53 imagined scenes. Short film and gallery."];items.push([85, 3, "Riehen 2100", "Riehen 2100", "Riehen in 53 imagined scenes. Short film and gallery.", "Riehen in 53 Zukunftsbildern. Kurzfilm und Galerie."]);photos[85]="/riehen-2200/bilder/12s.webp";
pages[86]=["/weltenbauer/", "Worldbuilder", "en", "Shape your own landscape."];items.push([86, 3, "Worldbuilder", "Weltenbauer", "Shape your own landscape.", "Gestalte eine eigene Landschaft."]);photos[86]="/xreal/media/world.webp";
pages[87]=["/silizium/", "Silicon", "en", "Follow the path from a chip into the data centre."];items.push([87, 3, "Silicon", "Silizium", "Follow the path from a chip into the data centre.", "Folge dem Weg vom Chip bis ins Rechenzentrum."]);photos[87]="/xreal/media/silicon.webp";
pages[88]=["/tools/spirometrie.html", "3D spirometry", "en", "Compare flow–volume loops across visits."];items.push([88, 3, "3D spirometry", "Spirometrie in 3D", "Compare flow–volume loops across visits.", "Vergleiche Fluss-Volumen-Kurven aus mehreren Untersuchungen."]);photos[88]="/xreal/media/lung.webp";
pages[89]=["/tools/asthma-kohorte.html", "3D asthma cohorts", "en", "Explore biomarkers in a sample cohort."];items.push([89, 3, "3D asthma cohorts", "Asthma-Kohorten in 3D", "Explore biomarkers in a sample cohort.", "Erkunde Biomarker in einer Beispielkohorte."]);photos[89]="/xreal/media/cohort.webp";
pages[90]=["/rhy/", "By the Rhine", "en", "Swing above the Rhine facing Basel’s old town."];items.push([90, 3, "By the Rhine", "Am Rhein", "Swing above the Rhine facing Basel’s old town.", "Schaukle über dem Rhein mit Blick auf die Basler Altstadt."]);photos[90]="/orbit-studio/covers/rhy.webp";
pages[91]=["/pfalz/", "The guardian", "en", "A carved lion rests among the ferns. How does the light change its expression?"];items.push([91, 3, "The guardian", "Der Wächter", "A carved lion rests among the ferns. How does the light change its expression?", "Zwischen den Farnen liegt ein Löwenkopf. Wie verändert das Licht seine Züge?"]);photos[91]="/orbit-studio/covers/pfalz.webp";
pages[92]=["/bruch/", "Fault line", "en", "Rewind an impact until shards become glass again."];items.push([92, 3, "Fault line", "Bruchlinie", "Rewind an impact until shards become glass again.", "Spule den Aufprall zurück, bis aus Splittern wieder Glas wird."]);photos[92]="/orbit-studio/covers/bruch.webp";
pages[93]=["/ct/", "One point, three planes", "en", "Find the same point in three planes of a chest CT."];items.push([93, 3, "One point, three planes", "Ein Punkt, drei Schnitte", "Find the same point in three planes of a chest CT.", "Finde denselben Punkt in drei Schnittebenen eines Brustkorb-CTs."]);photos[93]="/orbit-studio/covers/ct.webp";
const tree=items.find(a=>a[0]===75)
tree[4]='Walk the same trail in daylight or as a forest drawn in light. Start a guided walk or explore freely. Mono and XREAL stereo.'
tree[5]='Wechsle unterwegs vom Naturwald zum Lichtwald. Erkunde den Pfad selbst oder starte den Spaziergang. Auch in Stereo für XREAL.'
pages[75][3]=tree[4]
const info=new Map(items.map(r=>[r[0],r]))
const icons=[1,0,3,2]
const topics=[
 [[4,6,12,33,66],'Global intelligence','Weltgeschehen','Events & networks','Ereignisse und Netze','Hazards, conflict and digital infrastructure','Naturgefahren, Konflikte und digitale Infrastruktur',17],
 [[9,14,36,10,8,70],'Systems','Systeme','Climate, energy & AI','Klima, Energie und KI','Earth, energy, health and artificial intelligence','Erde, Energie, Gesundheit und künstliche Intelligenz',18],
 [[20,61,22],'Regions','Regionen','Places in focus','Orte im Fokus','Three regions, from local water to island climate','Drei Regionen, vom Grundwasser bis zum Inselklima',19],
 [[57,81,60,44,65,37,15,29,0,83,84,68,67,35,82,76,71,73,72,75,85,86,80,79,87,77,88,89,90,91,92,93],'Methods & tools','Methoden und Tools','Research & experiments','Forschung und Experimente','Tools for research, risk assessment and learning','Werkzeuge für Studien, Risikoanalysen und Experimente',31]
]
const toolsets=[[[57,81,60,44,65,35,68],'Research tools','Studien & Recherche'],[[37,15,29,0],'AI & risk','KI und Risiko'],[[83,84,67,82,76,71,73,72,75,85,86,80,79,87,77,88,89,90,91,92,93,'orbit4','portalroom','vorticity','astart','onesecond','satelliteorbit'],'Experiments','Experimente']]
const pairsRev=Object.fromEntries(Object.entries(pairs).map(([a,b])=>[b,+a]))
const byId=Object.fromEntries(topics.flatMap((t,k)=>t[0].map(id=>[id,k])))
const short={71:'Lorenz / Hologram',4:'Disaster Monitor',6:'Conflict Nexus',12:'Fragile Internet',9:'Climate',14:'Machine Room',36:'Power & Energy',61:'Riehen',20:'Mauritius',22:'Bristol',57:'Research Compass',60:'REDCap Studio',44:'Mobile Follow-up'}
const named={4:'Disaster Monitor',6:'Global Conflict Nexus',9:'Climate & Earth Systems',14:'The Machine Room',12:'Fragile Internet Earth',20:'Mauritius',22:'Bristol & South England',8:'Human Futures',33:'Cyber Observatory',36:'Power & Energy',37:'Third-Party Assurance',44:'Mobile Follow-up',60:'REDCap Form Studio'}
const small={9:'Klima',36:'Energie',57:'Recherche-Kompass',44:'Mobile Follow-up'}
let german=location.pathname.startsWith('/de/')||params.get('lang')==='de',active=-1,subset=-1,term=''
const t=(a,b)=>german?b:a
const num=i=>String(i).padStart(2,'0')
const esc=s=>String(s).replace(/[&<>"']/g,v=>'&#'+v.charCodeAt(0)+';')
const svg=(d,cls='')=>'<svg class="'+cls+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55"><path d="'+d+'"/></svg>'
const arr=svg('M3 12h17m-7-7 7 7-7 7'),ext=svg('M5 19 19 5M6 5h13v13'),prev=svg('M21 12H4m7-7-7 7 7 7')
const ink=(i)=>'<svg class="graphic" viewBox="0 0 92 92" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+illustrations[icons[i]]+'</svg>'
const link=(id,html,cls='')=>{
 if(Array.isArray(id))return '<a class="'+cls+'" href="'+esc(id[4])+'">'+html+'</a>'
 let i=german&&pairs[id]!==undefined?pairs[id]:id, route=pages[i][0]
 if([58,33,30,63,61,0,66,70,71,4,72,73,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93].includes(i))route+='?lang='+t('en','de')
 
 if(!german&&(i===35||i===67))route+='?read=en'
 if(i===68)route=t('/collections/methods/','/tools/')+'#raumfenster'
 return '<a class="'+cls+'" href="'+esc(base+route)+'">'+html+'</a>'
}
function namedLink(id){
 const name=(german&&small[id])||short[id]||info.get(id)[2]
 return link(id,esc(name)+ext,'direct')
}
const category=k=>t(topics[k][1],topics[k][2])
const label=k=>t(topics[k][3],topics[k][4])
function homeCards(){
 $('overview-title').textContent=t('Explore by topic','Themen entdecken')
 $('clusters').innerHTML=topics.map((top,k)=>{
   const links=top[0].slice(0,2).map(namedLink);if(k===3)links[1]='<a class="direct" data-labs href="'+t('/projects/#experiments','/de/projekte/#experiments')+'" >'+t('Experiments','Experimente')+ext+'</a>'
   const browse=t('/projects/','/de/projekte/')+['#world/0','#world/1','#places','#research'][k]
   links.push('<a class="direct more" href="'+browse+'">'+[t('Hazards & security','Gefahren & Sicherheit'),t('Climate & environment','Klima & Umwelt'),t('Explore places','Orte erkunden'),t('Research & tools','Forschung & Tools')][k]+arr+'</a>')
   return '<article data-size="'+top[0].length+'" data-catalog="'+esc(top[0].map(id=>pages[id][0]).join(' '))+'" class="group tone'+k+'"><button class="choose" data-topic="'+k+'" aria-label="'+esc(category(k)+' · '+label(k)+t(' · View projects',' · Projekte ansehen'))+'">'+ink(k)+'<span class="groupcopy"><span class="eyebrow">'+num(k+1)+' / '+esc(category(k))+'</span><strong>'+esc(label(k))+'</strong></span><span class="turn">'+arr+'</span></button><div class="shortcuts">'+links.join('')+'</div></article>'
 }).join('')
}
function intro(){
 const target=document.getElementById('regular42')
 if(target)target.innerHTML='<strong>'+t('Projects','Projekte')+' · 1.0</strong>'+[70,66,0].map(id=>link(id,esc(info.get(id)[2])+' ↗','direct')).join('')
 
 document.documentElement.lang=t('en','de-CH')
 const pageUrl=location.origin+t('/','/de/')
 document.querySelector('link[rel=canonical]').href=pageUrl
 document.querySelector('meta[property="og:url"]').content=pageUrl
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===t('en','de')))
 document.querySelector('.skip').textContent=t('Skip to projects','Zu den Projekten')
 $('origin').textContent=t('Independent data systems','Unabhängige Datenprojekte')
 $('coordinates').innerHTML='<i></i>RIEHEN &nbsp; / &nbsp; '+t('SWITZERLAND','SCHWEIZ')+'<i></i>'
 $('lead').textContent=t('Explore a question. Follow the data. Check the source.','Eine Frage stellen. Daten erkunden. Quellen prüfen.')
 $('data-open').textContent=t('Explore data','Daten erkunden')
 $('visit-desc').textContent=t('Skip the film on future visits','Künftig direkt zu den Projekten')
 $('query').placeholder=t('Search projects and notes','Projekte und Artikel suchen')
 $('query').setAttribute('aria-label',t('Search projects, notes and sources','Projekte, Artikel und Quellen suchen'))
 $('submit').innerHTML=arr;$('submit').setAttribute('aria-label',t('Search','Suchen'))
 $('clear').setAttribute('aria-label',t('Clear search','Suche löschen'))
 $('contact').innerHTML=t('Contact','Kontakt')+arr
 $('nav').innerHTML='<a class="directory-open" href="'+t('/projects/','/de/projekte/')+'">'+t('Projects','Projekte')+'</a>'+'<a data-labs href="'+t('/projects/#experiments','/de/projekte/#experiments')+'" >'+t('Experiments','Experimente')+'</a><a class="xreal-home" href="'+t('/xreal/','/de/xreal/')+'">XREAL</a>'+link(21,t('Client work','Aufträge'))+link(26,t('Notes','Artikel'))+link(23,t('About','Über mich'))+link(32,t('Contact','Kontakt'),'mobile')
 $('labs-cta').href=t('/projects/#experiments','/de/projekte/#experiments');$('labs-cta').textContent=t('Experiments','Experimente')
 $('nav').setAttribute('aria-label',t('Main navigation','Hauptnavigation'))
 $('menu').textContent=t('Menu','Menü')
 $('directions').innerHTML=[[69,'Client work','Auftragsarbeit','Rainfall, rivers and geology in Bristol','Regen, Flüsse und Geologie in Bristol'],[26,'Notes & analysis','Artikel und Analysen','How to read maps and interpret evidence','Karten lesen und Belege einordnen'],[24,'Sources & methods','Quellen und Methoden','Data origins and limitations','Herkunft und Grenzen der Daten']].map(([id,a,b,c,d])=>link(id,'<strong>'+t(a,b)+ext+'</strong><span>'+t(c,d)+'</span>')).join('')
 $('signature').textContent='© Sebastien Spiess · Riehen, '+t('Switzerland','Schweiz')
 $('legal').innerHTML=[[german?64:31,'Tools','Werkzeuge'],[25,'Updates','Änderungen'],[16,'Security','Sicherheit'],[2,'Privacy','Datenschutz'],[41,'Legal','Impressum'],[32,'Contact','Kontakt']].map(([id,a,b])=>link(id,t(a,b))).join('')
}
// The original four topics are authoritative. Each project ID is listed once in its topic.
// Secondary links point to distinct views, not to additional projects.
const catalog=[
 [
  [[4],'Natural hazards','Naturgefahren','Locate earthquakes and follow events on a regional time line.','Erdbeben lokalisieren und Ereignisse im Zeitraffer verfolgen.'],
  [[6],'Conflict reports','Konfliktmeldungen','Compare weekly counts and look for gaps in reporting.','Wochenwerte und Lücken in der Berichterstattung vergleichen.'],
  [[33,12],'Digital infrastructure','Digitale Infrastruktur','Trace Swiss cyber incidents and explore international cable routes.','Schweizer Cybervorfälle prüfen und internationale Kabelverbindungen erkunden.'],
  [[66],'Signals and evidence','Signale und Belege','Check which independent sources support an observation.','Prüfen, welche unabhängigen Quellen eine Beobachtung stützen.']
 ],
 [
  [[9,36],'Climate and electricity','Klima und Strom','Compare climate pathways and see how close electricity forecasts were.','Klimaszenarien vergleichen und Stromprognosen am Messwert prüfen.'],
  [[8,10],'Population and health','Bevölkerung und Gesundheit','Explore country projections and current health reports.','Länderszenarien und aktuelle Gesundheitsmeldungen vergleichen.'],
  [[14],'Artificial intelligence','Künstliche Intelligenz','Compare models, providers and computing resources.','Modelle, Anbieter und Rechenaufwand vergleichen.'],
  [[70],'The last 24 hours','Die letzten 24 Stunden','Rotate the globe to see where the ground shook.','Den Globus drehen und Erdbeben rund um die Welt entdecken.']
 ],
 [
  [[61],'Riehen','Riehen','Tree cover, urban heat and a vision of the village in 2100.','Baumkronen, Hitzeinseln und das Ortsbild im Wandel.'],
  [[20],'Mauritius','Mauritius','Explore the coastline and trace Cyclone Belal.','Die Küste erkunden und die Zugbahn von Zyklon Belal verfolgen.'],
  [[22],'Bristol and southern England','Bristol und Südengland','Follow a local climate study from the initial question to the map.','Ein lokales Klimaprojekt von der ersten Frage bis zur Karte.']
 ],
 [
  [[81,60,44],'Clinical research','Klinische Forschung','Compare sample lung function tests and prepare study forms.','Beispielkurven der Lungenfunktion vergleichen und Studienformulare vorbereiten.'],
  [[57,65],'Sources and evidence','Quellen und Belege','Find the original source and assess what it supports.','Originalquellen finden und Aussagen anhand der Belege prüfen.'],
  [[37,15,29,0],'AI and risk','KI und Risiko','Explore neural networks, supplier checks and the limits of AI agents.','Neuronale Netze, Lieferantenprüfungen und die Grenzen von KI-Agenten erkunden.'],
  [[35,68],'Additional tools','Weitere Werkzeuge','Reflect on reasoning and explore a spatial desktop.','Den eigenen Denkweg prüfen und einen räumlichen Desktop erkunden.'],
  [[72, 73, 92, 76], "Form and motion", "Form und Bewegung", "Silk, glass and a shy sculpture", "Seide, Glas und eine scheue Skulptur"],
  [[90, 91, 75, 85], "Places and landscapes", "Orte und Landschaften", "From the banks of the Rhine to the forest", "Vom Basler Rheinufer bis in den Wald"],
  [[84, 83, 77, 67], "Sound and perception", "Klang und Wahrnehmung", "Sound, touch and depth", "Hören, berühren und Tiefe erleben"],
  [["satelliteorbit", 79, "onesecond", 86], "Earth and space", "Erde und All", "From the speed of light to orbit", "Vom Lichtweg zur Umlaufbahn"],
  [["orbit4", "vorticity", 71, "portalroom"], "Maths and physics", "Mathematik und Physik", "Geometry, chaos and flow", "Geometrie, Chaos und Strömung"],
  [[87, "astart", 82, 80], "Technology and simulation", "Technik und Simulation", "From microchips to virtual worlds", "Vom Mikrochip zur virtuellen Welt"],
  [[93, 88, 89], "Lung research", "Lungenforschung", "CT slices, flow–volume curves and cohorts", "Schnittbilder, Atemkurven und Kohorten"]
 ]
]
const titles={
 0:['Neural Network Live','Neuronale Netze'],4:['Disaster Monitor','Disaster Monitor'],6:['Conflict Nexus','Conflict Nexus'],
 8:['Human Futures','Human Futures'],9:['Climate','Klima'],12:['Fragile Internet','Fragile Internet'],
 14:['Machine Room','Machine Room'],15:['Agent Governance','Agent Governance'],20:['Island atlas','Inselatlas'],
 22:['Bristol climate','Klima in Bristol'],29:['Control Lost','Control Lost'],36:['Power & Energy','Strom und Energie'],
 37:['Supplier review','Lieferantenprüfung'],44:['Mobile Follow-up','Mobile Nachsorge'],57:['Research Compass','Recherche-Kompass'],
 60:['REDCap Studio','REDCap Studio'],61:['Local atlas','Ortsatlas'],65:['Evidence Court','Evidence Court'],
 70:['ORBIT · Living Earth','ORBIT · Living Earth'],71:['Lorenz hologram','Lorenz-Hologramm'],
 73:['Unwatched','Unwatched'],76:['Zero-G Glass Museum','Glasmuseum'],77:['Free fall','Freier Fall'],
 82:['PHANTOM','PHANTOM'],88:['3D spirometry','Spirometrie in 3D'],89:['Asthma cohorts','Asthma-Kohorten']
}
const topicTitles=[['Events & networks','Ereignisse und Netze'],['Climate, energy & AI','Klima, Energie und KI'],['Places in focus','Orte im Fokus'],['Research & experiments','Forschung und Experimente']]
const shortNames=[['World events','Weltgeschehen'],['Systems','Systeme'],['Places','Orte'],['Research','Forschung']]
const feature=[
 ['Disaster Monitor','Disaster Monitor','Where did the ground shake?','Wo hat die Erde gebebt?','Pick a region and watch events unfold. Select a dot to see what happened and when.','Wähle eine Region und starte den Zeitraffer. Ein Klick auf einen Punkt zeigt dir, was dort wann passiert ist.',4,'Open the map','Karte öffnen'],
 ['Climate scenarios','Klimaszenarien','How hot could it get?','Wie heiss könnte es werden?','Compare two emissions pathways and see how far climate models differ for a country of your choice.','Vergleiche zwei Emissionspfade und prüfe, wie stark sich die Klimamodelle für ein Land deiner Wahl unterscheiden.','ranges','Compare scenarios','Szenarien vergleichen'],
 ['Riehen · 2100','Riehen · 2100','How might Riehen change?','Wie verändert sich Riehen?','Compare aerial photographs with a vision of Riehen in 2100. The local atlas shows what we know about the village today.','Vergleiche Luftbilder mit einem möglichen Riehen im Jahr 2100. Der Ortsatlas zeigt, was heute über die Gemeinde bekannt ist.','future','Compare views','Ortsbilder vergleichen'],
 ['ORBIT Spatial Lab','ORBIT Spatial Lab','How does a breathing curve change?','Wie verändert sich eine Atemkurve?','Compare two visits using sample measurements. Select a point to see the corresponding value on the curve.','Vergleiche anhand von Beispieldaten zwei Untersuchungstermine. Wähle einen Messpunkt und finde ihn auf der Kurve wieder.','visits','Compare visits','Visiten vergleichen'],
 ['AI and risk','KI und Risiko','What can an AI agent decide?','Was darf ein KI-Agent entscheiden?','Choose a task and explore how permissions change the risks.','Wähle eine Aufgabe und untersuche, wie sich Berechtigungen auf die Risiken auswirken.',15,'Check permissions','Berechtigungen prüfen'],
 ['Last Light','Letztes Licht','What remains after a supernova?','Was bleibt nach einer Supernova?','Pause the simulation, then compare X-ray images of Cassiopeia A from the Chandra telescope.','Halte die Simulation an und vergleiche anschliessend die Röntgenaufnahmen von Cassiopeia A aus dem Chandra-Teleskop.',79,'Start the simulation','Simulation starten'],
 ['XREAL · Half-SBS','XREAL · Half-SBS','What does depth reveal?','Was macht Tiefe sichtbar?','Try these scenes on a screen or with your glasses. Save Mono or Half-SBS and your camera separation in this browser.','Teste die Szenen am Bildschirm oder mit der Brille. Speichere Mono oder Half-SBS und den Kameraabstand in diesem Browser.','profile','Set up 3D profile','3D-Profil einstellen']
]
const art=[photos[4],photos[9],'/riehen-2200/bilder/0.webp','/xreal/media/lung.webp',photos[29],'/xreal/media/nova.webp','/xreal/media/one.webp']
const routes=['global','systems','regions','tools','xreal'],sets=['research','risk','experiments']
const specials={
 orbit4:['/labor/','Four dimensions','Vier Dimensionen'],
 portalroom:['/labor/','Infinite Rooms','Raum ohne Ende'],
 vorticity:['/labor/','Vortex','Vortex'],
 astart:['/labor/','Pathfinder','Wegfinder'],
 satelliteorbit:['/labor/','Orbital Traffic','Orbital Traffic'],
 onesecond:['/labor/','One Second','One Second'],
 ranges:['/perspektiven/klima/','Compare climate models','Klimamodelle vergleichen'],
 power:['/energy/lab/','Forecast vs. actual','Prognose und Messwert'],
 future:['/riehen-2200/','Today and 2100','Heute und 2100','#atlas'],
 movie:['/riehen-2200/','Film','Film'],
 belal:['/regions/mauritius/lab/','Cyclone Belal','Zyklon Belal'],
 case:['/commissions/bristol-climate/case-study/','Case study','Fallstudie','','read'],
 visits:['/orbit-spatial-lab/lab/','Compare visits','Visitenvergleich'],
 radio:['/aether/3d/','AETHER · Radio signals','AETHER · Funksignale'],
 xray:['/letztes-licht/xray.html','X-Ray Observatory','X-Ray Observatory'],
 profile:['/xreal/','3D profile','3D-Profil','#profile']
}
const companions={9:['ranges','power'],61:['future','movie'],20:['belal'],22:['case'],81:['visits'],79:['xray'],83:['radio']}
const stereoTopics=[
 [['orbit4','portalroom','vorticity','astart','onesecond','satelliteorbit'],'New experiments','Neue Experimente','Six new interactive models in stereo.','Sechs interaktive Modelle in Stereo.'],
 [[79,'xray'],'Last Light','Letztes Licht','Supernova simulation and telescope data.','Supernova-Simulation und Teleskopdaten.'],
 [[82,76,'radio'],'Light and sound','Licht und Klang','Holograms, glass and radio signals.','Hologramme, Glas und Funksignale.'],
 [[75,86,80],'Worlds','Welten','Explore a forest, shape the terrain or visit an island.','Erkunde einen Wald, forme das Gelände oder besuche eine Insel.'],
 [[72,77,84,90,91,92],'Motion and perception','Bewegung und Wahrnehmung','Six scenes for Half-SBS.','Sechs Szenen für Half-SBS.'],
 [[87],'Technology','Technik','From silicon to a data centre.','Vom Silizium zum Rechenzentrum.'],
 [[88,89],'Research','Forschung','Explore lung function and sample data in depth.','Lungenfunktion und Beispieldaten räumlich betrachten.']
]
const caption=id=>typeof id==='string'?t(...specials[id].slice(1,3)):titles[id]?t(...titles[id]):projectName(id)
function dest(id,content,cls=''){
 if(typeof id==='number'||Array.isArray(id))return link(id,content,cls)
 const [path,,,hash='',key='lang']=specials[id]
 const scene=({orbit4:'hopf',portalroom:'aperture',vorticity:'flow',astart:'path',satelliteorbit:'traffic',onesecond:'second'})[id]
 if(scene)return '<a class="'+cls+'" href="/labor/?scene='+scene+'&amp;lang='+t('en','de')+'">'+content+'</a>'
 const url=(id==='profile'&&german?'/de':'')+path+(id==='profile'?'':'?'+key+'='+t('en','de'))+hash
 return '<a class="'+cls+'" href="'+esc(url)+'">'+content+'</a>'
}
function route(){
 const bits=location.hash.slice(1).toLowerCase().split('/')
 if(bits.slice(0,3).join('/')==='tools/experiments/xreal'){location.replace(t('/xreal/','/de/xreal/'));return}
 const aliases={data:0,intelligence:0,methods:3,labs:3}
 active=Object.hasOwn(aliases,bits[0])?aliases[bits[0]]:routes.indexOf(bits[0])
 subset=bits[0]==='labs'?2:active===3?sets.indexOf(bits[1]):-1
 term=''
 if(bits[0]==='search'&&history.state?.term)({active,subset,term}=history.state)
 $('query').value=term
}
function address(push=false){
 const url=new URL(location.href)
 url.pathname=german?'/de/':'/';url.searchParams.delete('lang')
 url.hash=term?'search':active<0?'':routes[active]+(active===3&&subset>=0?'/'+sets[subset]:'')
 const method=push&&url.href!==location.href?'pushState':'replaceState'
 history[method]({active,subset,term},'',url)
}
function jump(){
 const home=active===-1&&!term
 const target=home?document.querySelector('.choose'):$('way-title')
 target?.focus({preventScroll:true});scrollTo({top:0,left:0,behavior:'instant'})
}
function show(focus=true,push=true){
 menu(false);render();address(push)
 if(focus)jump()
}
function select(k,group=-1){
 const old=active
 term='';$('query').value='';active=k;subset=group
 show()
 if(k<0&&old>=0){
  const target=document.querySelector('.choose[data-topic="'+Math.min(3,old)+'"]')
  target?.focus({preventScroll:true})
  if(target&&target.getBoundingClientRect().bottom>innerHeight)target.scrollIntoView({block:'center'})
 }
}


const subjects={83:["Listening room", "Hörraum"],84:["XREAL · Perception", "XREAL · Wahrnehmung"],85:["Future village", "Zukunftsentwurf"],86:["Landscape", "Landschaft"],87:["Infrastructure", "Infrastruktur"],88:["Lung research", "Lungenforschung"],89:["Lung research", "Lungenforschung"],82:['Stereo · Digital echo','Stereo · Digitales Echo'],81:['Lung research · Prototype','Lungenforschung · Prototyp'],80:['Stereo · Tidal station','Stereo · Gezeitenkraftwerk'],79:['Stereo · Astrophysics','Stereo · Astrophysik'],78:['Stereo · Forest','Stereo · Lichtwald'],76:['Stereo · Glass','Stereo · Glas'],77:['Stereo · Motion','Stereo · Bewegung'],71:["Light and depth", "Licht und Tiefe"],72:["Silk", "Seide"],90:["Basel","Basel"],91:["Forest","Wald"],92:["Glass","Glas"],93:["Lung CT","Lungen-CT"],73:["Reactive sculpture", "Interaktive Skulptur"],75:["A walk in 3D", "Wald in 3D"],70:['Earth · 1.0','Erde · 1.0'],0:['Machine learning · 1.0','Maschinelles Lernen · 1.0'],66:['Earthquakes · 1.0','Erdbeben · 1.0'],
 4:['Natural hazards','Naturgefahren'],6:['Conflict reports','Konfliktmeldungen'],12:['Subsea cables','Unterseekabel'],33:['Cybersecurity','Cybersicherheit'],
 9:['Climate data','Klimadaten'],14:['Artificial intelligence','Künstliche Intelligenz'],36:['Swiss electricity','Schweizer Stromnetz'],
 10:['Public health','Öffentliche Gesundheit'],8:['Living conditions','Lebensbedingungen'],20:['Indian Ocean','Indischer Ozean'],
 61:['Switzerland','Schweiz'],22:['United Kingdom','Grossbritannien']
}
const tag=id=>subjects[id]?t(...subjects[id]):[44,60,68].includes(id)?t('Prototype','Prototyp'):[66,35,67,0,15,29,65].includes(id)?t('Experiment','Experiment'):byId[id]===3?t('Tool','Werkzeug'):category(byId[id])
const projectName=id=>named[id]||info.get(id)[german?3:2]

const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const extra={83:'aether äther funkwellen radio audio mars ghost frequency bildfunk resonance glasstimme orbital echo doppler stimme klangkunst voice',84:'hand finger gegendruck xreal sbs perception',75:'lichtwald bäume forest trees xreal sbs spaziergang',82:'kamera webcam hologramm hologram teams obs xreal beam pro stimme mikrofon voice echo sbs',81:'lung lunge spirometrie spirometry asthma atemfunktion kohorte android one pro spatial xr',72:'seide roboter kokon dance silk bewegung xreal',61:'laerm lärm geräusch noise schall bäume baumkronen baumkronenvergleich canopy tree trees baum wiese trinkwasser riehen hitze vegetation',
14:'ki künstliche intelligenz modelle ai artificial intelligence llm model ml training rechenleistung',
70:'erdbeben beben earthquake magnitude erde seismik globus usgs 24 stunden',
36:'strom stromnetz energie strompreis netzlast import schweiz power load',
4:'wärme feuer brände hochwasser naturgefahren earthquake erdbeben',
33:'cyberangriff hacker ransomware schweiz erpressung',57:'quellen recherche osint',71:'lichtpunkte chaos hologramm attractor',73:'watch tab skulptur porzellan',
9:'erwärmung klima co2 climate temperatur',10:'gesundheit who pandemie ausbruch',
0:'ki ai neuronales netz',29:'ki ai bewusstsein',15:'ki ai agenten'};
const has=(key,w)=>w.length<3?key.split(' ').includes(w):key.includes(w);
function menuNorm(s){return s.toLowerCase().replaceAll('ä','ae').replaceAll('ü','ue').replaceAll('ö','oe').replaceAll('ß','ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')}
function menuScore(r,terms){
 let label=menuNorm(r[3]),action=menuNorm(r[2]),syn=menuNorm(r[5]),cat=menuNorm(r[1]),score=0
 for(const t of terms){let v=label===t?50:label.startsWith(t)?30:action.includes(t)?22:label.includes(t)?16:syn.includes(t)?8:cat.includes(t)?3:0;if(!v)return 0;score+=v}
 if(label==='tracemobile'&&terms.length===1&&terms[0]==='trace')score+=35
 if(label.startsWith('trace')&&terms.some(t=>['betrug','phishing','smishing'].includes(t)))score+=16
 return score
}
const shortcuts=[[["0","Gefahren & Sicherheit","Erdbeben nach Tiefe und Zeit ansehen","Signal Observatory","/commissions/signal-observatory/?lang=de","nachbeben weltweit seismik signale earthquake"],["0","Gefahren & Sicherheit","Naturgefahren auf der Karte verfolgen","Disaster Monitor","/monitor/?lang=de","erdbeben vulkane katastrophen hochwasser"],["0","Gefahren & Sicherheit","Schweizer Cybervorfälle nachschlagen","Cyber Observatory","/cyber-observatory/?lang=de","betrug hacking firmen phishing cyberangriffe schweiz hacker"],["0","Gefahren & Sicherheit","Konflikte und Datenlücken vergleichen","Conflict Nexus","/nexus/?read=de","krieg krisen"],["0","Klima & Umwelt","Wetter, Flüge und Satelliten auf dem Globus","Living Earth","/orbit/?lang=de","orbit erde erdbeben flugverkehr wetterkarte"],["0","Klima & Umwelt","Klima im Zeitverlauf betrachten","Klima","/climate/?read=de","temperatur wetter"],["0","Klima & Umwelt","Klimamodelle vergleichen","Klimaperspektiven","/perspektiven/klima/?lang=de","prognosen"],["0","Klima & Umwelt","Gesundheit von Mensch, Tier und Umwelt","One Health","/health/?read=de","who krankheit"],["0","Energie & Netze","Stromverbrauch und Erzeugung vergleichen","Strom und Energie","/energy/?read=de","elektrizität netzlast solar wind Schweiz Energie Power"],["0","Energie & Netze","Wie gut war die Stromprognose?","Messwert und Prognose","/energy/lab/?lang=de","strombedarf energie"],["0","Energie & Netze","Internetkabel und Inseln entdecken","Internet Earth","/internet/?read=de","fragile internet seekabel untersee mauritius verbunden"],["0","KI & Zukunft","KI-Modelle vergleichen","Machine Room","/machine-room/?read=de","künstliche intelligenz ai modelle"],["0","KI & Zukunft","Zukunftsszenarien vergleichen","Human Futures","/hfo/?read=de","gesellschaft zukunft"],["1","Riehen & Basel","Riehen früher und heute vergleichen","Ortsatlas Riehen","/regions/riehen/?lang=de","bäume luftbilder schweiz basel baumkronen"],["1","Riehen & Basel","Film über das Dorf der Zukunft","Riehen 2100","/riehen-2200/?lang=de","basel 2200 kino dorfplatz habermatten zukunft"],["1","Riehen & Basel","Am Basler Rheinufer schaukeln","Am Rhein","/rhy/?lang=de","basel schaukel rhy xreal 3d"],["1","Inseln & Küsten","Lagunen und Klima auf Mauritius","Inselatlas Mauritius","/regions/mauritius/?read=de","maurice insel ozean"],["1","Inseln & Küsten","Den Zyklon Belal verfolgen","Mauritius","/regions/mauritius/lab/?lang=de","wirbelsturm wetter"],["1","Inseln & Küsten","Arktis und Sonnenlauf erkunden","Spitzbergen im Wandel","/regions/spitzbergen/?lang=de","svalbard arktis norwegen eis"],["1","Inseln & Küsten","Klima im Südwesten Englands","Bristol","/commissions/bristol-climate/?read=de","england britain"],["2","Sicherheit & Privatsphäre","Ziel eines SMS-Links prüfen","TRACE · Telefon","/trace/?lang=de&section=lab&lab=phone","smishing phishing betrug handy scam sms link nachricht sms-betrug handy sicherheit"],["2","Sicherheit & Privatsphäre","Eine E-Mail untersuchen","TRACE · E-Mail","/trace/?lang=de&section=mail","email mail phishing betrug eml absender"],["2","Sicherheit & Privatsphäre","Enthält mein Foto den Standort?","TRACE · Fotodaten","/trace/?lang=de&section=lab&lab=photo","foto bild gps exif jpg handy datei metadaten jpeg"],["2","Sicherheit & Privatsphäre","Handy-Berechtigungen prüfen","TRACE · Mobile","/trace/?lang=de","smartphone iphone android ios zugriff kamera privat"],["2","Sicherheit & Privatsphäre","Dateien vor dem Teilen prüfen","TRACE · Dateien","/trace/?lang=de&section=docs","office dokument pdf daten metadaten"],["2","Sicherheit & Privatsphäre","Windows und PC überprüfen","TRACE · Windows","/trace/?lang=de&section=windows","computer pc tools it-werkstatt nirsoft"],["2","Sicherheit & Privatsphäre","Schweizer Warnmeldungen ansehen","TRACE · Schweiz","/trace/?lang=de&section=ch","betrug phishing bacs ncsc"],["2","Medizin & Studien","Lunge und CT-Bilder erkunden","ORBIT Spatial Lab","/orbit-spatial-lab/?lang=de","lunge atmung herz medizin xreal beam pro"],["2","Medizin & Studien","Bewegung im Video untersuchen","ORBIT Video Lab","/orbit-spatial-lab/video/?lang=de","gang knie analyse xreal"],["2","Medizin & Studien","Zwei Untersuchungen vergleichen","ORBIT · Visitenvergleich","/orbit-spatial-lab/lab/?lang=de","lunge"],["2","Medizin & Studien","CT-Schnitte räumlich zuordnen","Ein Punkt, drei Schnitte","/ct/?lang=de","bildgebung tomografie"],["2","Medizin & Studien","Atemkurven in 3D vergleichen","Spirometrie","/tools/spirometrie.html?lang=de","lunge asthma atemtest xreal"],["2","Medizin & Studien","Asthma-Messwerte vergleichen","Asthma-Kohorten","/tools/asthma-kohorte.html?lang=de","lunge phänotyp xreal"],["2","Medizin & Studien","Studienformulare vorbereiten","REDCap Studio","/redcap-studio/de.html","formularwerkstatt dictionary"],["2","Medizin & Studien","Nachsorge mit Beispieldaten testen","Mobile Nachsorge","/mobile-follow-up/de.html","studie"],["2","Recherche & Risiko","Quellen für eine Recherche finden","Recherche-Kompass","/recherche/de/","forschung quellen"],["2","Recherche & Risiko","Aussagen mit Belegen vergleichen","Evidence Court","/commissions/evidence-court/?read=de","fakten quellen prüfen"],["2","Recherche & Risiko","Risiken bei Lieferanten bewerten","Lieferantenprüfung","/ic-tprm/?read=de","dienstleister tprm"],["2","Recherche & Risiko","KI-Agenten auf Risiken prüfen","Agent Governance","/agent-governance/?read=de","ki sicherheit"],["2","Recherche & Risiko","Kontrollverlust bei KI durchspielen","Control Lost","/agent-governance/control-lost/?read=de","agent governance"],["3","Brille & Bildschirm","Den 3D-Rundlauf starten","XREAL · Half-SBS","/xreal/tour/?lang=de&scene=sog&mode=2","xreal 3d brille tour beam pro walk rundgang sbs"],["3","Brille & Bildschirm","Brille einrichten und Filme ansehen","XREAL One Pro","/de/xreal/","beam blickraum windows sbs"],["3","Brille & Bildschirm","Alle Experimente mit Bildern ansehen","Experimentgalerie","/de/experimente/","auswahl favoriten galerie"],["3","Brille & Bildschirm","Räumliche Fenster ausprobieren","Raumfenster","/tools/#raumfenster","3d"],["3","Klang & Licht","Forschungsaufnahmen auf der Erde hören","AETHER","/aether/?lang=de","klang eisberg sound vulkane audio funk"],["3","Klang & Licht","Funksignale räumlich erkunden","AETHER · 3D","/aether/3d/?lang=de","xreal"],["3","Klang & Licht","Eine Klangwelt zum Abschalten wählen","Klangpause","/tools/klangpause/?read=de","ruhe pause entspannen"],["3","Klang & Licht","Mit Gesten einen Beat erzeugen","The Blind Rave Organism","/blind-rave/","musik trance techno"],["3","Klang & Licht","Saiten aus Licht spielen","Klangschacht","/strings/?lang=de","musik xreal"],["3","Klang & Licht","Eine Qualle ins Licht lenken","Nachtstrom","/medusa/?lang=de","xreal unter wasser"],["3","Klang & Licht","Ein Live-Hologramm erzeugen","PHANTOM","/phantom/?lang=de","kamera webcam xreal"],["3","Klang & Licht","Eine chaotische Bahn im Raum verfolgen","Lorenz-Hologramm","/hologram/?lang=de","xreal attraktor"],["3","Natur & All","Vom Stern zur Supernova","Letztes Licht","/letztes-licht/?lang=de","supernova xreal weltraum"],["3","Natur & All","Röntgenlicht erkunden","X-Ray Observatory","/letztes-licht/xray.html?lang=de","chandra xreal"],["3","Natur & All","Satelliten in ihren Umlaufbahnen","Orbital Traffic","/labor/?scene=traffic&lang=de","weltraum xreal"],["3","Natur & All","Einen Planeten gestalten","Weltenbauer","/weltenbauer/?lang=de","erde xreal"],["3","Natur & All","Durch einen Wald spazieren","Understory","/forest/?lang=de","wald xreal"],["3","Natur & All","Vor der Flut zum Leuchtturm fliehen","Hochwasser","/hochwasser/?lang=de","spiel xreal"],["3","Mathematik & Technik","Ein kleines neuronales Netz trainieren","Neuronale Netze","/commissions/neural-network-lab/?lang=de","künstliche intelligenz ki lernen"],["3","Mathematik & Technik","Die eigene Intuition testen","Denkwerkstatt","/denkwerkstatt/","statistik versuche"],["3","Mathematik & Technik","Wegsuche im Datenwürfel verfolgen","Wegfinder","/labor/?scene=path&lang=de","algorithmus xreal"],["3","Mathematik & Technik","Einen Computerchip erkunden","Silizium","/silizium/?lang=de","silicon xreal"],["3","Mathematik & Technik","Was passiert in einer Sekunde?","One Second","/labor/?scene=second&lang=de","zeit licht xreal"],["3","Mathematik & Technik","Eine Drehung in 4D sehen","Vier Dimensionen","/labor/?scene=hopf&lang=de","hopf xreal"],["3","Mathematik & Technik","Wirbel und Strömungen erzeugen","Vortex","/labor/?scene=flow&lang=de","physik xreal"],["3","Raum & Bewegung","In die Tiefe fallen","Freier Fall","/sog/?lang=de","xreal sog"],["3","Raum & Bewegung","Durch unmögliche Räume gehen","Raum ohne Ende","/labor/?scene=aperture&lang=de","xreal"],["3","Raum & Bewegung","Licht in schwebendem Glas erkunden","Zero-G Glass Museum","/zero-g-glass-museum/?lang=de","glasmuseum xreal"],["3","Raum & Bewegung","Eine Figur aus Seide befreien","Seidenflug","/faden/?lang=de","roboter xreal"],["3","Raum & Bewegung","Eine Skulptur beobachten","Unbeobachtet","/unwatched/?lang=de","unwatched xreal"],["3","Raum & Bewegung","Mit Druck eine Form verändern","Gegendruck","/druck/?lang=de","xreal"],["3","Raum & Bewegung","Einen Bruch zurückspulen","Bruchlinie","/bruch/?lang=de","xreal"],["3","Raum & Bewegung","Dem Wächter begegnen","Der Wächter","/pfalz/?lang=de","xreal"],["0","Artikel","Was sagen Fallzahlen über Cyberrisiken aus?","Artikel","/notes/cyber-risk-beyond-the-count/de.html","angriffe statistik"],["0","Artikel","Wie aktuell sind die Messwerte?","Artikel","/notes/updated-today/de.html","datum stand quellen"],["0","Artikel","Wie Karten täuschen können","Artikel","/notes/maps-can-mislead/de.html","daten"],["0","Artikel","Wie schnell wächst die KI?","Artikel","/notes/ai-is-exploding/de.html","machine room"],["2","Artikel","Intelligenz und Bewusstsein unterscheiden","Artikel","/notes/intelligence-is-not-consciousness/de.html","ki"],["2","Artikel","Was belegt eine Checkliste?","Artikel","/notes/the-checklist-is-not-the-control/de.html","prüfung risiko"],["2","Artikel","Wann muss der Mensch eingreifen?","Artikel","/notes/the-loop-is-the-system/de.html","ki kontrolle agenten"]],[["0","Hazards & security","Explore earthquakes by depth and time","Signal Observatory","/commissions/signal-observatory/?lang=en","nachbeben weltweit seismik signale earthquake Signal Observatory "],["0","Hazards & security","Track natural hazards on the map","Disaster Monitor","/monitor/?lang=en","erdbeben vulkane katastrophen hochwasser Disaster Monitor "],["0","Hazards & security","Look up Swiss cyber incidents","Cyber Observatory","/cyber-observatory/?lang=en","betrug hacking firmen phishing cyberangriffe schweiz hacker Cyber Observatory "],["0","Hazards & security","Compare conflicts and gaps in reporting","Conflict Nexus","/nexus/?read=en","krieg krisen Conflict Nexus "],["0","Climate & environment","See weather, flights and satellites on a globe","Living Earth","/orbit/?lang=en","orbit erde erdbeben flugverkehr wetterkarte Living Earth earthquake aircraft"],["0","Climate & environment","Explore climate over time","Climate","/climate/?read=en","temperatur wetter Klima "],["0","Climate & environment","Compare climate models","Climate perspectives","/perspektiven/klima/?lang=en","prognosen Klimaperspektiven "],["0","Climate & environment","Explore human, animal and environmental health","One Health","/health/?read=en","who krankheit One Health "],["0","Power & networks","Compare electricity use and generation","Power and Energy","/energy/?read=en","elektrizität netzlast solar wind Schweiz Energie Power Strom und Energie energy grid"],["0","Power & networks","How close was the power forecast?","Forecast vs actual","/energy/lab/?lang=en","strombedarf energie Messwert und Prognose "],["0","Power & networks","Discover subsea cables and island connections","Internet Earth","/internet/?read=en","fragile internet seekabel untersee mauritius verbunden Internet Earth "],["0","AI & the future","Compare AI models","Machine Room","/machine-room/?read=en","künstliche intelligenz ai modelle Machine Room "],["0","AI & the future","Compare future scenarios","Human Futures","/hfo/?read=en","gesellschaft zukunft Human Futures "],["1","Riehen & Basel","Compare Riehen then and now","Riehen atlas","/regions/riehen/?lang=en","bäume luftbilder schweiz basel baumkronen Ortsatlas Riehen "],["1","Riehen & Basel","Watch a film about the village of the future","Riehen 2100","/riehen-2200/?lang=en","basel 2200 kino dorfplatz habermatten zukunft Riehen 2100 "],["1","Riehen & Basel","Swing above the Rhine in Basel","By the Rhine","/rhy/?lang=en","basel schaukel rhy xreal 3d Am Rhein "],["1","Islands & coasts","Explore lagoons and climate in Mauritius","Mauritius atlas","/regions/mauritius/?read=en","maurice insel ozean Inselatlas Mauritius "],["1","Islands & coasts","Follow Cyclone Belal","Mauritius","/regions/mauritius/lab/?lang=en","wirbelsturm wetter Mauritius "],["1","Islands & coasts","Explore Arctic landscapes and the path of the sun","Svalbard in transition","/regions/spitzbergen/?lang=en","svalbard arktis norwegen eis Spitzbergen im Wandel "],["1","Islands & coasts","Explore the climate of south-west England","Bristol","/commissions/bristol-climate/?read=en","england britain Bristol "],["2","Security & privacy","Check where a text message link leads","TRACE · Phone","/trace/?lang=en&section=lab&lab=phone","smishing phishing betrug handy scam sms link nachricht sms-betrug handy sicherheit TRACE · Telefon scam fraud mobile"],["2","Security & privacy","Inspect an email","TRACE · Email","/trace/?lang=en&section=mail","email mail phishing betrug eml absender TRACE · E-Mail fraud phishing e-mail"],["2","Security & privacy","Does my photo reveal its location?","TRACE · Photo data","/trace/?lang=en&section=lab&lab=photo","foto bild gps exif jpg handy datei metadaten jpeg TRACE · Fotodaten images location"],["2","Security & privacy","Check phone permissions","TRACE · Mobile","/trace/?lang=en","smartphone iphone android ios zugriff kamera privat TRACE · Mobile android security"],["2","Security & privacy","Review files before sharing","TRACE · Files","/trace/?lang=en&section=docs","office dokument pdf daten metadaten TRACE · Dateien "],["2","Security & privacy","Check your Windows PC","TRACE · Windows","/trace/?lang=en&section=windows","computer pc tools it-werkstatt nirsoft TRACE · Windows "],["2","Security & privacy","Read Swiss security alerts","TRACE · Switzerland","/trace/?lang=en&section=ch","betrug phishing bacs ncsc TRACE · Schweiz "],["2","Medicine & studies","Explore lungs and CT scans","ORBIT Spatial Lab","/orbit-spatial-lab/?lang=en","lunge atmung herz medizin xreal beam pro ORBIT Spatial Lab lung medicine research"],["2","Medicine & studies","Examine movement in a video","ORBIT Video Lab","/orbit-spatial-lab/video/?lang=en","gang knie analyse xreal ORBIT Video Lab "],["2","Medicine & studies","Compare two visits","ORBIT · Visit comparison","/orbit-spatial-lab/lab/?lang=en","lunge ORBIT · Visitenvergleich lung research"],["2","Medicine & studies","Locate a point in three CT planes","One point, three slices","/ct/?lang=en","bildgebung tomografie Ein Punkt, drei Schnitte "],["2","Medicine & studies","Compare breathing curves in 3D","Spirometry","/tools/spirometrie.html?lang=en","lunge asthma atemtest xreal Spirometrie lung function"],["2","Medicine & studies","Compare asthma measurements","Asthma cohorts","/tools/asthma-kohorte.html?lang=en","lunge phänotyp xreal Asthma-Kohorten "],["2","Medicine & studies","Prepare study forms","REDCap Studio","/redcap-studio/","formularwerkstatt dictionary REDCap Studio "],["2","Medicine & studies","Try a follow-up with sample data","Mobile follow-up","/mobile-follow-up/","studie Mobile Nachsorge "],["2","Research & risk","Find sources for research","Research Compass","/recherche/","forschung quellen Recherche-Kompass "],["2","Research & risk","Compare claims with evidence","Evidence Court","/commissions/evidence-court/?read=en","fakten quellen prüfen Evidence Court "],["2","Research & risk","Assess supplier risks","Supplier review","/ic-tprm/?read=en","dienstleister tprm Lieferantenprüfung "],["2","Research & risk","Review the risks of AI agents","Agent Governance","/agent-governance/?read=en","ki sicherheit Agent Governance "],["2","Research & risk","Explore a loss of control scenario","Control Lost","/agent-governance/control-lost/?read=en","agent governance Control Lost "],["3","Glasses & screens","Start the 3D tour","XREAL · Half-SBS","/xreal/tour/?lang=en&scene=sog&mode=2","xreal 3d brille tour beam pro walk rundgang sbs XREAL · Half-SBS 3d walk stereo"],["3","Glasses & screens","Set up your glasses and watch previews","XREAL One Pro","/xreal/","beam blickraum windows sbs XREAL One Pro "],["3","Glasses & screens","Browse the illustrated experiments","Experiment gallery","/experiments/","auswahl favoriten galerie Experimentgalerie "],["3","Glasses & screens","Try spatial windows","Spatial windows","/collections/methods/#raumfenster","3d Raumfenster "],["3","Sound & light","Hear research recordings around the world","AETHER","/aether/?lang=en","klang eisberg sound vulkane audio funk AETHER "],["3","Sound & light","Explore radio signals in 3D","AETHER · 3D","/aether/3d/?lang=en","xreal AETHER · 3D "],["3","Sound & light","Choose a soundscape to unwind","Sound break","/tools/klangpause/?read=en","ruhe pause entspannen Klangpause "],["3","Sound & light","Create a beat with gestures","The Blind Rave Organism","/blind-rave/","musik trance techno The Blind Rave Organism music visualizer"],["3","Sound & light","Play strings of light","Sound shaft","/strings/?lang=en","musik xreal Klangschacht "],["3","Sound & light","Guide a jellyfish into the light","Night current","/medusa/?lang=en","xreal unter wasser Nachtstrom "],["3","Sound & light","Make a live hologram","PHANTOM","/phantom/?lang=en","kamera webcam xreal PHANTOM "],["3","Sound & light","Follow a chaotic path in 3D","Lorenz hologram","/hologram/?lang=en","xreal attraktor Lorenz-Hologramm "],["3","Nature & space","From a star to a supernova","Last Light","/letztes-licht/?lang=en","supernova xreal weltraum Letztes Licht "],["3","Nature & space","Explore X-ray light","X-Ray Observatory","/letztes-licht/xray.html?lang=en","chandra xreal X-Ray Observatory "],["3","Nature & space","Follow satellites in orbit","Orbital Traffic","/labor/?scene=traffic&lang=en","weltraum xreal Orbital Traffic "],["3","Nature & space","Shape a planet","World Builder","/weltenbauer/?lang=en","erde xreal Weltenbauer "],["3","Nature & space","Walk through a forest","Understory","/forest/?lang=en","wald xreal Understory forest"],["3","Nature & space","Escape the flood and reach the lighthouse","High Water","/hochwasser/?lang=en","spiel xreal Hochwasser "],["3","Maths & technology","Train a small neural network","Neural networks","/commissions/neural-network-lab/?lang=en","künstliche intelligenz ki lernen Neuronale Netze "],["3","Maths & technology","Test your intuition","Thinking Lab","/denkwerkstatt/?lang=en","statistik versuche Denkwerkstatt "],["3","Maths & technology","See a path through a data cube","Pathfinder","/labor/?scene=path&lang=en","algorithmus xreal Wegfinder "],["3","Maths & technology","Explore a computer chip","Silicon","/silizium/?lang=en","silicon xreal Silizium "],["3","Maths & technology","What happens in one second?","One Second","/labor/?scene=second&lang=en","zeit licht xreal One Second "],["3","Maths & technology","See a rotation in 4D","Four dimensions","/labor/?scene=hopf&lang=en","hopf xreal Vier Dimensionen "],["3","Maths & technology","Create vortices and currents","Vortex","/labor/?scene=flow&lang=en","physik xreal Vortex "],["3","Space & motion","Dive into the depths","Free Fall","/sog/?lang=en","xreal sog Freier Fall "],["3","Space & motion","Walk through impossible spaces","Infinite Rooms","/labor/?scene=aperture&lang=en","xreal Raum ohne Ende "],["3","Space & motion","Watch light pass through floating glass","Zero-G Glass Museum","/zero-g-glass-museum/?lang=en","glasmuseum xreal Zero-G Glass Museum "],["3","Space & motion","Free a figure from silk","Silk Flight","/faden/?lang=en","roboter xreal Seidenflug "],["3","Space & motion","Watch a sculpture","Unwatched","/unwatched/?lang=en","unwatched xreal Unbeobachtet "],["3","Space & motion","Change a shape with pressure","Counterpressure","/druck/?lang=en","xreal Gegendruck "],["3","Space & motion","Rewind a fracture","Fault Line","/bruch/?lang=en","xreal Bruchlinie "],["3","Space & motion","Meet the guardian","The Guardian","/pfalz/?lang=en","xreal Der Wächter "],["0","Articles","What do incident counts tell us about cyber risk?","Article","/notes/cyber-risk-beyond-the-count/","angriffe statistik Artikel "],["0","Articles","How recent are the measurements?","Article","/notes/updated-today/","datum stand quellen Artikel "],["0","Articles","How maps can mislead","Article","/notes/maps-can-mislead/","daten Artikel "],["0","Articles","How fast is AI growing?","Article","/notes/ai-is-exploding/","machine room Artikel "],["2","Articles","Intelligence and consciousness","Article","/notes/intelligence-is-not-consciousness/","ki Artikel "],["2","Articles","What does a checklist prove?","Article","/notes/the-checklist-is-not-the-control/","prüfung risiko Artikel "],["2","Articles","When should a human intervene?","Article","/notes/the-loop-is-the-system/","ki kontrolle agenten Artikel "]]]
function menuSuggestions(text){
 const tt=text.trim().split(/\s+/).map(menuNorm).filter(Boolean)
 if(!tt.length)return []
 return shortcuts[german?0:1].map(r=>[r,menuScore(r,tt)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(([r])=>[r,r[2],r[3]])
}
function combineChoices(value,legacy){
 const top=menuSuggestions(value)
 if(!top.length)return legacy
 const key=u=>{const x=new URL(u,location.origin);return x.pathname+'|'+(x.searchParams.get('scene')||'')}
 const used=new Set(top.map(r=>key(r[0][4])))
 if(menuNorm(value)==='trace')return top
 return top.concat(legacy.filter(([id])=>!used.has(key(pages[id][0]))))
}

function matches(text=term){
 const words=norm(text).split(/ +/).filter(Boolean),seen=new Set(),result=[]
 if(!words.length)return []
 for(const r of items){
   const id=r[0],key=norm([pages[id][0],...r.slice(2),extra[id]||"",...(subjects[id]||[]),category(byId[id]),caption(id)].join(' '))
   if(words.every(w=>has(key,w))){seen.add(id);result.push([id,projectName(id),tag(id)])}
 }
 for(const [index,row] of pages.entries()){if(index===74||index===78)continue;
  const id=pairsRev[index]??index
  if(seen.has(id)||id===3)continue
  if(words.every(w=>has(norm(row.join(' ')),w))){
    const target=german?(pairs[id]??id):id
    const title=pages[target][1].split(' | Sebastien')[0].split(' · Notes')[0]
    result.push([id,title,row[0].startsWith('/notes/')?t('Note','Artikel'):t('Reference','Seite')]);seen.add(id)
  }
 }
 const best=({ki:14,ai:14,erdbeben:70,earthquakes:70,larm:61,strom:36})[words.join(' ')]
 return combineChoices(text,result.sort((a,b)=>Number(b[0]===best)-Number(a[0]===best)))
}
const hints=document.createElement('div');hints.id='suggestions';hints.hidden=true;$('search').append(hints)
function hideHints(){hints.hidden=true;hints.replaceChildren()}
function suggest(){
 const value=$('query').value.trim()
 $('clear').hidden=!$('query').value
 if(!value){hideHints();return}
 const options=matches(value)
 hints.innerHTML=options.slice(0,3).map(([id,name])=>link(id,'<span>'+esc(name)+'</span>'+ext)).join('')+(options.length?'<button type="submit">'+t('Show results','Treffer anzeigen')+' ('+options.length+')'+arr+'</button>':'<p>'+t('No matches yet. Try another word.','Noch kein Treffer. Versuche ein anderes Wort.')+'</p>')
 hints.hidden=false
}
$('search').addEventListener('focusout',()=>setTimeout(()=>{if(!$('search').contains(document.activeElement))hideHints()},0))
$('query').addEventListener('focus',()=>{if(!term&&$('query').value)suggest()})
const way=$('projects'),find=$('way-query')
const wayNav=$('way-nav'),subnav=$('way-kinds'),out=$('way-results')
const button=(k,n,label,pressed)=>'<button type="button" data-'+k+'="'+n+'" aria-pressed="'+!!pressed+'">'+label+'</button>'
const chip=(id)=>dest(id,esc(caption(id))+ext,'way-link')
const getFeature=()=>active===4?6:active===3&&subset>0?3+subset:Math.max(0,active)
const tidy=x=>norm(x).split(/ +/).filter(Boolean)
function groups(){
 if(active===4)return stereoTopics
 const rows=catalog[active]
 if(active!==3||subset<0)return rows
 const ids=toolsets[subset][0]
 return rows.filter(row=>row[0].some(id=>ids.includes(id)))
}
function renderDirectory(){
 const lookup=!!term, xr=active===4
 const label=t('Discover projects','Projekte entdecken')
 $('way-title').textContent=label
 $('way-back').innerHTML=prev+t('Back to globe','Zur Weltkugel')
 $('way-clear').hidden=!term
 $('way-clear').setAttribute('aria-label',t('Clear search','Suche löschen'))
 $('way-open').textContent=t('Search','Suchen')
 find.placeholder=t('Search topics, places or projects','Thema, Ort oder Projekt suchen')
 find.setAttribute('aria-label',t('Search all projects and articles','Alle Projekte und Artikel durchsuchen'))
 if(find.value.trim()!==term)find.value=term
 wayNav.setAttribute('aria-label',t('Topics and 3D mode','Themen und 3D-Modus'))
 wayNav.innerHTML=topicTitles.map((n,i)=>button('topic',i,'<span>'+t(...n)+'</span><span>'+t(...shortNames[i])+'</span>',!lookup&&i===active)).join('')+
 button('way-xr',4,'<svg viewBox="0 0 26 20" aria-hidden="true"><path d="M2 5Q13 2 24 5L25 13Q24 18 18 16L14 12H12L8 16Q2 18 1 13Z"/></svg>'+t('With XREAL','Mit XREAL'),xr&&!lookup)
 subnav.hidden=lookup||active!==3
 subnav.setAttribute('aria-label',t('Research and experiment filters','Forschung und Experimente filtern'))
 if(!subnav.hidden)subnav.innerHTML=button('set',-1,t('All','Alle')+' · '+(topics[3][0].length+6),subset===-1)+toolsets.map((v,i)=>button('set',i,t(v[1],v[2])+' · '+v[0].length,i===subset)).join('')
 if(!subnav.hidden)subnav.insertAdjacentHTML('beforeend','<a class="wayIndex" style="display:inline-flex;min-height:44px;align-items:center;gap:9px;padding:6px 13px;color:#a7f3df;font-weight:600" href="'+t('/experiments/','/de/experimente/')+'">'+t('Experiment gallery','Experimentgalerie')+' ↗</a>')
 out.hidden=lookup;$('way-found').hidden=!lookup
 if(lookup){
  const results=matches()
  const words=tidy(term)
  const more=words.length&&!results.some(x=>Array.isArray(x[0]))?Object.keys(specials).filter(key=>words.every(w=>has(norm(specials[key].slice(0,3).join(' ')),w))):[]
  const total=more.length+results.length
  const title=t('Search results','Suchergebnisse')+' · '+total
  const result=(id,name,kind)=>dest(id,'<small>'+esc(kind)+'</small><span>'+esc(name)+'</span>'+ext,'way-hit')
  $('way-found').innerHTML='<h2>'+title+'</h2>'+(total?more.map(k=>result(k,caption(k),t('Direct link','Direktlink'))).join('')+results.map(([id,name,kind])=>result(id,name,kind)).join(''):'<p>'+t('No results. Try “climate”, “Riehen” or “radio”.','Keine Treffer. Versuche «Klima», «Riehen» oder «Funk».')+'</p>')
  $('status').textContent=title;return
 }
 $('way-found').replaceChildren()
 const pos=getFeature(),f=feature[pos],rows=groups(),count=rows.reduce((n,r)=>n+r[0].length,0)
 const groupName=xr?"XREAL":active===3&&subset>=0?t(toolsets[subset][1],toolsets[subset][2]):t(...topicTitles[active])
 const status=xr?count+t(' scenes with a 3D profile',' Szenen mit 3D-Profil'):groupName+' · '+count+t(' projects',' Projekte')
 const featureArt='/'+art[pos].replace(/^\//,'')
 const visual='<img src="'+esc(featureArt)+'" alt="" width="860" height="510" decoding="async">'
 const panel=$('way-focus')
 if(panel.dataset.type!==String(pos)){
   panel.dataset.type=String(pos)
   panel.innerHTML=visual+'<div class="way-copy"></div>'
 }
 panel.lastElementChild.innerHTML='<small>'+t(f[0],f[1])+'</small><h2>'+t(f[2],f[3])+'</h2><p>'+t(f[4],f[5])+'</p>'+dest(f[6],t(f[7],f[8])+ext,'way-action')
 $('way-count').textContent=status
 $('way-rows').innerHTML=rows.map(([ids,en,de,about,aboutDE],i)=>{
  const aux=xr?[]:ids.flatMap(v=>companions[v]||[])
  return '<article class="way-entry"><span aria-hidden="true">'+num(i+1)+'</span><div><h3>'+t(en,de)+'</h3><p>'+t(about,aboutDE)+'</p><div class="way-links">'+ids.map(id=>'<span data-project="'+id+'">'+chip(id)+'</span>').join('')+aux.map(chip).join('')+'</div></div></article>'
 }).join('')
 $('status').textContent=status
}
function render(){
 hideHints()
 const overview=active<0&&!term
 document.body.className='vC'+(overview?' overview':' browse way-active')+(term?' searching':'')
 $('overview').hidden=!overview;way.hidden=overview
 $('query').setAttribute('aria-controls','suggestions')
 $('clear').hidden=!$('query').value
 document.title=(overview?t('Sebastien Spiess | Data Observatories & Research Tools','Sebastien Spiess | Datenprojekte und Forschungswerkzeuge'):(term?t('Search','Suche'):active===4?'XREAL':active===3&&subset>=0?t(toolsets[subset][1],toolsets[subset][2]):t(...topicTitles[active]))+' · Data Observatories')
 const lab=active===3&&subset===2&&!term
 for(const node of $('nav').querySelectorAll('[data-labs],[data-start]')){
  if(('labs' in node.dataset)===lab)node.setAttribute('aria-current','page');else node.removeAttribute('aria-current')
 }
 if(overview){$('status').textContent='';homeCards();return}
 renderDirectory()
}
function menu(on){$('nav').classList.toggle('open',on);$('menu').setAttribute('aria-expanded',String(on))}
function sync(){menu(false);intro();render()}
let priorTopic=3,priorGroup=-1
function search(value){
 const starting=!term
 term=value.trim();$('query').value=term
 if(term||active>=0)show(false,starting&&!!term)
 else {show(false,false);$('query').focus()}
}
function clearSearch(){
 term='';find.value='';$('query').value=''
 show(false,false);(active<0?$('query'):find).focus()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('button,a');if(!a)return
 const d=a.dataset
 if(a.id==='menu'){menu(!$('nav').classList.contains('open'));return}
 menu(false)
 if(d.lang){german=d.lang==='de';sync();address();return}
 if('home'in d||'start'in d||a.classList.contains('skip')||a.id==='way-back'){
  e.preventDefault();select(-1)
  if('home'in d)a.focus({preventScroll:true})
  else if(a.classList.contains('skip'))document.querySelector('.choose').scrollIntoView({block:'nearest'})
  return
 }
 if('labs'in d){
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  return
 }
 if('topic'in d){
  const tab=wayNav.contains(a),topic=d.topic
  const parent=a.closest('#clusters .group')
  const browse=parent?.querySelector('a.more')
  if(browse){
   const jump=new URL(browse.href);
   if(topic==='1')jump.hash='world/systems';
   if(topic==='3')jump.hash='research/labs';
   location.assign(jump.href);return
  }
  select(+topic)
  if(tab)wayNav.querySelector('[data-topic="'+topic+'"]').focus({preventScroll:true})
  return
 }
 if('wayXr'in d){
  if(active===4&&!term)select(priorTopic,priorGroup)
  else{if(active>=0&&active<4){priorTopic=active;priorGroup=subset}select(4)}
  wayNav.querySelector('[data-way-xr]').focus({preventScroll:true});return
 }
 if('set'in d){
  subset=+d.set;show(false);subnav.querySelector('[data-set="'+subset+'"]').focus({preventScroll:true});return
 }
 if(a.id==='way-clear'||a.id==='clear')clearSearch()
})
find.addEventListener('input',()=>search(find.value))
$('way-search').addEventListener('submit',e=>{e.preventDefault();if(term)$('way-found').querySelector('a')?.focus();else find.focus()})
$('query').addEventListener('input',suggest)
$('search').addEventListener('submit',e=>{e.preventDefault();term=$('query').value.trim();if(!term){$('query').focus();return}show()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if($('nav').classList.contains('open')){menu(false);$('menu').focus()}
  else if(!hints.hidden){e.preventDefault();$('query').focus({preventScroll:true});hideHints()}
  else if(term||$('query').value){e.preventDefault();clearSearch()}
  else if(active>=0){e.preventDefault();select(-1)}
 }
 if(e.key==='ArrowDown'&&e.target===$('query')&&!hints.hidden){e.preventDefault();hints.querySelector('a')?.focus()}
})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))menu(false);if(!e.target.closest('#search'))hideHints()})
window.addEventListener('popstate',()=>{
 const old=active
 german=location.pathname.startsWith('/de/')||new URLSearchParams(location.search).get('lang')==='de'
 route();sync()
 if(old>=0&&active<0&&!term)document.querySelector('.choose[data-topic="'+Math.min(old,3)+'"]')?.focus({preventScroll:true})
 else if(active>=0||term)$('way-title').focus({preventScroll:true})
})


$('dots').innerHTML=[[367,150],[833,150],[367,450],[833,450],[365,294],[840,294]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="19" fill="url(#glow)"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#9ce5d0"/>').join('')
const originalHash=location.hash
route()
sync();address()
if(['#projects','#collections','#overview'].includes(originalHash)&&matchMedia('(max-width:760px)').matches)requestAnimationFrame(()=>$('clusters').scrollIntoView({block:'nearest'}))
})()
