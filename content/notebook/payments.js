// Act V · The payment journey.
;(() => {
const {lesson,series,fmt,strip,path,bar}=course
lesson(25,
'Bob sends Sweety $400. You open a pacs.008 and find several names that look like senders and receivers. Which two should appear on the customer receipt?',
'Read the envelope before the letter',
'Imagine a parcel for Sweety. The outer label names the two sorting offices handling this leg. Inside, a note says who bought the gift and who should receive it. The same people need not appear on both labels.</p><p>ISO 20022 gives financial institutions a common vocabulary. XML uses named tags to organize the data. A pacs.008 is a financial institution to financial institution customer credit transfer message. The debtor is the party paying, the creditor is the party receiving, and agents are the institutions acting for those parties.',
'If the next bank changes, does Sweety’s name have to change?',
'No. A different institution can handle a leg while Bob and Sweety remain the business parties. A routing change can still require new message identifiers, validations and signatures under the applicable scheme.',
'Read the message by layer',
'Switch between routing, customer and settlement fields. Then change the next receiver. Compare which lines change. These are abbreviated teaching fragments, with message structures and namespaces omitted.',
[['Layer','Business header','Customer parties','Settlement fields'],['Next receiving institution','Bank B','Intermediary C']],
(i,r)=>{
 const to=r?'BANK C':'BANK B'
 const fields=[['Fr → BANK A','To → '+to,'MsgDefIdr → pacs.008.001.08'],['Dbtr / Nm → Bob','Cdtr / Nm → Sweety','EndToEndId → RENT-400'],['IntrBkSttlmAmt → 400.00','Ccy → USD','IntrBkSttlmDt → 2026-12-28']]
 return [['Application routing','Payment parties','Interbank settlement'][i],['The receiving institution for this leg is '+to+'.','The customer names and reference remain fixed in our story.','We assume no fees or conversion. Real instructed and interbank amounts can differ.'][i],strip(...fields[i])]
},
'Read one amount all the way through',
'In the fragment <code>&lt;IntrBkSttlmAmt Ccy="USD"&gt;400.00&lt;/IntrBkSttlmAmt&gt;</code>, the text between the tags is the amount. The attribute named Ccy identifies the currency. Interbank settlement amount tells you what the institutions are settling on this leg. It alone cannot prove that Sweety has been credited.</p><p>The message definition describes structure. A market practice or scheme profile can add requirements. If a Business Application Header is used, inspect its signature rules and the exact content covered. You cannot deduce all channel protections by reading the XML.',
[['Where does Sweety appear in this example?','Creditor name','Header destination','The creditor is the customer intended to receive funds.'],['Does seeing 400.00 alone identify the currency?','No','Yes','Read Ccy alongside the amount.']],
'Explain to Bob why the next receiving bank may change while the creditor remains Sweety. Name the field you would check for currency.')

lesson(26,
'A $400 instruction fits into a queue comfortably. After the team changes only the signature format, the same instruction is reported as too large. Where did the extra bytes come from?',
'Pack the parcel in the right order',
'The payment body is like a book. Its signature is an attachment. The XML tags are packaging. The queue measures the whole parcel at its boundary, even though the amount inside the book never changes.</p><p>A byte is eight bits. A kibibyte, written KiB, is 1,024 bytes. Binary signature data often needs a text representation in XML. Base64 groups three input bytes and writes four characters. A final group with fewer bytes still takes four characters in the padded form used here.',
'How many characters do four raw bytes need?',
'The first three bytes fill one group. The fourth starts another. Two groups of four characters give eight. To calculate the length, divide the input size by three, round up to a whole group and multiply by four.',
'Pack the queue message',
'Start with 1,200 bytes of XML including empty signature wrappers. Add padded Base64 values, then compare with the selected limit. In the dual example the two values are encoded separately. Ignore whitespace wrapping and transport headers.',
[['Signature payload','64 B ECDSA example','3,309 B ML-DSA-65','Both signatures'],['Other XML','1,200 bytes','3,000 bytes','6,000 bytes'],['Queue limit','4 KiB','8 KiB','16 KiB']],
(s,b,c)=>{
 const raw=[[64],[3309],[64,3309]][s],encoded=raw.reduce((sum,x)=>sum+4*Math.ceil(x/3),0)
 const body=[1200,3000,6000][b],limit=4096*2**c,total=body+encoded
 return [fmt(total)+' bytes · '+(total>limit?'over by '+fmt(total-limit):fmt(limit-total)+' free'),fmt(body)+' original bytes plus '+fmt(encoded)+' encoded bytes. Compare with the Workshop, where you can inspect the actual sample text.',bar(total,limit,'Queue capacity in bytes')]
},
'Check the other boundaries',
'With a 1,200-byte body and ML-DSA-65, the total is 1,200 + 4,412 = 5,612 bytes. A 4 KiB queue is short by 1,516 bytes. An 8 KiB queue has 2,580 bytes left. The payment itself is still $400.</p><p>Follow the serialized example through the API gateway, broker, downstream reader and audit store. Each can apply a different limit. Check whether the limit counts the body alone, an envelope or the final transmitted frame. A demonstration limit of 4 KiB is an assumption for this lesson.',
[['Which value belongs in a UTF-8 XML size budget?','The encoded character bytes','Only the raw signature length','Each Base64 character is one UTF-8 byte here.'],['Does a larger queue change the payment amount?','No','Yes','Buffer capacity is a transport property.']],
'Show a teammate the arithmetic behind the 1,516-byte overflow without opening a calculator.')

lesson(27,
'A bank can process 1,000 payments per second. Bob’s transfer still takes nearly a second in a Friday burst. How can both observations be true?',
'Join the checkout line',
'A cashier scans one basket every minute. If you arrive at an empty counter you finish in a minute. If nine people arrive just before you, you finish in ten. The cashier’s speed never changed.</p><p>Real-time gross settlement, or RTGS, settles individual transfers rather than combining them into one net obligation. Each transfer still has to satisfy the relevant requirements, which can include available liquidity. Our experiment isolates just one software step before settlement, signature verification.',
'What will the last customer experience if everyone arrives at once?',
'With one worker, each item waits for all earlier items. With four identical workers and independent jobs, four can finish per round. Even when average capacity looks comfortable, a burst can leave a long tail of waiting times.',
'Run the Friday burst',
'All requests arrive together at time zero. Each worker takes a fixed fictional time per verification. Compare the median and 99th percentile, then change the number of workers. No actual cryptographic benchmark runs here.',
[['Burst','100 payments','1,000 payments','5,000 payments'],['Workers','1 worker','4 workers','8 workers'],['Time per verification','0.5 ms','1 ms','3 ms']],
(n,w,t)=>{
 const size=[100,1000,5000][n],workers=[1,4,8][w],ms=[.5,1,3][t]
 const finish=p=>Math.ceil(Math.ceil(p*size)/workers)*ms
 return ['p50 '+fmt(finish(.5))+' ms · p99 '+fmt(finish(.99))+' ms','Ideal steady capacity is '+fmt(1000*workers/ms)+' per second. The last payment waits '+fmt(finish(1)-ms)+' ms before its own verification.',strip('First completion  '+ms+' ms','Last completion   '+fmt(finish(1))+' ms')]
},
'Read a percentile like a place in line',
'Sort completion times from fastest to slowest. For 100 requests, p99 in our nearest-rank calculation is the 99th value. With one worker and one millisecond per job, it is 99 ms. With four workers the same request completes in round 25. Its own check still takes one millisecond.</p><p>Real deployments have scheduling, network and hardware constraints. Collect a timestamp for arrival, verification start, verification end and final acknowledgement. A hold for missing funds should be reported separately from slow verification.',
[['What does p99 describe here?','A completion time near the slow end','The number of workers','It is a position in sorted completion times.'],['Do four workers make one isolated check four times faster here?','No','Yes','Each check takes the same time. More checks can run concurrently.']],
'Explain why the first and last payments have different latency despite identical verification work. Name a delay this model leaves out.')

lesson(28,
'The bank upgrades the connection from its payments app to its gateway. Sweety’s bank asks for proof that the next leg has also changed. The project team has a screenshot of the first connection. Is that enough?',
'Draw a doorway at every endpoint',
'An API is an agreed way for one program to ask another for a service. A gateway accepts requests, applies rules and may start a new connection to a downstream service. When a gateway terminates TLS, it is an endpoint of that protected conversation.</p><p>With mutual TLS, also called mTLS, both participants authenticate one another during the handshake. Each new connection has its own participants and negotiated protection. A signed document can travel through several such connections, provided the covered representation is preserved.',
'Who is talking to the receiving bank on the second leg?',
'In our example it is the gateway. Its identity and session settings matter on that leg. The original app’s successful connection establishes facts about the first conversation.',
'Inspect the route evidence',
'The pilot requires a documented target profile on both legs plus a separate message validation result. Select the evidence you have. The profiles are fictional and do not describe a live SWIFT configuration.',
[['App to gateway','Target confirmed','Earlier profile'],['Gateway to partner','No evidence','Earlier profile','Target confirmed'],['Message signature','Verified','Awaiting result']],
(a,b,c)=>{
 const missing=[a?'first hop':'',b!==2?'partner hop':'',c?'message verification':''].filter(Boolean)
 return [missing.length?'Review '+missing.join(', '):'Pilot evidence complete',b===0?'Unknown means the team has no record yet. It cannot infer the settings.':'Each hop is assessed separately from the document.',path('App',a?'Earlier':'Target','Gateway',['Unknown','Earlier','Target'][b],'Partner')]
},
'Ask for evidence at the right boundary',
'For an interbank API pilot, record the endpoint identities, negotiated profile, time of the test and outcome. Link those records to a synthetic reference. For a managed financial messaging service, confirm the service-specific requirements and the evidence available from its operator. Different network arrangements can have different boundaries.</p><p>A successful session tells you the connection was established. A delivery acknowledgement tells you something reached a destination. The credit to Sweety’s account needs its own evidence. Keep those events on separate lines in the investigation.',
[['What does mutual mean here?','Both endpoints authenticate','Two payments are sent','Mutual describes the identity checks.'],['Can a message signature persist beyond a TLS connection?','Yes, if the covered content is preserved','No, it always disappears','The signature belongs to the message profile.']],
'Draw the two conversations. For each, name the two parties and one item of evidence the partner can request.')

lesson(29,
'During a recovery drill the primary signing device goes offline. The standby device is powered on, connected and showing green. Yet the bank cannot sign a single pilot payment. What does a green light actually prove?',
'Visit the controlled stamp room',
'Imagine a bank keeps its official stamp in a guarded room. An approved clerk sends in a document and receives a stamped copy. The clerk does not carry the stamp home. A hardware security module, or HSM, provides a managed boundary for sensitive key operations.</p><p>The payment service identifies a key through a reference and asks for an operation. The device and its policy decide whether to perform it. Firmware is the software inside the device. A provider is the interface used by the application to request work. Both must support the approved operation.',
'Can two devices of the same model behave differently?',
'Yes. Firmware versions, enabled modes, permissions and provisioned keys can differ. An online health check may confirm only that a device answers a basic request.',
'Run a failover drill',
'The primary site supports the test profile. Move traffic to the standby. Check capability, authorized access to a recovery key and capacity. Assume 600 requests per second with no spare queue in this simplified drill.',
[['Active site','Primary site','Standby site'],['Standby configuration','Older firmware','No authorized recovery key','Profile and key ready'],['Standby capacity','400 per second','800 per second']],
(s,c,t)=>{
 const capacity=s?(t?800:400):1000
 const ready=!s||c===2
 const reason=!s?'Primary active. Standby settings have not been exercised.':c===0?'The required operation is unavailable.':c===1?'The service cannot use the required test key.':capacity<600?'At this rate the backlog grows by 200 requests each second.':'The standby handles the illustrative load. Validate the signed test output independently.'
 return [ready?(capacity>=600?'Capacity available':'Capacity shortfall'):'Signing unavailable',reason,bar(ready?Math.min(600,capacity):0,600,'Requests served per second')]
},
'Recover the service, then prove the result',
'Start with a controlled test identity and a synthetic instruction. Run the approved recovery process, sign at the standby, and ask a separate verifier to check the output. Record the key reference, profile, elapsed time and audit evidence. Production secrets stay within approved controls.</p><p>Finally compare capacity with peak demand. A working key and correct signature still leave an operational problem if the queue grows continuously. Include maintenance windows and recovery time in the release review.',
[['What does a basic online check prove?','The device responds to that check','Every approved profile works','Capability and authorization need their own tests.'],['At 600 incoming and 400 served per second, what happens after ten seconds?','2,000 requests remain unserved','200 remain unserved','The gap is 200 per second for ten seconds.']],
'Explain why a standby can be reachable, capable and still unable to serve the payment application.')

lesson(30,
'Bob presses Send once. His bank posts $400, but the acknowledgement gets lost. The gateway retries the instruction. Sweety opens her app. What balance should she see?',
'Build one transfer from the beginning',
'Give the instruction a stable reference, RENT-400, and start a simplified ledger with $1,000 for Bob and $100 for Sweety. A ledger is a record of account entries. Our model combines two customer balances in one teaching ledger. Real cross-bank payments have additional settlement and reconciliation records.</p><p>The gateway establishes an authenticated channel. A verifier checks the message profile and signed content. The parser reads the structured fields. The engine checks for a previous instruction, authorization and available funds. Only then does this model post a debit to Bob and an equal credit to Sweety.',
'What happens between posting the money and sending the reply?',
'The system must remember the completed result durably. In this model the paired ledger entries and the record for RENT-400 commit together. If the reply is lost, the same request can retrieve that result. This property of repeated requests having the same business effect is called idempotency.',
'Replay RENT-400',
'Each run starts with the original balances. Try a lost reply, then send the same instruction twice. Change the signature profile and repeat. Finally hold verification or choose an amount larger than Bob’s balance.',
[['Approved test profile','Classical','Post-quantum'],['Delivery','One request','Lost reply and retry','Three identical requests'],['Business case','Approved $400','Verification pending','Request for $1,200','Approval pending']],
(profile,d,c)=>{
 let bob=1000,sweety=100,posted=false
 const events=series(d+1,i=>{
   if(c===1)return 'Hold · verify signature'
   if(posted)return 'Return prior result'
   if(c===3)return 'Hold · approval pending'
   const amount=c===2?1200:400
   if(amount>bob)return 'Insufficient funds'
   bob-=amount
   sweety+=amount
   posted=true
   return d===1?'Posted · reply lost':'Posted'
 })
 return ['Bob $'+fmt(bob)+' · Sweety $'+fmt(sweety), (profile?'Post-quantum':'Classical')+' test profile. '+(posted?'1 posting':'0 postings')+', combined balance $'+fmt(bob+sweety)+'. '+(posted?'Reconcile the result against the payment reference.':'No debit or credit has occurred.'),path(...events)]
},
'Close the support call',
'After one approved transfer, Bob has $600 and Sweety has $500. The total remains $1,100. The retry should return the recorded outcome. Checking only the total is insufficient. Two identical $400 postings would also conserve the total while charging Bob twice. Check the posting count and individual balances too.</p><p>In production a reference has a defined scope. The engine must compare the business content and handle conflicts rather than treating a changed request as the same payment. Teams also reconcile external settlement records, exceptions and acknowledgements. Those responsibilities remain when the signature provider changes.',
[['A reply times out. What do you know?','The caller lacks a reply','The debit definitely failed','A timeout can occur after a successful commit.'],['Which checks expose a duplicate debit in this example?','Balances and posting count for RENT-400','Only the combined $1,100','A second balanced transfer also conserves the total.']],
'Give a one-minute design review. Trace the $400 from a protected channel to the ledger, explain what happens after a lost reply, and name the evidence you would save. Then return to Module 1 and decode the two confirmation lights again.')
})()

