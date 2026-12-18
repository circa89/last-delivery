// Last Delivery: Drawing the world, lighting and minimap
// ---------- drawing
const DIFF=[{n:'Easy',dmg:.6,sight:.85,regen:4,cap:70},{n:'Normal',dmg:.85,sight:1,regen:2.5,cap:50},{n:'Hard',dmg:1.25,sight:1.12,regen:0,cap:0}];let di=1;try{const v=localStorage.getItem('ld_diff');if(v!==null)di=clamp(+v|0,0,2)}catch(e){}
let SQ=.82,HT=.6,LH=34*.6/.82,vw=0,ringOn=true;const VIEWS=[['Tilted',.82,.6],['Top-down',1,.2]];try{vw=clamp(+(localStorage.getItem('ld_view')||0)|0,0,1);ringOn=localStorage.getItem('ld_ring')!=='0'}catch(e){}
function setView(v){vw=v;SQ=VIEWS[v][1];HT=VIEWS[v][2];LH=34*HT/SQ;try{localStorage.setItem('ld_view',v)}catch(e){}}setView(vw);
const PERS=760,ZL=[.8,1,1.25,1.55],ZN=['Far','Normal','Close','Closer'];let zi=1,vibOn=true;try{const z=localStorage.getItem('ld_zoom2');if(z!==null)zi=clamp(+z|0,0,3);vibOn=localStorage.getItem('ld_vib')!=='0'}catch(e){}
let litWins=[],frame=0;
const darkness=()=>clamp(.4+.24*Math.sin(t/38),0,.7);
const PANTS=['#2b3445','#1f2733','#3a3a3f','#4a4036','#5b5446','#22262c','#3d4a5c','#6b5a45','#2f2a2a'],SHOES=['#f1efe9','#1b1b1d','#3a2a1e','#d9d4c7','#5b3a26','#20232b'];
// Pedestrians: proper walk cycle (stride grows with speed, hips and shoulders counter-rotate, a little bob),
// trousers and shoes, shaded clothes with seams, ears and textured hair, hoods and backpacks for variety.
// Ground-locked gait: the foot in stance slides back exactly as fast as the body moves forward, so feet plant instead of skating.
// Phase advances by distance actually travelled (projected on facing), not by time.
function gait(ph,A){ph-=Math.floor(ph);if(ph<.6)return[A-2*A*ph/.6,0];const q=(ph-.6)/.4,e=q*q*(3-2*q);return[-A+2*A*e,Math.sin(q*Math.PI)]}
function stepGait(o,x,y,a,run){const dx=x-(o._gx===undefined?x:o._gx),dy=y-(o._gy===undefined?y:o._gy);o._gx=x;o._gy=y;let d=Math.hypot(dx,dy);if(d>25)d=0;
 o._gs=(o._gs||0)*.8+d*.2;const tA=o._gs<.06?0:Math.min(run?10:7.5,4.5+o._gs*3.5);o._gA=(o._gA||0)+(tA-(o._gA||0))*.2;
 if(o._gA>.3)o._gp=(o._gp||0)+(dx*Math.cos(a)+dy*Math.sin(a))/(2*o._gA/.6);const ph=o._gp||0;return{L:gait(ph,o._gA),R:gait(ph+.5,o._gA),A:o._gA,fast:o._gs>1.6}}
function drawPed(p,me){const G=stepGait(p,p.x,p.y,p.a,(p.spd||0)>1.6),mv=G.A>.3,fast=G.fast,st=G.A,s1=G.A>.3?(G.L[0]-G.R[0])/(2*G.A):0,
  bob=mv?Math.max(G.L[1],G.R[1])*(fast?.8:.45):Math.sin(t*2.2+(p.x||0)*.1)*.12,breathe=mv?1:1+Math.sin(t*2.2+(p.y||0)*.1)*.025;
 if(p.pants===undefined){const r=srand(((p.x*7)|0)^((p.y*13)|0)^(p.col.length*977));p.pants=p.cop?'#14213f':PANTS[(r()*PANTS.length)|0];p.shoe=p.cop?'#111':SHOES[(r()*SHOES.length)|0];p.bag=!p.cop&&r()<.16?pick(['#2d3b2f','#5a2d2d','#23324d','#3b3b3b']):0;p.hood=!p.cop&&!p.cap&&r()<.14}
 const c=ctx;c.save();c.translate(p.x,p.y);
 c.fillStyle='rgba(0,0,0,.24)';c.beginPath();c.ellipse(1.6,2.4,6.4,5.2,0,0,7);c.fill();
 c.rotate(p.a);if(fast&&mv)c.translate(1,0);
 // legs: trousers from the hips to the feet, then shoes with a pale sole edge
 c.lineCap='round';c.strokeStyle=p.pants;c.lineWidth=3.3;c.beginPath();c.moveTo(-.5,-2.5);c.lineTo(G.L[0],-3.1);c.moveTo(-.5,2.5);c.lineTo(G.R[0],3.1);c.stroke();
 for(const[fx,fy,lf]of[[G.L[0],-3.2,G.L[1]],[G.R[0],3.2,G.R[1]]]){c.fillStyle=p.shoe;c.beginPath();c.ellipse(fx+1.4,fy,2.9*(1+.15*lf),1.75*(1+.15*lf),0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.fillRect(fx+2.6,fy-1,1,2)}
 c.save();c.rotate(-s1*.13);c.scale(breathe,breathe);
 const arm=p.dark||(p.dark=shade(p.col.length===7?p.col:'#888888',-.25)),w=me?curW():null,armed=w&&w!=='fists';
 if(p.bag){c.fillStyle=p.bag;rrect(c,-8,-4.6,4.4,9.2,1.6);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-8,-.5,4.4,1)}
 if(armed){c.save();c.translate(0,3.8);c.fillStyle=arm;c.beginPath();c.ellipse(3,-6.5,4.5,2,-.7,0,7);c.ellipse(3,3,4,2,.4,0,7);c.fill();c.fillStyle='#141414';c.fillRect(5,-1.4,w==='rocket'?20:w==='shotgun'?16:w==='smg'?12:9,w==='rocket'?4.5:2.8);if(w==='rocket'){c.fillStyle='#3d4a2e';c.fillRect(-6,-2.2,26,4.5)}c.fillStyle=p.skin;c.beginPath();c.arc(6,0,1.8,0,7);c.fill();c.restore()}
 else if(p.hands){// hands up: upper arms raised straight beside the head, sleeves bunched at the shoulders
  c.strokeStyle=arm;c.lineWidth=3;c.beginPath();c.moveTo(-.5,-6.3);c.lineTo(1.6,-6.6);c.moveTo(-.5,6.3);c.lineTo(1.6,6.6);c.stroke()}
 else{// arms swing against the legs; sleeves then hands
  const ax=st*.7,a1=-s1*ax,a2=s1*ax,carry=p.phone||p.beh==='phone';
  c.strokeStyle=arm;c.lineWidth=2.7;c.beginPath();c.moveTo(0,-6.2);c.lineTo(carry?3:a1*.55,-7.2);c.lineTo(carry?4.6:a1,-7.4);c.moveTo(0,6.2);c.lineTo(carry?3:a2*.55,7.2);c.lineTo(carry?4.6:a2,carry?3.6:7.4);c.stroke();
  c.fillStyle=p.skin;c.beginPath();c.arc(carry?5.4:a1+.8,-7.4,1.5,0,7);c.arc(carry?5.4:a2+.8,carry?3.6:7.4,1.5,0,7);c.fill()}
 // torso: rounded shoulders, darker back, lit front edge, zip/placket and collar
 c.fillStyle=p.col;rrect(c,-4.3,-7.3,8.6,14.6,3.6);c.fill();
 c.fillStyle='rgba(0,0,0,.2)';rrect(c,-4.3,-7.3,3,14.6,2.6);c.fill();
 c.fillStyle='rgba(255,255,255,.16)';rrect(c,1.6,-6.6,2.2,13.2,1.1);c.fill();
 c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=.6;c.beginPath();c.moveTo(4,0);c.lineTo(1.6,0);c.moveTo(-3,-6.8);c.quadraticCurveTo(-4,0,-3,6.8);c.stroke();
 if(p.cop){c.fillStyle='#ffd23a';c.beginPath();c.arc(2,-4,1.05,0,7);c.fill();c.fillStyle='#0c1530';c.fillRect(-.6,-7,1.2,14)}
 c.restore();
 // head (bobs a touch): neck shadow, ears, face, then hair / cap / hood
 c.translate(.8,-bob*.3);
  if(p.hood){c.fillStyle=p.col;c.beginPath();c.arc(-.6,0,4.9,0,7);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(-.6,0,4.9,Math.PI*.55,Math.PI*1.45);c.fill()}
 const skD=p.skD||(p.skD=shade(p.skin,-.18));c.fillStyle=skD;c.beginPath();c.arc(0,-3.9,1.15,0,7);c.arc(0,3.9,1.15,0,7);c.fill();
 c.fillStyle=p.skin;c.beginPath();c.arc(0,0,3.8,0,7);c.fill();c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.arc(1.2,-1.1,1.6,0,7);c.fill();
 if(p.phone||p.beh==='phone'){c.fillStyle='#111';c.fillRect(1.8,2.6,3,2.2)}
 if(p.cop||p.cap){c.fillStyle=p.cop?'#14285c':p.cap;c.beginPath();c.arc(-.5,0,4.1,0,7);c.fill();c.fillStyle=p.cop?'#0b1736':shade(p.cap,-.3);c.fillRect(2.6,-2.6,2.6,5.2);c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.arc(-1.4,-1.2,1.5,0,7);c.fill()}
 else if(!p.hood){c.fillStyle=p.hair;c.beginPath();c.arc(-.6,0,3.95,Math.PI*.55,Math.PI*1.45);c.fill();c.beginPath();c.ellipse(-1.2,0,2.6,3.6,0,0,7);c.fill();
  c.strokeStyle='rgba(255,255,255,.13)';c.lineWidth=.5;c.beginPath();c.moveTo(-3.3,-.9);c.lineTo(.6,-.4);c.moveTo(-3,1.4);c.lineTo(.3,1.1);c.stroke()}
 if(p.hands){// open palms held up beside the head, fingers spread
  for(const sd of[-1,1]){c.fillStyle=p.skin;c.beginPath();c.ellipse(1.8,sd*6.6,2.1,1.6,0,0,7);c.fill();c.strokeStyle=p.skin;c.lineWidth=.8;c.beginPath();for(const f of[-1.1,0,1.1]){c.moveTo(3.3,sd*6.6+f);c.lineTo(4.6,sd*6.6+f*1.4)}c.stroke();c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(1.2,sd*6.6,1,1.4,0,0,7);c.fill()}}
 c.restore()}
function drawCar(c){const sp=carSpr(c),sh=carShadow(c);ctx.save();ctx.translate(c.x,c.y);
 ctx.save();ctx.translate(4,6);ctx.rotate(c.va===undefined?c.a:c.va);ctx.drawImage(sh,-sh._w/2,-sh._h/2,sh._w,sh._h);ctx.restore();
 ctx.rotate(c.va===undefined?c.a:c.va);const pw=c.len+12,ph=c.wid+12;ctx.drawImage(sp,-pw/2,-ph/2,pw,ph);
 if(c.cop&&!c.wreck){const on=Math.floor(t*8)%2;ctx.fillStyle=on?'#ff3b3b':'#5a1414';ctx.fillRect(-4.5,-c.wid/2+3.4,7,c.wid/2-3.4);ctx.fillStyle=on?'#162a66':'#4b8bff';ctx.fillRect(-4.5,0,7,c.wid/2-3.4)}
 if(c.brk){ctx.fillStyle='#ff4040';ctx.fillRect(-c.len/2,-c.wid/2+2,2.2,4);ctx.fillRect(-c.len/2,c.wid/2-6,2.2,4)}
 ctx.restore()}
