(()=>{
 const $=id=>document.getElementById(id),key='orbit.stereo.1',de=location.pathname.startsWith('/de/'),T=(a,b)=>de?a:b
 const prefs=$('profile'), f=$('eyeSettings'),ipd=$('eyeSep'), note=$('eyeNote')
 const say=s=>note.textContent=s
 const sync=()=>{$('eyeValue').textContent=ipd.value+' mm'}
 const init=()=>{
  f.mode.value=window.orbitEye?.mode===2?'2':'1';ipd.value=window.orbitEye?.mm??63;sync()
  say(window.orbitEye?T('Auf diesem Gerät gespeichert.','Saved on this device.'):T('Die Szenen starten mit ihren eigenen Voreinstellungen.','Scenes use their own defaults.'))
 }
 init();ipd.oninput=()=>{sync();say(T('Noch nicht gespeichert.','Not saved yet.'))}
 f.onchange=()=>say(T('Noch nicht gespeichert.','Not saved yet.'))
 const fail=()=>say(T('Dieser Browser erlaubt das Speichern hier nicht.','This browser has disabled local storage.'))
 f.onsubmit=e=>{
  e.preventDefault()
  const settings={mode:+f.mode.value,mm:+ipd.value}
  try{localStorage.setItem(key,JSON.stringify(settings));say(T('Gespeichert. Öffne die Szene neu, um die Einstellung zu übernehmen.','Saved. Reopen the scene to apply your settings.'))}catch{fail()}
 }
 $('eyeClear').onclick=()=>{try{localStorage.removeItem(key);delete window.orbitEye;init()}catch{fail()}}
})()
