function draw(i,k){
const blue='#a8c7fa',mint='#80dfc8',gold='#fdd663',red='#f28b82',grey='#aeb9cd',white='#f6f7fc'
const label=(x,y,s,c=white,z=17)=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" fill="${c}" font-weight="600">${s}</text>`
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" fill-opacity=".10" stroke="${c}" stroke-opacity=".6" rx="10"/>`
const node=(x,y,t,c,w=130)=>box(x-w/2,y-23,w,46,c)+label(x,y+6,t,c)
const line=(d,c,delay=0)=>`<path d="${d}" stroke="${c}" stroke-width="2" fill="none" opacity=".6"/><circle r="5" fill="${c}" style="offset-path:path('${d}');animation-delay:${delay}s" class="signal"/>`
let art='',cap=''
if(i===1){
const india=k===0,xs=[85,260,435],years=india?[2027,2028,2029]:[2027,2028,2032],titles=india?['Plan','Priority systems','Full adoption']:['Smaller curves','Other methods','General cutoff']
art=label(260,34,india?'INDIA  /  INDICATIVE PATH':'NIST  /  AFTER 31 DECEMBER',gold,15)+line('M30 119 H490',blue)
xs.forEach((x,j)=>{art+=`<circle cx="${x}" cy="119" r="9" fill="${blue}" stroke="#151922" stroke-width="4"/>`+label(x,93,years[j],white,22)+label(x,158,titles[j],mint,17)})
if(!india) xs.forEach((x,j)=>{art+=label(x,182,['Legacy only','Deprecated','Planned'][j],white,16)})
art+=label(260,222,'Q-Day remains undated',grey)
cap=india?'The committee’s accelerated path covers planning, high-priority migration and a goal of full post-quantum or appropriate hybrid adoption.':'NIST update of 30 December 2026. Curves below 384 bits are deprecated now and restricted to legacy use after 31 December 2027. Other affected methods are deprecated after 31 December 2028. NIST plans a general cutoff for new protection after 31 December 2032.'
}
if(i===2){
const y=k,x=7,z=10,end=y+x,X=t=>39+34*t
art=label(260,29,'YEARS FROM TODAY  /  WORKED EXAMPLE',grey,15)+box(39,46,y*34,40,blue)+label(39+y*17,72,`${y} yr`,blue,19)+box(X(y),94,238,42,mint)+label(X(y)+68,121,'7 yr private',mint,18)
if(end>z)art+=box(X(z),94,34*(end-z),42,red)
art+=line(`M39 160 H${X(end)}`,gold)+`<path stroke="${red}" d="M379 40 V176" stroke-width="2" stroke-dasharray="5 4"/>`+label(39,191,'0')+label(X(y),191,y,blue)+label(379,191,10,red)+label(379,218,'Threat scenario',red,16)
cap=`Last file in year ${y}. Privacy needed until year ${end}. `+(end===z?'No buffer remains.':Math.abs(end-z)+' year'+(Math.abs(end-z)===1?'':'s')+(end>z?' of potential exposure.':' of planning margin.'))
}
if(i===3){
art=label(260,31,'ONE CONNECTION  /  KEY INPUTS',grey,15)+line('M171 79 C232 79 202 122 252 122',blue)+node(94,79,'X25519',blue,154)
if(k===0)art+=line('M171 170 C232 170 202 122 252 122',mint)+node(94,170,'ML-KEM-768',mint,154)
else art+=label(94,175,'No second input',grey,17)
art+=line('M297 122 H365',gold,1.1)+node(275,122,k?'TLS':'Join',gold,68)+node(435,122,'Traffic keys',white,140)+label(260,221,k?'Traditional exchange':'Hybrid exchange',mint,18)
cap=k?'X25519 contributes the shared secret. The session has no post-quantum contribution.':'Each endpoint combines both secrets locally. TLS derives keys from the result and the handshake. The secrets are never sent along these lines.'
}
if(i===4){
art=label(260,29,'SAME REFERENCE  /  TWO VERSIONS',grey,15)
for(let j=0;j<2;j++){let y=79+j*85;art+=node(91,y,'Account '+(j?'B':'A'),blue,136)+line('M159 '+y+' h42',blue)+node(263,y,'Verified ✓',mint,121)
if(k)art+=line('M324 '+y+' h34',gold,.85)+node(430,y,j?'Released':'Replaced',j?gold:grey,144)}
if(!k)art+=label(419,132,'?',gold,44)
art+=label(260,222,k?'Acceptance history linked':'Signature checks alone',white)
cap=k?'In this example, the receipt log shows B superseded A. The release record independently links the transfer to B.':'Both signatures pass. Nothing here tells you which instruction the bank accepted.'
}
return [art,cap]
}
function replay(f){f.classList.remove('play');void f.offsetWidth;f.classList.add('play')}
function update(b,i,k){
const f=b.closest('figure'),[art,cap]=draw(i,k)
f.querySelector('g').innerHTML=art
f.querySelector('figcaption').textContent=cap
f.querySelectorAll('.switch button').forEach((el,n)=>el.setAttribute('aria-pressed',n===k))
if(i===2) f.querySelector('output').textContent=k+' years'
replay(f)
}
if('IntersectionObserver'in window){let io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){replay(e.target);io.unobserve(e.target)}}),{threshold:.25});document.querySelectorAll('figure').forEach(f=>io.observe(f))}