// Pickups look like the thing itself: a stack of cash, the actual gun, a med kit, a vest... lying on the ground with a soft shadow,
// a slow hover-bob and a glint every couple of seconds so they still catch the eye.
function drawItem(x,y,k){const bob=Math.sin(t*3+x)*1.2,c=ctx,ang=((x*7+y*3)%60-30)*.012;
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+2,y+5,11,4.5,0,0,7);c.fill();
 c.save();c.translate(x,y-3+bob);c.rotate(ang);
 const box=(px,py,w,h,col,r)=>{c.fillStyle=col;rrect(c,px,py,w,h,r||1);c.fill()};
 if(k==='cash'){for(let n=0;n<3;n++){const ox=(n-1)*3.5,oy=-n*2.2;box(-10+ox,-5+oy,20,10,'#3d7a3c',1.5);box(-10+ox,-5+oy,20,1.4,'#8fc28a');c.fillStyle='#2d5e2c';c.fillRect(-10+ox,3.6+oy,20,1.4);
   c.fillStyle='rgba(220,240,210,.5)';c.beginPath();c.ellipse(ox,oy,3,3.6,0,0,7);c.fill();box(-2+ox,-5+oy,4,10,'#e8dca8',.5)}}
 else if(k==='smg'){box(-11,-2.2,17,4.4,'#1b1c1f',1.5);box(5,-1.2,7,2.4,'#2a2b2f');box(-3,2,3.4,7,'#141518',.8);box(-9,1.6,3.2,4.6,'#26272b',.8);box(-15,-1.6,5,3.2,'#2a2b2f',.8);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(-10,-2,14,1)}
 else if(k==='shotgun'){box(-15,-2,9,4.5,'#6b4423',2);box(-7,-1.6,7,3.6,'#2b2b2f');box(0,-1.3,16,2.2,'#18181b');box(2,1,9,2.4,'#5a3a1e',1);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(0,-1.2,16,.7)}
 else if(k==='rocket'){box(-15,-3,30,6,'#4a5a34',3);box(13,-3.6,5,7.2,'#2a321e',1.5);box(-3,3,3,5,'#1d2216');box(-8,3,3,4,'#1d2216');c.fillStyle='#d03a2a';c.beginPath();c.moveTo(-15,-2.4);c.lineTo(-21,0);c.lineTo(-15,2.4);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-14,-2.6,26,1.2)}
 else if(k==='pammo'){box(-8,-6,16,12,'#2d4a8a',1.5);box(-7,-5,14,6,'#14171d',1);c.fillStyle='#d9b24a';for(let a=0;a<4;a++)for(let b2=0;b2<2;b2++){c.beginPath();c.arc(-5+a*3.4,-3.4+b2*3,1.2,0,7);c.fill()}c.fillStyle='#f0e8d0';c.fillRect(-6,2.5,12,1.6)}
 else if(k==='health'){box(-10,-7,20,14,'#f2f0ea',2);c.fillStyle='#d32f2f';c.fillRect(-1.8,-5,3.6,10);c.fillRect(-5,-1.8,10,3.6);box(-4,-9,8,2.6,'#8a8a8a',1);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(-10,4,20,3)}
 else if(k==='armor'){c.fillStyle='#2f3c4c';c.beginPath();c.moveTo(-9,-8);c.lineTo(-4,-8);c.quadraticCurveTo(0,-4,4,-8);c.lineTo(9,-8);c.lineTo(10,8);c.lineTo(-10,8);c.closePath();c.fill();
   c.fillStyle='#232d39';c.fillRect(-10,1,20,3);c.fillStyle='#c9c9c9';c.font='700 4px sans-serif';c.textAlign='center';c.fillText('POLICE',0,6.6);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(-8,-6,4,12)}
 else if(k==='grenade'){c.fillStyle='#4f6a2a';c.beginPath();c.ellipse(0,1,5.5,6.5,0,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.7;c.beginPath();for(let a=-3;a<=3;a+=3){c.moveTo(a,-5);c.lineTo(a,7)}c.moveTo(-5,1);c.lineTo(5,1);c.stroke();
   box(-2.5,-7.5,5,3,'#8a8a8a',.8);box(1,-8,6,1.6,'#a8a8a8',.6);c.strokeStyle='#c9c9c9';c.lineWidth=.9;c.beginPath();c.arc(-4,-7,2,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(-2,-1,1.5,2.5,0,0,7);c.fill()}
 else if(k==='molotov'){c.fillStyle='rgba(120,70,20,.85)';rrect(c,-4.5,-2,9,12,2);c.fill();box(-2,-8,4,6,'#5a3412',1);c.fillStyle='rgba(230,160,40,.8)';c.fillRect(-4,3,8,6);c.fillStyle='#e8e0d0';c.fillRect(-2.5,-11,5,4);
   const f=.8+Math.sin(t*18+x)*.2;c.fillStyle='rgba(255,150,30,.9)';c.beginPath();c.ellipse(0,-13,2.4*f,3.6*f,0,0,7);c.fill();c.fillStyle='rgba(255,235,150,.95)';c.beginPath();c.ellipse(0,-12.4,1.1,1.8,0,0,7);c.fill()}
 else{const ik=IK[k]||{c:'#888',l:'?'};box(-9,-9,18,18,ik.c,3);c.fillStyle='#111';c.font='8px Bungee,Impact,sans-serif';c.textAlign='center';c.fillText(ik.l,0,1.5)}
 // glint sweep
 const g=(t*.55+x*.013)%2;if(g<.35){const q=g/.35;c.fillStyle='rgba(255,255,255,'+(.75*Math.sin(q*Math.PI))+')';c.beginPath();const sx=-10+q*20,sy=-6;c.moveTo(sx,sy-3.5);c.lineTo(sx+1,sy-1);c.lineTo(sx+3.5,sy);c.lineTo(sx+1,sy+1);c.lineTo(sx,sy+3.5);c.lineTo(sx-1,sy+1);c.lineTo(sx-3.5,sy);c.lineTo(sx-1,sy-1);c.fill()}
 c.restore()}
function drawProp(p){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);
 if(p.k==='hydrant'){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(2,3,5,0,7);ctx.fill();ctx.fillStyle='#b81f1a';ctx.beginPath();ctx.arc(0,0,4.5,0,7);ctx.fill();ctx.fillStyle='#e0473d';ctx.beginPath();ctx.arc(-1,-1,2.4,0,7);ctx.fill();ctx.fillStyle='#7a1410';ctx.fillRect(-6,-1.2,12,2.4)}
 else if(p.k==='bin'){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-3,-2,10,10);ctx.fillStyle='#2f4a33';rrect(ctx,-5,-5,10,10,2);ctx.fill();ctx.fillStyle='#3f6544';ctx.fillRect(-4,-4,8,3);ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=.6;ctx.strokeRect(-5,-5,10,10)}
 else{ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-10,-1,24,8);ctx.fillStyle='#7b4f2c';ctx.fillRect(-12,-3.5,24,7);ctx.strokeStyle='#4e3019';ctx.lineWidth=.8;for(const y of[-1.2,1.2]){ctx.beginPath();ctx.moveTo(-12,y);ctx.lineTo(12,y);ctx.stroke()}ctx.fillStyle='#222';ctx.fillRect(-11,-4,2,8);ctx.fillRect(9,-4,2,8)}
 ctx.restore()}
function wallQ(P0,P1,Q0,Q1,col,F,seed,side,base){
 const g=ctx.createLinearGradient((P0[0]+P1[0])/2,(P0[1]+P1[1])/2,(Q0[0]+Q1[0])/2,(Q0[1]+Q1[1])/2);g.addColorStop(0,shade(base,-.55));g.addColorStop(.25,col);g.addColorStop(1,col);
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(P0[0],P0[1]);ctx.lineTo(P1[0],P1[1]);ctx.lineTo(Q1[0],Q1[1]);ctx.lineTo(Q0[0],Q0[1]);ctx.closePath();ctx.fill();
 const depth=Math.min(hyp(Q0[0]-P0[0],Q0[1]-P0[1]),hyp(Q1[0]-P1[0],Q1[1]-P1[1]));if(depth/F<1.4)return;
 const len=hyp(P1[0]-P0[0],P1[1]-P0[1]),n=Math.max(1,Math.floor(len/15)),dk=new Path2D(),lt=new Path2D();
 const pt=(u,v)=>{const ax=P0[0]+(P1[0]-P0[0])*u,ay=P0[1]+(P1[1]-P0[1])*u,bx=Q0[0]+(Q1[0]-Q0[0])*u,by=Q0[1]+(Q1[1]-Q0[1])*u;return[ax+(bx-ax)*v,ay+(by-ay)*v]};
 for(let f=0;f<F;f++){const v0=(f+.28)/F,v1=(f+.78)/F;for(let i=0;i<n;i++){const u0=(i+.22)/n,u1=(i+.78)/n,h=((seed+f*7919+i*104729+side*15485863)*2654435761>>>0)%100,P=h<30?lt:dk;
  const a=pt(u0,v0),b=pt(u1,v0),c=pt(u1,v1),d=pt(u0,v1);P.moveTo(a[0],a[1]);P.lineTo(b[0],b[1]);P.lineTo(c[0],c[1]);P.lineTo(d[0],d[1]);P.closePath()}}
 ctx.fillStyle='#1a212b';ctx.fill(dk);ctx.fillStyle='#f6c56e';ctx.fill(lt);litWins.push(lt);
 ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(Q0[0],Q0[1]);ctx.lineTo(Q1[0],Q1[1]);ctx.stroke()}
const SIGN=b=>b.mall?['MEGAMART','#ffd23a','rgba(255,200,40,1)',120,15]:b.bank?['BANK','#ffd23a','rgba(255,200,40,1)',84,13]:b.thrift?['THRIFT','#d49bff','rgba(200,120,255,1)',84,12]:b.jewel?['JEWELRY','#ffe6a0','rgba(255,215,130,1)',96,12]:b.shop?['SHOP','#7dff8a','rgba(90,255,120,1)',64,12]:null;
function drawHide(h){ctx.save();ctx.translate(h.x,h.y);
 if(h.k==='bush'){const im=treeS(13);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(4,6,13,0,7);ctx.fill();ctx.drawImage(im,-15,-15,30,30);if(P.hid===h&&Math.sin(t*3)>.7){ctx.fillStyle='#fff';ctx.fillRect(-3,-1,2,2);ctx.fillRect(2,-1,2,2)}}
 else{ctx.rotate(h.r);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-10,-4,24,14);const g=ctx.createLinearGradient(0,-7,0,7);g.addColorStop(0,'#3f7a4a');g.addColorStop(1,'#24472b');ctx.fillStyle=g;rrect(ctx,-12,-7,24,14,2);ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(0,7);ctx.moveTo(-12,-4);ctx.lineTo(12,-4);ctx.stroke();
  if(P.hid===h){ctx.fillStyle='#0a0a0a';ctx.fillRect(-11,-7,22,3.5);if(Math.sin(t*2.5)>.6){ctx.fillStyle='#fff';ctx.fillRect(-3,-6.5,1.8,1.8);ctx.fillRect(1.5,-6.5,1.8,1.8)}}}
 ctx.restore()}
