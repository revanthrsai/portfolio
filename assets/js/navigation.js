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

})();
