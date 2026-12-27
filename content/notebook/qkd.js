// Act III · Teaching models, never real key material.
;(() => {
const {lesson,bit,series,count,bar,strip,path,fmt}=course

lesson(13,
'Two bank offices have an optical link. They want to agree on fresh random material for a later encrypted connection. One engineer sends twelve photons. Her colleague reports only five usable positions. Where did the others go?',
'Give each pulse a seat number',
'Imagine two people independently picking a language for each word in a conversation. Afterwards they compare their language choices. Only some positions used the same language. In BB84 the choice is between two measurement bases, the pairs of directions you tried in Module 3.</p><p>Call the sender Alice and the receiver Bob. In the straight basis, horizontal stands for 0 and vertical for 1. In the diagonal basis, rising stands for 0 and falling for 1. Alice chooses a random bit and a basis. Bob chooses his own basis. If the choices match and the link is ideal, his result agrees with hers.',
'Can they simply keep every click?',
'A click can be perfectly real even when the receiver chose a different basis. Those readings give random results relative to the transmitted bit. They discard incompatible positions in a step called sifting. They also discard positions where no detection was recorded.',
'Sift a row of pulses',
'Read each column vertically. A plus means straight, a cross means diagonal and a dot means no detection. Predict which columns survive. For teaching, both logs are shown together. These public sample bits have no secret value.',
[['Pulses','12 pulses','24 pulses'],['Loss','Ideal link','One in four on average','Half on average']],
(size,l)=>{
 const n=size?24:12
 const rows=series(n,()=>{
   const a=bit(),b=bit(),x=bit(),lost=Math.random()<[0,.25,.5][l]
   return ['+×'[a],lost?'·':'+×'[b],x,lost?'·':a===b?x:bit(),!lost&&a===b?'✓':'·']
 })
 const k=rows.filter(r=>r[4]==='✓').length
 return [k+' positions retained', 'Matching bases select the columns. Coincidentally matching digits in other columns do not qualify.',strip(...['A basis','B basis','A bit  ','B bit  ','Keep   '].map((s,j)=>s+'  '+rows.map(r=>r[j]).join('')))]
},
'What can travel in public?',
'The devices can compare which bases they used over a channel that authenticates the participants. They avoid publishing all retained values. They sacrifice a sample to estimate errors, reconcile remaining disagreements and compress the result to limit information available to others. Those steps need a protocol designed for the actual equipment.</p><p>The shared material can support later encryption. Bob’s $400 instruction stays a normal payment message. The table above stops at sifting, well before any usable secret exists.',
[['Which column survives sifting?','A detection with matching bases','Any equal pair of bits','The basis choices determine eligibility.'],['With random independent bases and no loss, how many positions survive on average?','About half','All of them','For either sender choice, one of two receiver choices matches.']],
'Walk through one kept column and one discarded column. Explain why neither bank can treat the displayed row as a production key.')

lesson(14,
'Two link reports each list eight disagreements. The first compares 400 positions and the second compares 40. Should the operations team treat the reports alike?',
'Choose the denominator',
'Think of checking a supermarket delivery. You ordered a thousand items, nine hundred arrived and you opened forty boxes. If eight of those boxes contain the wrong item, your observed error fraction is eight out of forty. Missing packages belong in a different report.</p><p>On a quantum link, compare only a designated sample of sifted bits. Sifted means there was a detection and the two bases matched. The endpoints reveal sample values over authenticated communication, count disagreements and remove the revealed positions from material that could become secret.',
'Would an empty sample mean zero errors?',
'It means you have no estimate. Dividing by zero gives no rate. A dashboard that reports zero in this situation makes a silent detector look wonderfully reliable.',
'Run the link review',
'Hold disagreements at eight and change the sample size. Then try the same sample under different alarm policies. The Observatory uses a simplified 11% rule. This exercise deliberately lets you change the rule.',
[['Compared positions','400 positions','40 positions','100 positions','No sample'],['Disagreements','8 errors','4 errors','11 errors','0 errors'],['Illustrative threshold','11%','5%','15%']],
(i,j,k)=>{
 const n=[400,40,100,0][i],e=[8,4,11,0][j],limit=[11,5,15][k]
 if(!n)return ['No estimate','No positions were compared. Ignore the error selector until a sample is available.']
 const rate=100*e/n
 return [fmt(rate)+'% QBER · '+(rate>limit?'pause and review':'within the demo limit'),e+' ÷ '+n+' × 100. The rule here triggers strictly above '+limit+'%. A production decision needs more evidence.',bar(e,n,'Disagreements')]
},
'Why the alarm cannot name Eve',
'Eve is the conventional name for a hypothetical eavesdropper. In this exercise we have only a count. Misalignment, detector noise and other disturbances can also cause disagreement. A high reading can justify pausing a demonstration without establishing a cause.</p><p>Samples fluctuate. One additional error moves a 40-position estimate by 2.5 percentage points. In a sample of 400 it changes the rate by only 0.25 points. Real protocols account for statistical uncertainty and equipment assumptions. A universal threshold would hide those differences.',
[['Which sample has the larger observed rate?','8 out of 40','8 out of 400','The smaller denominator gives 20% instead of 2%.'],['Can publicly compared positions remain secret?','No','Yes, when they matched','Disclosure reveals their values regardless of agreement.']],
'Brief the operations team on eight errors out of forty. Give a rate, a proposed response under the demo rule and one conclusion the evidence cannot support.')

lesson(15,
'An equipment vendor shows two banks perfectly opposite lists of bits. “Proof of entanglement,” says the brochure. The engineer remembers the gloves from Module 5. What extra evidence should she request?',
'Ask several different questions',
'Imagine two examiners who each independently choose one of two questions for every trial. Each gets a yes or no answer. At the end they sort their records into four piles according to which questions were asked. Studying all four relationships tells them more than one perfect pile.</p><p>A Bell test compares correlations across measurement settings with limits that apply to certain classical explanations under specific assumptions. E91, named after Artur Ekert’s 1991 proposal, brings this idea into quantum key distribution. Some pairs serve as checks. Other compatible pairs can contribute to shared data.',
'If the same test always gives opposite bits, why run more tests?',
'A source could send two ordinary instructions, one saying 0 and the other 1. That would explain the single test. A Bell experiment examines a pattern across several choices. The choices, timing and treatment of missing events matter.',
'Sort the paired records',
'This exercise illustrates just the bookkeeping of one E91-style design. It uses a pair chosen to give opposite results in the shared setting. Compare the checks reserved for analysis with the positions available for later processing.',
[['Pairs detected','40 pairs','120 pairs'],['Reserved for checks','25%','50%','75%'],['Clock alignment','Matched IDs','IDs unresolved']],
(s,c,bad)=>{
 const n=s?120:40,k=n*(c+1)/4
 if(bad)return ['Pairing unresolved','Without matching event identities, the two sets of timestamps cannot support this comparison.']
 const a=series(10,bit)
 return [k+' checks · '+(n-k)+' candidate positions','Ten sample outcomes from the shared setting. In this ideal example one side reverses its labels to align the data. This display does not perform a Bell test.',strip('Site A  '+a.join(' '),'Site B  '+a.map(x=>1-x).join(' '),'Aligned '+a.join(' '))]
},
'What the equipment certificate leaves open',
'Reserving more positions gives the statistical analysis more observations but leaves fewer candidate positions. A real design sets those numbers using a security analysis. You cannot infer security from the length of the surviving row.</p><p>Device-independent protocols aim to reduce reliance on detailed internal models of devices. They still require assumptions about the experiment and its surroundings. Ask the vendor for the specific protocol, the checks actually performed, detector performance and how the sites authenticate their classical messages.',
[['Where should disclosed test pairs go?','Into the analysis sample','Into the final secret as well','Public checks consume those positions.'],['Do opposite bits alone establish Bell correlations?','No','Yes','An ordinary source can prearrange opposite answers in one setting.']],
'Explain to the purchasing team why a screenshot of perfectly paired digits is an incomplete acceptance test.')

lesson(16,
'A short optical link works in the lab. The same equipment is moved to two branches 100 km apart and the click count drops sharply. Is 100 km a magic boundary?',
'Pay a toll at every segment',
'Imagine a leaky irrigation pipe. Each section lets through a fraction of the water that enters it. If two sections each pass half, a quarter of the original amount arrives. The losses compound because the second section starts with less.</p><p>Optical engineers describe this with decibels, abbreviated dB. A loss of 10 dB leaves one tenth of the incoming power. Another 10 dB leaves one hundredth of the original. Using dB makes it convenient to add the contributions of cables and connectors.',
'What would a second identical 50 km span do?',
'In our example each kilometer costs 0.2 dB. Fifty kilometers costs 10 dB, leaving one tenth. A hundred kilometers costs 20 dB, leaving one hundredth. Real installations need measured values for their wavelength, splices and equipment.',
'Draw a link budget',
'Start with 100,000 single-photon trials. Allow for fiber attenuation, fixed connector losses and detector efficiency. Read the expected detections as a long-run average. Fractional values are possible for an average.',
[['Fiber length','50 km','100 km','150 km','200 km'],['Extra losses','0 dB','3 dB','10 dB'],['Detector efficiency','100%','50%','20%']],
(i,j,k)=>{
 const loss=(i+1)*10+[0,3,10][j],arrive=100000*10**(-loss/10),hits=arrive*[1,.5,.2][k]
 return [fmt(hits)+' expected detections','The channel loses '+loss+' dB. Only detected events can proceed to sifting. Dark counts and background light are omitted.',path('100,000 sent',fmt(arrive)+' arrive',fmt(hits)+' detected')]
},
'Move the relay onto your trust map',
'A classical network can regenerate a signal at a midpoint. For unknown quantum states, the copying limit from Module 4 matters. One practical architecture uses two separate links ending at a trusted facility. That site participates in the key handling and needs its own controls.</p><p>On paper, splitting 100 km into two 50 km links improves the expected count on each span. It also creates a dependency on the intermediate site. Track who operates it and what happens if the facility is unavailable.',
[['Two losses of 10 dB leave how much?','One hundredth','One fifth','Each span passes one tenth of what enters it.'],['Are detected photons already final key bits?','No','Yes','Detection precedes sifting and further checks.']],
'Give the network team a physical reason and a trust reason for reviewing a proposed midpoint relay.')

lesson(17,
'At noon a satellite passes over the ground station. At 3 pm the clouds roll in. The bank expects its service to keep running all night. How much reserve should the team plan for?',
'Think of a rooftop water tank',
'Rain fills the tank in bursts. The kitchen draws water all day. A full tank at lunchtime tells you little about tomorrow morning unless you know the rate of use and the next chance to refill it.</p><p>A satellite quantum link sends light through free space to or from a ground station. A pass is the interval during which the satellite is in view and a link can be attempted. Pointing, atmospheric conditions and processing affect how much usable material the link delivers. A pass can deliver nothing.',
'If the daily total meets demand, are we covered?',
'Timing still matters. Morning demand can exhaust a reserve before the afternoon delivery. A later surplus cannot satisfy a request that already missed its deadline.',
'Run a day at the ground station',
'Each fictional block is one unit of approved material for a session refresh. Start at midnight, receive deliveries at the start of hours 6 and 18, and draw hourly. Unserved requests are counted separately. There is no assumption of one block per payment.',
[['Opening reserve','4 blocks','12 blocks','24 blocks'],['Passes','Both clear','Morning missed','Evening missed','Both missed'],['Demand','1 block per hour','2 blocks per hour']],
(a,b,c)=>{
 let stock=[4,12,24][a],miss=0,first,log=[]
 for(let h=0;h<24;h++){
   if((h===6&&!(b&1))||(h===18&&!(b&2)))stock+=12
   const gap=Math.max(0,c+1-stock)
   if(gap&&first===undefined)first=h
   miss+=gap
   stock=Math.max(0,stock-c-1)
   if(h%6===5)log.push((h+1)+'h · '+stock+' left')
 }
 return [miss?miss+' unserved blocks':'Demand covered',miss?'First shortage at hour '+first+'. Later deliveries only cover future demand.':'All hourly withdrawals were covered for this one day.',path(...log)]
},
'Ask who sees the key material',
'One satellite design may connect different ground stations at different times and require trust in the satellite. Other designs distribute entangled pairs. The word satellite alone tells you too little about that trust relationship.</p><p>For a bank pilot, separate the capacity question from the outage decision. Establish the approved behaviour when the pool runs short, who receives an alert and whether the affected service must pause. The simulation counts gaps without inventing a fallback.',
[['What can a positive closing balance hide?','An earlier service gap','Guaranteed coverage at every hour','The closing balance omits the order of events.'],['Do all satellite designs have identical trust requirements?','No','Yes','The protocol determines which components handle sensitive material.']],
'Describe a day when both passes succeed but the service still misses a request. Explain how you would change the opening reserve.')

lesson(18,
'A director wants one quantum upgrade for every phone, every partner API and a dedicated cable between two data centers. Which part of that request needs a second look?',
'Separate the job from the equipment',
'Think about delivering a locked box. Someone must arrange a shared secret, someone must protect the contents, and the receiver needs a way to recognize the sender. These are three decisions. One product name rarely explains all three.</p><p>Quantum key distribution, or QKD, uses physical quantum signals to help distant endpoints produce shared material. Post-quantum cryptography, or PQC, includes software algorithms for key establishment and digital signatures. Ordinary computing hardware can execute them. A phone can receive a software update without acquiring a dedicated photon detector.',
'Would a private fiber link settle the sender’s identity?',
'The endpoints still need to authenticate their classical conversation. Otherwise the physical link by itself has not established who is participating. The bank also needs a policy for which service may use a key and for what purpose.',
'Choose an architecture to review',
'Pick a job, a deployment and a proposal. This is a first feasibility check. It assumes the conventional endpoints can run approved software. It cannot approve a production design.',
[['Goal','Establish shared material','Sign a statement'],['Deployment','Mobile customer','Equipped optical sites'],['Proposal','QKD link','ML-KEM in authenticated protocol','ML-DSA signature']],
(job,site,method)=>{
 const ok=job?method===2:method===1||(!method&&site===1)
 const why=job?'A statement needs a signature service and trusted verification keys.':method===2?'A signature alone does not establish the shared session secret.':method===1?'Check protocol support, endpoint authentication and interoperability.':site?'Review the authenticated classical channel, optical budget and facility trust.':'This mobile example has no quantum optical endpoint.'
 return [ok?'Candidate for further review':'Revisit the proposal',why,path(job?'Statement':'Shared material',['QKD','ML-KEM','ML-DSA'][method])]
},
'Draw the payment separately',
'Return to Bob’s rent. His bank may negotiate an authenticated encrypted session with a partner. It can separately sign the payment instruction so a later reader can validate it. The receiving bank still checks the currency, amount, customer and payment reference.</p><p>For a fixed link, a team could additionally study QKD if its requirements and approved design justify the equipment. That introduces provisioning, monitoring and trust decisions. In Act IV we’ll start with the software interfaces so you can recognize each job in a design review.',
[['What can run on an ordinary bank server?','A PQC software implementation','A complete optical QKD link with no optical equipment','The physical link requires dedicated components.'],['What remains after establishing a secret?','Protecting application traffic','Nothing at all','An approved protocol still has to use the secret to protect the data.']],
'Give the director one recommendation for a mobile app and one extra question for an equipped data-center link.')
})()