function drawBld(b,cx,cy){const lift0=b.h3*HT/SQ,tg=P.car||P,hide=mode!=='title'&&tg.x>b.x-10&&tg.x<b.x+b.w+10&&tg.y<b.y+b.h+4&&tg.y>b.y-lift0-14;if(hide)ctx.globalAlpha=.32;const f=b.h3/(PERS-b.h3)*.3,lift=lift0,rx=b.x+(b.x-cx)*f,s=1+f,rw=b.w*s,rh=b.h*s,ry=b.y+b.h-rh-lift,F=b.cont?99:b.house?1:Math.max(2,Math.round(b.h3/17));
 const A=[b.x,b.y],Bp=[b.x+b.w,b.y],C=[b.x+b.w,b.y+b.h],D=[b.x,b.y+b.h],a=[rx,ry],bb=[rx+rw,ry],c=[rx+rw,ry+rh],d=[rx,ry+rh];
 if(cx<b.x)wallQ(A,D,a,d,shade(b.wall,-.22),F,b.seed,2,b.wall);
 if(cx>b.x+b.w)wallQ(Bp,C,bb,c,shade(b.wall,-.4),F,b.seed,3,b.wall);
 wallQ(D,C,d,c,shade(b.wall,-.04),F,b.seed,1,b.wall);if(b._grit&&!b.house)tagWall(b,D,C,d,c);
 ctx.save();ctx.translate(rx,ry);ctx.scale(s,s);const w=b.w,h=b.h;
 if(b.house){const lng=w>=h,g1=shade(b.col,.12),g2=shade(b.col,-.25);ctx.fillStyle=g1;ctx.fillStyle=lng?(cx<b.x+b.w/2?g1:g1):g1;
  if(lng){ctx.fillStyle=cy<b.y+b.h/2?g1:g2;ctx.fillRect(0,0,w,h/2);ctx.fillStyle=cy<b.y+b.h/2?g2:g1;ctx.fillRect(0,h/2,w,h/2)}else{ctx.fillStyle=cx<b.x+b.w/2?g1:g2;ctx.fillRect(0,0,w/2,h);ctx.fillStyle=cx<b.x+b.w/2?g2:g1;ctx.fillRect(w/2,0,w/2,h)}
  ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=.8;ctx.beginPath();if(lng)for(let y=4;y<h;y+=5){ctx.moveTo(0,y);ctx.lineTo(w,y)}else for(let x=4;x<w;x+=5){ctx.moveTo(x,0);ctx.lineTo(x,h)}ctx.stroke();
  ctx.strokeStyle=shade(b.col,.3);ctx.lineWidth=2;ctx.beginPath();if(lng){ctx.moveTo(2,h/2);ctx.lineTo(w-2,h/2)}else{ctx.moveTo(w/2,2);ctx.lineTo(w/2,h-2)}ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.strokeRect(.5,.5,w-1,h-1);
  if(b.seed%3===0){ctx.fillStyle='#6d5a50';ctx.fillRect(w*.7,h*.15,6,6)}if(b._grit&&b.seed%4===0)tarp(b,w,h);ctx.restore();ctx.globalAlpha=1;return}
 if(b.frame){ctx.fillStyle='rgba(40,40,44,.85)';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#c8902a';ctx.lineWidth=2;ctx.strokeRect(1,1,w-2,h-2);ctx.lineWidth=1.2;ctx.beginPath();for(let x=0;x<w;x+=w/5){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=0;y<h;y+=h/4){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke();ctx.fillStyle='#8a6a3a';ctx.fillRect(w*.1,h*.2,w*.3,6);ctx.restore();ctx.globalAlpha=1;return}
 if(b.cont||b.ware||b.bleach){const gr=ctx.createLinearGradient(0,0,w,h);gr.addColorStop(0,shade(b.col,.15));gr.addColorStop(1,shade(b.col,-.15));ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=b.cont?.8:1.2;ctx.beginPath();const st=b.cont?3:7;if(w>h||b.cont)for(let x=st;x<w;x+=st){ctx.moveTo(x,1);ctx.lineTo(x,h-1)}else for(let y=st;y<h;y+=st){ctx.moveTo(1,y);ctx.lineTo(w-1,y)}ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.strokeRect(.5,.5,w-1,h-1);
  if(b.ware){ctx.fillStyle='rgba(180,220,240,.35)';for(let x=20;x<w-20;x+=46)ctx.fillRect(x,h/2-8,22,16)}
  if(b._grit&&!b.cont){for(let k=0;k<6;k++){const xx=(((b.seed>>(k*3))&127)/127)*(w-8);const gr=ctx.createLinearGradient(0,0,0,h*.7);gr.addColorStop(0,'rgba(150,70,25,.45)');gr.addColorStop(1,'rgba(150,70,25,0)');ctx.fillStyle=gr;ctx.fillRect(xx,0,4+((b.seed>>k)&3),h*.7)}}ctx.restore();ctx.globalAlpha=1;return}
 ctx.drawImage(roofCanvas(b),0,0,w,h);
 ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(4,4,w-8,7);ctx.fillRect(4,4,7,h-8);
 ctx.lineWidth=4;ctx.strokeStyle=shade(b.col,.22);ctx.strokeRect(2,2,w-4,h-4);ctx.lineWidth=1;ctx.strokeStyle='rgba(0,0,0,.5)';ctx.strokeRect(.5,.5,w-1,h-1);ctx.strokeStyle='rgba(0,0,0,.3)';ctx.strokeRect(4.5,4.5,w-9,h-9);
 if(b.sky){const k=b.sky,gr=ctx.createLinearGradient(k.x,k.y,k.x+k.w,k.y+k.h);gr.addColorStop(0,'#a8cde2');gr.addColorStop(.5,'#456a80');gr.addColorStop(1,'#7fa6bd');ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(k.x+2,k.y+3,k.w,k.h);ctx.fillStyle=gr;ctx.fillRect(k.x,k.y,k.w,k.h);ctx.strokeStyle='#cfd3d6';ctx.lineWidth=1.2;ctx.strokeRect(k.x,k.y,k.w,k.h);ctx.beginPath();for(let x=k.x+8;x<k.x+k.w;x+=8){ctx.moveTo(x,k.y);ctx.lineTo(x,k.y+k.h)}ctx.stroke()}
 for(const u of b.ac){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(u.x+3,u.y+4,16,12);const gr=ctx.createLinearGradient(u.x,u.y,u.x+16,u.y+12);gr.addColorStop(0,'#e2e2e2');gr.addColorStop(1,'#8c8c8c');ctx.fillStyle=gr;ctx.fillRect(u.x,u.y,16,12);ctx.fillStyle='#3a3a3a';ctx.beginPath();ctx.arc(u.x+8,u.y+6,4.2,0,7);ctx.fill();ctx.strokeStyle='#777';ctx.lineWidth=.7;ctx.beginPath();const fa=t*9+u.x;for(let q=0;q<3;q++){ctx.moveTo(u.x+8,u.y+6);ctx.lineTo(u.x+8+Math.cos(fa+q*2.1)*3.8,u.y+6+Math.sin(fa+q*2.1)*3.8)}ctx.stroke()}
 if(b.tower){const k=b.tower;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(k.x+6,k.y+8,13,0,7);ctx.fill();const gr=ctx.createRadialGradient(k.x-4,k.y-4,0,k.x,k.y,13);gr.addColorStop(0,'#a77a4f');gr.addColorStop(1,'#5a3d22');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(k.x,k.y,12,0,7);ctx.fill();ctx.strokeStyle='#3a2614';ctx.lineWidth=1;for(const r of[5,9,12]){ctx.beginPath();ctx.arc(k.x,k.y,r,0,7);ctx.stroke()}}
 {const sg=SIGN(b);if(sg){const sw=Math.min(w-14,sg[3]),sx=w/2-sw/2,sy=h/2-12;ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(sx+3,sy+4,sw,24);ctx.fillStyle='#1b1820';ctx.fillRect(sx,sy,sw,24);ctx.fillStyle=sg[1];ctx.font=sg[4]+'px Bungee,Impact,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(sg[0],w/2,h/2+1);
  b._s={x:rx+w/2*s,y:ry+h/2*s,s,f:frame}}}
 ctx.restore();ctx.globalAlpha=1}
function draw(dt){frame++;litWins=[];if(room){drawRoom(dt);return}
 const k=dt*60,Z0=(W>H?clamp(Math.max(H/320,W/680),.9,2.2):clamp(Math.min(W,H)/430,.72,1.5))*ZL[zi],sp=P.car?Math.abs(P.car.v):0,Z=Z0*(1-clamp(sp/8,0,1)*.28);
 const tx=camOver?camOver.x:P.car?P.car.x+Math.cos(P.car.a)*P.car.v*16:P.x,ty=camOver?camOver.y:P.car?P.car.y+Math.sin(P.car.a)*P.car.v*16:P.y,ease=1-Math.pow(camOver?.95:.88,k);
 cam.x+=(tx-cam.x)*ease;cam.y+=(ty-cam.y)*ease;
 const sway=fx_on('drunk')?(P.drunkW?9:5):0,cx=cam.x+(shake?rnd(-shake,shake):0)+(P.kx||0)*.7+Math.sin(t*1.3)*sway,cy=cam.y+(shake?rnd(-shake,shake):0)+(P.ky||0)*.7+Math.cos(t*1.7)*sway*.6;
 const WT=[DPR*Z,0,0,DPR*Z*SQ,DPR*(W/2-Z*cx),DPR*(H/2-Z*SQ*cy)];ctx.setTransform(...WT);ctx.globalCompositeOperation='source-over';
 const hw=W/2/Z+70,hh=H/2/(Z*SQ)+70,x0=cx-hw,x1=cx+hw,y0=cy-hh,y1=cy+hh;
 const vis=(x,y)=>x>x0&&x<x1&&y>y0&&y<y1,visR=(x,y,w,h)=>!(x>x1||x+w<x0||y>y1||y+h<y0);
 ctx.fillStyle=PAT.water;ctx.fillRect(x0,y0,x1-x0,y1-y0);
 const wx0=Math.max(0,x0),wy0=Math.max(0,y0),wx1=Math.min(WS,x1),wy1=Math.min(WS,y1);
 drawShore(visR);
 if(wx1>wx0&&wy1>wy0){ctx.fillStyle='#6d6a63';ctx.fillRect(wx0-6,wy0-6,wx1-wx0+12,wy1-wy0+12);ctx.fillStyle=PAT.asp;ctx.fillRect(wx0,wy0,wx1-wx0,wy1-wy0)}
 drawRoads(x0,x1,y0,y1,visR);
 drawCanal(visR,vis);
 drawLakefront(visR,vis);
 sigPools(visR);
 for(const m of holes)if(vis(m.x,m.y)){ctx.fillStyle='#232328';ctx.beginPath();ctx.arc(m.x,m.y,8,0,7);ctx.fill();ctx.strokeStyle='#55565c';ctx.lineWidth=1.5;ctx.stroke();ctx.strokeStyle='rgba(90,90,96,.6)';ctx.lineWidth=.8;ctx.beginPath();for(let o=-5;o<=5;o+=2.5){ctx.moveTo(m.x-5,m.y+o);ctx.lineTo(m.x+5,m.y+o)}ctx.stroke()}
 for(const bl of blocks){const{w,h,inn}=bl;if(!visR(bl.x-8,bl.y-8,w+16,h+16))continue;
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(bl.x-2,bl.y-2,w+5,h+5);
  ctx.fillStyle=bl.park||bl.type==='shore'?PAT.grass:PAT.walk;ctx.fillRect(bl.x,bl.y,w,h);gritWalk(bl);if(!bl.park&&bl.type!=='shore')walkJoints(bl);
  if(bl.park){ctx.fillStyle=PAT.dirt;ctx.fillRect(bl.x+w/2-9,bl.y,18,h);ctx.fillRect(bl.x,bl.y+h/2-9,w,18);ctx.beginPath();ctx.arc(bl.x+w/2,bl.y+h/2,34,0,7);ctx.fill();ctx.fillStyle='#5d8fb0';ctx.beginPath();ctx.arc(bl.x+w/2,bl.y+h/2,18,0,7);ctx.fill();ctx.strokeStyle='#cfc7b5';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.arc(bl.x+w/2-5,bl.y+h/2-6,5,0,7);ctx.fill()}
  else if(bl.type==='wedge'){ctx.fillStyle=PAT.grass;ctx.fillRect(inn.x,inn.y,inn.w,inn.h);ctx.strokeStyle='#bdb7aa';ctx.lineWidth=2;ctx.strokeRect(inn.x,inn.y,inn.w,inn.h)}
  else if(bl.type==='res'){ctx.fillStyle=PAT.grass;ctx.fillRect(inn.x,inn.y,inn.w,inn.h);drawLots(bl);ctx.strokeStyle='#e9e4da';ctx.lineWidth=1.6;ctx.beginPath();for(const f of bl.fences){ctx.moveTo(f[0],f[1]);ctx.lineTo(f[2],f[3])}ctx.stroke()}
  else if(bl.type==='lot'||bl.type==='ind'||bl.type==='mall'){ctx.fillStyle=PAT.asp;ctx.fillRect(inn.x,inn.y,inn.w,inn.h);ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(inn.x,inn.y,inn.w,inn.h);
   if(bl.lot)drawLotLines(bl);
   if(bl.yard){ctx.strokeStyle='rgba(200,200,200,.55)';ctx.lineWidth=1.2;ctx.setLineDash([3,3]);ctx.strokeRect(bl.yard.x-4,bl.yard.y-4,bl.yard.w+8,bl.yard.h+8);ctx.setLineDash([])}}
  else if(bl.field)drawField(bl);
  else if(bl.site){ctx.fillStyle=PAT.dirt;ctx.fillRect(inn.x,inn.y,inn.w,inn.h);ctx.strokeStyle='#e0a020';ctx.lineWidth=2;ctx.setLineDash([10,6]);ctx.strokeRect(inn.x+2,inn.y+2,inn.w-4,inn.h-4);ctx.setLineDash([]);ctx.fillStyle='rgba(90,70,40,.35)';for(let k=0;k<6;k++){ctx.beginPath();ctx.ellipse(inn.x+inn.w*((k*37%100)/100),inn.y+inn.h*((k*61%100)/100),18,10,k,0,7);ctx.fill()}}
  else if(bl.type==='gas'){ctx.fillStyle=PAT.asp;ctx.fillRect(inn.x,inn.y,inn.w,inn.h);drawGasGround(bl)}
  else if(bl.type==='plaza'){ctx.fillStyle='rgba(255,240,220,.08)';ctx.fillRect(inn.x,inn.y,inn.w,inn.h);const cx2=bl.x+w/2,cy2=bl.y+h/2;ctx.fillStyle='#bdb6a8';ctx.beginPath();ctx.arc(cx2,cy2,46,0,7);ctx.fill();ctx.fillStyle='#4f88ad';ctx.beginPath();ctx.arc(cx2,cy2,36,0,7);ctx.fill();ctx.fillStyle='#d8d2c4';ctx.beginPath();ctx.arc(cx2,cy2,9,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.5)';for(let k=0;k<8;k++){const a=k*.785+t;ctx.beginPath();ctx.arc(cx2+Math.cos(a)*16,cy2+Math.sin(a)*16,2,0,7);ctx.fill()}}
  ctx.strokeStyle='#c4bfb3';ctx.lineWidth=3;ctx.strokeRect(bl.x+1.5,bl.y+1.5,w-3,h-3)}
 for(const al of alleys){if(!visR(al.x,al.y,al.w,al.h))continue;ctx.fillStyle=PAT.asp;ctx.fillRect(al.x,al.y,al.w,al.h);ctx.fillStyle='rgba(10,10,14,.35)';ctx.fillRect(al.x,al.y,al.w,al.h);
  ctx.strokeStyle='rgba(30,28,26,.6)';ctx.lineWidth=2;ctx.beginPath();if(al.v){ctx.moveTo(al.x+al.w/2,al.y);ctx.lineTo(al.x+al.w/2,al.y+al.h)}else{ctx.moveTo(al.x,al.y+al.h/2);ctx.lineTo(al.x+al.w,al.y+al.h/2)}ctx.stroke()}
 drawDiags(visR);diagPools();
 treePits(visR);
 drawDecals(vis);
 for(const p of props)if(vis(p.x,p.y))drawProp(p);
 for(const q of PARCELS)if(!PFOUND.has(q.i)&&vis(q.x,q.y))drawParcel(q);
 drawNight(vis);
 for(const h of hides)if(h.k==='dump'&&vis(h.x,h.y))drawHide(h);
 for(const d of dec){if(!vis(d.x,d.y))continue;
  if(d.t==='b'||d.t==='s'){const im=d.t==='b'?BLOOD[d.i]:SCORCH,sz=(d.t==='b'?46:100)*d.s;ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.r);ctx.drawImage(im,-sz/2,-sz/2,sz,sz);ctx.restore()}
  else if(d.t==='c')drawCorpse(d);else{ctx.fillStyle='rgba(12,12,14,.4)';ctx.fillRect(d.x-3,d.y-3,6,6)}}
 ctx.textAlign='center';ctx.textBaseline='middle';
 const vb=blds.filter(b=>visR(b.x-120,b.y-120,b.w+240,b.h+340));
 ctx.fillStyle='rgba(0,0,0,.3)';for(const b of vb){const ox=b.h3*.32,oy=b.h3*.42;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+b.w,b.y);ctx.lineTo(b.x+b.w+ox,b.y+oy);ctx.lineTo(b.x+b.w+ox,b.y+b.h+oy);ctx.lineTo(b.x+ox,b.y+b.h+oy);ctx.lineTo(b.x,b.y+b.h);ctx.closePath();ctx.fill()}
 for(const s of itemSpots)if(s.t<=0&&vis(s.x,s.y))drawItem(s.x,s.y,s.k);
 for(const d of drops)if(vis(d.x,d.y))drawItem(d.x,d.y,d.k);
 drawFlocks(false,vis);for(const d of dealers)if(vis(d.x,d.y))drawDealer(d);
 for(const p of peds)if(!p.dead&&vis(p.x,p.y))drawPed(p,0);
 if(!P.car&&!(P.hid&&P.hid.k==='dump'))drawDale(P.x,P.y,P.a,P.moving,P.wob,P.run);
 for(const h of hides)if(h.k==='bush'&&vis(h.x,h.y))drawHide(h);
 for(const c of cars)if(vis(c.x,c.y))drawCar(c);
 for(const b of vb)if(b.xp)drawXp(b);
 vb.sort((a,b)=>(a.y+a.h)-(b.y+b.h)||a.h3-b.h3);
 for(const b of vb)if(!b.xp)drawBld(b,cx,cy);
 for(const bl of blocks)if(bl.can&&visR(bl.can.x-60,bl.can.y-60,bl.can.w+120,bl.can.h+120))drawCanopy(bl,cx,cy);
 for(const s of[...spots,...thrifts])if(vis(s.x,s.y))drawAwning(s);
 // poles go on top of roofs: they stand on the sidewalk and must never vanish under a tilted building
 drawSignals(visR);
 for(const l of lamps)if(vis(l.x,l.y)){ctx.strokeStyle='#26262b';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(l.x,l.y-LH);ctx.lineTo(l.hx,l.hy-LH);ctx.stroke();ctx.fillStyle='#1d1d21';ctx.beginPath();ctx.arc(l.x,l.y,3,0,7);ctx.fill();ctx.fillStyle='#fff1c4';ctx.beginPath();ctx.ellipse(l.hx,l.hy-LH,3.4,2.4,Math.atan2(l.hy-l.y,l.hx-l.x),0,7);ctx.fill()}
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const s of spots){if(!vis(s.x,s.y))continue;const ok=s.cd<=0,cl=ok?(s.b.bank?'#ffd23a':'#7dff8a'):'#888';
  ctx.strokeStyle=cl;ctx.lineWidth=2.5;ctx.setLineDash([6,5]);ctx.lineDashOffset=-t*20;ctx.beginPath();ctx.arc(s.x,s.y,20,0,7);ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
  ctx.fillStyle=cl;ctx.font='17px Bungee,Impact,sans-serif';ctx.fillText('$',s.x,s.y+1)}
 for(const bl of blocks){if(!bl.trees.length||!visR(bl.x-30,bl.y-30,bl.w+60,bl.h+60))continue;for(const tr of bl.trees){ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(tr.x+3,tr.y+1,tr.r*.85,tr.r*.55,0,0,7);ctx.fill();const im=treeS(tr.r),sz=tr.r*2+4;ctx.fillStyle='#4a3424';ctx.fillRect(tr.x-1.5,tr.y-tr.r*.9,3,tr.r*.9);ctx.drawImage(im,tr.x-sz/2,tr.y-sz/2-tr.r*.9,sz,sz)}}
 for(const bl of blocks)if(bl.crane&&visR(bl.x-80,bl.y-160,bl.w+160,bl.h+240))drawCrane(bl,cx,cy);

 drawNades();drawFlocks(true,vis);if(heli)drawHeli(heli);if(M.tg&&mode==='play')drawMarker(M.tg);if(mode==='play')drawWp();
 for(const f of fx){if(f.add||!vis(f.x,f.y))continue;ctx.globalAlpha=clamp(f.l/f.ml,0,1)*(f.gr?.7:1);ctx.fillStyle=f.c;ctx.beginPath();ctx.arc(f.x,f.y,f.s,0,7);ctx.fill()}ctx.globalAlpha=1;
 if(mode==='play'&&!P.car){let n=null,bd=50;for(const c of cars){if(c.wreck)continue;const d=hyp(c.x-P.x,c.y-P.y);if(d<bd){bd=d;n=c}}if(n){ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(n.x,n.y,30,0,7);ctx.stroke();ctx.setLineDash([])}}
 // ----- night
 const dk=darkness(),gk=dk/.64,ON=Math.floor(t*8)%2;
 lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.globalAlpha=1;lx.clearRect(0,0,lc.width,lc.height);lx.fillStyle='rgba(8,12,38,'+dk+')';lx.fillRect(0,0,lc.width,lc.height);
 lx.globalCompositeOperation='destination-out';lx.setTransform(Z*Ls,0,0,Z*Ls*SQ,Ls*(W/2-Z*cx),Ls*(H/2-Z*SQ*cy));
 const cut=(x,y,r,a)=>{lx.globalAlpha=a;lx.drawImage(SOFT,x-r,y-r,r*2,r*2)};
 for(const l of lamps)if(vis(l.hx,l.hy))cut(l.hx,l.hy,120,.85);
 cut(P.x,P.y,80,.8);
 for(const c of cars){if(c.wreck||!c.drv||!vis(c.x,c.y))continue;lx.save();lx.translate(c.x+Math.cos(c.a)*c.len/2,c.y+Math.sin(c.a)*c.len/2);lx.rotate(c.a);lx.globalAlpha=.85;lx.drawImage(CONE,0,-65,190,130);lx.restore();if(c.cop)cut(c.x,c.y,70,.6)}
 for(const f of fx)if(f.add&&f.s>2.5&&vis(f.x,f.y))cut(f.x,f.y,f.ring?f.s:f.s*6,clamp(f.l/f.ml,0,1));
 for(const s of spots)if(vis(s.x,s.y))cut(s.x,s.y,45,.5);
 for(const b of vb)if(b._s&&b._s.f===frame)cut(b._s.x,b._s.y,70,.5);
 for(const bl of blocks)if(bl.can&&visR(bl.can.x,bl.can.y,bl.can.w,bl.can.h))for(let q=1;q<=3;q++)cut(bl.can.x+bl.can.w*q/4,bl.can.y+bl.can.h/2,80,.8);
 for(const s of[...spots,...thrifts])if(vis(s.x,s.y))cut(s.x,s.y,55,.55);
 for(const f of fires)if(vis(f.x,f.y))cut(f.x,f.y,f.r*4,.9);
 if(heli)cut(heli.x,heli.y,90,.95);
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(lc,0,0,cv.width,cv.height);
 // ----- glow
 ctx.setTransform(...WT);ctx.globalCompositeOperation='lighter';
 const gs=(col,x,y,r,a)=>{ctx.globalAlpha=a;ctx.drawImage(glowS(col),x-r,y-r,r*2,r*2)};
 for(const l of lamps)if(vis(l.hx,l.hy)){gs('rgba(255,170,80,1)',l.hx,l.hy,75,.28*gk);gs('rgba(255,240,200,1)',l.hx,l.hy-LH,12,.8*gk)}
 ctx.globalAlpha=.32*gk;ctx.fillStyle='#ff9a3a';for(const p of litWins)ctx.fill(p);
 for(const c of cars){if(c.wreck||!vis(c.x,c.y))continue;const ux=Math.cos(c.a),uy=Math.sin(c.a),nx=-uy,ny=ux,L=c.len/2,D=c.wid/2-4;
  if(c.drv){ctx.save();ctx.translate(c.x+ux*L,c.y+uy*L);ctx.rotate(c.a);ctx.globalAlpha=.1*gk;ctx.drawImage(CONE,0,-60,170,120);ctx.restore()
   for(const s of[-1,1])gs('rgba(255,245,210,1)',c.x+ux*L+nx*D*s,c.y+uy*L+ny*D*s,7,.8*gk)}
  for(const s of[-1,1])gs('rgba(255,30,30,1)',c.x-ux*L+nx*D*s,c.y-uy*L+ny*D*s,c.brk?14:7,c.brk?.9:.45*gk);
  if(c.cop){gs(ON?'rgba(255,40,40,1)':'rgba(40,90,255,1)',c.x,c.y,55,.75)}}
 for(const s of spots)if(vis(s.x,s.y)&&s.cd<=0)gs(s.b.bank?'rgba(255,200,40,1)':'rgba(90,255,120,1)',s.x,s.y,34,.35+.15*Math.sin(t*4));
 for(const s of itemSpots)if(s.t<=0&&vis(s.x,s.y))gs('rgba(255,255,255,1)',s.x,s.y,22,.12);
 glowSignals(visR,gs);
 for(const bl of blocks)if(bl.can&&visR(bl.can.x,bl.can.y,bl.can.w,bl.can.h))for(let q=1;q<=3;q++)gs('rgba(230,240,255,1)',bl.can.x+bl.can.w*q/4,bl.can.y+bl.can.h/2,60,.3*gk+.05);
 for(const s of[...spots,...thrifts])if(vis(s.x,s.y))gs('rgba(255,200,120,1)',s.x,s.y,40,.3*gk);
 for(const f of fires)if(vis(f.x,f.y))gs('rgba(255,120,30,1)',f.x,f.y,f.r*3.2,.5+.15*Math.sin(t*20+f.x));
 if(heli){gs('rgba(230,240,255,1)',heli.x,heli.y,80,.45);ctx.globalAlpha=.25;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(heli.x,heli.y,72,0,7);ctx.stroke()}
 if(rain>.2)for(const l of lamps)if(vis(l.hx,l.hy)){ctx.save();ctx.translate(l.hx,l.hy+20);ctx.scale(.35,1.6);ctx.globalAlpha=.25*rain*gk;ctx.drawImage(glowS('rgba(255,190,110,1)'),-30,-30,60,60);ctx.restore()}
 if(fx_on('inv'))gs('rgba(255,210,60,1)',P.x,P.y,30,.6+.2*Math.sin(t*10));
 if(M.tg&&mode==='play')gs('rgba(255,210,58,1)',M.tg.x,M.tg.y,40,.5);
 for(const b of vb)if(b._s&&b._s.f===frame){const sg=SIGN(b);gs(sg[2],b._s.x,b._s.y,55*b._s.s,.45*gk+.1);ctx.globalAlpha=.6;ctx.fillStyle=sg[1];ctx.font=Math.round(sg[4]*b._s.s)+'px Bungee,Impact,sans-serif';ctx.fillText(sg[0],b._s.x,b._s.y+1)}
 for(const f of fx){if(!f.add||!vis(f.x,f.y))continue;const a=clamp(f.l/f.ml,0,1);if(f.ring){ctx.globalAlpha=a*.6;ctx.strokeStyle=f.c;ctx.lineWidth=6*a+1;ctx.beginPath();ctx.arc(f.x,f.y,f.s,0,7);ctx.stroke();continue}
  ctx.globalAlpha=a;ctx.fillStyle=f.c;ctx.beginPath();ctx.arc(f.x,f.y,f.s,0,7);ctx.fill();if(f.s>3)gs('rgba(255,140,40,1)',f.x,f.y,f.s*3.5,a*.35)}
 ctx.lineCap='round';
 for(const b of bul){if(b.rk){gs('rgba(255,140,40,1)',b.x,b.y,18,.9);ctx.globalAlpha=1;ctx.fillStyle='#fff2c0';ctx.beginPath();ctx.arc(b.x,b.y,3,0,7);ctx.fill()}else{ctx.globalAlpha=.9;ctx.strokeStyle=b.own==='c'?'#ff9a80':'#fff0a0';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(b.x-b.vx*1.3,b.y-b.vy*1.3);ctx.lineTo(b.x,b.y);ctx.stroke()}}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 // ----- screen
 ctx.setTransform(DPR,0,0,DPR,0,0);drawRain();ctx.drawImage(VIG,0,0,W,H);
 const toS=(x,y)=>[(x-cx)*Z+W/2,(y-cy)*Z*SQ+H/2];
 for(const p of peds)if(p.say&&!p.dead&&vis(p.x,p.y)){const[sx,sy]=toS(p.x,p.y);bubble(p.say,sx,sy-8*Z,p.cop?'rgba(190,215,255,.95)':p.foe?'rgba(255,200,160,.95)':null)}
 if(P.near&&P.near.menu==='dealer'&&mode==='play'){const[sx,sy]=toS(P.near.x,P.near.y);bubble('Psst. Need something?',sx,sy-8*Z,'rgba(220,190,255,.95)')}
 if(M.tg&&mode==='play'){const[sx,sy]=toS(M.tg.x,M.tg.y);if(sx<20||sx>W-20||sy<120||sy>H-20){const a=Math.atan2(sy-H/2,sx-W/2),ex=clamp(W/2+Math.cos(a)*W,30,W-30),ey=clamp(H/2+Math.sin(a)*H,140,H-40);ctx.save();ctx.translate(ex,ey);ctx.rotate(a);ctx.fillStyle='#ffd23a';ctx.strokeStyle='#1b1820';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-10);ctx.lineTo(-4,0);ctx.lineTo(-8,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}
 if(joy&&mode==='play'){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(joy.ox,joy.oy,58,0,7);ctx.stroke();const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.min(hyp(dx,dy),58),a=Math.atan2(dy,dx);ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(joy.ox+Math.cos(a)*d,joy.oy+Math.sin(a)*d,24,0,7);ctx.fill()}
 const low=P.hp<30&&mode==='play'?.18+Math.sin(t*6)*.08:0,fa=Math.max(flash*.9,low);
 if(fa>0){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(200,0,0,0)');g.addColorStop(1,'rgba(200,0,0,'+fa+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 mini()}
// ---------- extra art
function drawDale(x,y,a,moving,wob,run){const F=P.fit>=0?FITS[P.fit]:['Work jacket','#1f2a44','#ff6a1a'],jk=F[1],cap=F[2],jd=shade(jk,-.3),w=curW(),armed=w!=='fists';
 ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(1.8,2.6,7.4,6,0,0,7);ctx.fill();
 if(ringOn){ctx.strokeStyle='rgba(255,210,58,'+(.28+.1*Math.sin(t*3))+')';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,1,13,11,0,0,7);ctx.stroke()}ctx.rotate(a);
 const G=stepGait(P,x,y,a,run),sw=(G.L[0]-G.R[0])/2,lean=run&&G.A>.3?1.5:0,lf=G.L[0],rf=G.R[0];
 ctx.lineCap='round';ctx.strokeStyle='#2a3140';ctx.lineWidth=3.6;ctx.beginPath();ctx.moveTo(-.8-lean,-2.7);ctx.lineTo(lf-lean,-3.4);ctx.moveTo(-.8-lean,2.7);ctx.lineTo(rf-lean,3.4);ctx.stroke();
 ctx.fillStyle='#1d2433';ctx.beginPath();ctx.ellipse(lf+1.2-lean,-3.5,3.2*(1+.15*G.L[1]),2,0,0,7);ctx.ellipse(rf+1.2-lean,3.5,3.2*(1+.15*G.R[1]),2,0,0,7);ctx.fill();
 ctx.fillStyle='#f2f2f2';ctx.beginPath();ctx.ellipse(lf+3.4-lean,-3.5,1.4,1.5,0,0,7);ctx.ellipse(rf+3.4-lean,3.5,1.4,1.5,0,0,7);ctx.fill();
 ctx.save();ctx.rotate(-(G.A>.3?sw/G.A:0)*.12);
 ctx.fillStyle=jd;
 if(armed){// guns sit in the right hand, off to his side; long guns get the left hand on the fore-grip, the rocket rides the right shoulder
  const gy=5.6,L=w==='rocket'?21:w==='shotgun'?17:w==='smg'?13:10,two=w!=='pistol';ctx.lineCap='round';ctx.strokeStyle=jd;ctx.lineWidth=3.1;ctx.beginPath();
  ctx.moveTo(-.5,7.2);ctx.quadraticCurveTo(3,7.4,6,gy+.8);
  if(two){ctx.moveTo(-.5,-7.2);ctx.quadraticCurveTo(5,-5.5,w==='rocket'?7:10.5,gy-.3)}else{ctx.moveTo(-.5,-7.2);ctx.lineTo(-sw*.5+1,-8.2)}ctx.stroke();
  if(w==='rocket'){ctx.fillStyle='#3d4a2e';ctx.fillRect(-8,gy+.6,30,4.8);ctx.fillStyle='#232a1a';ctx.fillRect(20,gy+.2,3,5.6)}
  else{ctx.fillStyle='#121212';ctx.fillRect(5.5,gy-1.5,L,3);if(two){ctx.fillStyle='#2a2a2a';ctx.fillRect(4,gy-1,3.5,2)}}
  ctx.fillStyle='#e8b48a';ctx.beginPath();ctx.arc(6.4,gy+.8,1.9,0,7);if(two)ctx.arc(w==='rocket'?7:10.5,gy-.3,1.8,0,7);else ctx.arc(-sw*.5+1.6,-8.2,1.7,0,7);ctx.fill()}
 else{// fists: arms swing with the walk; a punch drives one fist straight out and back, alternating sides
  const pe=P.punchT!==undefined?Math.max(0,1-(t-P.punchT)/.26):0,e=Math.sin(Math.min(1,pe*1.15)*Math.PI),ps=P.punchS?1:-1;ctx.lineCap='round';
  for(const sd of[-1,1]){let hx=(sd<0?-sw*.7:sw*.7)+2.6,hy=sd*7.8;if(pe>0){if(sd===ps){hx=2.6+e*11;hy=sd*(7.6-e*6)}else{hx=3.6;hy=sd*6.4}}
   ctx.strokeStyle=jd;ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(-.5,sd*6.9);ctx.quadraticCurveTo((hx-.5)*.5,sd*7.9+(hy-sd*7.8)*.3,hx-1.2,hy);ctx.stroke();
   ctx.fillStyle='#e8b48a';ctx.beginPath();ctx.arc(hx+.4,hy,pe>0&&sd===ps?2.2:1.8,0,7);ctx.fill();if(pe>0&&sd===ps){ctx.strokeStyle='rgba(120,70,40,.5)';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(hx+2,hy-1.3);ctx.lineTo(hx+2,hy+1.3);ctx.stroke()}}}
 ctx.fillStyle=jk;ctx.beginPath();ctx.ellipse(-.4,0,5.6,9.2,0,0,7);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2.6;ctx.stroke();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=.9;ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.ellipse(-1.5,-2.5,2.6,5,0,0,7);ctx.fill();
 if(P.fit<0){ctx.fillStyle='#ff6a1a';ctx.fillRect(-2.6,-9,3.6,2.2);ctx.fillRect(-2.6,6.8,3.6,2.2);ctx.fillRect(-5.6,-.6,4,1.2)}
 ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(-3.4,0,2.2,8,0,0,7);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(4.6,0);ctx.lineTo(1.5,0);ctx.stroke();ctx.restore();
 ctx.fillStyle='#e8b48a';ctx.beginPath();ctx.arc(1.2,0,4.2,0,7);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2.4;ctx.stroke();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=.8;ctx.stroke();
 if(cap){ctx.fillStyle=cap;ctx.beginPath();ctx.arc(.6,0,4.3,0,7);ctx.fill();ctx.fillStyle=shade(cap.length===7?cap:'#888888',-.3);ctx.fillRect(-5.8,-2.7,3,5.4);ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.arc(-.4,-1.4,1.6,0,7);ctx.fill()}
 else{ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.arc(.4,0,4.2,Math.PI*.55,Math.PI*1.45);ctx.fill()}
 if(P.phones){ctx.strokeStyle='#1c1c22';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(1,-4.4);ctx.quadraticCurveTo(-1.6,0,1,4.4);ctx.stroke();ctx.fillStyle='#ff6a1a';ctx.fillRect(-.4,-5.4,2.6,2);ctx.fillRect(-.4,3.4,2.6,2)}
 ctx.fillStyle='#0c0c0f';ctx.fillRect(3.8,-3.1,1.9,6.2);ctx.fillStyle='rgba(140,200,255,.75)';ctx.fillRect(4.5,-2.5,.8,1.6);
 ctx.restore()}
function drawCorpse(d){ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.fillStyle='#18181c';ctx.fillRect(-12,-5,8,2.6);ctx.fillRect(-12,2.4,8,2.6);
 ctx.fillStyle=d.cop?'#14285c':shade(d.col.length===7?d.col:'#888888',-.25);ctx.fillRect(0,-10,3,6);ctx.fillRect(-1,4,3,6.5);ctx.fillStyle=d.col;ctx.beginPath();ctx.ellipse(-2,0,6.4,5,0,0,7);ctx.fill();
 ctx.fillStyle=d.skin;ctx.beginPath();ctx.arc(6.5,0,3.8,0,7);ctx.fill();ctx.fillStyle=d.cop?'#14285c':d.hair;ctx.beginPath();ctx.arc(6,0,3.8,Math.PI*.6,Math.PI*1.4);ctx.fill();ctx.restore()}
function drawLots(bl){for(const l of bl.lots){if(l.tint!=='rgba(0,0,0,0)'){ctx.fillStyle=l.tint;ctx.fillRect(l.x,l.y,l.w,l.h)}
  if(l.empty){ctx.fillStyle=PAT.dirt;ctx.globalAlpha=.55;ctx.fillRect(l.x+8,l.y+10,l.w-16,l.h-20);ctx.globalAlpha=1;if(l.garden){ctx.fillStyle='#4b3424';for(let y=l.y+16;y<l.y+l.h-16;y+=10)ctx.fillRect(l.x+14,y,l.w-28,4);ctx.fillStyle='#5fa043';for(let y=l.y+16;y<l.y+l.h-16;y+=10)for(let x=l.x+16;x<l.x+l.w-16;x+=8){ctx.beginPath();ctx.arc(x,y+2,2,0,7);ctx.fill()}}}
  if(l.drive){ctx.fillStyle='#b9b4aa';ctx.fillRect(l.drive.x,l.drive.y,l.drive.w,l.drive.h);ctx.strokeStyle='rgba(0,0,0,.15)';ctx.lineWidth=1;ctx.strokeRect(l.drive.x,l.drive.y,l.drive.w,l.drive.h)}
  if(l.pool){const p=l.pool;ctx.fillStyle='#e6e2d8';ctx.fillRect(p.x-3,p.y-3,p.w+6,p.h+6);const g=ctx.createLinearGradient(p.x,p.y,p.x+p.w,p.y+p.h);g.addColorStop(0,'#5fd3f0');g.addColorStop(1,'#1f8fbf');ctx.fillStyle=g;ctx.fillRect(p.x,p.y,p.w,p.h);ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1;ctx.beginPath();for(let k=0;k<3;k++){const yy=p.y+p.h*(k+1)/4+Math.sin(t*2+k)*1.5;ctx.moveTo(p.x+3,yy);ctx.quadraticCurveTo(p.x+p.w/2,yy-2,p.x+p.w-3,yy)}ctx.stroke()}
  if(l.hedge){const y=l.top?l.y+2:l.y+l.h-8;ctx.fillStyle='#2c5a25';ctx.fillRect(l.x+4,y,l.w-8,6);ctx.fillStyle='#3d7a32';for(let x=l.x+6;x<l.x+l.w-6;x+=6){ctx.beginPath();ctx.arc(x,y+2.5,3,0,7);ctx.fill()}}}}
function drawGasGround(bl){const c=bl.can;ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.5;ctx.setLineDash([8,6]);ctx.strokeRect(c.x-6,c.y-6,c.w+12,c.h+12);ctx.setLineDash([]);
 ctx.fillStyle='rgba(30,25,20,.25)';for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(c.x+c.w*(.25+k*.25),c.y+c.h*.5,10,0,7);ctx.fill()}}
function drawXp(b){const x=b.x+b.w/2,y=b.y+b.h/2;ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-b.w/2+3,-b.h/2+4,b.w,b.h);
 if(b.xp==='pump'){ctx.fillStyle='#e8e4dc';ctx.fillRect(-6,-9,12,18);ctx.fillStyle='#c8302a';ctx.fillRect(-6,-9,12,6);ctx.fillStyle='#1b222c';ctx.fillRect(-4,-1,8,5);ctx.fillStyle='#7dff8a';ctx.fillRect(-3,0,4,1.5);ctx.strokeStyle='#222';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(6,4);ctx.quadraticCurveTo(11,8,8,12);ctx.stroke();if(b.hp<40){ctx.fillStyle='rgba(255,120,30,.8)';ctx.beginPath();ctx.arc(rnd(-3,3),rnd(-6,6),2,0,7);ctx.fill()}}
 else{const g=ctx.createRadialGradient(-2,-2,0,0,0,6);g.addColorStop(0,'#e0533a');g.addColorStop(1,'#8a2414');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,5.6,0,7);ctx.fill();ctx.strokeStyle='#5a1a10';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(0,0,3.4,0,7);ctx.stroke();ctx.fillStyle='#ffd23a';ctx.beginPath();ctx.moveTo(0,-2.6);ctx.lineTo(2.3,1.6);ctx.lineTo(-2.3,1.6);ctx.closePath();ctx.fill()}
 ctx.restore()}
