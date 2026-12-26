'use strict';
const $=q=>document.querySelector(q),sky=$('#sky'),ctx=sky.getContext('2d'),tau=Math.PI*2,{sin,cos,pow,abs}=Math;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let scene=0,paused=reduce.matches,visible=true,seed=47,time=0,prev=0,w,h,cx,cy,r,scale,stars,cloud,halo,ring,raf;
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
const palettes=[['#65ffda','#19cfa8','#408eff'],['#bcaaff','#765eff','#38d5ff'],['#ffce91','#ff823e','#ff4055']];
// Each anchor stays in its rotating layer. Displacement and velocity are
// measured in world space, so returning particles catch the moving orbit.
const fields = [[], [], []];
const pointer = {active:false, age:0, x:0, y:0, lastX:0, lastY:0};
function anchor(field,x,y,size,alpha,color){
 const mass = .5 + (sin(x*27+y*41)*.5+.5)*1.15;
 fields[field].push({x,y,size,alpha,color,mass,dx:0,dy:0,vx:0,vy:0});
}
function drawField(field,angle,zoom,dt,brush){
 const c=cos(angle)*zoom, s=sin(angle)*zoom;
 const {x,y,lastX,lastY}=pointer;
 const sx=x-lastX, sy=y-lastY, length2=sx*sx+sy*sy;
 const inverse=length2>0?1/length2:0;
 const sweep=pointer.active && !paused && dt>0;
 const speed=Math.min(1,Math.sqrt(length2)/50);
 const drag=Math.exp(-4.6*dt);
 const glow=palettes[scene][0];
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
   const X=hx+p.dx,Y=hy+p.dy;
   const heat=Math.min(1,(abs(p.vx)+abs(p.vy))*.004);
   if(heat>.36 && p.size>1.7){
     dot(ctx,X-p.vx*.018,Y-p.vy*.018,p.size*.8,heat*.31,glow);
     dot(ctx,X-p.vx*.033,Y-p.vy*.033,p.size*.58,heat*.16,glow);
   }
   const size=p.size*(1+.32*heat);
   if(heat>.72)ctx.fillStyle='#eaffff';
   else ctx.fillStyle=p.color;
   ctx.globalAlpha=Math.min(1,p.alpha+heat*.24);
   ctx.fillRect(X-size/2,Y-size/2,size,size);
 }
}
function build(){
 fields.forEach(f=>f.length=0);
 pointer.active=false;
 seed=57;
 const [bright,mid,cold]=palettes[scene],d=Math.min(2.5,scale*r/210+.5);
 stars=layer(w,h,scale);
 for(let i=0;i<w*h/510;i++){
   let x=rand()*w,y=rand()*h,s=rand()**6*1.9+.45;
   dot(stars,x,y,s,rand()*(x<w*.44?.36:.77),i%4?bright:'#ecffff');
   if(s>2)light(stars,x,y,6,mid,.13)
 }
 cloud=layer(800,800,d);halo=layer(800,800,d);ring=layer(920,920,d);
 for(const g of [cloud,halo])g.translate(400,400);
 ring.translate(460,460);
 // Project spiralling filaments on a warped spherical shell.
 for(let i=0;i<62000;i++){
   let a=rand()*tau, t=rand()*2-1, fuzz=normal(), u=Math.acos(t);
   let k=i%17, longitude=a;
   if(i%4)longitude=k*tau/17+2.9*u+.3*sin(4*u+k)+fuzz*(.024+.11*rand());
   let R=193+9*sin(3*longitude+4*u)+6*cos(7*u-longitude)+normal()*(i%5?3:14);
   let x=R*sin(u)*cos(longitude),z=R*sin(u)*sin(longitude),y=t*R;
   let v=y*.83-z*.558,depth=z*.83+y*.558;
   if(scene===1){
     let rad=210*rand()**.68; a=k*tau/5+6*rad/210+normal()*.13;
     x=rad*cos(a)+normal()*8;v=rad*sin(a)*.82+normal()*9;depth=0
   }
   if(scene===2){
     a=rand()*tau;let b=a*3+normal()*.22;
     x=(151+65*cos(b))*cos(a*2)+normal()*6;v=(151+65*cos(b))*sin(a*2)+normal()*5;depth=150*sin(b)
   }
   let side=x*.6-v*.8;
   let lum=(.22+.78*(.5+.5*sin(longitude*2+u*5))**2)*(depth>0?1:.38);
   if(scene!==0)lum=.39;
   let s=.48+rand()**4*1.45;
   const alpha=lum*(.22+rand()*.73),color=side>65?bright:side< -90?cold:mid;
   if(i%5===1 || i%5===3)anchor(1,x,v,s*1.39,alpha*1.28,color);
   if(i%15===0)light(cloud,x,v,11,mid,lum*.023)
 }
 // Fine orbital paths, dust and a luminous accretion band.
 for(let i=0;i<28000;i++){
   let a=rand()*tau,b=normal(),R=238+b*(i%3?10:44),j=i%12;
   let x=R*cos(a),y=R*sin(a)*(.255+.082*sin(j*6.7)) +normal()*(i%6?2:18);
   let ang=.09*sin(j*2.4),s=.35+rand()**5*1.6;
   const alpha=(.15+.74*rand())*(sin(a)>0?1:.25);
   if(i%3===0)anchor(2,x*cos(ang)-y*sin(ang),x*sin(ang)+y*cos(ang),s*1.5,alpha*1.32,j%4?bright:cold)
 }
 for(let j=0;j<12;j++){
   ring.beginPath();ring.ellipse(0,0,218+j*9,48+j*4,.15*cos(j),0,tau);ring.strokeStyle=bright;ring.lineWidth=.52;ring.globalAlpha=.13;ring.stroke()
 }
 for(let i=0;i<7700;i++){
   let a=rand()*tau,R=185+abs(normal())*86,x=R*cos(a),y=R*sin(a),s=rand()**7*2+.5;
   const alpha=rand()*.77;
   if(i%2===0)anchor(0,x,y,s*1.28,alpha*1.2,i%3?bright:cold);
   if(s>2)light(halo,x,y,6,mid,.12)
 }
 light(halo,0,0,310,mid,.085);light(halo,0,0,100,mid,.22)
}
function resize(){
 w=sky.clientWidth;h=sky.clientHeight;scale=Math.min(devicePixelRatio,2,2500/w);
 sky.width=w*scale;sky.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);
 let small=w<=760;
 cx=w*(small?.5:.745);cy=small?($('.actions').getBoundingClientRect().bottom-sky.getBoundingClientRect().top+$('.bottom').offsetTop)/2:h*.505;
 r=small?Math.min(w*.33,($('.bottom').offsetTop-cy)*.76):Math.min(w*.165,h*.30);
 build();paint()
}
function paint(dt=0){
 ctx.clearRect(0,0,w,h);ctx.save();ctx.globalCompositeOperation='lighter';ctx.drawImage(stars.canvas,0,0,w,h);
 ctx.translate(cx+offset[0],cy+offset[1]);ctx.scale(r/200,r/200);
 let [bright,mid,cold]=palettes[scene],burst=pulse<2?sin(pulse*1.57)*(2-pulse):0;
 function draw(field,g,size,angle,amount){
   ctx.save();ctx.rotate(angle);ctx.scale(amount,amount);ctx.drawImage(g.canvas,-size/2,-size/2,size,size);ctx.restore();
   drawField(field,angle,amount,dt,Math.min(94,Math.max(53,14200/r)))
 }
 draw(0,halo,800,-time*.018,1+burst*.42);
 draw(1,cloud,800,-.52+time*.044,1+.013*sin(time)+burst*.105);
 draw(2,ring,920,-.43+.08*sin(time*.34)+offset[1]*.006,1+burst*.23);
 pointer.lastX=pointer.x;pointer.lastY=pointer.y;
 pointer.age+=dt;
 if(pointer.age>.18)pointer.active=false;
 ctx.globalAlpha=1;
 for(let i=0;i<920;i++){
   let a=i*13.309+time*(.19+.00021*i),R=210+46*sin(i*7.3),x=R*cos(a),y=R*sin(a)*.31;
   let tilt=-.43+.08*sin(time*.34)+offset[1]*.006;
   let X=x*cos(tilt)-y*sin(tilt),Y=x*sin(tilt)+y*cos(tilt);
   if(y<0&&X*X+Y*Y<39000)continue;
   if(pointer.active && (X-pointer.x)**2+(Y-pointer.y)**2<2400)continue;
   dot(ctx,X,Y,1+i%4*.34,.42+.37*sin(time*2+i),bright);
   if(i%21===0)light(ctx,X,Y,7,mid,.34)
 }
 let core=1+.09*sin(time*1.7)+burst;
 light(ctx,0,0,66*core,mid,.42);light(ctx,0,0,24*core,bright,.8);light(ctx,0,0,10*core,'#ffffff',1);
 ctx.scale(1,.024);light(ctx,0,0,155*core,bright,.56);ctx.restore()
}
function tick(now){
 raf=0;if(paused||!visible)return;
 if(now-prev>=32){let dt=Math.min(.06,(now-prev)/1000);prev=now;time+=dt;pulse+=dt;
 offset=offset.map((v,i)=>v+(mouse[i]-v)*.08);paint(dt)}
 raf=requestAnimationFrame(tick)
}
function run(){if(!raf&&!paused&&visible)raf=requestAnimationFrame(tick)}
function motion(stop){
 paused=stop;pointer.active=false;let el=$('#pause');el.classList.toggle('stop',stop);el.querySelector('b').textContent=stop?'Play motion':'Pause motion';el.setAttribute('aria-label',stop?'Play animation':'Pause animation');run()
}
$('#pause').onclick=()=>motion(!paused);reduce.onchange=()=>motion(reduce.matches);
function change(step){scene=(scene+step+3)%3;$('#label').textContent='0'+(scene+1)+' / '+['Singularity','Spiral','Trefoil'][scene];pulse=paused?3:0;build();paint()}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);
function point(e){
 if(paused || e.target.closest('header, .bottom, a, button')){pointer.active=false;return}
 const rect=sky.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 mouse=[(x/w-.5)*30,(y/h-.5)*26];
 pointer.x=(x-cx-offset[0])*200/r;
 pointer.y=(y-cy-offset[1])*200/r;
 if(!pointer.active){pointer.lastX=pointer.x;pointer.lastY=pointer.y}
 pointer.age=0;pointer.active=true;
}
function release(){mouse=[0,0];pointer.active=false}
const home=$('#home');
home.onpointerdown=home.onpointermove=point;
home.onpointerleave=home.onpointercancel=release;
home.onpointerup=e=>{if(e.pointerType!=='mouse')release()};
window.addEventListener('blur',release);
window.addEventListener('scroll',release,{passive:true});
sky.onclick=()=>{if(!paused)pulse=0};
const menu=$('.menu');function toggle(on){$('header').classList.toggle('open',on);menu.setAttribute('aria-expanded',on);menu.setAttribute('aria-label',on?'Close menu':'Open menu')}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true');
document.querySelectorAll('header a').forEach(a=>a.onclick=()=>toggle(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
document.querySelectorAll('.plate canvas').forEach((el,i)=>{
 el.width=1100;el.height=610;let g=el.getContext('2d');
 for(let j=0;j<22000;j++){
 let x=rand()*1100,k=rand()*2-1,y=305+sin(x/170+3*k)*112+normal()*13+k*118;
 if(i)y=305+cos(x*.005+k)*140+k*127+normal()*10;
 dot(g,x,y,rand()*3,.1+rand()*.44,i?'#68acff':'#4cface')
 }
});
resize();motion(paused);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;run()}).observe(sky);
let debounce;window.addEventListener('resize',()=>{clearTimeout(debounce);debounce=setTimeout(resize,140)})

