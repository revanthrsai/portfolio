(() => {
  const el = id => document.getElementById(id)
  const terms = [
    ['Superposition','A combination of quantum states whose amplitudes can interfere.'],
    ['Entanglement','A joint quantum state that cannot be reduced to independent states for its parts.'],
    ['Decoherence','Loss of quantum coherence through interactions with the environment.'],
    ['Lattice','A regular array of points extending through space.'],
    ['BB84','A quantum key distribution protocol using two measurement bases.'],
    ['QBER','The fraction of compared sifted bits that disagree.'],
    ['ML-KEM','A standardized mechanism for establishing a shared secret.'],
    ['Wavefunction','A mathematical description used to predict measurement probabilities.'],
    ['ML-DSA','A standardized post-quantum digital signature scheme.']
  ]
  for (let i=0; i<3; i++) {
    const track = el('wall').appendChild(document.createElement('div'))
    for (const [term, meaning] of terms.slice(i*3,i*3+3)) {
      const button = track.appendChild(document.createElement('button'))
      button.textContent = term
      button.onclick = () => el('definition').textContent = term+' · '+meaning
    }
  }
  el('motion').onclick = () => {
    const paused = el('wall').classList.toggle('paused')
    el('motion').textContent = paused ? 'Resume motion' : 'Pause motion'
  }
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

  // Landing sections scroll together. A lesson or instrument takes over the main view.
  const landing = ['home','particle','notebook','workshop','observatory','humour']
  const views = {
    learning:['learning','notebook'], note:['study','notebook'],
    translation:['translation','workshop'], sandbox:['inspector','workshop'],
    qubit:['instrument','observatory'], fiber:['instrument','observatory'], vault:['instrument','observatory']
  }
  const aliases = {particle:'about',project:'workshop',contact:'home'}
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
    highlight(scrollY+innerHeight>=document.documentElement.scrollHeight-2?'humour':active?.hash.slice(1))
  }
  function route(event) {
    const [raw,arg] = location.hash.slice(1).split('/')
    let page = Object.hasOwn(aliases,raw)?aliases[raw]:raw
    if (!page && workshop.incoming) page='sandbox'
    if(page==='notebook' && arg==='return') page='learning'
    const index = Number(arg)-1
    if(page==='note' && !(Number.isInteger(index) && notes[index])) page='learning'
    const child = Object.hasOwn(views,page)
    if(!child && !landing.includes(page) && page!=='about') page='home'
    const wasInner = main.classList.contains('inner')
    main.classList.toggle('inner',child)
    for(const section of main.children) section.hidden=child ? section.id!==views[page][0] : !landing.includes(section.id)
    for(const id of ['qubit','fiber','vault']) el(id).hidden=page!==id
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
    if(page==='sandbox' && arg==='payment') {
      workshop.carryPayment()
    }
    const view = el(views[page][0])
    highlight(views[page][1])
    const title = page==='note'?notes[index][0]:(view.id==='instrument'?el(page):view).querySelector('h2,h3').textContent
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

  function send() {
    const eve = el('eve').checked
    const errors = (eve?88:4)+Math.floor(Math.random()*(eve?25:9))
    const rate = errors/4
    el('beam').innerHTML = Array.from('↕↔↗↖↕↔↗↖',(s,i)=>`<i style="animation-delay:${i*.15}s">${s}</i>`).join('')
    el('rate').value = rate
    el('rate').classList.toggle('warn',rate>11)
    el('alert').textContent = errors+'/400 · '+rate+'% QBER · '+(rate>11?'Wire transfer aborted — simulated Eve active':'Channel passed the demo check')
  }
  el('send').onclick = el('eve').onchange = send
  el('rail').oninput = () => {
    const modern = el('rail').value==='1'
    el('rail').setAttribute('aria-valuetext',modern?'ML-KEM-768':'RSA-2048')
    el('plan').textContent = modern?'ML-KEM-768 establishes a shared secret. Test handshake capacity and peer support. A separate signature still authenticates the payment.':'RSA-2048 · Inventory legacy key transport endpoints and their partners. Keep message parsing and ledger rules separate from the channel upgrade.'
    el('model').classList.toggle('lattice',modern)
    el('model').innerHTML = modern?Array.from({length:7},(_,i)=>`<i style="transform:translateZ(${i*20-60}px)"></i>`).join(''):''
  }
  el('rail').oninput()
  let joke
  el('observe').onclick = () => {
    const pool = jokes.filter(j=>j!==joke)
    joke = joke ? pool[Math.floor(Math.random()*pool.length)] : jokes.find(j=>j.id===4)
    el('copy').hidden = false
    el('wave').hidden = true
    const line = document.createElement('span')
    line.textContent = joke.setup+' '+joke.punchline
    el('joke').replaceChildren(line)
    el('observe').textContent = 'Next Particle →'
    el('copy').textContent = 'Copy Punchline'
  }
  el('copy').onclick = async () => {
    const text = el('joke').textContent+' — via thequantumparticle.com'
    try { await navigator.clipboard.writeText(text); el('copy').textContent = 'Copied ✓' }
    catch { window.prompt('Copy this joke',text) }
  }
})()