function drawCanopy(bl,cx,cy){const c=bl.can,h3=46,f=h3/(PERS-h3)*.3,rx=c.x+(c.x-cx)*f,s=1+f,ry=c.y+c.h-c.h*s-h3*HT/SQ;
 ctx.strokeStyle='#8c8c90';ctx.lineWidth=3;ctx.beginPath();for(const[px,py]of[[c.x+8,c.y+8],[c.x+c.w-8,c.y+8],[c.x+8,c.y+c.h-8],[c.x+c.w-8,c.y+c.h-8]]){ctx.moveTo(px,py);ctx.lineTo(rx+(px-c.x)*s,ry+(py-c.y)*s)}ctx.stroke();
 ctx.save();ctx.translate(rx,ry);ctx.scale(s,s);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(4,6,c.w,c.h);ctx.fillStyle='#e9e6e0';ctx.fillRect(0,0,c.w,c.h);ctx.fillStyle='#c8302a';ctx.fillRect(0,0,c.w,7);ctx.fillRect(0,c.h-7,c.w,7);
 ctx.fillStyle='#1b1820';ctx.font='11px Bungee,Impact,sans-serif';ctx.fillText('GAS-N-GO',c.w/2,c.h/2+1);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;ctx.strokeRect(.5,.5,c.w-1,c.h-1);ctx.restore()}
