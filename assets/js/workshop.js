// One local payment travels from the MT excerpt to the signature inspector.
// Use integer cents throughout. No customer data or private keys are needed.
const workshop = (() => {
  const el = id => document.getElementById(id)
  const money = cents => (cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
  const decimal = cents => (cents/100).toFixed(2)
  const profiles = {
    'pacs.008':['FIToFICstmrCdtTrf','301-pacs-008','Bob requested'],
    'pacs.009':['FICdtTrf','312-pacs-009-cover','Treasury requested'],
    'camt.053':['BkToCstmrStmt','311-camt-053-reconciliation','Ledger entry']
  }
  const family = new URLSearchParams(location.search).get('message')
  const incoming = Object.hasOwn(profiles,family)
  if(incoming) el('message').value=family
  let era = incoming?2:0
  let part = 2
  let ran = false

  function amounts() {
    const type = el('message').value
    const original = type==='pacs.008'?Number(el('rent').value):type==='pacs.009'?50000000:125000
    const signed = el('before-sign').checked ? original*10 : original
    const received = signed + (el('after-sign').checked?5000:0)
    return {type,original,signed,received}
  }

  function settlement(cents) {
    return '<IntrBkSttlmAmt Ccy="USD">'+decimal(cents)+'</IntrBkSttlmAmt>\n<IntrBkSttlmDt>2026-12-28</IntrBkSttlmDt>'
  }

  function highlight(node,value,focus) {
    const start=value.indexOf(focus)
    const mark=document.createElement('mark')
    mark.textContent=focus
    node.replaceChildren(value.slice(0,start),mark,value.slice(start+focus.length))
  }

  function translate() {
    const cents=Number(el('rent').value)
    const translated=el('mistake').checked?cents*10:cents
    const mtAmount=decimal(cents).replace('.',',')
    highlight(el('mt'),':32A:261228USD'+mtAmount,['261228','USD',mtAmount][part])
    highlight(el('mx'),settlement(translated),['2026-12-28','USD',decimal(translated)][part])
    Array.from(el('parts').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===part))
    el('mapping').textContent=[
      '26 12 28 means 28 December 2026. The XML gives the settlement date its own field, IntrBkSttlmDt.',
      'USD means US dollars. It moves into Ccy, the currency attribute on the amount. No exchange rate is involved.',
      'MT uses a decimal comma. XML uses a decimal point. '+mtAmount+' should become '+decimal(cents)+'. IntrBkSttlmAmt means the amount settled between banks.'
    ][part]
    el('reconcile').classList.toggle('hold',translated!==cents)
    el('reconcile').textContent=translated===cents?
      'Amounts match · Bob asked for '+money(cents)+' and the XML carries '+money(translated)+'. Only the representation changed.':
      'Hold · Bob asked for '+money(cents)+' but the XML says '+money(translated)+'. The decimal moved one place. Both strings are readable, yet one is ten times too large.'
  }

  function body(type,cents) {
    if(type==='camt.053')return '<Stmt>\n      <Id>DEMO-053</Id>\n      <Ntry><Amt Ccy="USD">'+decimal(cents)+'</Amt><CdtDbtInd>CRDT</CdtDbtInd></Ntry>\n    </Stmt>'
    const customer=type==='pacs.008'?'\n      <Dbtr><Nm>Bob</Nm></Dbtr>\n      <Cdtr><Nm>Sweety</Nm></Cdtr>':''
    return '<CdtTrfTxInf>\n      '+settlement(cents).replace('\n','\n      ')+customer+'\n    </CdtTrfTxInf>'
  }

  function decision() {
    const {type,original,signed,received}=amounts()
    const correct=original===signed
    const unchanged=body(type,signed)===body(type,received)
    const box=el('decision')
    box.classList.toggle('hold',ran&&(!correct||!unchanged))
    if(!ran){
      box.textContent='Predict the result. Does the signed amount match the source record? Will the signature check pass?'
      return
    }
    const result=!correct&&!unchanged?'Hold · Two errors. The amount was already wrong when signed, then changed again.':
      !unchanged?'Hold · The received amount differs from the signed amount. Request a clean copy.':
      !correct?'Hold · The signature check passes on an incorrect amount. Review the source record before proceeding.':
      'Both checks pass · Continue to the remaining business checks. This does not confirm a credit.'
    box.innerHTML='<strong>'+result+'</strong><div>Source comparison · '+(correct?'Match':'Mismatch')+' · '+money(original)+' vs '+money(signed)+'</div><div>Simulated signature · '+(unchanged?'Pass':'Fail')+' · '+money(signed)+' vs '+money(received)+'</div>'
  }
  const mock = n => btoa(Array.from({length:n},(_,i)=>String.fromCharCode((i*73+29)%256)).join(''))
  const classic = ['ECDSA P-256',mock(64)], pq = ['ML-DSA-65',mock(3309)]
  const rsa = ['RSA-2048',mock(256)]
  function render() {
    const {type,original,signed,received}=amounts()
    const root=profiles[type][0]
    const id=type+'.001.08'
    const baseline = el('baseline').selectedIndex ? rsa : classic
    const profilesForEra = [[baseline],[classic,pq],[pq]]
    const start = `<Envelope>
 <AppHdr>
  <Fr>EBILAEAD</Fr>
  <To>HDFCINBB</To>
  <MsgDefIdr>${id}</MsgDefIdr>
`
    const end = `
 </AppHdr>
 <Document xmlns="urn:iso:std:iso:20022:tech:xsd:${id}">
  <${root}>
    ${body(type,received)}
  </${root}>
 </Document>
</Envelope>`
    const signatures = p => '  <Sgntr>\n'+profilesForEra[p].map(([name,data])=>'   <Signature algorithm="'+name+'">'+data+'</Signature>').join('\n')+'\n  </Sgntr>'
    const size = p => new TextEncoder().encode(start+signatures(p)+end).length
    const bytes = size(era), growth = Math.round((bytes/size(0)-1)*100)
    const mark = document.createElement('mark')
    mark.textContent = signatures(era)
    el('xml').replaceChildren(start,mark,end)
    el('xml').scrollTop = 0
    el('scheme').textContent = profilesForEra[era].map(s=>s[0]).join(' + ')
    el('master').href = 'https://iso20022academy.in/library/'+profiles[type][1]+'/'
    el('master').textContent = 'New to '+type+'? Explore the fields in ISO 20022 Academy →'
    const gauges = [['XML payload',bytes,6000,bytes+' B · +'+growth+'% vs '+baseline[0]],['4 KiB queue',bytes,4096,bytes>4096?'Overflow by '+(bytes-4096)+' B':'Fits · '+(4096-bytes)+' B free'],['Simulated verification',[baseline===rsa?45:80,130,50][era],150,[80,130,50][era]+' µs']]
    el('metrics').innerHTML = '<strong>'+['Legacy signature · migration needed','Dual signatures · transition example','Post-quantum signature · ML-DSA-65'][era]+'</strong>'+gauges.map(([label,v,max,value])=>`<p>${label}<br><b>${value}</b><progress aria-label="${label}" max="${max}" value="${v}" class="${v>max?'warn':''}"></progress></p>`).join('')
    el('requested').textContent=money(original)
    el('signed').textContent=money(signed)
    el('received').textContent=money(received)
    el('original-label').textContent=profiles[type][2]
    el('payment-story').textContent=type==='pacs.008'?
      'Bob asked his bank to send Sweety '+money(original)+'. Compare his instruction with what the bank signed, then compare the signed message with the received copy.':
      type==='pacs.009'?'The treasury team requested a $500,000 transfer between banks. Use the treasury instruction as your source record.':
      'The account ledger shows a $1,250 credit. Compare it with a statement entry sent to a corporate customer.'
    el('explain').textContent=[
      'Classical · The bank signs the XML using '+baseline[0]+'. This method creates a '+(baseline===rsa?256:64)+'-byte signature in our example.',
      'Transition · The bank adds both ECDSA and ML-DSA signatures to the same content. This example assumes both checks are required.',
      'Post-quantum · ML-DSA-65 signs the same fields. Its 3,309-byte signature becomes 4,412 characters in Base64. The amount stays the same.'
    ][era]
    Array.from(el('eras').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===era))
    decision()
  }

  Array.from(el('parts').children).forEach((b,i)=>b.onclick=()=>{part=i;translate()})
  Array.from(el('eras').children).forEach((b,i)=>b.onclick=()=>{era=i;render()})
  el('verify').onclick=()=>{ran=true;decision()}
  el('baseline').onchange=render
  el('after-sign').onchange=render
  el('before-sign').onchange=()=>{
    if(el('message').value==='pacs.008') {
      el('mistake').checked=el('before-sign').checked
      translate()
    }
    render()
  }
  function reset() {
    ran=false
    el('before-sign').checked=el('after-sign').checked=false
    if(el('message').value==='pacs.008') {
      el('mistake').checked=false
      translate()
    }
    render()
  }
  el('clean').onclick=reset
  el('message').onchange=reset
  function carryPayment() {
    el('message').value='pacs.008'
    el('before-sign').checked=el('mistake').checked
    el('after-sign').checked=false
    ran=false
    era=0
    render()
  }
  el('rent').onchange=el('mistake').onchange=()=>{translate();carryPayment()}
  translate()
  render()
  return {incoming,carryPayment}
})()
