'use strict';
function climateThemes(){
 const model=t('Modell aus der Stadtklimaanalyse 2019: wolkenarme, windschwache Sommerlage. Keine aktuelle Messung.','Model from the 2019 urban climate analysis: a clear, low-wind summer situation. Not a current measurement.');
 const future=t('2030 ist eine damalige Szenariorechnung mit angenommener Bebauung und 1.2 °C Erwärmung (RCP 4.5), keine Wettervorhersage und kein aktualisiertes Modell von 2026.','2030 is a scenario calculated at that time, with assumed development and 1.2 °C warming (RCP 4.5), not a weather forecast or an updated 2026 model.');
 const heat=t('Wärmebelastung um 14 Uhr: PET bündelt Lufttemperatur, Strahlung, Wind und Feuchte zu einem Vergleichswert für das Wärmeempfinden. PET in °C ist nicht die Lufttemperatur.','Heat stress at 14:00: PET combines air temperature, radiation, wind and humidity into a thermal-comfort indicator. PET in °C is not air temperature.');
 const night=t('Lufttemperatur um 4 Uhr morgens, etwa 2 m über dem Boden. Die Karte zeigt, wo die modellierte Sommernacht wärmer oder kühler bleibt – nicht die Temperatur im Schlafzimmer.','Air temperature at 04:00, about 2 m above ground. The map shows where the modelled summer night remains warmer or cooler, not bedroom temperature.');
 return {
  heat:[t('Hitze am Tag · Modell 2019','Daytime heat · 2019 model'),'KL_HumanbioklimaSituation',heat+' '+model],
  night:[t('Wärme in der Nacht · Modell 2019','Night-time warmth · 2019 model'),'KL_Lufttemperatur',night+' '+model],
  heat2030:[t('Hitze am Tag · Szenario 2030','Daytime heat · 2030 scenario'),'KL_HumanbioklimaSituation_2030',heat+' '+future],
  night2030:[t('Wärme in der Nacht · Szenario 2030','Night-time warmth · 2030 scenario'),'KL_Lufttemperatur_2030',night+' '+future]
 };
}
function placeLayerConfig(layer){
 const climate=layer.startsWith('KL_'),canton=climate||layer.startsWith('LA_');
 return {
  service:canton?'https://wms.geo.bs.ch/':'https://wms.geo.admin.ch/',
  attribution:canton?'© Kanton Basel-Stadt · '+(climate?'Stadtklimaanalyse 2019':'Strassenlärmkataster'):'© geo.admin.ch · '+(layer.includes('radon')?'BAG':layer.includes('hagel')?'MeteoSchweiz':layer.includes('ch.bfe.')?'BFE':'BAFU'),
  source:climate?'https://www.bs.ch/schwerpunkte/klima/stadtklima':canton?'https://www.bs.ch/wsu/aue/umweltdaten':`https://map.geo.admin.ch/?lang=${lang}&layers=${layer}`,
  legend:canton?`https://wms.geo.bs.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetLegendGraphic&LAYER=${layer}&FORMAT=image/png&STYLE=default&SLD_VERSION=1.1.0`:`https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetLegendGraphic&FORMAT=image/png&LAYER=${layer}&LANG=${lang}`,
  canton,climate
 };
}