const AWN={mart:['#2a8a4a','#f2f2f2'],gas:['#c8302a','#f2f2f2'],liquor:['#6a2a8a','#f2d24a'],donut:['#f08ab4','#fff'],taco:['#e0a020','#2a8a4a'],burger:['#d23b3b','#f2d24a'],vape:['#2a2a3a','#5cc8ff'],weed:['#2e8b57','#b6f08a'],pawn:['#1b1820','#ffd23a'],phone:['#2a64c4','#f2f2f2'],bank:['#8a8f96','#ffd23a'],jewel:['#1b1820','#e8c46a'],thrift:['#7a4bb0','#f2e0ff']};
function drawAwning(s){const c=AWN[s.menu]||['#555','#ddd'],side=s.side||'s',W2=46,D=9;let x,y,w,h,hor=side==='n'||side==='s';
 if(side==='s'){x=s.x-W2/2;y=s.y-11;w=W2;h=D}else if(side==='n'){x=s.x-W2/2;y=s.y+11-D;w=W2;h=D}else if(side==='w'){x=s.x+11-D;y=s.y-W2/2;w=D;h=W2}else{x=s.x-11;y=s.y-W2/2;w=D;h=W2}
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x+2,y+3,w,h);const n=7;for(let i=0;i<n;i++){ctx.fillStyle=i%2?c[1]:c[0];if(hor)ctx.fillRect(x+i*w/n,y,w/n+.5,h);else ctx.fillRect(x,y+i*h/n,w,h/n+.5)}
 ctx.fillStyle='rgba(0,0,0,.25)';if(hor)ctx.fillRect(x,side==='s'?y+h-2:y,w,2);else ctx.fillRect(side==='e'?x+w-2:x,y,2,h)}
function drawDealer(d){drawPed({x:d.x,y:d.y,a:Math.atan2(P.y-d.y,P.x-d.x),col:'#4b2a6b',skin:'#8d5a3b',hair:'#111',moving:0,wob:0,dark:'#36204d',cap:'#2a1a3d'},0)}
function drawHeli(h){ctx.save();ctx.translate(h.x+24,h.y+30);ctx.rotate(h.a);ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(0,0,20,9,0,0,7);ctx.fill();ctx.fillRect(-36,-2,20,4);ctx.restore();
 ctx.save();ctx.translate(h.x,h.y-120);ctx.rotate(h.a);ctx.fillStyle='#1d3f8a';ctx.fillRect(-40,-2.5,26,5);ctx.fillRect(-44,-7,6,14);
 const g=ctx.createLinearGradient(0,-10,0,10);g.addColorStop(0,'#2b55b0');g.addColorStop(.5,'#f2f2f2');g.addColorStop(1,'#1d3f8a');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,20,10,0,0,7);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.stroke();
 ctx.fillStyle='#16202c';ctx.beginPath();ctx.ellipse(11,0,7,7.5,0,-1.4,1.4);ctx.fill();
 ctx.globalAlpha=.25;ctx.fillStyle='#ccc';ctx.beginPath();ctx.arc(0,0,34,0,7);ctx.fill();ctx.globalAlpha=.85;ctx.strokeStyle='#222';ctx.lineWidth=2.5;const ra=t*40;ctx.beginPath();for(let i=0;i<2;i++){ctx.moveTo(Math.cos(ra+i*Math.PI/2)*34,Math.sin(ra+i*Math.PI/2)*34);ctx.lineTo(-Math.cos(ra+i*Math.PI/2)*34,-Math.sin(ra+i*Math.PI/2)*34)}ctx.stroke();ctx.globalAlpha=1;
 ctx.fillStyle=Math.floor(t*4)%2?'#ff3b3b':'#4b8bff';ctx.beginPath();ctx.arc(-6,0,2,0,7);ctx.fill();ctx.restore()}
function drawFlocks(flying,vis){for(const f of flocks){if(!!f.fly!==flying||!vis(f.x,f.y))continue;for(const b of f.b){const x=f.x+b.dx,y=f.y+b.dy;
  if(f.fly){const sc=1+f.ft*1.2,fl=Math.sin(t*30+b.ph)*3*sc;ctx.globalAlpha=clamp(1-f.ft/2.5,0,1);ctx.strokeStyle=b.c;ctx.lineWidth=1.6*sc;ctx.beginPath();ctx.moveTo(x-4*sc,y+fl);ctx.lineTo(x,y);ctx.lineTo(x+4*sc,y+fl);ctx.stroke();ctx.globalAlpha=1}
  else{const bob=Math.max(0,Math.sin(b.ph))*1.4;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+1,y+1.5,3,2,b.a,0,7);ctx.fill();ctx.save();ctx.translate(x,y);ctx.rotate(b.a);ctx.fillStyle=b.c;ctx.beginPath();ctx.ellipse(0,0,3.4,2.3,0,0,7);ctx.fill();ctx.fillStyle='#4a6b5a';ctx.beginPath();ctx.arc(2.6+bob,0,1.5,0,7);ctx.fill();ctx.fillStyle='#e0a030';ctx.fillRect(3.8+bob,-.4,1,.8);ctx.restore()}}}}
// Mast-arm signals: a pole on the far right corner of each approach, an arm over its lanes, one head per lane
const SGH=()=>44*HT/SQ;
// Signals stand on the far-right corner of each approach and face the oncoming drivers, like real ones
function sigArms(i,j){const ix=RX[i],iy=RY[j],wv=RWX[i],wh=RWY[j],cx=ix+wv/2,cy=iy+wh/2,out=[];
 for(const[dx,dy,has]of[[1,0,hLive(j,i-1)],[-1,0,hLive(j,i)],[0,1,vLive(i,j-1)],[0,-1,vLive(i,j)]]){if(!has)continue;const hor=dx!==0,myW=hor?wh:wv,xW=hor?wv:wh,rx=-dy,ry=dx;
  out.push({px:cx+dx*(xW/2+32)+rx*(myW/2+4),py:cy+dy*(xW/2+32)+ry*(myW/2+4),fx:-dx,fy:-dy,hor,gx:cx-dx*(xW/2+40)+rx*(myW/4),gy:cy-dy*(xW/2+40)+ry*(myW/4),gr:myW/2})}
 return out}
const SARM=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)SARM[i*(N+1)+j]=hasSig(i,j)?sigArms(i,j):null;
const SCOL=['255,60,50','255,190,40','70,255,120'];
function sigPools(visR){// a soft pool of the live colour on the road where each approach stops
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const A=SARM[i*(N+1)+j];if(!A)continue;if(!visR(RX[i]-80,RY[j]-80,RWX[i]+160,RWY[j]+160))continue;
  for(const m of A){const on=lightOf(i,j,m.hor)==='r'?0:lightOf(i,j,m.hor)==='y'?1:2,r=m.gr*1.1,g=ctx.createRadialGradient(m.gx,m.gy,0,m.gx,m.gy,r);g.addColorStop(0,'rgba('+SCOL[on]+',.2)');g.addColorStop(1,'rgba('+SCOL[on]+',0)');ctx.fillStyle=g;ctx.fillRect(m.gx-r,m.gy-r,r*2,r*2)}}}
