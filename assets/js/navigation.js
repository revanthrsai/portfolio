(() => {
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
