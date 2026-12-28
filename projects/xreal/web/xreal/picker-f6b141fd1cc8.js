(() => {
  'use strict'
  const one = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const groups = all('[data-group]'), layouts = all('[data-layout]')
  const grid = one('#scenes'), cards = all('#scenes article')
  const t=(de,en)=>document.documentElement.lang.startsWith('de')?de:en
  let longList=history.state?.expandedXreal===true
  const settings={}
  try{
   const saved=localStorage.getItem('orbit.xreal.layout')
   if(['list','grid'].includes(saved))settings.layout=saved
  }catch{}
  const reveal=document.createElement('button')
  reveal.type='button';reveal.className='xr-reveal';reveal.setAttribute('aria-controls','scenes')
  grid.after(reveal)
  reveal.onclick=()=>{
   const closing=longList
   longList=!longList
   try{history.replaceState({...history.state,expandedXreal:longList},'')}catch{}
   update()
   if(closing){reveal.scrollIntoView({block:'center'})}
   else{const card=cards.filter(c=>!c.hidden)[6];card?.querySelector('a')?.focus({preventScroll:true});card?.scrollIntoView({block:'center'})}
  }
  const guide=one('#setup details')
  if(location.hash==='#setup')guide.open=true
  all('a[href="#setup"]').forEach(a=>a.addEventListener('click',()=>guide.open=true))

  function update() {
    const params = new URLSearchParams(location.search)
    const kind = groups.find(b => b.dataset.group === params.get('topic'))?.dataset.group || 'all'
    const layout = params.get('view') || settings.layout || (matchMedia('(max-width:620px)').matches?'list':'grid')
    groups.forEach(b => b.setAttribute('aria-pressed', b.dataset.group === kind))
    layouts.forEach(b => b.setAttribute('aria-pressed', b.dataset.layout === layout))
    grid.dataset.layout = layout
    for (const a of cards) a.hidden = kind !== 'all' && kind !== a.dataset.kind
    const matches = cards.filter(a=>!a.hidden)
    const total = matches.length
    const deep = cards.find(el=>'#'+el.id===location.hash)
    const limit = 6
    const compact=kind==='all' && total>limit
    if(deep && compact && matches.indexOf(deep)>=limit)longList=true
    if(compact&&!longList)matches.slice(limit).forEach(el=>el.hidden=true)
    reveal.hidden=!compact
    reveal.setAttribute('aria-expanded',String(longList))
    reveal.textContent=longList?t('Weniger anzeigen','Show less'):t('Alle '+total+' Experimente ansehen','Show all '+total+' experiments')
    if(deep){deep.hidden=false}
    
    one('#count').textContent = total
    one('#count').setAttribute('aria-label', document.documentElement.lang.startsWith('de')
      ? total + ' von ' + cards.length + ' Experimenten' : total + ' of ' + cards.length + ' experiments')
    for(const a of all('.languages a')){
      const u = new URL(a.pathname,location.origin)
      if(kind !== 'all') u.searchParams.set('topic',kind)
      if(params.has('view'))u.searchParams.set('view',layout)
      if(['#experiments','#beam','#setup'].includes(location.hash)) u.hash=location.hash
      a.href=u.pathname+u.search+u.hash
    }
  }
  function set(key,value,initial){
    const u = new URL(location.href)
    if(cards.some(el=>'#'+el.id===u.hash))u.hash='experiments'
    if(key==='view'){
      settings.layout=value
      try{localStorage.setItem('orbit.xreal.layout',value)}catch{}
      u.searchParams.set(key,value)
    }else if(value === initial) u.searchParams.delete(key)
    else u.searchParams.set(key,value)
    history.replaceState(null,'',u)
    update()
  }
  groups.forEach(b => b.addEventListener('click', () => set('topic',b.dataset.group,'all')))
  layouts.forEach(b => b.addEventListener('click', () => set('view',b.dataset.layout,'grid')))
  one('.filters').hidden = one('.views').hidden = false
  update()
  window.addEventListener('popstate',update)
  window.addEventListener('hashchange',update)
})()