function diagPools(){for(const g of DSEG)for(const dd of[1,-1]){const end=dd>0?g.b:g.a,ux=dd*g.ux,uy=dd*g.uy,n=NODE(end[0],end[1]);if(!hasSig(end[0],end[1]))continue;const st=lightOfD(end[0],end[1]),on=st==='r'?0:st==='y'?1:2,e=diagStop(end[0],end[1],ux,uy)+14,x=n.x-ux*e-uy*LW/2,y=n.y-uy*e+ux*LW/2,r=DW/2*1.1,gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+SCOL[on]+',.22)');gr.addColorStop(1,'rgba('+SCOL[on]+',0)');ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,r*2,r*2)}}
function sigHead(x,y,fx,fy,on,H){const col=SCOL[on],top=y-H;
   ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x+2,y+2,3.5,2,0,0,7);ctx.fill();
   ctx.strokeStyle='#3c3e44';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,top+9);ctx.stroke();
   if(fy>0){// facing the camera: the full front
    ctx.fillStyle='#d9b20e';ctx.fillRect(x-6,top-11,12,22);ctx.fillStyle='#16171a';ctx.fillRect(x-4.5,top-10,9,20);
    for(let k=0;k<3;k++){const ly=top-6+k*6;ctx.fillStyle='#0b0b0d';ctx.beginPath();ctx.arc(x,ly,2.6,0,7);ctx.fill();if(k===on){const g=ctx.createRadialGradient(x,ly,0,x,ly,7);g.addColorStop(0,'rgba('+col+',1)');g.addColorStop(.35,'rgba('+col+',.8)');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.fillRect(x-7,ly-7,14,14)}else{ctx.fillStyle='rgba('+SCOL[k]+',.12)';ctx.beginPath();ctx.arc(x,ly,2.2,0,7);ctx.fill()}}}
   else if(fy<0){// facing away: the back of the housing
    ctx.fillStyle='#8f7a12';ctx.fillRect(x-6,top-11,12,22);ctx.fillStyle='#2a2b30';ctx.fillRect(x-4.5,top-10,9,20);ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(x-4.5,top-10,2,20);
    const g=ctx.createRadialGradient(x,top-12,0,x,top-12,7);g.addColorStop(0,'rgba('+col+',.35)');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.fillRect(x-7,top-19,14,10)}
   else{// edge-on: a slim box with visors pointing at the traffic it serves, light spilling that way
    const f=fx;ctx.fillStyle='#16171a';ctx.fillRect(x-2.5,top-10,5,20);ctx.fillStyle='#d9b20e';ctx.fillRect(x-(f>0?3.5:-2.5),top-11,1,22);
    for(let k=0;k<3;k++){const ly=top-6+k*6;ctx.fillStyle='#0b0b0d';ctx.fillRect(f>0?x+2.5:x-6.5,ly-2.6,4,1.4);
     if(k===on){const ex=x+f*5,g=ctx.createRadialGradient(ex,ly,0,ex,ly,9);g.addColorStop(0,'rgba('+col+',.95)');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.fillRect(ex-9,ly-9,18,18)}}}}
const DSIG=[];for(const g of DSEG)for(const dd of[1,-1]){const end=dd>0?g.b:g.a;if(!hasSig(end[0],end[1]))continue;const ux=dd*g.ux,uy=dd*g.uy,n=NODE(end[0],end[1]),e=diagStop(end[0],end[1],ux,uy)+4,o=DW/2+12;
 DSIG.push({i:end[0],j:end[1],x:n.x-ux*e-uy*o,y:n.y-uy*e+ux*o,fx:-ux,fy:-uy})}
function drawDiagSignals(visR){const H=30*HT/SQ+6;for(const d of DSIG){if(!visR(d.x-20,d.y-H-30,40,H+50))continue;const st=lightOfD(d.i,d.j);sigHead(d.x,d.y,d.fx,d.fy,st==='r'?0:st==='y'?1:2,H)}}
function drawSignals(visR){const H=30*HT/SQ+6;drawDiagSignals(visR);
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const A=SARM[i*(N+1)+j];if(!A)continue;const ix=RX[i],iy=RY[j];if(!visR(ix-60,iy-60-H,RWX[i]+120,RWY[j]+120+H))continue;
  for(const m of A){const s=lightOf(i,j,m.hor),on=s==='r'?0:s==='y'?1:2;sigHead(m.px,m.py,m.fx,m.fy,on,H)}}}
// One street-sign post per junction, tucked into a corner of the sidewalk, with two stacked blades: the cross street on top, the other below
const SIGNS=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){if(legs(i,j)<3)continue;const ix=RX[i],iy=RY[j],wv=RWX[i],wh=RWY[j];
 const cs=[[1,1,i<N&&j<N&&blockAt(i,j)],[-1,1,i>0&&j<N&&blockAt(i-1,j)],[1,-1,i<N&&j>0&&blockAt(i,j-1)],[-1,-1,i>0&&j>0&&blockAt(i-1,j-1)]].filter(c=>c[2]);if(!cs.length)continue;const c=cs[(i*7+j*3)%cs.length];
 SIGNS.push({x:c[0]>0?ix+wv+7:ix-7,y:c[1]>0?iy+wh+7:iy-7,dx:c[0],dy:c[1],h:HNAME[j],v:VNAME[i]})}
function drawSigns(visR){ctx.font='700 7px Rubik,system-ui,sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';
 for(const g of SIGNS){if(!visR(g.x-90,g.y-40,180,80))continue;
  const tw=Math.max(ctx.measureText(g.h).width,ctx.measureText(g.v).width)+12,bx=g.dx>0?g.x+3:g.x-3-tw,by=g.dy>0?g.y+3:g.y-25;
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(bx+2,by+2,tw,22);
  for(const[k,txt,arrow]of[[0,g.h,'↔'],[1,g.v,'↕']]){const y=by+k*12;ctx.fillStyle='#1d6b3a';ctx.fillRect(bx,y,tw,10);ctx.strokeStyle='rgba(238,244,238,.9)';ctx.lineWidth=.6;ctx.strokeRect(bx+.7,y+.7,tw-1.4,8.6);ctx.fillStyle='#fff';ctx.fillText(txt,bx+4,y+5.3);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillText(arrow,bx+tw-9,y+5.3)}
  ctx.fillStyle='#8a8f96';ctx.beginPath();ctx.arc(g.x,g.y,2.4,0,7);ctx.fill();ctx.fillStyle='#d8dbe0';ctx.beginPath();ctx.arc(g.x-.6,g.y-.6,1,0,7);ctx.fill()}
 ctx.textAlign='center'}
function glowSignals(visR,gs){const H=30*HT/SQ+6;for(const d of DSIG){if(!visR(d.x-20,d.y-H-30,40,H+50))continue;const st=lightOfD(d.i,d.j),on=st==='r'?0:st==='y'?1:2;if(d.fy>0)gs('rgba('+SCOL[on]+',1)',d.x,d.y-H-6+on*6,12,.6)}for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const A=SARM[i*(N+1)+j];if(!A)continue;if(!visR(RX[i]-60,RY[j]-60-H,RWX[i]+120,RWY[j]+120+H))continue;
 for(const m of A){const s=lightOf(i,j,m.hor),on=s==='r'?0:s==='y'?1:2,c='rgba('+SCOL[on]+',1)';gs(c,m.gx,m.gy,m.gr*1.2,.22);if(m.fy>0)gs(c,m.px,m.py-H-6+on*6,12,.6);else if(!m.fy)gs(c,m.px+m.fx*6,m.py-H-6+on*6,10,.45)}}}
// Diagonal avenues: road, sidewalks, markings and stop bars, clipped to the block they cut through
function drawDiags(visR){for(const g of DSEG){const bl=blocks[g.bi*N+g.bj];if(!visR(bl.x-10,bl.y-10,bl.w+20,bl.h+20))continue;
 ctx.save();ctx.beginPath();ctx.rect(bl.x,bl.y,bl.w,bl.h);ctx.clip();const ang=Math.atan2(g.uy,g.ux),L=g.len;ctx.translate((g.ax+g.bx)/2,(g.ay+g.by)/2);ctx.rotate(ang);
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-L/2,-DW/2-SW-3,L,DW+2*SW+6);ctx.fillStyle=PAT.walk;ctx.fillRect(-L/2,-DW/2-SW,L,DW+2*SW);ctx.strokeStyle='rgba(45,40,34,.32)';ctx.lineWidth=1.1;ctx.beginPath();for(let u=-L/2;u<=L/2;u+=SW){ctx.moveTo(u,-DW/2-SW);ctx.lineTo(u,-DW/2);ctx.moveTo(u,DW/2);ctx.lineTo(u,DW/2+SW)}ctx.stroke();ctx.fillStyle='rgba(225,220,210,.55)';ctx.fillRect(-L/2,-DW/2-4.5,L,2.5);ctx.fillRect(-L/2,DW/2+2,L,2.5);ctx.fillStyle='#6d6a63';ctx.fillRect(-L/2,-DW/2-2,L,DW+4);ctx.fillStyle=PAT.asp;ctx.fillRect(-L/2,-DW/2,L,DW);
 const sA=diagStop(g.a[0],g.a[1],-g.ux,-g.uy),sB=diagStop(g.b[0],g.b[1],g.ux,g.uy);
 ctx.strokeStyle='rgba(235,235,225,.55)';ctx.lineWidth=2;ctx.beginPath();for(const o of[-DW/2+7,DW/2-7]){ctx.moveTo(-L/2+sA,o);ctx.lineTo(L/2-sB,o)}ctx.stroke();
 ctx.strokeStyle='#d9bf4a';ctx.lineWidth=2.5;ctx.setLineDash([16,14]);ctx.beginPath();ctx.moveTo(-L/2+sA+6,0);ctx.lineTo(L/2-sB-6,0);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(245,245,240,.85)';ctx.fillRect(L/2-sB-3,2,3,DW/2-4);ctx.fillRect(-L/2+sA,-DW/2+2,3,DW/2-4);
 ctx.fillStyle='rgba(240,240,232,.78)';for(let s2=-DW/2+6;s2<DW/2-10;s2+=13){ctx.fillRect(L/2-sB+6,s2,17,7.5);ctx.fillRect(-L/2+sA-23,s2,17,7.5)}
 ctx.font='700 15px Rubik,system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(255,255,255,.17)';const flip=Math.abs(ang)>Math.PI/2;ctx.save();if(flip)ctx.rotate(Math.PI);ctx.fillText(g.n.toUpperCase(),0,flip?LW/2+1:-LW/2+1);ctx.restore();
 ctx.restore()}}
// Road surface markings
function drawRoads(x0,x1,y0,y1,visR){
 ctx.save();ctx.font='700 15px Rubik,system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(255,255,255,.17)';
 for(let q=0;q<=N;q++){for(let i=0;i<N;i++){if(!hLive(q,i))continue;const a2=RX[i]+RWX[i],b2=RX[i+1];if(b2<x0||a2>x1)continue;const w=RWY[q],y=RY[q]+w/2-(nLanes(w)>1?LW:LW/2);if(y<y0-40||y>y1+40)continue;ctx.fillText(HNAME[q].toUpperCase(),(a2+b2)/2,y+1)}
  for(let j=0;j<N;j++){if(!vLive(q,j))continue;const a2=RY[j]+RWY[j],b2=RY[j+1];if(b2<y0||a2>y1)continue;const w=RWX[q],x=RX[q]+w/2-(nLanes(w)>1?LW:LW/2);if(x<x0-40||x>x1+40)continue;ctx.save();ctx.translate(x,(a2+b2)/2);ctx.rotate(-Math.PI/2);ctx.fillText(VNAME[q].toUpperCase(),0,1);ctx.restore()}}
 ctx.restore();
 // curb edge lines
 ctx.lineWidth=2;ctx.strokeStyle='rgba(235,235,225,.55)';ctx.beginPath();
 for(let q=0;q<=N;q++){const ry=RY[q],hw=RWY[q],rx=RX[q],vw=RWX[q];
  for(let i=0;i<N;i++){const a=RX[i]+RWX[i]+armBack(i,q,'e'),b=RX[i+1]-armBack(i+1,q,'w'),a2=RY[i]+RWY[i]+armBack(q,i,'s'),b2=RY[i+1]-armBack(q,i+1,'n');
   if(hLive(q,i)&&ry+hw>y0&&ry<y1&&!(b<x0||a>x1)){ctx.moveTo(a,ry+7);ctx.lineTo(b,ry+7);ctx.moveTo(a,ry+hw-7);ctx.lineTo(b,ry+hw-7)}
   if(vLive(q,i)&&rx+vw>x0&&rx<x1&&!(b2<y0||a2>y1)){ctx.moveTo(rx+7,a2);ctx.lineTo(rx+7,b2);ctx.moveTo(rx+vw-7,a2);ctx.lineTo(rx+vw-7,b2)}}}
 ctx.stroke();
 // centre lines: dashed yellow on streets, double solid yellow on avenues
 ctx.strokeStyle='#d9bf4a';ctx.lineWidth=2.5;ctx.setLineDash([16,14]);ctx.beginPath();
 const seg=(hor,q,c)=>{if(hor){for(let i=0;i<N;i++){const a=RX[i]+RWX[i]+armBack(i,q,'e'),b=RX[i+1]-armBack(i+1,q,'w');if(b<x0||a>x1||!hLive(q,i))continue;ctx.moveTo(a+22,c);ctx.lineTo(b-22,c)}}else for(let j=0;j<N;j++){const a=RY[j]+RWY[j]+armBack(q,j,'s'),b=RY[j+1]-armBack(q,j+1,'n');if(b<y0||a>y1||!vLive(q,j))continue;ctx.moveTo(c,a+22);ctx.lineTo(c,b-22)}};
 for(let q=0;q<=N;q++){if(nLanes(RWY[q])===1)seg(1,q,RY[q]+RWY[q]/2);if(nLanes(RWX[q])===1)seg(0,q,RX[q]+RWX[q]/2)}
 ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1.8;ctx.beginPath();
 for(let q=0;q<=N;q++){if(nLanes(RWY[q])>1)for(const o of[-2.2,2.2])seg(1,q,RY[q]+RWY[q]/2+o);if(nLanes(RWX[q])>1)for(const o of[-2.2,2.2])seg(0,q,RX[q]+RWX[q]/2+o)}
 ctx.stroke();
 // white dashed lane dividers on avenues
 ctx.strokeStyle='rgba(240,240,232,.75)';ctx.lineWidth=2;ctx.setLineDash([12,16]);ctx.beginPath();
 for(let q=0;q<=N;q++){if(nLanes(RWY[q])>1)for(const o of[-LW,LW])seg(1,q,RY[q]+RWY[q]/2+o);if(nLanes(RWX[q])>1)for(const o of[-LW,LW])seg(0,q,RX[q]+RWX[q]/2+o)}
 ctx.stroke();ctx.setLineDash([]);
 // crosswalks only where there's a sidewalk on both sides and a signal to cross with
 ctx.fillStyle='rgba(240,240,232,.6)';
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const ix=RX[i],iy=RY[j],wv=RWX[i],wh=RWY[j];if(!hasSig(i,j)||!visR(ix-20,iy-20,wv+40,wh+40))continue;
  const vOk=i>0&&i<N,hOk=j>0&&j<N;
  if(vOk){if(vLive(i,j-1)){const b=armBack(i,j,'n');for(let s=ix+10;s<ix+wv-10;s+=11)ctx.fillRect(s,iy-22-b,6,16)}if(vLive(i,j)){const b=armBack(i,j,'s');for(let s=ix+10;s<ix+wv-10;s+=11)ctx.fillRect(s,iy+wh+6+b,6,16)}}
  if(hOk){if(hLive(j,i-1)){const b=armBack(i,j,'w');for(let s=iy+10;s<iy+wh-10;s+=11)ctx.fillRect(ix-22-b,s,16,6)}if(hLive(j,i)){const b=armBack(i,j,'e');for(let s=iy+10;s<iy+wh-10;s+=11)ctx.fillRect(ix+wv+6+b,s,16,6)}}}
 // stop bars across the approach lanes of every signal
 ctx.fillStyle='rgba(245,245,240,.85)';for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const ix=RX[i],iy=RY[j],wv=RWX[i],wh=RWY[j];if(!hasSig(i,j)||!visR(ix-30,iy-30,wv+60,wh+60))continue;
  if(hLive(j,i-1))ctx.fillRect(ix-28-armBack(i,j,'w'),iy+wh/2+2,3,wh/2-4);if(hLive(j,i))ctx.fillRect(ix+wv+25+armBack(i,j,'e'),iy+2,3,wh/2-4);if(vLive(i,j-1))ctx.fillRect(ix+2,iy-28-armBack(i,j,'n'),wv/2-4,3);if(vLive(i,j))ctx.fillRect(ix+wv/2+2,iy+wh+25+armBack(i,j,'s'),wv/2-4,3)}}
