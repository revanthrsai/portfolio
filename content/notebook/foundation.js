// Act I · Module 1 lives in bits.js.
;(() => {
const {lesson,bit,series,count,bar,strip,path}=course

lesson(2,
'Bob flips one coin, photographs it, then makes 100 prints. Sweety flips 100 coins and takes one photograph of each. Both bring you 100 pictures. Whose pile would you use to estimate how often heads comes up?',
'Count the preparations',
'You need Sweety’s pile. Bob has 100 records of a single event. This distinction matters every time someone says they measured a qubit 100 times.</p><p>In Module 1 a rising diagonal photon could leave by either the horizontal or vertical exit. Call those exits 0 and 1. Preparing means setting up the starting state. Measuring means choosing a question and recording the answer. For this lesson imagine a reusable qubit that survives an ideal measurement. Many real photon detectors absorb the photon, so we need this extra assumption.',
'The first reading was 1. What happens if I ask again?',
'An ideal measurement in this basis leaves the qubit in the state associated with 1. Repeat the same measurement immediately and you get 1 again. Prepare the original diagonal state again and the odds return to 50–50. The measuring device has changed what you can predict.',
'One preparation or a hundred?',
'Predict the number of different digits in each row. Run each mode twice. In the last mode we switch between the horizontal/vertical and diagonal questions on every reading.',
[['Procedure','Fresh diagonal each time','Same qubit, same basis','Same qubit, alternate bases'],['Readings','20 shots','100 shots']],
(mode,size)=>{
 const n=size?100:20,first=bit()
 const results=series(n,i=>i===0||mode===1?first:bit())
 const ones=results.filter(Boolean).length
 return [ones+' ones and '+(n-ones)+' zeros', ['Every preparation resets the odds. A short run can lean either way.','The first result sets the state for every later reading. Try again to get a new first result.','Every change of basis makes the next answer uncertain again. Here the digits label exits in alternating bases.'][mode],strip(results.join('').match(/.{1,20}/g).join('\n'))+bar(ones,n,'Ones')]
},
'Why a repeated answer can mislead',
'Suppose Bob sees twenty ones in a row. If he kept measuring one unchanged qubit, a first result of 1 explains the entire row. If he prepared twenty separate diagonal states, that same row would be very unusual. A list of digits makes sense only when you know how it was collected.</p><p>Think back to Bob’s $400 rent payment. Refreshing one receipt twenty times gives twenty views of the same transaction. To estimate the usual time for rent payments to arrive, you need a collection of different transfers.',
[['Which procedure tests the original 50–50 preparation?','Prepare again before each shot','Repeat one result','A fresh preparation gives each trial the original odds.'],['Does measurement always change the answer to the next identical question?','No','Yes','The measured state can already agree with the question being asked.']],
'Explain to Sweety why one hundred identical results could be perfectly ordinary. Include the question you would ask about the equipment first.')

lesson(3,
'Turn a pair of polarized sunglasses in front of a bright LCD screen. At one angle the display may almost disappear. What changed while the screen kept showing the same picture?',
'Choose a direction',
'Imagine threading a long ruler through a narrow slot. Alignment matters. Light has a direction of oscillation called polarization, and a polarizer selects a component along its own direction. The ruler picture gets you started, but a slanted photon behaves differently from a solid ruler.</p><p>Imagine a single photon and a two-exit analyzer. Its first exit corresponds to a chosen direction. The second corresponds to the direction at right angles to it. Together they form a measurement basis. We collect both exits so we can distinguish a second outcome from a missing photon.',
'What would half a photon look like at 45 degrees?',
'Each detected photon gives one full click in this model. Half describes a fraction over many trials. With a single absorbing filter like sunglasses, photons that fail to pass never reach your eye.',
'Rotate the analyzer',
'Keep the source horizontal. Try the first exit at 0°, 45° and 90°. Then rotate both the source and analyzer by the same amount. Watch how the difference between the two angles determines the split.',
[['Source direction','0°','30°','45°','90°'],['First exit','0°','30°','45°','60°','90°']],
(s,d)=>{
 const a=[0,30,45,90][s],b=[0,30,45,60,90][d],gap=Math.abs(a-b)
 const p=Math.cos(gap*Math.PI/180)**2,k=count(200,p)
 return [gap+'° apart · '+Math.round(100*p)+'% expected at exit 0',k+' clicks at exit 0 and '+(200-k)+' at exit 1. '+(gap===45?'Both exits are equally likely.':'Repeat to compare observed counts with the prediction.'),bar(k,200,'Exit 0')]
},
'From angles to numbers',
'Here’s the rule behind the experiment. Take the angle between the source and the first exit. The fraction expected there is the square of its cosine. Cosine measures how much one direction lines up with another. At 60 degrees the alignment is one half. Squaring one half gives one quarter. Expect roughly 50 clicks out of 200.</p><p>A bank testing an optical link can send a known pattern and compare counts. Small alignment errors can give occasional wrong clicks even when every device powers on correctly.',
[['Both settings turn from 0° to 45°. What changes?','The expected counts stay the same','The first exit becomes random','The relative angle remains zero.'],['A single diagonal photon enters a horizontal test. How many exits click ideally?','One','Two half-strength clicks','The probabilities describe repeated trials.']],
'Use the sunglasses example to explain the difference between losing light and detecting it at the second exit.')

lesson(4,
'Bob can email Sweety a receipt and keep the original. The network team wants an equally convenient backup of every unknown qubit arriving at its optical relay. Can they build a quantum photocopier?',
'Separate a recipe from a specimen',
'You can make two cups of tea from a written recipe. Now imagine being given one sealed cup, no recipe and one chance to taste it. What you can learn depends on the test you choose. Quantum mechanics makes a stronger statement. No device can perfectly duplicate every possible unknown quantum state while preserving the original.</p><p>Take the horizontal and rising diagonal from our last experiment. A horizontal reading of 0 fits either preparation. If you always rebuild a horizontal photon on seeing 0, sometimes you’ll be rebuilding the wrong thing.',
'What if the sender promises to use only horizontal or vertical?',
'Those two states can be distinguished perfectly in one agreed basis. Measure in that basis and prepare two new photons from the result. This restricted task is possible. A universal copier would also need to work when the sender can choose any superposition.',
'Test a proposed copier',
'The machine reads one basis and prepares a replacement matching its answer. A referee knows the recipe and checks the replacement in the original basis. Try a mismatch. Compare the pass count with preparing directly from the recipe.',
[['Original','Horizontal','Rising diagonal'],['Machine','Read horizontal / vertical','Read diagonals','Use known recipe']],
(s,m)=>{
 const exact=m===2||m===s,k=exact?100:count(100,.5)
 return [k+' of 100 replacements passed',exact?'The recipe or a compatible measurement was available. This is a restricted set of inputs.':'The measurement in the other basis discarded the original direction. Some replacements still pass by chance.',bar(k,100,'Referee accepted')]
},
'What the referee proved',
'A failed check gives a concrete counterexample to this machine. Passing a finite set of checks cannot prove that a universal copier exists. The no-cloning theorem is a mathematical result, and the little experiment illustrates why a read-and-prepare shortcut runs into trouble.</p><p>That distinction matters on long links. An ordinary network relay can read bits and send a fresh copy. A quantum network designer has to account for the state being carried, the purpose of the relay and which sites must be trusted.',
[['Can we send the same known preparation twice?','Yes','No','Following a known recipe twice is allowed.'],['A copier passed every horizontal test. Is it universal?','The evidence is insufficient','Yes, all inputs are covered','A diagonal input asks a different question of the machine.']],
'Explain why a backup of a bank statement is straightforward while a backup of an arbitrary unknown photon state is a different request.')

lesson(5,
'Two branches open parcels at noon. Dubai finds a red glove and Bengaluru finds a blue one. Each branch can now guess the other colour. Have they just demonstrated entanglement?',
'Start with an ordinary correlation',
'Someone could have packed one glove of each colour at the warehouse. The outcomes are correlated because learning one tells you something about the other. That alone says nothing about quantum physics.</p><p>Now imagine a source sending two photons, one to each branch. For a particular entangled state called a Bell pair, the joint preparation gives matching outcomes when both sides use the same horizontal/vertical test or the same diagonal test. Each branch still sees its own unpredictable list of zeros and ones.',
'Could a simpler source send matching horizontal or vertical photons instead?',
'That recipe reproduces the agreement in the horizontal test. Turn both analyzers to the diagonals and each photon in this simpler preparation has independent 50–50 outcomes. The agreement falls to roughly half. We can compare these two particular models without claiming to rule out every alternative.',
'Compare the branch logs',
'Choose a source, then change the two detector settings. Each position in the two rows refers to one shared pair. Count agreements before looking at the total.',
[['Source','Ideal matching Bell pair','Matching random horizontal or vertical pair'],['Branch settings','Both horizontal / vertical','Both diagonal','Different bases']],
(s,m)=>{
 const match=m===0||(!s&&m===1),a=series(24,bit),b=match?a.slice():series(24,bit)
 const n=a.filter((x,i)=>x===b[i]).length
 return [n+' of 24 pairs agree',match?'The joint preparation predicts matching records here. Neither branch controls the next digit.':'Each comparison has a one-half chance of agreement under these settings.',strip('A  '+a.join(''),'B  '+b.join(''),'   '+a.map((x,i)=>x===b[i]?'✓':'·').join(''))]
},
'Why Bob still has to send a message',
'Imagine telling Bob that a 1 at Sweety’s branch means “credit $400.” Bob cannot choose the next result at her end. Her list looks random whether or not he looks at his own. They discover the pattern when they compare records over another connection.</p><p>That comparison also needs pair identifiers. Shift one branch’s log by one row and you compare unrelated events. Timing and record keeping matter even in a physics experiment. Module 15 will add a more demanding test for the joint statistics.',
[['Does a perfect match in one basis prove entanglement?','No','Yes','The glove example and the matching horizontal source both produce correlations.'],['What does Sweety need to see the joint pattern?','Paired records from both sites','Only her own list','The relationship is visible in the comparison.']],
'Describe the two sources to a colleague. Which setting helped you tell these particular sources apart, and why can’t you send a chosen payment amount this way?')

lesson(6,
'The lab prepares the same diagonal photon every time. Yesterday almost every click landed at the rising exit. Today the total count is unchanged but the two exits are nearly even. Where did the pattern go?',
'Listen to two musicians',
'Imagine two drummers playing the same beat. When their timing stays locked you hear a strong combined rhythm. If their timing drifts differently on every run, the pattern washes out. The quantum counterpart of this timing relationship is relative phase.</p><p>A qubit can interact with its surroundings. When information about its components leaks into the environment, a local measurement may lose the interference pattern. That process is called decoherence. A different problem, loss, means a photon never reaches a detector at all.',
'Would turning up the number of photons fix both problems?',
'More trials can make a faint pattern easier to estimate. They cannot recreate missing phase information in a fully dephased preparation. Start by checking two numbers separately. How many photons arrived? Of those, how many chose the expected exit?',
'Separate missing events from lost contrast',
'Send 400 simulated photons. Our rising diagonal source is measured diagonally. First vary only loss, then vary only dephasing. Compare the fraction of detected photons at the rising exit.',
[['Dephasing','None','Half the coherence lost','Complete'],['Photon loss','None','50%','90%']],
(d,l)=>{
 const n=count(400,[1,.5,.1][l]),r=count(n,[1,.75,.5][d])
 return [n+' detected · '+(400-n)+' missing',n?r+' rising and '+(n-r)+' falling. Expected rising fraction among detections is '+[100,75,50][d]+'%.':'No detections. Run another sample.',bar(n,400,'Arrivals')+(n?bar(r,n,'Rising among arrivals'):'')]
},
'What the result can tell you',
'The model keeps half the original contrast in the middle setting. Picture half the trials retaining a certain rising result and the other half giving equal odds. That gives 50 plus 25 rising outcomes per hundred detections on average.</p><p>A real experiment needs more evidence. A rotated detector can also change the split. Check calibration, repeat with known sources and compare detection totals. The first six modules have given you a language for describing those tests. Next we’ll look at what happens between two ordinary bank servers.',
[['The total halves but the split remains perfect. Which control models that?','Loss','Complete dephasing','Loss changes how many arrive. In this model it leaves the surviving state alone.'],['What should you divide rising clicks by to study the split?','Detected events','All attempted sends','Missing photons have no recorded exit.']],
'Explain what you would measure before telling the network team that a fiber has gone dark.')
})()

