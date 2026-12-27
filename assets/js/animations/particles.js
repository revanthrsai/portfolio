(() => {
  'use strict';
  const $=q=>document.querySelector(q),sky=$('#sky'),ctx=sky.getContext('2d'),tau=Math.PI*2,{sin,cos,abs}=Math;
  if (!ctx) {
    document.documentElement.classList.remove('arriving');
    return;
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let seed=47,time=0,w,h,cx,cy,r,scale,stars,paths;
  let mouse=[0,0],offset=[0,0],pulse=3;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function normal(){return (rand()+rand()+rand()+rand()-2)*1.73}
  function layer(width,height,d=1){
   const c=document.createElement('canvas');c.width=width*d;c.height=height*d;
   const g=c.getContext('2d');g.scale(d,d);g.globalCompositeOperation='lighter';return g
  }
  function dot(g,x,y,size,alpha,color='#68ffda'){
   g.fillStyle=color;g.globalAlpha=Math.min(1,alpha);g.fillRect(x-size/2,y-size/2,size,size)
  }
  function light(g,x,y,r,c,a){
   const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,c+'00');g.fillStyle=grad;g.globalAlpha=a;g.fillRect(x-r,y-r,2*r,2*r)
  }

  let photon=document.documentElement.dataset.theme==='photon';
  let scatter=0, switchedAt=-Infinity;
  const scenes = [
    {name:'Singularity', rgb:[[101,255,218],[25,207,168],[64,142,255]], day:[[0,112,94],[14,153,133],[15,93,160]]},
    {name:'Spiral',      rgb:[[188,170,255],[118,94,255],[56,213,255]], day:[[63,56,157],[115,82,196],[0,120,155]]},
    {name:'Trefoil',     rgb:[[255,206,145],[255,130,62],[255,64,85]], day:[[161,65,7],[208,108,24],[154,40,64]]}
  ];
  const sceneLength = 5000;
  const morphLength = 950;
  const fields = [[], [], []];
  const pointer = {active:false, age:0, x:0, y:0, lastX:0, lastY:0};
  let from=0, scene=0, mix=1, palette;
  const ease = t => {
    t=Math.max(0, Math.min(1,t));
    return t*t*(3-2*t);
  };
  function color(i) {
    const mode=photon?'day':'rgb';
    const rgb=scenes[from][mode][i].map((a,j)=>Math.round(a+(scenes[scene][mode][i][j]-a)*mix));
    return '#' + rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
  }

  // The same motes survive all three shapes. Only their anchor points move.
  // Displacement is independent, so a sweep keeps its momentum through a change.
  function anchor(field,x,y,size,alpha,tint,targets) {
    const mass = .5 + (sin(x*27+y*41)*.5+.5)*1.15;
    fields[field].push({x,y,size,alpha,tint,mass,targets,dx:0,dy:0,vx:0,vy:0});
  }

  function build() {
    fields.forEach(f=>f.length=0);
    seed=57;
    const density=Math.max(.38, Math.min(1, r/192));
    for (let i=0; i<24800*density; i++) {
      // Singularity – filaments on a warped, tilted sphere.
      const k=i%17, y=rand()*2-1, u=Math.acos(y);
      const a=i%4 ? k*tau/17+2.9*u+.3*sin(4*u+k)+normal()*(.024+.11*rand()) : rand()*tau;
      const radius=193+9*sin(3*a+4*u)+6*cos(7*u-a)+normal()*(i%5?3:14);
      const x=radius*sin(u)*cos(a), z=radius*sin(u)*sin(a);
      const v=y*radius*.83-z*.558, depth=z*.83+y*radius*.558;
      const lightness=(.22+.78*(.5+.5*sin(a*2+u*5))**2)*(depth>0?1:.38);
      const alpha=(.22+rand()*.73)*1.28;

      // Spiral – five arms; Trefoil – a closed three-lobed knot.
      const rad=210*rand()**.68, arm=i%5*tau/5+4.85*rad/210+normal()*.072;
      const t=rand()*tau, knot=151+65*cos(t*3+normal()*.22);
      const targets=[
        [x,v,alpha*lightness],
        [rad*cos(arm)+normal()*4,rad*sin(arm)*.84+normal()*4,alpha*.52],
        [knot*cos(t*2)+normal()*6,knot*sin(t*2)+normal()*5,alpha*(.39+.16*sin(3*t))]
      ];
      anchor(1,x,v,(.48+rand()**4*1.45)*1.39,targets[0][2],0,targets);
    }
    for (let i=0; i<9350*density; i++) {
      const a=rand()*tau, rad=238+normal()*(i%7?10:44), j=i%12;
      const x=rad*cos(a), y=rad*sin(a)*(.255+.082*sin(j*6.7))+normal()*(i%6?2:18);
      const tilt=.09*sin(j*2.4);
      const alpha=(.15+.74*rand())*(sin(a)>0?1:.22);
      anchor(2,x*cos(tilt)-y*sin(tilt),x*sin(tilt)+y*cos(tilt),(.35+rand()**5*1.6)*1.5,alpha*1.32,j%4?0:2);
    }
    for (let i=0;i<3850*density;i++) {
      const a=rand()*tau, rad=185+abs(normal())*86;
      anchor(0,rad*cos(a),rad*sin(a),(rand()**7*2+.5)*1.28,rand()*.92,i%3?0:2);
    }
    sizeDust();
    updateTargets();
    backdrop();
  }

  function backdrop() {
    seed=103;
    stars=layer(w,h,scale);
    for (let i=0;i<w*h/510;i++) {
      const x=rand()*w,y=rand()*h,s=rand()**6*1.9+.45;
      const intensity=Math.min(1,Math.hypot(x-cx,y-cy)/(r*3));
      const tint=photon ? '#387e81' : (i%4?'#92d5dd':'#ecffff');
      dot(stars,x,y,s,rand()*(.64-.48*intensity)*(photon?.75:1),tint);
      if(s>2)light(stars,x,y,6,photon?'#369d9d':'#88dfd6',.09);
    }
    // The fine paths and pinpricks rotate as a single layer.
    paths=layer(800,800,Math.min(2,scale*r/200+.5));
    paths.translate(400,400);
    for(let j=0;j<12;j++){
      paths.beginPath();
      paths.ellipse(0,0,218+j*9,48+j*4,.15*cos(j),0,tau);
      paths.strokeStyle=photon?'#126e7e':'#d2f4ff';
      paths.lineWidth=.52;
      paths.globalAlpha=.105;
      paths.stroke();
    }
    for(const p of fields[0])if(p.size>2.3)light(paths,p.x,p.y,7,photon?'#366a95':'#cdeaff',.11);
  }

  function updateTargets() {
    palette=[color(0),color(1),color(2)];
    inks=palette.map(hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16)));
    inks.push(photon?[17,50,68]:[234,255,255]);
    for(const p of fields[1]) {
      const a=p.targets[from], b=p.targets[scene];
      p.x=a[0]+(b[0]-a[0])*mix;
      p.y=a[1]+(b[1]-a[1])*mix;
      p.alpha=a[2]+(b[2]-a[2])*mix;
      const side=p.x*.6-p.y*.8;
      p.tint=side>65?0:side< -90?2:1;
    }
  }

  // Batch subpixel particles into one additive layer instead of issuing
  // tens of thousands of separate canvas commands every frame.
  let dust, pixels, surface, resolution, side, inks;
  function sizeDust() {
    resolution=Math.min(1.85,scale*r/200);
    side=Math.ceil(800*resolution);
    surface=layer(side,side);
    dust=surface.createImageData(side,side);
    pixels=dust.data;
  }

  // In Photon, the dots deposit ink on paper. In Dark Matter, they add light.
  // Preserve partial pixel coverage in either mode for smooth subpixel movement.
  function stamp(n, a, ink) {
    if (photon) {
      const covered = pixels[n+3];
      const deposit = (255-covered)*Math.min(1, a*1.6);
      if (deposit < .5) return;
      const weight = deposit/(covered+deposit);
      for (let channel=0;channel<3;channel++) {
        pixels[n+channel] += (ink[channel]-pixels[n+channel])*weight;
      }
      pixels[n+3] += deposit;
    } else {
      pixels[n] += ink[0]*a;
      pixels[n+1] += ink[1]*a;
      pixels[n+2] += ink[2]*a;
      pixels[n+3] = 255;
    }
  }

  function speck(x,y,size,alpha,ink) {
    const s=size*resolution;
    const left=x*resolution+(side-s)/2, top=y*resolution+(side-s)/2;
    const right=Math.min(side,left+s), bottom=Math.min(side,top+s);
    // Weight each edge pixel by the covered area to keep tiny motes smooth.
    for(let j=Math.max(0,Math.floor(top));j<bottom;j++){
      const row=alpha*(Math.min(j+1,bottom)-Math.max(j,top));
      for(let i=Math.max(0,Math.floor(left));i<right;i++){
        const a=row*(Math.min(i+1,right)-Math.max(i,left));
        const n=(j*side+i)*4;
        stamp(n,a,ink);
      }
    }
  }

  function drawField(field,angle,zoom,dt,brush){
   const c=cos(angle)*zoom, s=sin(angle)*zoom;
   const {x,y,lastX,lastY}=pointer;
   const sx=x-lastX, sy=y-lastY, length2=sx*sx+sy*sy;
   const inverse=length2>0?1/length2:0;
   const sweep=pointer.active && dt>0;
   const speed=Math.min(1,Math.sqrt(length2)/50);
   const drag=Math.exp(-4.6*dt);
   const glow=palette[0];
   for(const p of fields[field]){
     const hx=p.x*c-p.y*s, hy=p.x*s+p.y*c;
     if(sweep){
       // Find the closest point on the entire swipe, including fast flicks.
       const px=hx+p.dx-lastX, py=hy+p.dy-lastY;
       const u=Math.max(0,Math.min(1,(px*sx+py*sy)*inverse));
       const dx=px-u*sx,dy=py-u*sy,dist2=dx*dx+dy*dy;
       if(dist2<brush*brush){
         const dist=Math.sqrt(dist2)+.001;
         const force=(1-dist/brush)**2*(1+speed)*p.mass*dt*5300*Math.exp(-pointer.age*16);
         const spin=.3+.58*sin(p.x*13+p.y*7);
         p.vx+=force*((dx-dy*spin)/dist+.18*Math.tanh(sx/30));
         p.vy+=force*((dy+dx*spin)/dist+.18*Math.tanh(sy/30));
       }
     }
     if(p.vx||p.vy||p.dx||p.dy){
       const pull=dt*(4.4+2.4*p.mass);
       p.vx=(p.vx-p.dx*pull)*drag;
       p.vy=(p.vy-p.dy*pull)*drag;
       p.dx+=p.vx*dt;
       p.dy+=p.vy*dt;
       if(abs(p.dx)+abs(p.dy)+abs(p.vx)+abs(p.vy)<.08)
         p.dx=p.dy=p.vx=p.vy=0;
     }
     // A reversible radial sweep, independent of the pointer's spring motion.
     const spread=scatter*(p.mass-.36);
     const X=hx+p.dx+(hx+.25*hy)*spread;
     const Y=hy+p.dy+(hy-.25*hx)*spread;
     const heat=Math.min(1,(abs(p.vx)+abs(p.vy))*.004);
     if(heat>.36 && p.size>1.7){
       dot(ctx,X-p.vx*.018,Y-p.vy*.018,p.size*.8,heat*.31,glow);
       dot(ctx,X-p.vx*.033,Y-p.vy*.033,p.size*.58,heat*.16,glow);
     }
     const size=p.size*(1+.32*heat);
     speck(X,Y,size,Math.min(1,p.alpha+heat*.24),inks[heat>.72?3:p.tint]);
   }
  }

  const home=$('#home'), orbit=$('.orbit'), label=$('#label');
  const root=document.documentElement;
  const spark=$('#spark'), quote=$('.identity p');
  const revealed=[$('header'), $('h1'), $('.field'), label];
  let quoteX, quoteY, magnify, opening=root.classList.contains('arriving'), started, elapsed=0, prev=null;
  let visible=!home.hidden, raf=0;
  const openingLength=2850;

  function resize() {
    const box=sky.getBoundingClientRect(), slot=orbit.getBoundingClientRect();
    w=box.width; h=box.height;
    if (!w || !h) return;
    scale=Math.min(devicePixelRatio,2,2600/w);
    sky.width=Math.round(w*scale);
    sky.height=Math.round(h*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    cx=slot.x-box.x+slot.width/2;
    cy=slot.y-box.y+slot.height/2;
    const stacked=slot.width>w*.78;
    r=Math.min(slot.width*(stacked?.352:.423),slot.height*.372);
    if (opening) positionQuote();
    pointer.active=false;
    build();
    paint();
  }

  function positionQuote() {
    if (!opening) return;
    quote.style.transform='';
    const line=quote.getBoundingClientRect();
    quoteX=w/2-line.x-line.width/2;
    quoteY=h*.54-line.y-line.height/2;
    magnify=Math.min(w*.87/line.width,1.65);
    reveal(started===undefined ? 0 : performance.now()-started);
  }

  // Move the single line into the hero instead of replacing it with a second copy.
  function reveal(ms) {
    const appear=ease(ms/510), move=ease((ms-1740)/820);
    const fade=ease((ms-2360)/490);
    const pulse=1+.19*sin(ms*.005);
    spark.style.opacity=String((.2+.8*appear)*(1-ease((ms-2590)/260)));
    const x=w*.5+(cx-w*.5)*move;
    const y=h*.54+(quoteY>0 ? 1 : -1)*Math.min(82,w*.14);
    spark.style.transform='translate('+x+'px,'+(y+(cy-y)*move)+'px) translate(-50%,-50%) scale('+pulse+')';
    quote.style.transform='translate('+quoteX*(1-move)+'px,'+quoteY*(1-move)+'px) scale('+(1+(magnify-1)*(1-move))+')';
    quote.style.opacity=String(ease((ms-130)/500));
    quote.style.setProperty('--settled', (100*move)+'%');
    for (const el of revealed) el.style.opacity=String(fade);
    if(ms>=openingLength) finish();
  }
  function finish() {
    if(!opening)return;
    opening=false;
    prev=null;
    root.classList.remove('arriving');
    for (const el of [...revealed, quote, spark]) el.removeAttribute('style');
  }

  function paint(dt=0){
    if (!w || !h) return;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.globalCompositeOperation=photon?'source-over':'lighter';
    ctx.drawImage(stars.canvas,0,0,w,h);
    ctx.translate(cx+offset[0],cy+offset[1]);
    ctx.scale(r/200,r/200);
    const [bright,mid]=palette;
    const burst=pulse<2?sin(pulse*1.57)*(2-pulse):0;
    const tilt=-.43+.08*sin(time*.34)+offset[1]*.006;
    const brush=Math.min(94,Math.max(53,14200/r));
    light(ctx,0,0,365,mid,photon?.074:.089);
    light(ctx,0,0,125,mid,photon?.12:.16);
    ctx.globalAlpha=1;
    ctx.save();
    ctx.rotate(tilt);
    ctx.drawImage(paths.canvas,-400,-400,800,800);
    ctx.restore();
    pixels.fill(0);
    drawField(0,-time*.018,1+burst*.42,dt,brush);
    drawField(1,-.52+time*.044,1+.013*sin(time)+burst*.105,dt,brush);
    drawField(2,tilt,1+burst*.23,dt,brush);
    surface.putImageData(dust,0,0);
    ctx.globalAlpha=1;
    ctx.drawImage(surface.canvas,-400,-400,800,800);
    pointer.lastX=pointer.x;pointer.lastY=pointer.y;
    pointer.age+=dt;
    if(pointer.age>.18)pointer.active=false;
    for(let i=0;i<920;i++){
      const a=i*13.309+time*(.19+.00021*i),radius=210+46*sin(i*7.3);
      const x=radius*cos(a), y=radius*sin(a)*.31;
      const X=x*cos(tilt)-y*sin(tilt),Y=x*sin(tilt)+y*cos(tilt);
      if(y<0&&X*X+Y*Y<39000)continue;
      if(pointer.active && (X-pointer.x)**2+(Y-pointer.y)**2<2400)continue;
      dot(ctx,X,Y,1+i%4*.34,.42+.37*sin(time*2+i),bright);
      if(i%21===0)light(ctx,X,Y,7,mid,.34);
    }
    const core=1+.09*sin(time*1.7)+burst+scatter;
    light(ctx,0,0,66*core,mid,.42);
    light(ctx,0,0,24*core,bright,.8);
    light(ctx,0,0,10*core,'#ffffff',1);
    if(photon) {
      ctx.fillStyle='#fff';
      ctx.beginPath();
      ctx.arc(0,0,3.6*core,0,tau);
      ctx.fill();
    }
    ctx.scale(1,.024);
    light(ctx,0,0,155*core,photon?'#ffffff':bright,.56);
    ctx.restore();
  }

  function point(e){
   if(reduce.matches || opening || e.target.closest('a, button')){pointer.active=false;return}
   const rect=sky.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
   mouse=[(x/w-.5)*30,(y/h-.5)*26];
   pointer.x=(x-cx-offset[0])*200/r;
   pointer.y=(y-cy-offset[1])*200/r;
   if(!pointer.active){pointer.lastX=pointer.x;pointer.lastY=pointer.y}
   pointer.age=0;pointer.active=true;
  }
  function release(){mouse=[0,0];pointer.active=false}
  home.onpointerdown=home.onpointermove=point;
  home.onpointerleave=home.onpointercancel=release;
  home.onpointerup=e=>{if(e.pointerType!=='mouse')release()};
  window.addEventListener('blur',release);
  window.addEventListener('scroll',release,{passive:true});
  sky.onclick=()=>{if(!reduce.matches)pulse=0};

  function tick(now) {
    if(opening) {
      started ??= now;
      reveal(now-started);
      prev=now;
    } else if(prev===null || now-prev>=15) {
      const delta=prev===null ? 0 : now-prev;
      prev=now;
      elapsed+=delta;
      const dt=Math.min(.06,delta/1000);
      time+=dt;
      pulse+=dt;
      const phase=Math.max(0,Math.min(1,(now-switchedAt)/1100));
      scatter=phase<1 ? .54*sin(Math.PI*Math.sqrt(phase))*(1-phase) : 0;
      const index=Math.floor(elapsed/sceneLength)%scenes.length;
      if (index!==scene) {
        from=scene;
        scene=index;
        label.textContent=scenes[scene].name;
        mix=0;
      }
      if(mix<1) {
        mix=ease(elapsed%sceneLength/morphLength);
        updateTargets();
      }
      offset=offset.map((v,i)=>v+(mouse[i]-v)*.08);
      paint(dt);
    }
    raf=requestAnimationFrame(tick);
  }

  // Only the time the hero is visible counts toward the next five seconds.
  function run() {
    cancelAnimationFrame(raf);
    prev=null;
    if(!reduce.matches && !document.hidden && visible) raf=requestAnimationFrame(tick);
  }
  document.addEventListener('themechange', () => {
    photon=root.dataset.theme==='photon';
    switchedAt=visible && !reduce.matches && !opening ? performance.now() : -Infinity;
    scatter=0;
    updateTargets();
    backdrop();
    paint();
  });
  reduce.addEventListener('change', () => {
    if(reduce.matches){
      finish();
      release();
      scene=from=elapsed=time=0;
      pulse=3; mix=1; scatter=0; switchedAt=-Infinity;
      offset=[0,0];
      label.textContent=scenes[0].name;
      resize();
    }
    run();
  });
  document.addEventListener('visibilitychange',run);
  new IntersectionObserver(([entry])=>{
    if(visible===entry.isIntersecting)return;
    visible=entry.isIntersecting;
    if(!visible)finish();
    run();
  }).observe(home);

  if(opening) {
    for(const type of ['pointerdown','keydown','scroll']) {
      window.addEventListener(type,finish,{once:true,passive:true});
    }
  }
  resize();
  if (opening) document.fonts.ready.then(positionQuote);
  run();
  let resizing;
  const observer = new ResizeObserver(() => {
    const box=sky.getBoundingClientRect(), slot=orbit.getBoundingClientRect();
    if (w===box.width && h===box.height && cx===slot.x-box.x+slot.width/2 && cy===slot.y-box.y+slot.height/2) return;
    clearTimeout(resizing);
    resizing=setTimeout(resize,100);
  });
  observer.observe(orbit);
  observer.observe(sky);

  document.querySelectorAll('.plate canvas').forEach(el=>{
    el.width=1100;el.height=610;
    const g=el.getContext('2d');
    for(let j=0;j<22000;j++){
      const x=rand()*1100,k=rand()*2-1;
      const y=305+sin(x/170+3*k)*112+normal()*13+k*118;
      g.globalAlpha=rand()*.42;
      g.fillStyle=j%4?'#4cfada':'#68acff';
      g.fillRect(x,y,2,2);
    }
  });
})();
