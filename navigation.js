(() => {
  const root = document.documentElement;
  const switcher = document.getElementById('theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  function updateSwitch() {
    const photon = root.dataset.theme === 'photon';
    const next = photon ? 'Dark Matter (dark mode)' : 'Photon (light mode)';
    switcher.setAttribute('aria-label', 'Switch to ' + next);
    switcher.title = 'Switch to ' + next;
    themeColor.content = photon ? '#f7faf9' : '#010404';
  }
  function setTheme(theme) {
    if (theme === root.dataset.theme) return;
    root.dataset.theme = theme;
    updateSwitch();
    document.dispatchEvent(new Event('themechange'));
  }
  switcher.addEventListener('click', () => {
    const theme = root.dataset.theme === 'photon' ? 'dark-matter' : 'photon';
    setTheme(theme);
    try { localStorage.setItem('tqp-theme', theme); }
    catch { /* The switch still works for this visit. */ }
  });
  window.addEventListener('storage', event => {
    if (event.key === 'tqp-theme') setTheme(event.newValue === 'photon' ? 'photon' : 'dark-matter');
  });
  updateSwitch();
  switcher.hidden = false;

  const header = document.querySelector('header');
  const items = [...header.querySelectorAll('nav a')].map(link => ({
    link, section: document.querySelector(link.hash)
  }));
  function updateHeader() {
    const line = header.offsetHeight + innerHeight * .18;
    const current = items.filter(({section}) => section.getBoundingClientRect().top <= line).at(-1);
    for (const item of items) {
      if (item === current) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }
    header.classList.toggle('scrolled', scrollY > 16);
  }
  addEventListener('scroll', updateHeader, {passive:true});
  addEventListener('resize', updateHeader);
  updateHeader();

  // Original bookmarks still work, and the address bar stays clean.
  const aliases = {project:'workshop', contact:'home'};
  function visit(hash, instant) {
    const id = hash.slice(1);
    const section = document.getElementById(aliases[id] || id);
    if (!section) return false;
    if (location.hash) {
      try { history.replaceState(history.state, '', location.href.split('#')[0]); }
      catch (err) { if (err.name !== 'SecurityError') throw err; }
    }
    section.tabIndex = -1;
    section.focus({preventScroll:true});
    section.scrollIntoView({behavior:instant ? 'instant' : 'auto'});
    return true;
  }
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (visit(link.hash, false)) event.preventDefault();
    });
  }
  function readLink() { if (location.hash) visit(location.hash, true); }
  addEventListener('hashchange', readLink);
  addEventListener('load', readLink);

  // Small, local demonstration of a binary measurement distribution.
  const chance = document.querySelector('#chance');
  const percent = document.querySelector('#percent');
  const result = document.querySelector('#result');
  const readings = document.querySelector('#readings');
  const dots = Array.from({length:100}, () => readings.appendChild(document.createElement('i')));
  const zero = result.appendChild(document.createElement('span'));
  const one = result.appendChild(document.createElement('span'));
  function measure() {
    let count = 0;
    const p = chance.valueAsNumber;
    percent.value = p + '%';
    chance.setAttribute('aria-valuetext', percent.value);
    for (const dot of dots) {
      const hit = Math.random() * 100 < p;
      if (hit) count++;
      dot.classList.toggle('one', hit);
    }
    zero.textContent = '0 measured ' + (100-count) + '×';
    one.textContent = '1 measured ' + count + '×';
  }
  chance.addEventListener('input', measure);
  document.querySelector('#measure').addEventListener('click', measure);
  measure();
})();
