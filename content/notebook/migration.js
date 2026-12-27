// Act II · Migration planning and cryptographic responsibilities.
;(() => {
const {lesson,bar,path,strip}=course
lesson(7,
'Bob’s phone shows a secure connection to his bank. A moment later his $400 payment is rejected. How can the connection be secure and the payment still fail?',
'Meet the people at the door',
'Picture a bank courier arriving at a building. First she checks the address and the guard’s credentials. Then they arrange a private room. Only after they sit down does she present the payment instruction. Each step answers a different question.</p><p>Transport Layer Security, or TLS, is a protocol for protecting a connection. A handshake is the opening conversation that establishes the protection. In a typical certificate-based TLS 1.3 session, the server presents a certificate linking its name with a public key. The client checks the name and the chain leading to an authority it trusts. A signature proves control of the corresponding private key.',
'Can everyone who sees the certificate read the conversation?',
'The public certificate is designed to be shared. The endpoints also perform key establishment. They derive traffic keys, secret values used by both sides to protect the actual bytes. Learning the name on the door doesn’t give you the contents of the meeting.',
'Open the connection',
'Run a successful session. Now try the wrong service name, then a valid session with a rejected payment. This simplified model stops at the first failed check.',
[['Server identity','Trusted and matches','Wrong service name'],['Shared key establishment','Compatible','No common supported option'],['Payment approval','Approved','Rejected']],
(i,k,p)=>{
 const stop=i?0:k?1:p?2:3
 return [['Identity check failed','No protected session','Secure session · payment rejected','Instruction accepted'][stop],['Check the intended service and its certificate.','The endpoints need an agreed method before sending application data.','The connection delivered the instruction. Business approval is a separate decision.','Acceptance still leaves clearing and settlement to track.'][stop],path(...['Identity','Session keys','Payment checks','Accepted'].slice(0,stop+1))]
},
'Read the three lines on a gateway report',
'An example report lists an ECDSA signature, an ephemeral key exchange and AES for traffic. ECDSA is a digital signature algorithm. Ephemeral means short-lived key material made for a session. AES is a symmetric cipher, a way to protect data with a secret shared by the endpoints. An RSA signing certificate is another possible identity choice. Seeing RSA on the report doesn’t tell you how traffic keys were established.</p><p>When Bob calls, ask for both the connection result and the payment response. Each belongs in a different part of the support record.',
[['What can a valid certificate help establish?','The expected service identity','Bob’s available balance','Identity checks concern the peer at the other end of the connection.'],['What protects the application records here?','Traffic keys','The printed certificate name','Traffic protection uses secrets derived for the session.']],
'Explain a secure connection and a rejected payment to Bob without using the word encryption.')

lesson(8,
'The bank’s new signing service passes its own tests. On Monday the receiving bank rejects every pilot instruction. The archive cannot validate the evidence either. What did the project leave out?',
'Follow a signature beyond its sender',
'Think of a new electronic train ticket. The app can display it perfectly, but the station gates and the conductor’s handheld reader also need to understand it. A digital signature has a similar dependency. One service produces it and many systems may check it, sometimes years apart.</p><p>Shor’s algorithm is a quantum computing result that prompted long-term planning around several forms of public-key cryptography. Public-key systems assign related but different jobs to a public key and a private key. RSA and elliptic-curve systems appear in many older deployments. A migration begins by telling apart the jobs those systems perform.',
'Does the migration end when the first new signature verifies?',
'That gives evidence for one producer and one checker. Bob’s $400 message might also pass through a partner gateway and a records service with separate release schedules. Each reader needs a test with the agreed message profile.',
'Rehearse a partner rollout',
'The pilot requires an upgraded signer, receiver and archive. Turn on the signer first. Then bring the two readers into the pilot. Try leaving only the archive behind.',
[['Signing service','New profile','Legacy only'],['Receiver','Legacy only','New profile'],['Archive reader','Legacy only','New profile']],
(s,r,a)=>{
 const gaps=[s?'signer':'',!r?'receiver':'',!a?'archive':''].filter(Boolean)
 return [gaps.length?'Pilot incomplete':'Three systems ready for integration testing',gaps.length?'Still missing support at the '+gaps.join(' and ')+'.':'Next check shared examples, trust settings and evidence retrieval.',bar(3-gaps.length,3,'Profile support')]
},
'Keep two timelines on the whiteboard',
'The first timeline covers new instructions. Record when the sender can issue the new profile and when each partner can validate it. The second covers older evidence. A statement signed last year may need to be reproduced for a dispute long after the new profile goes live.</p><p>For the pilot, save a synthetic signed example, its profile version, the expected result and the evidence required by the records team. Ask a second team to retrieve it independently. Success is a reproducible end-to-end result.',
[['Who can identify a forgotten reader?','The downstream records owner','Only the signing library vendor','The records owner knows where evidence is consumed.'],['What does a passing local test establish?','One tested combination worked','Every partner is ready','A local test cannot exercise another bank’s deployment.']],
'Give the project manager two reasons to invite the archive team to the first migration meeting.')

lesson(9,
'Sweety’s statement is signed by the bank, encrypted in storage and downloaded over TLS. A meeting about Grover’s algorithm ends with someone suggesting one checkbox to upgrade all three. What would that box actually control?',
'Sort the keys on the ring',
'Imagine a hotel master key, a luggage locker key and a wax seal. They all belong to the same guest journey, but replacing one has little effect on the others. Software has a similar division of labour.</p><p>Symmetric cryptography uses a shared secret for a pair of operations such as encrypting and decrypting data. AES is a standard symmetric cipher. The suffix in AES-128 or AES-256 describes the length of its key in bits. A mode is the set of rules for using a cipher to protect a message. An authenticated encryption mode also detects changes to the protected data.',
'Which key does the statement verifier need?',
'For a public-key signature, the verifier needs a trusted public verification key. The archive’s secret data key belongs to a separate service. Grover’s algorithm is a quantum search technique discussed in long-term planning. The operational task here is to map each policy to the service that actually enforces it.',
'Apply a change request',
'The board asks three teams for evidence. Choose a requested change and the component you would test. Compare a change to encryption at rest with a change to document signatures.',
[['Change request','Stored statement encryption','Statement signature','Connection protection'],['Test target','Archive encryption provider','Signing and verification services','TLS endpoints']],
(r,t)=>[r===t?'Correct owner':'Different responsibility', ['Test writing a synthetic statement and restoring both new and older records.','Test the signer and every reader against the same signed example.','Capture the negotiated settings at both ends of the test session.'][r],path(['Stored bytes','Signed document','Network session'][r],['Archive','Signature service','Gateway'][t])],
'Rotate a key without losing the statement',
'Rotation means introducing new key material under a managed policy. Picture a statement saved in March and a key rotation in April. May’s recovery exercise still needs an approved way to read the March record. A configuration screen showing April’s current setting cannot prove that.</p><p>Record the approved provider, key reference and policy version with the relevant evidence. Use synthetic statements to test older and newer records. Keep actual secret values inside the key management system.',
[['What does 256 describe in AES-256?','Key length in bits','Number of statements protected','A key length says nothing about the record count.'],['Which test demonstrates recovery after rotation?','Restore a record written before the change','View today’s setting','Recovery needs evidence from the older generation of records.']],
'Explain why the bank can change statement signatures while a storage team still has separate work to do.')

lesson(10,
'Bob’s bank displays an exchange rate for thirty seconds. To open his account, it also collected an identity document. Which item could still hurt him if disclosed ten years from now?',
'Draw the privacy timeline',
'A delivery driver may only need your front door code for a minute. A scan of your passport can contain details that remain personal for decades. The time needed to send data and the time it should stay confidential can differ enormously.</p><p>Harvest now, decrypt later describes a concern about encrypted information that may persist beyond the protection originally expected for it. A bank can plan around that uncertainty by asking owners how long each class of information needs privacy and how long a change to its systems would take.',
'Can we wait for a precise date before we make a plan?',
'The bank controls its project schedule much more directly than it controls future discoveries. Use several hypothetical planning dates and see which services need attention across many of them. A scenario is a way to compare priorities, not a forecast.',
'Compare two project calendars',
'Assume sensitive records continue to be created until a migration finishes. The last old-profile record still needs its full privacy lifetime. Compare that end point with a hypothetical review horizon. All periods are fictional.',
[['Privacy lifetime','1 year','7 years','15 years'],['Project duration','1 year','3 years','6 years'],['Planning horizon','5 years','10 years','20 years']],
(a,b,c)=>{
 const life=[1,7,15][a],work=[1,3,6][b],h=[5,10,20][c],end=work+life
 return ['Privacy needed through year '+end,end>=h?'The last record reaches or crosses the review horizon. Bring this to the planning team.':'There are '+(h-end)+' years between these dates. Revisit the assumptions as they change.',path('Today','Finish year '+work,'Last record + '+life+' yr')]
},
'Walk one copy through the bank',
'Take a three-year project and a seven-year privacy requirement. A document received shortly before cutover may need privacy through year ten. Then ask where else it went. An onboarding gateway might pass it to an archive, a review system and a backup service. Each copy has an owner.</p><p>A retention period answers how long a bank keeps a record. A confidentiality period asks how long disclosure could matter. Deleting the bank’s own copy does not rewrite the history of earlier transmissions.',
[['Which clock measures the harm window?','Confidentiality lifetime','Upload duration','A fast upload can contain long-lived private data.'],['A four-year migration and six-year privacy lifetime reach which year?','Year ten','Year six','The last record can be created near the end of year four.']],
'Explain why the onboarding team might start earlier than the public exchange-rate team even when both use the same gateway.')

lesson(11,
'Three dates appear in a steering meeting. A research programme targets a demonstration, a standards body publishes transition milestones, and a partner books a test window. Which date goes on your release calendar?',
'Ask who made each commitment',
'Think about a driving licence. A car manufacturer announcing a new model, a transport authority changing a rule and your own test appointment describe different events. Each has a different owner and consequence.</p><p>A standard describes agreed technical requirements. A regulator may apply rules to particular institutions. A payment scheme can set conditions for participants. Partners may also agree on a test window. A single calendar can hold all four, provided the team labels them accurately.',
'What does a date without a source let you conclude?',
'Very little. Ask for the published document, its version, the activity it covers and whether your institution falls within that scope. A research target can inform planning without imposing a bank release date.',
'Schedule the rehearsal',
'Imagine a partner has booked a pilot in a fictional project month. Reserve a preparation period and a review buffer. Work backward to find the latest starting month. Month zero is today.',
[['Pilot window','Month 6','Month 12','Month 18'],['Preparation','4 months','8 months','12 months'],['Review buffer','1 month','3 months']],
(p,t,b)=>{
 const end=[6,12,18][p],prep=[4,8,12][t],review=[1,3][b],start=end-prep-review
 return [start<0?'Short by '+(-start)+' months':start===0?'Start this month':'Latest start · month '+start,start<0?'Discuss scope or a new pilot window with the partner. Keep the review visible.':'Assign owners and confirm the partner can supply test data on time.',path(prep+' months of work',review+' months of review','Pilot in month '+end)]
},
'Give every date a verb',
'“Review”, “test”, “stop issuing” and “stop accepting” describe different actions. A bank might stop creating one document format while retaining a controlled process to verify earlier records. Write the action down before estimating work.</p><p>NIST is the US National Institute of Standards and Technology. Its publications are a starting point for understanding its own transition programme. Use the current text and obtain the applicable requirements from your compliance team. The project months above are an exercise.',
[['Which entry can a team schedule directly?','Agreed partner rehearsal','An unspecified Q-Day','A rehearsal has participants, deliverables and a calendar date.'],['What should accompany a milestone?','Scope, action and accountable owner','A year alone','A year cannot tell an engineer which behaviour should change.']],
'Explain the difference between a research objective and an applicable payment-scheme requirement using a calendar example.')

lesson(12,
'The bank has a tidy spreadsheet of twelve certificates. Bob’s payment also crosses a queue and ends up in a signed monthly statement. Does the spreadsheet describe the journey?',
'Make a map from a receipt',
'Start with a single test reference, RENT-400. Ask the gateway owner how the connection is protected. Ask the payment team which service signs the instruction. Ask the records team what it needs to open the same record next year. Each answer becomes a separate entry.</p><p>A cryptographic inventory is a maintained list of these uses and their dependencies. A certificate is one document on the map. A key reference is a name a managed system can use to find the correct key. The inventory stores the reference, while the key stays with its provider.',
'Two services use the same provider. Can we merge their rows?',
'Keep separate entries if they have different purposes, users or release schedules. One provider might protect an API session and sign an overnight file. Those consumers need different tests and may have different owners.',
'Complete the inventory',
'You have four services on a fictional route. Choose which teams supplied evidence. Try collecting every technical record while leaving ownership blank. See what is still missing.',
[['Evidence collected','Gateway only','Gateway and signer','Also queue storage','All four services'],['Ownership','Unassigned','Named owners'],['Partner test','Pending','Documented']],
(n,o,p)=>{
 const names=['Gateway','Signer','Queue storage','Archive'],missing=names.slice(n+1)
 if(!o)missing.push('owner assignment')
 if(!p)missing.push('partner test evidence')
 return [missing.length?'Still needed · '+missing.join(', '):'Ready for owner review','Count coverage against this four-service map. A complete sample does not establish coverage for every route.',bar(n+1,4,'Services documented')]
},
'Turn a row into a test',
'For the archive, write down the purpose, provider, profile version, owner, key reference and recovery dependency. Add one plain-language acceptance test. “A reviewer can retrieve RENT-400 and confirm the stored evidence after rotation.” Now somebody can verify the claim.</p><p>The inventory needs upkeep. A new partner, provider release or certificate renewal can change the answer. Make the relevant owner confirm the record alongside the actual service change. In Act III we’ll add a very different dependency to the map, a physical optical link.',
[['What belongs in the inventory?','A managed key reference','A copy of the private key','The inventory helps locate responsible systems without exposing secrets.'],['Four documented services with no owners are…','Missing accountability','Ready to release','A named person or team must maintain each entry and arrange tests.']],
'Talk through RENT-400 from entry to archive. Name the evidence you would request from each team.')
})()

