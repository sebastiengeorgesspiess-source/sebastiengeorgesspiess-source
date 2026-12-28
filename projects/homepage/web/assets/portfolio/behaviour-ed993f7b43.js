(()=>{
 const de=document.documentElement.lang.startsWith('de'),t=(a,b)=>de?a:b;
 document.querySelectorAll('.sf-photos input').forEach(input=>input.addEventListener('input',()=>{
  input.parentElement.style.setProperty('--cut',input.value+'%')
  input.setAttribute('aria-valuetext',input.value+t(' Prozent historisches Luftbild',' percent historical image'))
 }))
 const form=document.getElementById('enquiry')
 if(form){
  const field=form.elements.question,topic=form.elements.topic,output=form.querySelector('output')
  const id=new URL(location.href).searchParams.get('topic')
  if(/^[0-7]$/.test(id||''))topic.selectedIndex=Number(id)
  const text=()=>topic.selectedOptions[0].textContent+' · '+t('Anfrage','Enquiry')
  function ok(){field.setCustomValidity(field.value.trim()?'':t('Bitte beschreiben Sie kurz Ihr Anliegen.','Please briefly describe your enquiry.'));return form.reportValidity()}
  field.oninput=()=>{field.setCustomValidity('');output.textContent=''}
  form.onsubmit=e=>{
   e.preventDefault()
   if(!ok())return
   output.textContent=t('Bitte prüfen und senden Sie die Nachricht in Ihrem E-Mail-Programm. Falls es sich nicht öffnet, kopieren Sie den Text.','Review and send the message in your email app. If it does not open, copy the text instead.')
   location.href='mailto:admin@sebastienspiess.ch?subject='+encodeURIComponent(text())+'&body='+encodeURIComponent(field.value.trim())
  }
  document.getElementById('copy').onclick=async()=>{
   if(!ok())return
   try{await navigator.clipboard.writeText(text()+'\n\n'+field.value.trim());output.textContent=t('Text kopiert. Empfänger ist admin@sebastienspiess.ch.','Copied. Send to admin@sebastienspiess.ch.')}
   catch{field.select();output.textContent=t('Text markiert. Bitte manuell kopieren.','Text selected. Copy it manually.')}
  }
 }
 const videos=document.querySelectorAll('.sf-films video')
 videos.forEach(v=>v.onplay=()=>videos.forEach(o=>{if(o!==v)o.pause()}))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)videos.forEach(v=>v.pause())})
})()
