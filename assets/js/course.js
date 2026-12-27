// Trusted, local lesson content. Lab inputs are indices into fixed option lists.
const course = (() => {
  const lessons = new Map()
  const refs = [
    ['IBM Quantum · Single systems','https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information'],
    ['IBM Quantum · Limits on copying','https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/quantum-circuits/limitations-on-quantum-information'],
    ['IBM Quantum · Multiple systems','https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/multiple-systems/quantum-information'],
    ['NIST · Post-quantum transition','https://csrc.nist.gov/projects/post-quantum-cryptography'],
    ['IETF · TLS 1.3','https://www.rfc-editor.org/rfc/rfc8446'],
    ['IBM Quantum · Quantum key distribution','https://quantum.cloud.ibm.com/learning/en/modules/computer-science/quantum-key-distribution'],
    ['NSA · QKD deployment considerations','https://www.nsa.gov/Cybersecurity/Quantum-Key-Distribution-QKD-and-Quantum-Cryptography-QC/'],
    ['NIST · ML-KEM','https://csrc.nist.gov/pubs/fips/203/final'],
    ['NIST · ML-DSA','https://csrc.nist.gov/pubs/fips/204/final'],
    ['NIST · SLH-DSA','https://csrc.nist.gov/pubs/fips/205/final'],
    ['ISO 20022 · Business Application Header','https://www.iso20022.org/catalogue-messages/additional-content-messages/business-application-header-bah'],
    ['ISO 20022 Academy · pacs.008','https://iso20022academy.in/library/301-pacs-008/'],
    ['NIST · Decoherence','https://www.nist.gov/image/decoherencegif'],
    ['Ekert · Quantum cryptography based on Bell’s theorem','https://doi.org/10.1103/PhysRevLett.67.661'],
    ['Department of Science & Technology · National Quantum Mission','https://dst.gov.in/national-quantum-mission-nqm']
  ]
  const sources = [[],[],[0],[0],[1],[2],[12],[4],[3],[3],[3],[3,14],[3],[5],[5],[13,5],[6],[6],[6,3],[7,8],[7],[8],[9],[3,8],[3],[10,11],[8],[8],[4],[3],[10,11]]
  // One applied scenario per lesson, in addition to the two concept checks.
  const cases = {
    2:['Bob records 1, changes to the diagonal basis, then returns to his original basis. Must the final result be 1?','No, either result is possible','Yes, he restored the original setting','Restoring the device setting does not undo the intervening measurement. The diagonal state gives equal odds in the original basis.'],
    3:['An analyzer is at 60° to the source. For 200 photons how many first-exit clicks do you expect?','About 50','About 100','The alignment is one half. Its square is one quarter. Multiply 200 by one quarter to get 50.'],
    4:['A technician knows the source dial was set to 45°. How can she supply a second matching photon?','Repeat the known preparation','Infer every property from a single click','The dial supplies the missing information. Repeating a known recipe does not require a universal copier.'],
    5:['A log import dropped the first row at one branch. What should the team do before comparing results?','Match records by pair identifier','Compare the new first rows','A single missing row shifts subsequent positions. Matching identifiers restores the intended pairs.'],
    6:['A source sends 400 photons. Only 200 arrive and all 200 take the rising exit. What is the rising fraction among arrivals?','100%','50%','Half arrived. Every one of those arrivals took the rising exit. Keep detection efficiency and outcome fractions separate.'],
    7:['A customer sees a valid TLS connection and asks whether Sweety has been credited. Which record should support consult?','The receiving bank’s credit confirmation','The server certificate','The certificate concerns the endpoint. Crediting a customer is a separate business event.'],
    8:['A new reader verifies fresh documents. Which test addresses the second timeline?','Retrieve an earlier signed statement with its validation evidence','Issue another new statement','A historical dispute requires the older document, the applicable policy and the evidence from its own period.'],
    9:['An archive and a gateway both list AES. Should one team sign off both changes from a single test?','Test the two uses separately','Treat the shared name as sufficient evidence','The gateway protects traffic while the archive must recover stored data. A passing session test cannot demonstrate recovery.'],
    10:['A project takes three years. A record collected near cutover needs privacy for another seven. The review horizon is eight years away. How far beyond it does the requirement extend?','Two years','Seven years','Three plus seven reaches year ten. The part after year eight lasts two years.'],
    11:['A pilot is due in month 12. Preparation takes eight months and review takes three. What is the latest start?','Month 1','Month 4','Reserve the review first. Preparation must finish by month 9, so it must begin by month 1.'],
    12:['A provider powers both a statement signer and a session service. Which inventory layout helps plan releases?','Separate uses linked to one provider','One row with only the provider name','Each use has its own inputs, downstream readers, owners and acceptance tests.'],
    13:['Alice and Bob record the same digit in a column with different bases. Do they keep that column?','Discard it in this protocol','Keep it because the digits agree','A chance match in an incompatible basis is still outside the sifted set. They compare basis choices to decide eligibility.'],
    14:['A sample contains eleven errors in one hundred comparisons. Does the Observatory rule of strictly above 11% trigger?','No, it equals the threshold','Yes, it exceeds the threshold','Eleven divided by one hundred is exactly 11%. A real policy must specify the boundary and statistical treatment.'],
    15:['A trial has 120 matched pairs and reserves 25% for checks. How many candidate pairs remain?','90','30','Thirty are used for checks. Ninety remain before further processing. This count alone says nothing about the final secret length.'],
    16:['A channel has 20 dB loss. The detector records half the arrivals. How many clicks do you expect from 100,000 trials?','500','1,000','One percent reaches the receiver. Of the 1,000 arrivals on average, half produce clicks.'],
    17:['The station starts with four blocks, draws one per hour and receives its first delivery at hour six. How many requests miss supply before then?','Two','Zero','The reserve covers hours zero through three. Hours four and five are unserved even if the next pass succeeds.'],
    18:['A customer must check the origin of a downloaded statement while offline. Which capability fits?','A signature and trusted verification material','A new optical link to the bank','An offline verifier needs the signed content and suitable trust evidence. Key distribution does not authenticate a saved document.'],
    19:['On the slanted grid, take one right step and two up steps. Where do you land?','(4, 4)','(2, 4)','One right step adds two to the first coordinate. Each upward step adds one more to that coordinate and two to the second.'],
    20:['One hundred transfers use ten sessions. How many setup bytes does the ML-KEM-768 example count?','22,720','227,200','Add 1,184 and 1,088 once per setup. Ten sessions require ten such exchanges in this model.'],
    21:['A signed RENT-400 request reappears after a timeout and verifies again. What should the engine check next?','The recorded processing outcome for this instruction','Whether the signature is longer this time','A successful verification can occur on a retry. The processing record helps prevent a second debit.'],
    22:['One million 128s signatures occupy 7,856 MB in our example. What do three complete copies occupy?','23,568 MB','7,856 MB','Three physical copies triple that component of the budget. A real storage system may have its own compression or replication behaviour.'],
    23:['Both required signatures check out, but approval is still pending. What should happen?','Wait for the approval process','Post immediately','The signature policy is one gate. The bank still has to establish authority for this payment.'],
    24:['The new profile passes signing tests but changes USD 400.00 into USD 4.00. What should the release team do?','Stop and investigate the amount change','Accept the successful signature test','A correctly signed wrong amount is still wrong. Compare business values independently of cryptographic results.'],
    25:['A payment route introduces a currency conversion. Which amount should you inspect for the value settled between institutions on this leg?','Interbank settlement amount and currency','The customer’s name','The settlement amount and its Ccy attribute describe that leg. The original instructed amount can be different.'],
    26:['A message totals 5,612 bytes after encoding. How much space remains in an 8 KiB buffer?','2,580 bytes','2,388 bytes','Eight times 1,024 is 8,192. Subtract 5,612. Using a decimal 8,000 mixes two units.'],
    27:['One hundred requests arrive together. Four workers each take one millisecond per request. When does request 99 finish in this example?','At 25 ms','At 99 ms','After 24 rounds the workers have completed 96 requests. The next four finish together at 25 ms.'],
    28:['The first gateway has test evidence. The partner connection has no report. How should the second leg be recorded?','Unknown, pending evidence','Confirmed by the first leg','A missing observation establishes neither success nor failure. Obtain the partner-side evidence.'],
    29:['The standby now serves 800 requests per second against demand of 600. What still needs testing?','Independent verification of a test signature','Nothing beyond capacity','Capacity measures the rate. A separate verifier confirms that the intended key and profile produced a usable signature.'],
    30:['Bob started at $1,000 and Sweety at $100. The combined balance is still $1,100 but Sweety now has $900. Did RENT-400 post exactly once?','No, check for a second posting','Yes, the total is unchanged','One credit would leave Sweety at $500. Two equal $400 credits would leave $900 while preserving the combined total.']
  }
  const words = s => s.trim().split(/\s+/).length
  function lesson(n,opening,heading,story,think,reveal,experiment,task,controls,run,after,example,checks,teach) {
    const [title,idea,bank,question,answer] = notes[n-1]
    checks = [...checks,cases[n]]
    const minutes = Math.max(3,Math.ceil(words([opening,story,idea,think,reveal,task,example,bank,checks.flat().join(' '),teach].join(' '))/180)+1)
    const related = n===2 ? ['qubit','Try 100 measurements'] :
      [3,13,14,16].includes(n) ? ['fiber',n===14?'Test this live in Instrument 2':'Try the fiber simulator'] :
      [8,18,19,20].includes(n) ? ['vault','Explore the vault'] :
      [21,23,25,26,30].includes(n) ? ['sandbox','Compare payment signatures'] : null
    function render() {
      return `<div class="status">Module ${String(n).padStart(2,'0')} · ${acts[Math.floor((n-1)/6)]} · ${minutes} min with practice</div>
        <h3>${title}</h3><div class="first-lesson">
        <p class="opening">${opening}</p>
        <h4>${heading}</h4><p>${story}</p>
        <details><summary>${think}</summary><p>${reveal}</p></details>
        <aside><strong>The mental model</strong><p>${idea}</p></aside>
        <div class="practice">
          <div class="exercise-label">Try it · ${experiment}</div>
          <p>${task}</p>
          ${controls.map(([label,...opts])=>`<label>${label}<select>${opts.map(x=>'<option>'+x+'</option>').join('')}</select></label>`).join('')}
          <div class="row"><button type="button" class="primary" data-run>Run simulation</button><button type="button" data-reset>Reset</button></div>
          <div class="runs" aria-live="polite"></div>
          <small>Teaching model · Sample values only. Compare your last three runs. No live payments or keys.</small>
        </div>
        <h4>${after}</h4><p>${example}</p>
        <aside><strong>From the engineer’s chair</strong><p>${bank}</p></aside>
        <details><summary>${question}</summary><p>${answer}</p></details>
        <h4>Check your understanding</h4><div class="checks"></div>
        <aside><strong>Explain it in your own words</strong><p>${teach}</p></aside>
        ${related?'<a class="primary" href="#'+related[0]+'">'+related[1]+' →</a>':''}
        <p class="reading">Further reading · ${sources[n].map(i=>'<a href="'+refs[i][1]+'" target="_blank" rel="noopener noreferrer">'+refs[i][0]+' ↗</a>').join(' · ')}</p>
        </div>`
    }
    function mount(root) {
      const selects = [...root.querySelectorAll('.practice select')]
      const runs = root.querySelector('.runs')
      root.querySelector('[data-run]').onclick = () => {
        const [headline,explanation,diagram=''] = run(...selects.map(s=>s.selectedIndex))
        const row = document.createElement('div')
        row.innerHTML = `<small>${selects.map(s=>s.value).join(' · ')}</small><strong>${headline}</strong>${diagram}<p>${explanation}</p>`
        runs.prepend(row)
        if(runs.children.length>3) runs.lastElementChild.remove()
      }
      root.querySelector('[data-reset]').onclick = () => {
        selects.forEach(s=>s.selectedIndex=0)
        runs.replaceChildren()
      }
      checks.forEach(([prompt,right,wrong,why],j)=>{
        const field=document.createElement('fieldset')
        field.innerHTML='<legend>'+(j+1)+'. '+prompt+'</legend><output aria-live="polite"></output>'
        const output=field.lastElementChild
        const choices=[right,wrong]
        if(Math.random()<.5) choices.reverse()
        for(const choice of choices) {
          const b=document.createElement('button')
          b.type='button'
          b.textContent=choice
          b.setAttribute('aria-pressed','false')
          b.onclick=()=>{
            for(const option of field.querySelectorAll('button')) option.setAttribute('aria-pressed',option===b)
            output.textContent=(choice===right?'Correct. ':'Try again. ')+why
          }
          field.insertBefore(b,output)
        }
        root.querySelector('.checks').appendChild(field)
      })
    }
    lessons.set(n,{render,mount,minutes,summary:opening})
  }
  const bit = () => Math.random()<.5?0:1
  const series = (length,fn) => Array.from({length},(_,i)=>fn(i))
  const count = (size,p) => series(size,()=>Math.random()<p).filter(Boolean).length
  const bar = (a,b,label) => `<div class="counts"><span>${label}</span><span>${a} / ${b}</span></div><div class="beam-count"><div style="width:${Math.min(100,100*a/b)}%"></div></div>`
  const strip = (...lines) => '<pre class="sample">'+lines.join('\n')+'</pre>'
  const path = (...steps) => '<div class="path">'+steps.map(s=>'<span>'+s+'</span>').join(' → ')+'</div>'
  const fmt = x => x.toLocaleString('en-US',{maximumFractionDigits:2})
  return {lesson,lessons,bit,series,count,bar,strip,path,fmt}
})()

