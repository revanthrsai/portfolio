(() => {
  const el = id => document.getElementById(id)
  let done = new Set(), current = 0, saved = true
  try {
    const state = JSON.parse(localStorage.getItem('particle-notes') || '{}')
    if (Number.isInteger(state.current) && notes[state.current]) current = state.current
    if (Array.isArray(state.done)) done = new Set(state.done.filter(i=>Number.isInteger(i) && notes[i]))
  } catch { saved = false }
  const summaries = [
    'Start with a qubit and work up to entangled pairs.',
    'Trace the cryptography that banks already use.',
    'See how two banks can share keys over a quantum channel.',
    'Separate key establishment from digital signatures.',
    'Follow a migration from XML fields to settlement.'
  ]
  const lessonAt = i => i===0 ? bitsLesson : course.lessons.get(i+1)
  const links = []
  acts.forEach((title,a) => {
    const group = el('catalog').appendChild(document.createElement('section'))
    group.id = 'act-'+(a+1)
    group.innerHTML = `<div class="act"><small>Act ${a+1}</small><div><h3>${title}</h3><p>${summaries[a]}</p></div><small id="total-${a}"></small></div><div class="cards"></div>`
    notes.slice(a*6,a*6+6).forEach(([name],j) => {
      const i = a*6+j
      const lesson = lessonAt(i)
      const b = group.lastElementChild.appendChild(document.createElement('a'))
      b.className = 'lesson'
      b.href = '#note/'+(i+1)
      b.innerHTML = `<small>${String(i+1).padStart(2,'0')} <span>${lesson.minutes} min with practice</span></small><h3>${name}</h3><p>${lesson.summary}</p><b>Read note →</b>`
      links.push(b)
    })
  })
  function update() {
    try { localStorage.setItem('particle-notes',JSON.stringify({current,done:[...done]})) }
    catch { saved = false }
    el('count').textContent = done.size+' / 30 observed'+(saved?'':' · session only')
    el('progress').value = done.size
    acts.forEach((_,a) => {
      el('total-'+a).textContent = notes.slice(a*6,a*6+6).filter((_,j)=>done.has(a*6+j)).length+'/6 observed'
    })
    links.forEach((link,i) => link.lastElementChild.textContent = done.has(i)?'Observed ✓ · Review →':'Read note →')
    if(!el('mark')) return
    el('mark').textContent = done.has(current) ? 'Observed ✓' : 'Mark observed'
    el('mark').setAttribute('aria-pressed',done.has(current))
  }
  update()
  function read(i) {
    current=i
    const lesson = lessonAt(i)
    el('note').innerHTML = lesson.render() + `<div class="row"><button id="mark"></button>${i?'<button id="prev">← Previous</button>':''}${i<29?'<button id="next">Next →</button>':''}</div>`
    lesson.mount(el('note'))
    el('mark').onclick = () => { if (!done.delete(i)) done.add(i); update() }
    if(i) el('prev').onclick = () => location.hash='note/'+i
    if(i<29) el('next').onclick = () => location.hash='note/'+(i+2)
    update()
  }

  const landing = ['home','particle','notebook']
  const views = {learning:['learning','notebook'], note:['study','notebook']}
  const aliases = {particle:'about',contact:'home'}
  // Preserve bookmarks and Academy links to retired pages.
  const redirects = {
    humour:'notebook',project:'learning',workshop:'learning',observatory:'learning',instrument:'learning',
    translation:'note/25',inspector:'note/21',sandbox:'note/21',
    qubit:'note/2',fiber:'note/13',vault:'note/20'
  }
  const main = document.querySelector('main')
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
    if(main.classList.contains('inner')) return
    const line = header.offsetHeight + innerHeight*.23
    const active = tabs.filter(link=>document.querySelector(link.hash).getBoundingClientRect().top<=line).at(-1)
    highlight(scrollY+innerHeight>=document.documentElement.scrollHeight-2?'notebook':active?.hash.slice(1))
  }
  function route(event) {
    const hash=location.hash.slice(1)
    const key=hash.split('/')[0]
    const legacy=Object.hasOwn(redirects,key) ? redirects[key] :
      !hash && new URLSearchParams(location.search).has('message') ? 'note/21' : null
    if(legacy) history.replaceState(null,'','#'+legacy)
    const [raw,arg] = (legacy || hash).split('/')
    let page = Object.hasOwn(aliases,raw)?aliases[raw]:raw
    if(page==='notebook' && arg==='return') page='learning'
    const index = Number(arg)-1
    if(page==='note' && !(Number.isInteger(index) && notes[index])) page='learning'
    const child = Object.hasOwn(views,page)
    if(!child && !landing.includes(page) && page!=='about') page='home'
    const wasInner = main.classList.contains('inner')
    main.classList.toggle('inner',child)
    for(const section of main.children) section.hidden=child ? section.id!==views[page][0] : !landing.includes(section.id)
    if(!child) {
      document.title='Revanth Sai Rayapati — The Quantum Particle'
      const target=el(page)
      if(event || location.hash) {
        target.tabIndex=-1
        target.focus({preventScroll:true})
        target.scrollIntoView({behavior:wasInner || event?.type!=='hashchange'?'instant':'auto'})
      }
      track()
      return
    }
    if(page==='note') read(index)
    const view = el(views[page][0])
    highlight(views[page][1])
    const title = page==='note'?notes[index][0]:view.querySelector('h2,h3').textContent
    document.title = title+' — The Quantum Particle'
    view.tabIndex=-1
    view.focus({preventScroll:true})
    window.scrollTo({top:0,behavior:'instant'})
    if(page==='learning' && arg==='return') links[current].scrollIntoView({block:'center',behavior:'instant'})
  }
  addEventListener('hashchange',route)
  addEventListener('load',event=>{if(location.hash) route(event)})
  addEventListener('scroll',track,{passive:true})
  addEventListener('resize',track)
  route()
})()
