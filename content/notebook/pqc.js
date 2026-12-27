// Act IV · Interfaces, interoperability and capacity planning.
;(() => {
const {lesson,fmt,strip,path,bar}=course
lesson(19,
'The architecture diagram has a box labelled “lattice crypto.” Bob’s team wants to use it for a private session. Sweety’s team wants it to sign a statement. What exactly does the box promise?',
'Start with the floor tiles',
'Stand on a corner of a tiled floor. Take whole steps along one edge or the other. Mark every corner you can reach. The repeating pattern is an example of a lattice. Tilt one direction and you can build a slanted grid with the same idea.</p><p>A direction and a step size together make a vector. A lattice uses whole-number combinations of building blocks like these. More dimensions mean more independent coordinates to record. You already do something similar when a spreadsheet uses columns for date, branch and amount, even though a financial spreadsheet is not itself the mathematical object.',
'Can the family name tell you what data comes back?',
'Knowing two appliances use electricity doesn’t tell you whether a socket powers a kettle or a lamp. Knowing the mathematical family still leaves the software interface unspecified. A bank needs the operation name, input type and expected output.',
'Build the tile pattern',
'Choose the shape of a tile and two whole step counts. Start at the blue dot. A slanted upward step also moves you one unit right. Predict the highlighted corner before running. This is geometry for intuition, not a cryptographic implementation.',
[['Tile','Square grid','Slanted grid'],['Right steps','1 right','2 right','3 right'],['Up steps','1 up','2 up','3 up']],
(s,x,y)=>{
 const px=(x+1)*2+s*(y+1),py=(y+1)*2
 const lines=[]
 for(let j=0;j<=4;j++){
   lines.push('<path d="M'+(12+j*s*12)+' '+(110-j*24)+'h96 M'+(12+j*24)+' 110l'+(48*s)+' -96"/>')
 }
 const diagram='<svg class="tile-grid" role="img" aria-label="Tile grid from origin to selected corner" viewBox="0 0 170 125"><g stroke="currentColor" opacity=".4" fill="none">'+lines.join('')+'</g><circle cx="12" cy="110" r="4" fill="currentColor"/><circle cx="'+(12+px*12)+'" cy="'+(110-py*12)+'" r="5" fill="var(--lab)"/></svg>'
 return ['Corner ('+px+', '+py+')','A right step moves two units. An upward step moves two units up and '+s+' to the right. The same step counts can land on different coordinates.',diagram]
},
'Read the letters at the end',
'In the NIST names, ML stands for module-lattice. KEM means key encapsulation mechanism. DSA means digital signature algorithm. That last part tells you what the service is expected to do.</p><p>Replace the vague box on the diagram with two named operations. The session service establishes a shared secret. The document service signs a defined message and returns a signature. Neither needs a quantum computer. The picture of the floor is useful vocabulary, but it cannot tell you a production key size or the time a server needs.',
[['What does a vector describe in this picture?','A step with direction and size','A digital signature','A step tells us how the coordinates change.'],['Which name suggests a signing operation?','ML-DSA','ML-KEM','DSA names a digital signature algorithm.']],
'Draw two boxes for Bob and Sweety. Label each with what goes in and what comes out.')

lesson(20,
'Two bank gateways want to start a private conversation. They have never met, and their connection passes through ordinary networks. How can they end up holding the same secret?',
'Follow the return envelope',
'Imagine Sweety’s bank distributes a special public return envelope. Anyone can use one, but only the bank can open a completed envelope. This picture helps with who sends what. The actual mechanism creates a fresh shared secret as part of the operation.</p><p>The recipient generates a pair of keys. The encapsulation key can be public. The decapsulation key stays private. The sender uses the public key to produce two outputs, a local shared secret and a ciphertext to transmit. The recipient processes that ciphertext with its private key to obtain the corresponding secret.',
'Where does the $400 instruction go?',
'Later, inside protected application traffic. The KEM ciphertext belongs to the session setup. The two endpoints use a protocol to derive traffic keys from shared material. They also need a reliable way to authenticate the peer.',
'Count the setup bytes',
'Use ML-KEM-768. Count one 1,184-byte public key per fresh setup and one 1,088-byte ciphertext in reply. Compare one session per payment with a batch sharing a session. This is an accounting model, with protocol headers and other handshake fields excluded.',
[['Payments','1 payment','100 payments','1,000 payments'],['Payments per session','1 per session','10 per session','100 per session']],
(p,b)=>{
 const n=[1,100,1000][p],sessions=Math.ceil(n/[1,10,100][b])
 return [fmt(sessions*2272)+' setup bytes across '+sessions+' sessions','Each successful setup produces a 32-byte shared secret at each endpoint. Those local values are excluded from the transmitted total.',strip('Public keys    '+fmt(sessions*1184)+' B','Ciphertexts    '+fmt(sessions*1088)+' B','Payment XML    counted separately')]
},
'What a packet capture can and cannot tell you',
'In our one-session example the two public items total 2,272 bytes. The private decapsulation key stays with the recipient. The secret itself is never a payment field. If your diagram shows a “shared secret” arrow travelling across the network, replace it with the ciphertext arrow.</p><p>Connection reuse changes the number of setups in the model. Actual session lifetimes, identity checks and key updates are governed by the deployed protocol and policy. Use the exercise to estimate a component of traffic, then measure the complete connection.',
[['Which value goes back to the recipient?','The encapsulation ciphertext','The local shared secret','The recipient uses its private key and the ciphertext to obtain the shared result.'],['One hundred payments share ten sessions. How many setups does the model count?','Ten','One hundred','Setup traffic follows sessions in this model.']],
'Explain the difference between the small setup exchange and the encrypted application data that follows it.')

lesson(21,
'Bob authorized $400. Sweety’s bank receives a file displaying $400.00. The amount looks right, yet a test signature check fails. How can two equal amounts lead to different results?',
'Put the agreement in writing',
'Imagine two people comparing an exact photocopy with a retyped contract. The words might mean the same thing even when the spacing and punctuation differ. A digital signature operates on a defined representation of the content. Its verifier needs the same input that was signed.</p><p>A byte is eight bits. A text encoding turns characters into bytes. A signing profile specifies which parts of a message are covered, how they are represented and how verification keys are trusted. Canonicalization means applying an agreed set of representation rules. XML canonicalization does not automatically turn every numerically equivalent string into the same text.',
'Should a formatter edit a signed amount on the way to the next bank?',
'Keep the signed representation intact. Display formatting can happen in a separate view. Any authorized transformation needs a defined procedure for validation, provenance and signing the resulting message where required.',
'Compare the covered content',
'The fictional signed text is RENT-400|USD|400.00. Change a field or change only the screen label. Compare the exact strings and the trust decision. This demonstrates input equality, without generating or verifying a real signature.',
[['Change','No change','Screen label only','Amount text becomes 400','Reference becomes RENT-401'],['Verification identity','Approved test signer','Trust unresolved']],
(c,t)=>{
 const orig='RENT-400|USD|400.00',received=[orig,orig,'RENT-400|USD|400','RENT-401|USD|400.00'][c]
 return [received===orig?(t?'Resolve signer trust':'Ready for signature verification'):'Covered input differs',received!==orig?'The example profile preserves the exact decimal text and reference.':t?'Matching content alone cannot establish identity.':'The two inputs agree. The verifier still has to perform the cryptographic check.',strip('Original  '+orig,'Received  '+received,'Display   '+(c===1?'$400':'USD 400.00'))]
},
'Keep the original evidence',
'ML-DSA is a post-quantum digital signature standard. In a bank deployment, a signing service controls the private key. The receiving service checks a signature with an approved public key and evaluates the signer’s role.</p><p>Now imagine the identical valid message arrives again after a network retry. The signature may still verify. A separate duplicate check must prevent a second posting. This is why a diagram of a payment engine needs both a verification step and a record of prior processing.',
[['Which change preserves the covered input here?','A local display label','Changing the reference','The label sits outside this example’s signed text.'],['Does a valid signature prove this is the first delivery?','No','Yes','A repeated message can carry the original valid signature.']],
'Tell a support engineer why “the amount looks the same” and “the signed bytes match” answer different questions.')

lesson(22,
'The records team wants an alternative signature family for monthly statements. A small test works. Then someone asks how much extra storage the bank will need for ten million statements.',
'Think in layers of summaries',
'A hash function maps a message to a fixed-size digest. Picture a filing cabinet with a summary for each folder and a summary for each drawer. A tree of such relationships lets a system connect many pieces of evidence to one compact root. A digest by itself cannot tell you who authorized a record.</p><p>SLH-DSA is a standardized signature family built using hash-based components. Stateless means the signer does not need to maintain a running index of previously consumed one-time signing positions between calls. The service still manages private keys, permissions, audit records and backups.',
'Would you compare two options using only the public key size?',
'For an archive, the signature may be repeated on every statement while a public key can be referenced many times. Ask which item repeats and how many copies are retained.',
'Budget the archive',
'Choose two FIPS 205 parameter sets in turn. The model stores one raw signature per statement and uses decimal megabytes, one million bytes each. Try three copies to represent an original and two replicas.',
[['Signature profile','SLH-DSA-SHA2-128s','SLH-DSA-SHA2-128f'],['Statements','1,000 records','1 million records','10 million records'],['Stored copies','One copy','Three copies']],
(a,b,c)=>{
 const bytes=[7856,17088][a],n=[1000,1e6,1e7][b],copies=c?3:1
 return [fmt(bytes*n*copies/1e6)+' MB of signatures','This excludes the statements, certificate evidence, indexes and encoding overhead. The smaller signature option and the faster-signing design have different tradeoffs.',path(fmt(bytes)+' B each',fmt(n)+' records',copies+' copies')]
},
'Plan for the day someone needs a statement',
'At one million statements and one copy, the 128s example takes 7,856 MB just for signatures. A restore drill has to read those records, recover the appropriate evidence and verify them. Storage and processing are separate budgets.</p><p>Ask the team to recover a sample from each generation of the archive. Include a recently rotated key and an older record from a different provider. Measure retrieval and verification separately. A faster signing profile alone does not predict restoration time.',
[['Which item repeats in the model?','The signature on each statement','A new algorithm standard for every record','Volume multiplies the per-record signature length.'],['Does stateless mean the bank can discard its key records?','No','Yes','The term describes signing-state requirements. Operational controls remain necessary.']],
'Explain why a small public key can coexist with a large archive bill. Include one cost the simulator leaves out.')

lesson(23,
'For a pilot, two bank officers must sign each payment instruction. A test message arrives with one approval. The clerk asks whether that is enough. Who gets to decide?',
'Write down the acceptance rule',
'When you rent a home, a contract may require signatures from both tenants. One signature can be genuine and the contract still incomplete. A dual-signature payment pilot needs equally explicit rules about which signatures are required and precisely what they cover.</p><p>Hybrid is used for more than one kind of transition. At the connection layer a specified hybrid key establishment protocol combines contributions to a shared result. At the message layer a scheme can define a pair of signatures. Those are different engineering projects.',
'If both checks pass but refer to different invoices, do we have two approvals for this invoice?',
'No. Each result must bind to the intended message and role under the agreed profile. Decide how to identify the content before evaluating the combined result.',
'Run the dual-signature policy',
'Our fictional bank requires two successful signature checks on the same instruction. Both verifier identities have already been approved. Change each condition separately and read the decision. These controls stand for test results.',
[['Classical check','Verified','Unavailable'],['ML-DSA check','Verified','Pending'],['Covered content','Same instruction','Different references']],
(a,b,c)=>{
 const issues=[a?'classical result missing':'',b?'post-quantum result pending':'',c?'references differ':''].filter(Boolean)
 return [issues.length?'Hold for review':'Signature policy satisfied',issues.length?issues.join(' · '):'Continue with duplicate, account and settlement checks. This is not a posting decision.',bar(3-issues.length,3,'Conditions met')]
},
'Follow the two paths on a diagram',
'Draw a lock between two gateways to represent their connection. Then draw a signed document moving through that lock into a queue. The connection ends at a gateway. The signed document may be checked later by a different application.</p><p>A test report should say which layer was exercised. Record the exact profile, the expected signer identities, the messages covered and the outcome when one required component is unavailable. Partners need the same test cases before a trial.',
[['Two valid results on different references satisfy this pilot?','No','Yes','Both must cover the same instruction.'],['Where would you look for a hybrid session configuration?','The connection protocol','The XML amount field','Session negotiation happens between endpoints.']],
'Describe the difference between two signatures on a document and two contributions to a session secret using the lock-and-document drawing.')

lesson(24,
'On Friday the gateway team switches a test profile. Every new message works until traffic reaches the backup site. Monday’s lesson is that a configurable service can still be difficult to change.',
'Borrow the idea of an adapter',
'A travel adapter gives you a familiar socket while connecting to a different outlet. You still check the voltage and whether the appliance is rated for it. A cryptographic service interface gives a payment application a stable way to ask for signing or verification. A provider supplies the implementation.</p><p>A profile is a named, versioned agreement about the algorithm, key references, data representation and policy. Crypto-agility is the ability to move between approved choices while keeping the rest of the payment process dependable.',
'What would a good rehearsal include beyond the main server?',
'Include the partner, the standby environment and a realistic set of messages. Keep earlier evidence readable under the applicable policy. Agree on the conditions for pausing the rollout and the process for returning to an approved operating state.',
'Rehearse the release gates',
'Two sites share a payment engine. The test profile requires support at both sites, partner confirmation and a completed recovery drill. Change one decision at a time and find the missing dependency.',
[['Provider support','Primary only','Both sites'],['Partner test','Waiting for partner','Passed'],['Recovery exercise','Not run','Passed']],
(a,b,c)=>{
 const pending=[!a?'standby support':'',!b?'partner evidence':'',!c?'recovery drill':''].filter(Boolean)
 return [pending.length?'Continue testing':'Ready for change review',pending.length?'Pending · '+pending.join(', '):'Review monitoring and operational approval before a staged release.',bar(a+b+c,3,'Release gates')]
},
'Check what stayed the same',
'Send a small set of synthetic transactions through both approved profiles. Compare the payment reference, currency, amount, destination and posting decisions. A different signature length is expected. A different credit amount is a release blocker.</p><p>Then test a retry and an archive retrieval. Record queue sizes, failure reasons and how the standby site behaved. A reliable change process makes these checks repeatable when another provider version arrives. In the next act we’ll inspect the payment message itself.',
[['What should the business parser depend on?','The payment schema','The signing vendor’s internal data structures','Stable business inputs reduce coupling to providers.'],['Is a passing primary-site test enough for this pilot?','No','Yes','The standby site must also support the approved profile.']],
'Give a change board three pieces of evidence that the bank can switch profiles without changing who gets paid.')
})()

