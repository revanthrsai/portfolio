// Module 1 is self-contained so the notebook also works from a local file.
const bitsLesson = {
  title: 'Bits vs. qubits',
  minutes: 7,
  summary: 'Bob sends Sweety $400. Build a receipt with two switches, then see how two qubits with identical odds can give opposite answers.',
  render() {
    return `
    <div class="status">Module 01 · The quantum foundation · ${this.minutes} min read</div>
    <h3>${this.title}</h3>
    <div class="first-lesson">
      <p class="opening">Bob sends Sweety $400 for rent. His phone says “Sent.” Hers is still showing yesterday’s balance. She calls him. “Should I be worried?”</p>
      <p>Imagine you’re the engineer on that call. You open the payment record and see <strong>10</strong>. With just those two digits you can tell Bob what your system knows. There’s a catch. You have to know what each digit stands for.</p>
      <p>Let’s build that little screen ourselves. Then we’ll take one of its switches into a physics lab and see why a quantum computer needs a different way to describe it.</p>

      <h4>Start with one light</h4>
      <p>Think of the tiny light on a kettle. It can be off or on. Suppose we agree that off means the heater is idle and on means it’s working. You can now answer one yes-or-no question from across the kitchen.</p>
      <p>Give those two answers shorter names. Write <strong>0</strong> for off and <strong>1</strong> for on. You’ve just made a <strong>bit</strong>, short for <em>binary digit</em>. Binary means there are two choices. Inside a computer, a circuit might use two ranges of voltage to tell them apart.</p>
      <p>Now put one light on Bob’s payment screen. It comes on when his bank accepts the instruction. Bob sees it light up. Can he tell Sweety the money is in her account?</p>
      <details><summary>Think it through before you answer</summary>
        <p>His light answers one question. Sweety is asking a different one. Bob’s bank can accept an instruction while Sweety’s bank is still processing it. We need a second light.</p>
      </details>

      <h4>Build a two-bit payment tracker</h4>
      <p>Our first bit records whether we’ve received an acceptance from Bob’s bank. The second records whether we’ve received confirmation that Sweety’s account was credited. In this tracker, a zero means “no confirmation received yet.”</p>
      <div class="practice">
        <div class="exercise-label">Try it · $400 rent payment</div>
        <p>Start at <strong>10</strong>. Tap the second switch when the credit confirmation arrives. Then turn the first one off. What would <strong>01</strong> tell you?</p>
        <div class="switches">
          <button type="button" aria-pressed="true" data-flag="0">Acceptance received <b>1</b></button>
          <button type="button" aria-pressed="false" data-flag="1">Credit confirmed <b>0</b></button>
        </div>
        <output id="receipt" aria-live="polite"></output>
      </div>
      <p>One bit gives us two possible answers. Each time we add a bit, every existing pattern gets two endings, 0 and 1. Two bits give us <strong>00, 01, 10, 11</strong>. Three give us eight patterns. Eight bits make a byte and give us 256 patterns.</p>
      <p>So why didn’t we read <strong>10</strong> as ten dollars? We agreed to read two separate flags. If we used the same digits to write a single binary number, the left place would be worth two and the right place one. Then <strong>10</strong> would mean two. The meaning comes from the agreement between the writer and the reader.</p>
      <aside><strong>From the engineer’s chair</strong>
        <p>This is a practice screen. Real payment records also carry identifiers, amounts, currencies and more detailed statuses. Those identifiers matter. A credit confirmation for last month’s $400 rent can’t answer Sweety’s question about today.</p>
      </aside>

      <h4>What if you can’t see the light?</h4>
      <p>Cover the first light with a cup. You don’t know whether it’s on. Underneath the cup, the circuit still has a definite reading. Lifting the cup resolves <em>your</em> uncertainty.</p>
      <p>Now ask a friend to toss a fair coin, let it land and cover it. Heads means 0, tails means 1. Before you peek, you’d give either answer a 50% chance. We’ve managed to get 50–50 odds with ordinary objects.</p>
      <details><summary>If a quantum computer also gives 50–50 answers, what makes it different?</summary>
        <p>The odds from one test can hide a difference. To see it, we’ll change what happens just before we read the result. Keep the covered coin in mind.</p>
      </details>

      <h4>Meet the qubit</h4>
      <p>A <strong>qubit</strong> is a quantum bit. One way to make one is to use a single photon, a particle of light. Light has a property called <strong>polarization</strong>. Picture a wave on a rope. You can shake the rope side to side, up and down, or diagonally. The direction gives you a picture of what polarization means.</p>
      <p>Imagine a device with two exits, one for horizontal polarization and one for vertical. A detector at each exit records where a photon arrives. We label the horizontal exit <strong>0</strong> and the vertical exit <strong>1</strong>. Sending a photon into this device and recording an exit is a <strong>measurement</strong>.</p>
      <p>In our ideal device, a horizontally prepared photon always gives 0. A vertical one always gives 1. Physicists write those two states as <strong>|0⟩</strong> and <strong>|1⟩</strong>. Read them aloud as “ket zero” and “ket one.” The brackets tell you we’re naming a quantum state.</p>
      <p>Now prepare a photon diagonally, halfway between horizontal and vertical. In this test, each exit has a 50% chance. One detector clicks. You record a single bit. There’s no half-click at each exit.</p>

      <h4>Two diagonals, one surprise</h4>
      <p>Draw a slash <strong>↗</strong> and a backslash <strong>↘</strong>. They are two different diagonal directions. Both are equally tilted relative to horizontal. Both give the same 50–50 odds on our horizontal and vertical detectors.</p>
      <p>Here’s your challenge. A friend prepares every photon in a batch along one of those diagonals. You need to work out which one. Would it help to turn the measuring device so its two exits line up with the diagonals instead?</p>
      <div class="practice">
        <div class="exercise-label">Experiment · Which way is the photon tilted?</div>
        <p>Run the first test with each source. Then switch to diagonal detectors and repeat. Each run simulates 100 freshly prepared photons.</p>
        <label>Photon source<select id="photon-source"><option value="0">↗ Rising diagonal</option><option value="1">↘ Falling diagonal</option><option value="mixed">Random horizontal or vertical</option></select></label>
        <label>Detector directions<select id="photon-test"><option value="0">Horizontal / vertical</option><option value="1">Diagonal ↗ / ↘</option></select></label>
        <button type="button" class="primary" id="photons">Measure 100 photons</button>
        <div id="photon-results" aria-live="polite"></div>
        <small>Ideal simulation. Each photon reaches exactly one detector. The most recent four runs stay here for comparison.</small>
      </div>
      <p>With diagonal detectors, the rising source always takes the rising exit. The falling source always takes the falling exit. A 50–50 split in the first test hid a distinction that a single ideal measurement in the second test can reveal.</p>
      <p>Try the third source. It randomly picks horizontal or vertical before each shot. It gives roughly half at each exit in <em>both</em> tests. That’s what the covered coin story was missing. A random choice of horizontal or vertical gives different predictions from a consistently rising diagonal.</p>

      <h4>Put a name to what you just saw</h4>
      <p>The pair of directions you choose to measure is called a <strong>basis</strong>. Relative to the horizontal and vertical basis, the diagonal state is a <strong>superposition</strong>. Its horizontal and vertical components combine like waves.</p>
      <p>Try drawing an arrow to the right. Add an equally long arrow going up from its tip. The combined arrow points ↗. Now change just the second arrow so it points down. The combined arrow points ↘. The component lengths stayed the same. Their relative direction changed.</p>
      <p>For these two states, that sign change is an example of <strong>relative phase</strong>. It lets wave contributions reinforce at one exit and cancel at the other when you change the measurement. That effect is called <strong>interference</strong>.</p>
      <aside><strong>The mental model</strong><p>A bit holds a 0 or a 1. A qubit has a quantum state. Choose how to measure it and you get one classical result. To predict what a different measurement will do, the first pair of odds may leave out something important.</p></aside>

      <h4>Back to Sweety’s call</h4>
      <p>You’re looking at <strong>10</strong> again. The first confirmation arrived. The second hasn’t reached your tracker. What would you say to Sweety?</p>
      <details><summary>Compare your answer with the engineer’s</summary>
        <p>“Bob’s bank accepted the $400 instruction. We’re still waiting for confirmation from your bank. I’ll check the payment reference.” That leaves room for a delayed notification, even if her account has already been credited.</p>
      </details>
      <p>The tracker has a definite value even while the engineer is uncertain about the outside world. A pending payment is a good example of incomplete information. Calling it a quantum superposition would confuse those two ideas.</p>

      <h4>Check your understanding</h4>
      <div id="bits-checks"></div>
      <aside><strong>Explain it in your own words</strong>
        <p>A friend says, “A qubit is just a coin under a cup.” Explain why they might think that. Then describe the one change to the detectors that shows what the analogy misses.</p>
      </aside>
      <p>In Module 2, we’ll ask what happens if you measure the same qubit twice. For now, try changing the odds in the Observatory and see how much the counts vary across batches.</p>
      <a class="primary" href="#qubit">Open the qubit simulator →</a>
      <p class="reading">Optional reading · <a href="https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information" target="_blank" rel="noopener noreferrer">IBM Quantum Learning · Quantum information ↗</a></p>
    </div>`
  },
  mount(root) {
    const flags = [...root.querySelectorAll('[data-flag]')]
    const meanings = {
      '00':'Neither confirmation has reached the tracker.',
      '10':'Bob’s bank accepted the instruction. We’re waiting for credit confirmation.',
      '01':'Credit confirmation arrived first. Check the reference and look for the missing acceptance record.',
      '11':'Both confirmations have arrived for this payment.'
    }
    function receipt() {
      const value = flags.map(b=>b.querySelector('b').textContent).join('')
      root.querySelector('#receipt').textContent = value+' · '+meanings[value]
    }
    for(const b of flags) b.onclick = () => {
      const on = b.getAttribute('aria-pressed')!=='true'
      b.setAttribute('aria-pressed',on)
      b.querySelector('b').textContent = on?'1':'0'
      receipt()
    }
    receipt()

    const source = root.querySelector('#photon-source')
    const test = root.querySelector('#photon-test')
    const results = root.querySelector('#photon-results')
    root.querySelector('#photons').onclick = () => {
      const diagonal = test.value==='1'
      // A uniform H/V mixture gives equal odds in either of these bases.
      const p = !diagonal || source.value==='mixed' ? .5 : Number(source.value)
      let ones = 0
      for(let shot=0;shot<100;shot++) if(Math.random()<p) ones++
      const row = document.createElement('div')
      const [zero,one] = diagonal?['↗','↘']:['Horizontal','Vertical']
      row.innerHTML = `<strong>${source.selectedOptions[0].textContent}</strong>
        <div class="counts"><span>${zero} · ${100-ones}</span><span>${one} · ${ones}</span></div>
        <div class="beam-count" aria-hidden="true"><div style="width:${100-ones}%"></div></div>`
      results.prepend(row)
      if(results.children.length>4) results.lastElementChild.remove()
    }

    const questions = [
      ['Sweety’s app is offline. Does that turn the bank’s credit flag into a qubit?', [
        ['Yes, because she can’t see it.', 'The connection changes what Sweety knows. The flag still has a definite value.'],
        ['No, the stored flag is still a bit.', 'Exactly. Uncertainty about a record doesn’t change how it is stored.']
      ],1],
      ['You measure 100 fresh rising-diagonal photons horizontally or vertically. You get 56 horizontal results. What does that tell you?', [
        ['That’s consistent with equal odds.', 'Right. A 50% chance for each shot allows the count to vary.'],
        ['The detector must be broken.', 'A fair process can give 56 out of 100. One batch doesn’t establish a fault.'],
        ['The next batch must give 44.', 'Fresh independent trials have no obligation to balance a previous batch.']
      ],0],
      ['A source always sends one fixed diagonal. Which test can identify it in one ideal shot?', [
        ['Read the horizontal and vertical exits.', 'Both diagonals give identical odds with that detector setting.'],
        ['Read both answers from the same detector click.', 'One click gives one outcome in the basis you chose.'],
        ['Align the detectors with the two diagonals.', 'Yes. Each possible source lines up with its own exit.']
      ],2]
    ]
    questions.forEach(([question,choices,correct],i)=>{
      const box = document.createElement('fieldset')
      box.innerHTML = `<legend>${i+1}. ${question}</legend><output aria-live="polite"></output>`
      const feedback = box.lastElementChild
      choices.forEach(([label,why],j)=>{
        const button = document.createElement('button')
        button.type='button'
        button.textContent=label
        button.setAttribute('aria-pressed','false')
        button.onclick=()=>{
          for(const option of box.querySelectorAll('button')) option.setAttribute('aria-pressed',option===button)
          feedback.textContent=(j===correct?'Correct. ':'Try again. ')+why
        }
        box.insertBefore(button,feedback)
      })
      root.querySelector('#bits-checks').appendChild(box)
    })
  }
}
