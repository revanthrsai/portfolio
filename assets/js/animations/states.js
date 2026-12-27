// A single articulated point cloud. Local coordinates are in a 500 x 460 stage.
(() => {
  'use strict';
  const canvas = document.querySelector('#states');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const stage = canvas.parentElement;
  const caption = stage.querySelector('.state-name');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, sqrt, min, max} = Math;
  const TAU = 2 * PI;
  const period = 5000;
  const morph = 1500;
  const mix = (a,b,t) => a+(b-a)*t;
  const ease = value => {
    const t=min(1,max(0,value));
    return t*t*(3-2*t);
  };
  const body = [], head = [], sleeve = [], forearm = [], palm = [], fingers = [];
  const book = [], lesson = [], dust = [];

  // The seed keeps a person's contours stable between frames and resizes.
  let seed = 218;
  const rand = () => (seed=seed*16807%2147483647)/2147483647;
  const fuzz = () => (rand()+rand()+rand()-1.5)*2;
  function mote(group,x,y,z,tint,brightness) {
    group.push({x,y,z,tint,brightness,phase:rand()*TAU,size:.65+1.23*rand()**3});
  }

  // Sample a rim by arc length. For solid parts, generate curved cross
  // sections between the two sides, with more dust along the silhouette.
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  function shape(group,d,tint,depth=0,volume=0,gain=1,spread=1) {
    path.setAttribute('d',d);
    const length = path.getTotalLength();
    const rows = new Map();
    let a = path.getPointAtLength(0);
    for(let i=1;i<=Math.ceil(length);i++) {
      const b=path.getPointAtLength(i);
      const glow=.48+rand()*.51;
      mote(group,b.x+fuzz()*.55,b.y+fuzz()*.55,depth,tint,gain*glow);
      if(rand()<.82) {
        const s=spread*(.8+rand()**3*4.2);
        mote(group,b.x+fuzz()*s,b.y+fuzz()*s,depth+fuzz()*s,tint,gain*glow*.62);
      }
      if(volume && Math.floor(a.y)!==Math.floor(b.y)) {
        const row=Math.floor(max(a.y,b.y));
        if(!rows.has(row))rows.set(row,[]);
        rows.get(row).push(b.x);
      }
      a=b;
    }
    const sections=[];
    for(const [y,ends] of rows) {
      ends.sort((p,q)=>p-q);
      for(let i=1;i<ends.length;i+=2) sections.push([y,ends[i-1],ends[i]]);
    }
    for(let i=0;i<volume;i++) {
      const [y,left,right]=sections[Math.floor(rand()*sections.length)];
      const theta=rand()*PI, u=.5-.5*cos(theta);
      const z=depth+sin(theta)*(right-left)*.42;
      const t=rand()>.8 ? tint : max(0,tint-1);
      mote(group,mix(left,right,u)+fuzz(),y+fuzz(),z,t,gain*(.11+rand()**3*.64)*(.59+u));
    }
  }

  function ring(group,x,y,r,tint,z=0,gain=1) {
    shape(group,'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 1 '+2*r+' 0a'+r+' '+r+' 0 1 1 '+(-2*r)+' 0',tint,z,0,gain,.42);
  }

  function sculptFigure() {
    // The shirt, collar and neck stay connected while the shoulders roll forward.
    shape(body,'M136 121 Q142 153 127 174 Q155 208 202 205 L198 149Z',2,-4,420,.68);
    shape(body,'M128 167 Q106 188 73 209 Q51 224 55 285 L68 430 L243 430 Q228 371 239 321 Q251 266 216 225 L196 191 L175 203Z',1,-12,2900,.92,2);
    shape(body,'M129 156 Q162 174 196 194 L204 229 L169 206 L146 211 L119 176Z',3,5,235,.67);
    shape(body,'M191 193 L215 220 L220 256 M196 223 Q231 312 213 345',2,6,0,.52);
    shape(body,'M85 206 Q136 180 163 213 M117 192 Q159 174 197 235',2,5,0,.67);
    shape(body,'M63 242 Q97 190 145 219 M63 303 L79 348 L81 390 M197 250 Q217 278 212 313',1,9,0,.55);

    // Profile, jaw, ear, hair and reflected light. The face rotates around the ear.
    shape(head,'M106 106 Q103 61 144 45 Q207 16 235 64 C233 83 248 94 240 104 Q239 109 252 123 Q260 131 243 134 Q241 138 245 141 Q245 144 239 146 Q246 149 239 152 Q235 154 236 161 Q239 177 222 176 Q192 173 170 154 Q148 149 134 162 Q111 145 106 106Z',2,2,1870,.91);
    shape(head,'M234 62 C233 83 248 94 240 104 Q239 109 252 123 Q260 131 243 134 L245 141 L239 146 L242 150 Q235 154 236 161 Q239 177 222 176 Q191 173 169 151',4,7,0,.89,.78);
    shape(head,'M139 147 Q117 136 111 111 C100 85 96 56 120 43 Q129 27 152 28 Q179 25 194 15 Q192 22 188 25 Q223 22 241 42 Q250 54 234 70 Q221 57 186 68 Q155 78 170 112 Q158 96 148 104 Q136 112 151 131Z',1,2,1720,.92,1.7);
    shape(head,'M109 102 C88 43 145 58 190 21 M107 71 Q118 38 166 34 Q212 31 234 49 M111 112 C104 65 169 48 213 40 M121 126 Q104 72 183 58 M138 118 Q124 83 172 62',2,18,0,.58);
    shape(head,'M129 44 Q184 31 194 18 M193 27 Q244 21 242 55 Q241 63 232 67',3,10,0,.96);
    shape(head,'M168 114 C164 94 141 98 147 118 C150 135 165 139 167 126 M152 118 Q149 103 161 111 L157 120',3,38,0,.81,.6);
    shape(head,'M211 94 Q226 88 238 98 M218 104 L233 106 L229 109 M235 130 L241 129 M226 144 Q234 143 241 145',4,20,0,.72,.42);
    shape(head,'M173 139 Q184 153 205 156 L225 151 M183 124 L207 118 M179 130 Q202 135 216 130',2,22,0,.53);
    shape(head,'M172 133 Q184 151 204 155 Q222 147 236 153 Q243 182 211 173 L186 162Z',2,19,198,.62);
    // Local arm axes run shoulder to elbow (+y), then elbow to wrist (+x).
    shape(sleeve,'M-31 11 C-32 -39 26 -42 34 5 Q38 46 27 103 L23 143 C9 172 -22 166 -26 144 Q-40 64 -31 11Z',1,15,1410,.96,1.35);
    shape(sleeve,'M-31 16 Q-18 -24 16 -17 Q44 -6 31 54 M-29 77 L12 93 L-31 90 M-26 120 Q-5 101 24 122',2,27,0,.64);
    shape(sleeve,'M-32 85 Q-10 94 29 87 L28 109 Q-6 116 -32 105Z',3,25,140,.72);
    shape(forearm,'M-10 -21 Q46 -32 89 -20 L157 -12 L157 13 Q91 18 27 24 Q-25 34 -22 2Z',2,23,880,.91);
    shape(forearm,'M-11 14 Q34 3 83 8 L140 3 M43 -21 Q88 -22 141 -12',3,31,0,.61);
    // A cupped hand beneath the book opens into a pointing gesture.
    shape(palm,'M-4 -12 C19 -17 19 -29 39 -34 Q46 -33 41 -27 L27 -14 Q51 -13 73 -23 C81 -24 80 -18 74 -15 L64 -9 Q73 -4 56 2 Q48 14 2 13Z',3,28,260,.91,.7);
    shape(palm,'M33 -4 L66 -12 M31 5 Q51 3 63 -5',3,31,0,.64,.35);
    shape(fingers,'M-2 -12 Q8 -26 25 -28 L78 -21 Q90 -18 79 -14 L46 -12 L43 -5 Q50 -3 44 5 L41 12 Q38 28 18 23 L-2 12Z',3,28,260,.91,.7);
    shape(fingers,'M14 -17 Q40 -19 42 -5 L23 -9 M24 -1 L44 4 M21 8 L39 14',3,33,0,.63,.35);
  }

  const nodes=[[383,56],[340,110],[426,110],[318,164],[362,164],[404,164],[448,164]];
  function sculptLesson() {
    // A foreshortened book, including the spine, sheaf and annotated lines.
    shape(book,'M248 270 Q309 262 340 291 Q369 254 429 252 L449 305 Q382 302 343 336 Q295 312 245 319Z',2,5,1120,.86);
    shape(book,'M244 318 Q294 312 343 338 Q385 303 450 305 L456 314 Q403 311 344 346 Q289 324 240 328Z',1,8,320,.9);
    shape(book,'M245 318 Q296 310 342 336 Q387 301 450 305 M340 291 L342 336 M248 270 Q310 263 340 291 Q373 253 428 252',4,10,0,1.06,.62);
    for(let j=0;j<7;j++) {
      const dy=j*5;
      shape(book,'M259 '+(277+dy)+' q39 -3 72 15 M351 '+(292+dy)+' q26 -23 '+(68+j*2)+' -29',j===2?4:3,13,0,j===2?.82:.43,.4);
    }
    shape(book,'M244 323 Q291 315 342 341 Q391 310 452 310 M332 271 Q350 244 392 231 L405 255 M340 291 Q359 248 392 231',3,6,0,.57);
    // A binary tree grows out of the same dust as the page edges.
    for(let i=1;i<nodes.length;i++) {
      const [x,y]=nodes[i], [px,py]=nodes[Math.floor((i-1)/2)];
      shape(lesson,'M'+px+' '+py+' L'+x+' '+y,3,6,0,.96,.68);
    }
    nodes.forEach(([x,y],i)=>{
      const r=i===0?16:i<3?12:9;
      ring(lesson,x,y,r,4,8);
      ring(lesson,x,y,r+3.2,2,9,.75);
      for(let j=0;j<120;j++) {
        const a=rand()*TAU, rad=r*sqrt(rand());
        mote(lesson,x+cos(a)*rad,y+sin(a)*rad,rand()*r,3,.22+rand()*.32);
      }
    });
    for(let i=0;i<1150;i++) {
      const y=126+rand()*287, x=74+.0017*(y-273)**2+fuzz()*30;
      mote(dust,x,y,fuzz()*55,i%3,rand()*.78);
    }
    for(let i=0;i<1220;i++) {
      const t=rand()*TAU, r=sqrt(rand());
      mote(dust,248+222*r*cos(t),221+201*r*sin(t),fuzz()*45,i%4,.15+rand()*.38);
    }
  }

  const night=['#4767db','#479eff','#20c7dc','#61ffd4','#dcfff7','#ffca80'];
  const day=['#234b98','#2255a1','#007d98','#00725e','#003a41','#bc540b'];
  const glowLayer = document.createElement('canvas');
  const glow = glowLayer.getContext('2d');
  let lightMode, colors, t, sway, tilt, change, teaching, flow;
  const pointer = {x:-999,y:-999,energy:0};

  function halo(x,y,r,color,opacity) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color+'00');
    ctx.globalAlpha=opacity;
    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }

  function point(x,y,z,p,intensity,displacement=0) {
    const ph=p.phase;
    x+=z*sway;
    y+=z*tilt;
    const sparkle=wave[(ph*40)|0];
    const jitter=.46+displacement;
    x+=jitter*sparkle;
    y+=jitter*wave[255-(ph*40|0)];
    if(pointer.energy>.02) {
      const dx=x-pointer.x,dy=y-pointer.y;
      const push=pointer.energy*max(0,1-(dx*dx+dy*dy)/3100)**2;
      x+=push*(dx*1.55-dy*.53);
      y+=push*(dy*1.55+dx*.53);
    }
    const fade=min(1,(445-y)*.025,(x-18)*.03,(490-x)*.04,y*.07);
    if(fade<=0) return;
    const size=p.size*(1+.12*sparkle);
    ctx.fillStyle=colors[p.tint];
    ctx.globalAlpha=min(1,intensity*fade*p.brightness*(.85+.27*sparkle)*(lightMode?1.18:1));
    ctx.fillRect(x-size*.5,y-size*.5,size,size);
  }

  function limb(parts,x,y,angle,pivotX=0,pivotY=0) {
    const c=cos(angle),s=sin(angle);
    for(const p of parts) {
      const a=p.x-pivotX, b=p.y-pivotY;
      // Dissolve the back of the figure into the surrounding field.
      const dissolve=parts===body ? max(ease((p.y-302)/128),ease((94-p.x)/60)*.64) : 0;
      const intensity=parts===body ? (1-dissolve*.9)*(p.y>423?.05:1) : 1;
      const scatter=dissolve*(18+9*sin(t*1.27+p.phase));
      point(x+a*c-b*s-scatter,y+a*s+b*c,p.z,p,intensity,scatter+change*5);
    }
  }

  // The head turns on its own pivot. Shoulder, elbow and wrist form one chain.
  function pose() {
    const read=1-teaching;
    const breath=2*sin(t*1.76);
    const forward=read*8;
    limb(body,forward,breath,read*.025,0,0);
    limb(head,172+18*read,120+13*read+breath,read*.38-.038+.016*sin(t*1.9),172,120);
    const x=134+forward, y=247+read*6+breath;
    const shoulder=mix(-.23,-.47,teaching)-.08*change;
    const elbow=mix(-.35,-1.03,teaching)+.011*sin(t*1.62);
    const ex=x-sin(shoulder)*141, ey=y+cos(shoulder)*141;
    const wx=ex+cos(elbow)*154, wy=ey+sin(elbow)*154;
    limb(sleeve,x,y,shoulder);
    limb(forearm,ex,ey,elbow);
    const hand=mix(-.07,-.80,teaching);
    const c=cos(hand), s=sin(hand);
    for(let i=0;i<palm.length;i++) {
      const a=palm[i],b=fingers[i%fingers.length];
      const u=mix(a.x,b.x,teaching),v=mix(a.y,b.y,teaching);
      point(wx+c*u-s*v,wy+s*u+c*v,a.z,a,1);
    }
  }

  function transformLesson() {
    const bookY=2*sin(t*1.76);
    const curve=change*PI;
    const c=cos(curve),s=sin(curve);
    for(let i=0;i<book.length;i++) {
      const a=book[i],b=lesson[(i*997)%lesson.length];
      const u=mix(a.x,b.x,flow), v=mix(a.y+bookY,b.y,flow);
      const rx=(u-345)*change;
      const ry=(v-mix(299,118,flow))*change;
      const x=u+(c-1)*rx-s*ry+24*change;
      const y=v+s*rx+(c-1)*ry;
      const p=flow>.5?b:a;
      point(x,y,mix(a.z,b.z,flow),p,mix(1,.82,flow),change*19);
    }
    for(const p of dust) point(p.x+10*sin(t*.55+p.phase),p.y+11*cos(t*.44+p.phase),p.z,p,.91);
    ctx.globalAlpha=1;
  }

  function sparkle(x,y,r,alpha,tint) {
    const core=colors[tint];
    halo(x,y,36*r,core,alpha*.35);
    halo(x,y,11*r,core,alpha*.85);
    halo(x,y,4*r,'#ffffff',alpha);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,.035);
    halo(0,0,52*r,core,alpha*.76);
    ctx.restore();
  }
  function lights() {
    // The reading light breaks away from the book and reaches the fingertip.
    const beat=.88+.12*sin(t*3);
    const x=mix(342,318,flow)+22*change;
    const y=mix(315+2*sin(t*1.76),164,flow);
    sparkle(x,y,beat+change*.48,1,3);
    if(flow<1) {
      // Motes rise from the pages, following the rhythm of a breath.
      for(let i=0;i<110;i++) {
        const f=(t*.46+i*.071)%1;
        const a=i*13.2+f*2;
        const u=x+sin(a)*(15+48*f), v=y-32-f*(40+(i%11)*8);
        ctx.fillStyle=colors[i%3+2];
        ctx.globalAlpha=(1-flow)*sin(f*PI)*.68;
        ctx.fillRect(u,v,1.2,1.2);
        if(i%29===0)halo(u,v,6,colors[3],ctx.globalAlpha*.5);
      }
    }
    const alpha=ease((flow-.7)/.3);
    if(alpha>0) {
      // Light travels from the fingertip through the tree, one edge at a time.
      const sequence=[3,1,0,2,6];
      const phase=(t*1.2+2)%4, step=Math.floor(phase);
      const [x0,y0]=nodes[sequence[step]], [x1,y1]=nodes[sequence[step+1]];
      for(let i=0;i<nodes.length;i++){
        const [u,v]=nodes[i];
        const flash=(.5+.5*cos(t*2.7-i*.8))**3;
        sparkle(u,v,.42+.22*flash,alpha*(.5+.38*flash),i===0?5:3);
      }
      const s=phase-step;
      sparkle(mix(x0,x1,s),mix(y0,y1,s),.73,alpha*min(1,phase*4,(4-phase)*4),5);
    }
  }


  const wave = new Float32Array(256);
  function draw(ms) {
    t=ms/1000;
    // Hold each pose, then let the book lead the movement by a fraction of a beat.
    const leg=Math.floor(ms/period);
    const progress=(ms%period-period+morph)/morph;
    const towardsTeacher=leg%2===0;
    const amount=ease(progress);
    teaching=towardsTeacher?amount:1-amount;
    const pageTurn=ease(progress*1.07);
    flow=towardsTeacher?pageTurn:1-pageTurn;
    change=sin(flow*PI);
    sway=.095*sin(t*.74);
    tilt=.052*cos(t*.52);
    for(let i=0;i<wave.length;i++)wave[i]=sin(t*1.67+i*.025);
    const state=teaching>=.5?'State 1':'State 0';
    if(caption.textContent!==state)caption.textContent=state;
    const poseIndex=teaching>=.5?'1':'0';
    if(stage.parentElement.dataset.pose!==poseIndex)stage.parentElement.dataset.pose=poseIndex;
    caption.style.opacity=String(1-change**4);
    ctx.clearRect(0,0,500,460);
    ctx.globalCompositeOperation=lightMode?'source-over':'lighter';
    halo(171,176,160,colors[1],lightMode?.05:.115);
    halo(300,267,188,colors[3],.064);
    pose();
    transformLesson();

    // A reduced copy blooms only the bright details, leaving the outlines sharp.
    if(!lightMode) {
      glow.clearRect(0,0,glowLayer.width,glowLayer.height);
      glow.drawImage(canvas,0,0,glowLayer.width,glowLayer.height);
      ctx.globalAlpha=.64;
      ctx.drawImage(glowLayer,0,0,500,460);
    }
    lights();
  }

  let built=false, visible=false, still=reduce.matches, frame=0, elapsed=0, last=null, lastPointer=0;
  function palette() {
    lightMode=document.documentElement.dataset.theme==='photon';
    colors=lightMode?day:night;
  }
  function resize() {
    const width=canvas.clientWidth;
    if(!width)return;
    const scale=min(2, Math.max(1,width*devicePixelRatio/500));
    canvas.width=Math.round(500*scale);
    canvas.height=Math.round(460*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    glowLayer.width=104;
    glowLayer.height=96;
    if(built)draw(elapsed);
  }
  function tick(now) {
    if(!visible || document.hidden || still)return;
    if(last===null || now-last>=30) {
      if(last!==null)elapsed+=now-last;
      last=now;
      pointer.energy=Math.exp(-.0043*(now-lastPointer));
      draw(elapsed);
    }
    frame=requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    still=reduce.matches;
    last=null;
    if(!visible || document.hidden)return;
    if(!built) {
      sculptFigure();
      sculptLesson();
      built=true;
    }
    if(still) {
      pointer.energy=0;
      elapsed=0;
      draw(0);
    } else frame=requestAnimationFrame(tick);
  }
  stage.hidden=false;
  palette();
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    play();
  }).observe(stage);
  document.addEventListener('visibilitychange',play);
  reduce.addEventListener('change',play);
  document.addEventListener('themechange',()=>{
    palette();
    if(built && visible)draw(elapsed);
  });
  document.querySelector('#about').addEventListener('pointermove',event=>{
    if(still || !visible)return;
    const b=canvas.getBoundingClientRect();
    if(event.clientX<b.left || event.clientX>b.right || event.clientY<b.top || event.clientY>b.bottom)return;
    pointer.x=(event.clientX-b.left)*500/b.width;
    pointer.y=(event.clientY-b.top)*460/b.height;
    lastPointer=performance.now();
  },{passive:true});
})();
