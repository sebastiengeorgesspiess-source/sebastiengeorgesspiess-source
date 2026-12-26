(() => {
  'use strict'
  const one = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const groups = all('[data-group]'), layouts = all('[data-layout]')
  const grid = one('#scenes'), cards = all('#scenes article')
  function update() {
    const params = new URLSearchParams(location.search)
    const kind = groups.find(b => b.dataset.group === params.get('topic'))?.dataset.group || 'all'
    const layout = params.get('view') === 'list' ? 'list' : 'grid'
    groups.forEach(b => b.setAttribute('aria-pressed', b.dataset.group === kind))
    layouts.forEach(b => b.setAttribute('aria-pressed', b.dataset.layout === layout))
    grid.dataset.layout = layout
    for (const a of cards) a.hidden = kind !== 'all' && kind !== a.dataset.kind
    const total = cards.filter(a => !a.hidden).length
    one('#count').textContent = total
    one('#count').setAttribute('aria-label', document.documentElement.lang.startsWith('de')
      ? total + ' von ' + cards.length + ' Experimenten' : total + ' of ' + cards.length + ' experiments')
    for(const a of all('.languages a')){
      const u = new URL(a.pathname,location.origin)
      if(kind !== 'all') u.searchParams.set('topic',kind)
      if(layout === 'list') u.searchParams.set('view',layout)
      if(['#experiments','#beam','#setup'].includes(location.hash)) u.hash=location.hash
      a.href=u.pathname+u.search+u.hash
    }
  }
  function set(key,value,initial){
    const u = new URL(location.href)
    if(value === initial) u.searchParams.delete(key)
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