function drawMarker(m){const pul=1+Math.sin(t*5)*.15;ctx.strokeStyle='#ffd23a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,26*pul,0,7);ctx.stroke();ctx.fillStyle='rgba(255,210,58,.2)';ctx.fill();
 ctx.fillStyle='#ffd23a';ctx.beginPath();const by=m.y-40-Math.abs(Math.sin(t*3))*8;ctx.moveTo(m.x-9,by-10);ctx.lineTo(m.x+9,by-10);ctx.lineTo(m.x,by+4);ctx.closePath();ctx.fill();ctx.strokeStyle='#1b1820';ctx.lineWidth=1.5;ctx.stroke()}
function bubble(text,sx,sy,col){ctx.font='600 12px Rubik,system-ui,sans-serif';const w=ctx.measureText(text).width+14,h=22,x=clamp(sx-w/2,4,W-w-4),y=sy-h-14;ctx.fillStyle=col||'rgba(255,255,255,.94)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,8);else ctx.rect(x,y,w,h);ctx.fill();
 ctx.beginPath();ctx.moveTo(sx-5,y+h);ctx.lineTo(sx+5,y+h);ctx.lineTo(sx,y+h+6);ctx.closePath();ctx.fill();ctx.fillStyle='#1b1820';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(text,x+7,y+h/2+.5)}
let drops2=Array.from({length:160},()=>({x:Math.random(),y:Math.random(),l:rnd(.6,1)}));
function drawRain(){if(rain<.03)return;ctx.strokeStyle='rgba(180,200,230,'+(.35*rain)+')';ctx.lineWidth=1.2;ctx.beginPath();const n=Math.floor(160*rain);for(let i=0;i<n;i++){const d=drops2[i];d.y+=.035*d.l;d.x-=.008*d.l;if(d.y>1){d.y=0;d.x=Math.random()*1.1}if(d.x<0)d.x+=1.1;const x=d.x*W,y=d.y*H;ctx.moveTo(x,y);ctx.lineTo(x-5*d.l,y+18*d.l)}ctx.stroke();
 ctx.fillStyle='rgba(200,220,255,'+(.3*rain)+')';for(let i=0;i<n/4;i++){ctx.beginPath();ctx.ellipse(Math.random()*W,Math.random()*H,3,1.2,0,0,7);ctx.fill()}
 ctx.fillStyle='rgba(30,50,80,'+(.12*rain)+')';ctx.fillRect(0,0,W,H)}

function drawLotLines(bl){const L=bl.lot,R0=L.R0;if(!L)return;ctx.strokeStyle='rgba(240,240,230,.8)';ctx.lineWidth=1.4;ctx.beginPath();
 for(const r of L.rows){for(let x=L.x0;x<=L.x1+.5;x+=24){ctx.moveTo(x,r.y+(r.back?0:1));ctx.lineTo(x,r.y+L.DEP-(r.back?1:0))}if(r.back){ctx.moveTo(L.x0,r.y);ctx.lineTo(L.x1,r.y)}}ctx.stroke();
 ctx.strokeStyle='rgba(240,210,80,.6)';ctx.lineWidth=1.2;ctx.setLineDash([8,8]);ctx.beginPath();for(const ay of L.aisles){ctx.moveTo(R0.x+L.SA,ay+L.AIS/2);ctx.lineTo(R0.x+R0.w-L.SA,ay+L.AIS/2)}for(const lx of[R0.x+L.SA/2,R0.x+R0.w-L.SA/2]){ctx.moveTo(lx,R0.y+6);ctx.lineTo(lx,R0.y+R0.h)}ctx.stroke();ctx.setLineDash([]);
 for(const is of bl.islands){ctx.fillStyle='#c4bfb3';ctx.fillRect(is.x,is.y,is.w,is.h);ctx.fillStyle=PAT.grass;ctx.fillRect(is.x+2,is.y+2,is.w-4,is.h-4)}
 const by=R0.y+R0.h;for(const d of L.drives){ctx.fillStyle=PAT.asp;ctx.fillRect(d.x-2,by-1,d.w+4,SW+3);ctx.fillStyle='#b9b4aa';ctx.fillRect(d.x-6,by,4,SW);ctx.fillRect(d.x+d.w+2,by,4,SW)}
 ctx.fillStyle='rgba(240,240,230,.75)';const arr=(x,y,up)=>{ctx.beginPath();if(up){ctx.moveTo(x,y-7);ctx.lineTo(x-5,y);ctx.lineTo(x+5,y)}else{ctx.moveTo(x,y+7);ctx.lineTo(x-5,y);ctx.lineTo(x+5,y)}ctx.closePath();ctx.fill();ctx.fillRect(x-1.5,up?y:y-9,3,9)};
 const d0=L.drives[0],d1=L.drives[1];arr(d0.x+d0.w*.3,by-14,true);arr(d0.x+d0.w*.75,by-26,false);arr(d1.x+d1.w*.3,by-14,true);arr(d1.x+d1.w*.75,by-26,false);
 ctx.fillStyle='rgba(240,240,230,.85)';ctx.fillRect(d0.x+d0.w/2,by-3,d0.w/2,3);ctx.fillRect(d1.x+d1.w/2,by-3,d1.w/2,3)}
function drawField(bl){const i=bl.inn,x=i.x+10,y=i.y+24,w=i.w-20,h=i.h-34;ctx.fillStyle='#b5503a';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(w,h)/2);else ctx.rect(x,y,w,h);ctx.fill();
 const fx=x+14,fy=y+14,fw=w-28,fh=h-28;ctx.fillStyle='#3f8f3a';ctx.fillRect(fx,fy,fw,fh);ctx.fillStyle='#479c41';for(let k=0;k<fw;k+=24)ctx.fillRect(fx+k,fy,12,fh);
 ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.6;ctx.strokeRect(fx+4,fy+4,fw-8,fh-8);ctx.beginPath();ctx.moveTo(fx+fw/2,fy+4);ctx.lineTo(fx+fw/2,fy+fh-4);ctx.stroke();ctx.beginPath();ctx.arc(fx+fw/2,fy+fh/2,Math.min(fw,fh)*.16,0,7);ctx.stroke();
 ctx.strokeRect(fx+4,fy+fh/2-fh*.2,fw*.12,fh*.4);ctx.strokeRect(fx+fw-4-fw*.12,fy+fh/2-fh*.2,fw*.12,fh*.4)}
function drawCrane(bl,cx,cy){const c=bl.crane,lift=120*HT/SQ;ctx.strokeStyle='#d8a020';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(c.x,c.y-lift);ctx.stroke();
 const a=c.a+t*.05,ex=c.x+Math.cos(a)*c.len,ey=c.y-lift+Math.sin(a)*c.len*SQ,bx=c.x-Math.cos(a)*c.len*.3,by=c.y-lift-Math.sin(a)*c.len*.3*SQ;
 ctx.fillStyle='rgba(0,0,0,.2)';ctx.save();ctx.translate(c.x+lift*.3,c.y+lift*.4);ctx.rotate(a);ctx.fillRect(-c.len*.3,-3,c.len*1.3,6);ctx.restore();
 ctx.strokeStyle='#f0b428';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(ex,ey);ctx.stroke();ctx.strokeStyle='#8a6010';ctx.lineWidth=1;ctx.beginPath();for(let q=0;q<=10;q++){const px=bx+(ex-bx)*q/10,py=by+(ey-by)*q/10;ctx.moveTo(px-2,py-2);ctx.lineTo(px+2,py+2)}ctx.stroke();
 ctx.fillStyle='#555';ctx.fillRect(bx-6,by-6,12,12);ctx.strokeStyle='#222';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ex*.6+bx*.4,ey*.6+by*.4);ctx.lineTo(ex*.6+bx*.4,ey*.6+by*.4+lift*.6);ctx.stroke();ctx.fillStyle='#8a6a3a';ctx.fillRect(ex*.6+bx*.4-8,ey*.6+by*.4+lift*.6,16,6)}
function drawShore(visR){ctx.fillStyle='rgba(255,255,255,'+(.25+.1*Math.sin(t*2))+')';ctx.fillRect(-20,-20,WS+40,WS+40);ctx.fillStyle=PAT.water;ctx.fillRect(-14,-14,WS+28,WS+28);ctx.fillStyle='#8f8a80';ctx.fillRect(-12,-12,WS+24,WS+24);
 ctx.strokeStyle='#5a5650';ctx.lineWidth=2;ctx.strokeRect(-11,-11,WS+22,WS+22);ctx.strokeStyle='rgba(30,30,30,.6)';ctx.setLineDash([2,8]);ctx.strokeRect(-6,-6,WS+12,WS+12);ctx.setLineDash([]);
 for(const p of piers){if(!visR(p.x-40,WS,100,p.len+40))continue;ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(p.x+5,WS+18,28,p.len);ctx.fillStyle='#7a5a3a';ctx.fillRect(p.x,WS+12,28,p.len);ctx.strokeStyle='#5a3e26';ctx.lineWidth=1;ctx.beginPath();for(let y=WS+16;y<WS+12+p.len;y+=6){ctx.moveTo(p.x,y);ctx.lineTo(p.x+28,y)}ctx.stroke();
  ctx.fillStyle='#3a2a1a';for(let y=WS+20;y<WS+12+p.len;y+=40){ctx.beginPath();ctx.arc(p.x-1,y,2.5,0,7);ctx.arc(p.x+29,y,2.5,0,7);ctx.fill()}drawBoat(p.x+48,WS+40+p.len*.4,Math.PI/2+Math.sin(t+p.x)*.04,'#f2f2f2',1.3)}
}
function drawBoat(x,y,a,col,sc){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(sc||1,sc||1);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(2,3,20,8,0,0,7);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(22,0);ctx.quadraticCurveTo(10,-9,-18,-8);ctx.lineTo(-18,8);ctx.quadraticCurveTo(10,9,22,0);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1;ctx.stroke();
 ctx.fillStyle='#d8e4ec';ctx.fillRect(-8,-5,12,10);ctx.fillStyle='#24506e';ctx.fillRect(2,-4,3,8);ctx.restore()}
function drawCanal(visR,vis){for(const w of canal){if(!visR(w.x,w.y,w.w,w.h))continue;ctx.fillStyle=PAT.water;ctx.fillRect(w.x,w.y,w.w,w.h);ctx.fillStyle='rgba(20,60,90,.25)';ctx.fillRect(w.x,w.y,w.w,w.h);
  ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1.2;ctx.beginPath();
  if(w.v){for(let k=0;k<4;k++){const xx=w.x+18+k*24;for(let y=w.y+((t*12+k*30)%40)-40;y<w.y+w.h;y+=40){ctx.moveTo(xx,Math.max(w.y,y));ctx.quadraticCurveTo(xx-3,y+10,xx,Math.min(w.y+w.h,y+20))}}}
  else{for(let k=0;k<4;k++){const yy=w.y+20+k*22;for(let x=w.x+((t*12+k*30)%40)-40;x<w.x+w.w;x+=40){ctx.moveTo(Math.max(w.x,x),yy);ctx.quadraticCurveTo(x+10,yy-3,Math.min(w.x+w.w,x+20),yy)}}}
  ctx.stroke();ctx.fillStyle='#8f8a80';
  if(w.fork){ctx.fillRect(w.x-6,w.y,6,w.h);ctx.fillRect(w.x,w.y-6,w.w,6);ctx.fillRect(w.x,w.y+w.h,w.w,6)}
  else if(w.v){ctx.fillRect(w.x,w.y,6,w.h);ctx.fillRect(w.x+w.w-6,w.y,6,w.h);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(w.x+6,w.y,4,w.h)}
  else{ctx.fillRect(w.x,w.y,w.w,6);ctx.fillRect(w.x,w.y+w.h-6,w.w,6);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(w.x,w.y+6,w.w,4)}}
 // riverwalk west of the fork
 {const x=RX[RF-1]+RWX[RF-1],y=RY[KR],w=RX[RF]-x,h=RWY[KR];if(visR(x,y,w,h)){ctx.fillStyle=PAT.walk;ctx.fillRect(x,y,w,h);ctx.fillStyle=PAT.grass;ctx.fillRect(x+10,y+14,w-20,h-28);ctx.fillStyle=PAT.dirt;ctx.fillRect(x+10,y+h/2-7,w-20,14);ctx.fillStyle='#3f6e3a';for(let xx=x+30;xx<x+w-20;xx+=48){ctx.beginPath();ctx.arc(xx,y+24,9,0,7);ctx.arc(xx+20,y+h-24,9,0,7);ctx.fill()}}}
 for(const b of boats){if(vis(b.x,b.y))drawBoat(b.x+(b.seg.v?Math.sin(t+b.y)*3:0),b.y+(b.seg.v?0:Math.sin(t+b.x)*3),b.seg.v?(b.dir>0?Math.PI/2:-Math.PI/2):(b.dir>0?0:Math.PI),b.col,1)}
 for(const g of BRIDGES){if(!visR(g.x-10,g.y-10,g.w+20,g.h+20))continue;ctx.fillStyle='rgba(0,0,0,.35)';
  if(g.v){ctx.fillRect(g.x-4,g.y,4,g.h);ctx.fillRect(g.x+g.w,g.y,4,g.h);for(const x of[g.x+1,g.x+g.w-5]){ctx.fillStyle='#b8b3a8';ctx.fillRect(x,g.y-4,4,g.h+8);ctx.fillStyle='#6d6a63';for(let y=g.y;y<g.y+g.h;y+=12)ctx.fillRect(x-1,y,6,3)}}
  else{ctx.fillRect(g.x,g.y-4,g.w,4);ctx.fillRect(g.x,g.y+g.h,g.w,4);for(const y of[g.y+1,g.y+g.h-5]){ctx.fillStyle='#b8b3a8';ctx.fillRect(g.x-4,y,g.w+8,4);ctx.fillStyle='#6d6a63';for(let x=g.x;x<g.x+g.w;x+=12)ctx.fillRect(x,y-1,3,6)}}
  ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1;ctx.beginPath();if(g.v){ctx.moveTo(g.x+6,g.y+g.h*.5);ctx.lineTo(g.x+g.w-6,g.y+g.h*.5)}else{ctx.moveTo(g.x+g.w*.5,g.y+6);ctx.lineTo(g.x+g.w*.5,g.y+g.h-6)}ctx.stroke()}}
