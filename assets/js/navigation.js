(() => {
  const menu = document.getElementById('menu')
  const mast = menu.closest('.mast')
  function closeMenu() { menu.setAttribute('aria-expanded','false') }
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true')
  })
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) closeMenu()
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu()
      menu.focus()
    }
  })
  mast.addEventListener('focusout', event => {
    if (event.relatedTarget && !mast.contains(event.relatedTarget)) closeMenu()
  })
  matchMedia('(max-width:999px)').addEventListener('change',closeMenu)
  window.addEventListener('hashchange',closeMenu)

  // Article pages share the menu but use ordinary page links.
  if (!document.getElementById('home')) return

  const header = document.querySelector('header')
  const tabs = [...header.querySelectorAll('nav a')]
  function highlight(id) {
    for(const link of tabs) {
      if(link.hash==='#'+id) link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    }
  }
  function track() {
    header.classList.toggle('scrolled',scrollY>16)
    const line = header.offsetHeight + innerHeight*.23
    const active = tabs.filter(link=>document.querySelector(link.hash).getBoundingClientRect().top<=line).at(-1)
    highlight(scrollY+innerHeight>=document.documentElement.scrollHeight-2?'notebook':active?.hash.slice(1))
  }

  // Keep bookmarks to retired articles and demos useful.
  const retired = new Set(['note','study','humour','project','workshop','observatory',
    'instrument','translation','inspector','sandbox','qubit','fiber','vault'])
  function route(event) {
    const key = location.hash.slice(1).split('/')[0]
    if (key === 'clock' || key === 'learning') {
      location.replace('content/notebook/index.html')
      return
    }
    let page = key
    if (retired.has(key) || (!key && new URLSearchParams(location.search).has('message'))) {
      page = 'notebook'
      history.replaceState(null, '', '#notebook')
    }
    if (page === 'particle') page = 'about'
    if (!['home','about','notebook'].includes(page)) page = 'home'
    if (event || location.hash) {
      const target = document.getElementById(page)
      target.tabIndex = -1
      target.focus({preventScroll:true})
      target.scrollIntoView({behavior:event?.type === 'hashchange' ? 'auto' : 'instant'})
    }
    track()
  }
  addEventListener('hashchange',route)
  addEventListener('load',event=>{if(location.hash) route(event)})
  addEventListener('scroll',track,{passive:true})
  addEventListener('resize',track)
  route()
})();