// Lakefront park, beach, Lake Ashby and the pier
function drawLakefront(visR,vis){const x0=LX0;if(!visR(x0,-20,WS-x0+60,WS+40))return;
 const ya=Math.max(-16,Math.floor((cam.y-1400)/16)*16),yb=Math.min(WS+16,cam.y+1400);
 ctx.fillStyle=PAT.grass;ctx.fillRect(x0,-12,WS-x0+12,WS+24);ctx.fillStyle=PAT.walk;ctx.fillRect(x0,-12,SW,WS+24);
 // promenade, beach, water, surf
 ctx.beginPath();ctx.moveTo(beachX(ya)-26,ya);for(let y=ya;y<=yb;y+=16)ctx.lineTo(beachX(y)-26,y);for(let y=yb;y>=ya;y-=16)ctx.lineTo(beachX(y)-8,y);ctx.closePath();ctx.fillStyle='#cfc7b5';ctx.fill();
 ctx.beginPath();ctx.moveTo(beachX(ya),ya);for(let y=ya;y<=yb;y+=16)ctx.lineTo(beachX(y),y);for(let y=yb;y>=ya;y-=16)ctx.lineTo(shoreX(y)+4,y);ctx.closePath();ctx.fillStyle='#e3d2a2';ctx.fill();
 ctx.beginPath();ctx.moveTo(shoreX(ya),ya);for(let y=ya;y<=yb;y+=16)ctx.lineTo(shoreX(y),y);ctx.lineTo(WS+20,yb);ctx.lineTo(WS+20,ya);ctx.closePath();ctx.fillStyle=PAT.water;ctx.fill();ctx.fillStyle='rgba(20,70,110,.18)';ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2.2;ctx.beginPath();for(let y=ya;y<=yb;y+=16){const o=3+Math.sin(t*1.6+y*.05)*3;y===ya?ctx.moveTo(shoreX(y)+o,y):ctx.lineTo(shoreX(y)+o,y)}ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1.4;ctx.beginPath();for(let y=ya;y<=yb;y+=16){const o=14+Math.sin(t*1.1+y*.04)*5;y===ya?ctx.moveTo(shoreX(y)+o,y):ctx.lineTo(shoreX(y)+o,y)}ctx.stroke();
 // river mouth cuts through the park to the lake
 {const y=RY[KR],h=RWY[KR],sx=shoreX(y+h/2)+6;ctx.fillStyle=PAT.water;ctx.fillRect(x0,y,sx-x0,h);ctx.fillStyle='rgba(20,60,90,.25)';ctx.fillRect(x0,y,sx-x0,h);ctx.fillStyle='#8f8a80';ctx.fillRect(x0,y,sx-x0,6);ctx.fillRect(x0,y+h-6,sx-x0,6);ctx.fillRect(sx-4,y-14,8,20);ctx.fillRect(sx-4,y+h-6,8,20)}
 // beach umbrellas, towels and lifeguard stands
 for(let y=ya-ya%130+60;y<yb;y+=130){if(Math.abs(y-RY[KR]-55)<100||(y>PIER.y-30&&y<PIER.y+PIER.h+30))continue;const bx=(beachX(y)+shoreX(y))/2,k=(y/130)|0;
  ctx.fillStyle=['#f0c33c','#4bb07a','#e05a47','#3b7dd8'][k%4];ctx.fillRect(bx-14,y+8,9,18);ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.arc(bx+8,y+6,12,0,7);ctx.fill();ctx.fillStyle=k%2?'#2a64c4':'#c4302b';ctx.beginPath();ctx.arc(bx+4,y,12,0,7);ctx.fill();ctx.fillStyle='#fff';for(let a=0;a<6;a+=2){ctx.beginPath();ctx.moveTo(bx+4,y);ctx.arc(bx+4,y,12,a*1.05,(a+1)*1.05);ctx.fill()}
  if(k%3===0){ctx.fillStyle='#d8d2c4';ctx.fillRect(bx-4,y-34,14,12);ctx.fillStyle='#c4302b';ctx.fillRect(bx-4,y-34,14,3)}}
 // the pier: boardwalk, shops and a Ferris wheel at the end
 {const p=PIER;if(visR(p.x,p.y-60,p.w+60,p.h+120)){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(p.x+5,p.y+7,p.w,p.h);ctx.fillStyle='#8a6a48';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.strokeStyle='rgba(60,40,20,.5)';ctx.lineWidth=1;ctx.beginPath();for(let x=p.x+6;x<p.x+p.w;x+=7){ctx.moveTo(x,p.y);ctx.lineTo(x,p.y+p.h)}ctx.stroke();
  ctx.fillStyle='#d8d2c4';ctx.fillRect(p.x,p.y,p.w,3);ctx.fillRect(p.x,p.y+p.h-3,p.w,3);for(let x=p.x+40;x<p.x+p.w-110;x+=56){ctx.fillStyle=['#e05a47','#3b7dd8','#f0c33c'][(x/56|0)%3];ctx.fillRect(x,p.y+6,30,16)}
  const fx=p.x+p.w-46,fy=p.y+p.h/2,r=40,rot=t*.15;ctx.strokeStyle='#d8d2c4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(fx,fy,r,0,7);ctx.stroke();ctx.lineWidth=1.2;ctx.beginPath();for(let k=0;k<12;k++){const a=rot+k*Math.PI/6;ctx.moveTo(fx,fy);ctx.lineTo(fx+Math.cos(a)*r,fy+Math.sin(a)*r)}ctx.stroke();
  for(let k=0;k<12;k++){const a=rot+k*Math.PI/6;ctx.fillStyle=['#e05a47','#f0c33c','#3b7dd8','#4bb07a'][k%4];ctx.fillRect(fx+Math.cos(a)*r-4,fy+Math.sin(a)*r-3,8,7)}ctx.fillStyle='#8f8a80';ctx.beginPath();ctx.arc(fx,fy,5,0,7);ctx.fill()}}
 for(const b of LBOATS)if(vis(b.x,b.y)){drawBoat(b.x,b.y+Math.sin(t+b.x)*2,b.a,b.col,b.sail?1:1.2);if(b.sail){ctx.fillStyle='rgba(255,255,255,.92)';ctx.beginPath();ctx.moveTo(b.x,b.y-2);ctx.lineTo(b.x-Math.cos(b.a)*14,b.y-26);ctx.lineTo(b.x-Math.cos(b.a)*16,b.y-2);ctx.closePath();ctx.fill()}}}
function mini(){const s=192/1300,px=P.car?P.car.x:P.x,py=P.car?P.car.y:P.y;
 mx.setTransform(1,0,0,1,0,0);mx.fillStyle='#2b5d7a';mx.fillRect(0,0,192,192);
 mx.setTransform(s,0,0,s,96-px*s,96-py*s);mx.fillStyle='#45464e';mx.fillRect(0,0,WS,WS);mx.fillStyle='#2b5d7a';for(const w of canal)mx.fillRect(w.x,w.y,w.w,w.h);mx.fillStyle='#4c7a3c';mx.fillRect(LX0,0,WS-LX0,WS);mx.fillStyle='#d9c695';mx.beginPath();mx.moveTo(beachX(0),0);for(let y=0;y<=WS;y+=64)mx.lineTo(beachX(y),y);mx.lineTo(WS,WS);mx.lineTo(WS,0);mx.fill();mx.fillStyle='#2b5d7a';mx.beginPath();mx.moveTo(shoreX(0),0);for(let y=0;y<=WS;y+=64)mx.lineTo(shoreX(y),y);mx.lineTo(WS,WS);mx.lineTo(WS,0);mx.fill();mx.fillRect(LX0,RY[KR],shoreX(RY[KR])-LX0,RWY[KR]);mx.fillStyle='#8a6a48';mx.fillRect(PIER.x,PIER.y,PIER.w,PIER.h);
 for(const bl of blocks){if(Math.abs(bl.x+bl.w/2-px)>900||Math.abs(bl.y+bl.h/2-py)>900)continue;mx.fillStyle=bl.park?'#4c7a3c':bl.type==='res'?'#6f8f5e':bl.type==='lot'||bl.type==='ind'?'#6b6c70':bl.type==='down'?'#9d978c':'#8c877e';mx.fillRect(bl.x,bl.y,bl.w,bl.h)}
 mx.strokeStyle='#45464e';mx.lineWidth=DW;for(const g of DSEG){mx.beginPath();mx.moveTo(g.ax,g.ay);mx.lineTo(g.bx,g.by);mx.stroke()}
 mx.fillStyle='#ff4b4b';for(const p of peds)if(p.cop&&p.alert){mx.beginPath();mx.arc(p.x,p.y,26,0,7);mx.fill()}
 drawRoute(mx,26);
 for(const c of cars)if(c.drv==='cop'){mx.fillStyle=Math.floor(t*6)%2?'#ff4b4b':'#4b8bff';mx.beginPath();mx.arc(c.x,c.y,38,0,7);mx.fill()}
 if(P.scan){mx.fillStyle='#ff8a2a';for(const q of PARCELS)if(!PFOUND.has(q.i)&&Math.abs(q.x-px)<700&&Math.abs(q.y-py)<700){mx.fillRect(q.x-22,q.y-22,44,44)}}
 mx.setTransform(1,0,0,1,0,0);mx.font='bold 13px Bungee,Impact,sans-serif';mx.textAlign='center';mx.textBaseline='middle';
 const icon=(wx,wy,col,ch)=>{let x=96+(wx-px)*s,y=96+(wy-py)*s;const out=x<8||x>184||y<8||y>184;x=clamp(x,9,183);y=clamp(y,9,183);mx.fillStyle=col;mx.beginPath();mx.arc(x,y,out?6:8,0,7);mx.fill();mx.fillStyle='#111';mx.fillText(ch,x,y+1)};
 for(const z of thrifts)icon(z.x,z.y,'#d49bff','T');for(const z of dealers)icon(z.x,z.y,'#9a6bd0','D');if(M.tg)icon(M.tg.x,M.tg.y,'#ffd23a','!');if(P.wp)icon(P.wp.x,P.wp.y,'#4bd1ff','◆');for(const e of ENCS)if(!e.p.dead)icon(e.p.x,e.p.y,'#ff8ad8','?');
 for(const sp of spots){if(sp.cd>0)continue;let x=96+(sp.x-px)*s,y=96+(sp.y-py)*s;const out=x<8||x>184||y<8||y>184;x=clamp(x,9,183);y=clamp(y,9,183);
  mx.fillStyle=sp.b.bank||sp.b.jewel?'#ffd23a':'#7dff8a';mx.beginPath();mx.arc(x,y,out?6:8,0,7);mx.fill();mx.fillStyle='#111';mx.fillText('$',x,y+1)}
 const a=P.car?P.car.a:P.a;mx.save();mx.translate(96,96);mx.rotate(a);mx.fillStyle='#fff';mx.strokeStyle='#000';mx.lineWidth=2;mx.beginPath();mx.moveTo(11,0);mx.lineTo(-7,-7);mx.lineTo(-3,0);mx.lineTo(-7,7);mx.closePath();mx.fill();mx.stroke();mx.restore()}


// Sidewalk slabs: joints run across the walk, square to the curb, every ~one sidewalk-width, plus a curb edge on the road side
function walkJoints(bl){const{x,y,w,h}=bl,S=SW,c=ctx;
 c.fillStyle='rgba(225,220,210,.55)';c.fillRect(x,y,w,2.5);c.fillRect(x,y+h-2.5,w,2.5);c.fillRect(x,y,2.5,h);c.fillRect(x+w-2.5,y,2.5,h);
 c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x+2.5,y+2.5,w-5,1);c.fillRect(x+2.5,y+h-3.5,w-5,1);c.fillRect(x+2.5,y+2.5,1,h-5);c.fillRect(x+w-3.5,y+2.5,1,h-5);
 c.strokeStyle='rgba(45,40,34,.32)';c.lineWidth=1.1;c.beginPath();
 const nx=Math.max(2,Math.round((w-2*S)/S)),gx=(w-2*S)/nx,ny=Math.max(2,Math.round((h-2*S)/S)),gy=(h-2*S)/ny;
 for(let k=0;k<=nx;k++){const xx=x+S+k*gx;c.moveTo(xx,y+2.5);c.lineTo(xx,y+S);c.moveTo(xx,y+h-S);c.lineTo(xx,y+h-2.5)}
 for(let k=0;k<=ny;k++){const yy=y+S+k*gy;c.moveTo(x+2.5,yy);c.lineTo(x+S,yy);c.moveTo(x+w-S,yy);c.lineTo(x+w-2.5,yy)}
 c.moveTo(x+2.5,y+2.5);c.lineTo(x+S,y+S);c.moveTo(x+w-2.5,y+2.5);c.lineTo(x+w-S,y+S);c.moveTo(x+2.5,y+h-2.5);c.lineTo(x+S,y+h-S);c.moveTo(x+w-2.5,y+h-2.5);c.lineTo(x+w-S,y+h-S);
 c.stroke();c.strokeStyle='rgba(45,40,34,.2)';c.strokeRect(x+S,y+S,w-2*S,h-2*S)}

// Street trees on pavement get a proper pit: a square of soil with a cast-iron grate and a raised concrete lip
function pitFor(bl,tr){if(tr.pit!==undefined)return tr.pit;const ring=tr.x-bl.x<SW+6||bl.x+bl.w-tr.x<SW+6||tr.y-bl.y<SW+6||bl.y+bl.h-tr.y<SW+6;
 return tr.pit=!(bl.park||bl.type==='shore')&&(ring||inDiag(tr.x,tr.y,SW+4)||!['res','field','wedge'].includes(bl.type))}
function treePits(visR){for(const bl of blocks){if(!bl.trees.length||!visR(bl.x-30,bl.y-30,bl.w+60,bl.h+60))continue;
 for(const tr of bl.trees){if(!pitFor(bl,tr))continue;const r=Math.max(7,Math.min(10,tr.r*.62)),x=tr.x-r,y=tr.y-r,d=r*2;
  ctx.fillStyle='#bdb7aa';ctx.fillRect(x-1.5,y-1.5,d+3,d+3);ctx.fillStyle='#3a2c20';ctx.fillRect(x,y,d,d);
  ctx.strokeStyle='rgba(28,28,30,.85)';ctx.lineWidth=1;ctx.beginPath();for(let k=1;k<4;k++){ctx.moveTo(x+d*k/4,y);ctx.lineTo(x+d*k/4,y+d);ctx.moveTo(x,y+d*k/4);ctx.lineTo(x+d,y+d*k/4)}ctx.stroke();
  ctx.strokeStyle='#2b2b2e';ctx.lineWidth=1.3;ctx.strokeRect(x+.6,y+.6,d-1.2,d-1.2);ctx.fillStyle='#4a3424';ctx.beginPath();ctx.arc(tr.x,tr.y,2.6,0,7);ctx.fill()}}}
