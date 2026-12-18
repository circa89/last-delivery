// Last Delivery: Textures, sprites for cars, trees, blood and lights
// ---------- art assets
function mkC(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return[c,c.getContext('2d')]}
function shade(h,a){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=a<0?0:255,p=Math.abs(a);return'rgb('+Math.round(r+(f-r)*p)+','+Math.round(g+(f-g)*p)+','+Math.round(b+(f-b)*p)+')'}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function tile(size,base,specks,extra){const[c,g]=mkC(size,size);if(base){g.fillStyle=base;g.fillRect(0,0,size,size)}
 for(const[col,n,s0,s1,a]of specks){g.fillStyle=col;for(let i=0;i<n;i++){g.globalAlpha=a*Math.random();const s=rnd(s0,s1);g.fillRect(Math.random()*size,Math.random()*size,s,s)}}g.globalAlpha=1;if(extra)extra(g,size);return c}
function pat(c){const p=ctx.createPattern(c,'repeat');try{p.setTransform(new DOMMatrix().scaleSelf(.5,.5))}catch(e){}return p}
const PAT={
 asp:pat(tile(512,'#3a3b42',[['#000',9000,1,3,.45],['#70717a',7000,1,3,.4],['#25262b',90,14,40,.22],['#4a4b53',60,20,50,.15]],(g,s)=>{g.strokeStyle='rgba(12,12,15,.55)';g.lineWidth=1.6;for(let k=0;k<5;k++){let x=rnd(0,s),y=rnd(0,s);g.beginPath();g.moveTo(x,y);for(let n=0;n<6;n++){x+=rnd(-30,30);y+=rnd(-30,30);g.lineTo(x,y)}g.stroke()}
  for(let k=0;k<4;k++){const x=rnd(40,s-40),y=rnd(40,s-40),gr=g.createRadialGradient(x,y,0,x,y,rnd(20,45));gr.addColorStop(0,'rgba(10,10,14,.45)');gr.addColorStop(1,'rgba(10,10,14,0)');g.fillStyle=gr;g.fillRect(x-50,y-50,100,100)}})),
 walk:pat(tile(256,'#a39e94',[['#000',3200,1,2.2,.22],['#fff',2600,1,2.2,.22],['#5a554c',260,2,5,.08]],(g,s)=>{for(let k=0;k<22;k++){g.fillStyle='rgba(0,0,0,'+rnd(.015,.05)+')';g.beginPath();g.ellipse(rnd(0,s),rnd(0,s),rnd(10,40),rnd(6,22),rnd(0,3),0,7);g.fill()}for(let k=0;k<14;k++){g.fillStyle='rgba(255,250,240,'+rnd(.02,.05)+')';g.beginPath();g.ellipse(rnd(0,s),rnd(0,s),rnd(8,30),rnd(5,16),rnd(0,3),0,7);g.fill()}})),
 grass:pat(tile(256,'#4b7c39',[['#3a6a2c',5000,1,4,.7],['#64994a',4000,1,4,.6],['#2f5524',500,3,8,.4],['#86b35e',300,1,3,.5]])),
 dirt:pat(tile(256,'#b5a17c',[['#8e7b58',3000,1,4,.6],['#d4c4a0',2000,1,3,.5]])),
 grav:pat(tile(256,null,[['#000',5000,1,3,.5],['#fff',4000,1,3,.45]])),
 water:pat(tile(256,'#22506d',[['#3d7396',900,2,10,.35],['#163a52',700,2,12,.4]]))};
function radial(stops,size){const[c,g]=mkC(size,size),gr=g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);for(const[o,col]of stops)gr.addColorStop(o,col);g.fillStyle=gr;g.fillRect(0,0,size,size);return c}
const SOFT=radial([[0,'rgba(255,255,255,1)'],[.35,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,0)']],128);
const GC={};function glowS(col){return GC[col]||(GC[col]=radial([[0,col],[.25,col.replace(/[\d.]+\)$/,'.45)')],[1,col.replace(/[\d.]+\)$/,'0)')]],128))}
const CONE=(()=>{const[c,g]=mkC(256,160),gr=g.createRadialGradient(0,80,0,0,80,256);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.beginPath();g.moveTo(0,70);g.lineTo(256,0);g.lineTo(256,160);g.lineTo(0,90);g.closePath();g.fillStyle=gr;g.fill();return c})();
const BLOOD=Array.from({length:6},()=>{const[c,g]=mkC(128,128);g.translate(64,64);const col='#6b0610';g.fillStyle=col;
 for(let i=0;i<16;i++){const a=rnd(0,7),d=rnd(0,16);g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,rnd(6,15),0,7);g.fill()}
 for(let i=0;i<16;i++){const a=rnd(0,7),d=rnd(26,58);g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,rnd(1.5,5),0,7);g.fill()}
 g.strokeStyle=col;g.lineCap='round';for(let i=0;i<5;i++){const a=rnd(0,7),d=rnd(34,60);g.lineWidth=rnd(2,5);g.beginPath();g.moveTo(Math.cos(a)*14,Math.sin(a)*14);g.lineTo(Math.cos(a)*d,Math.sin(a)*d);g.stroke()}
 g.globalCompositeOperation='source-atop';const gr=g.createRadialGradient(0,0,0,0,0,30);gr.addColorStop(0,'rgba(40,0,4,.7)');gr.addColorStop(1,'rgba(40,0,4,0)');g.fillStyle=gr;g.fillRect(-64,-64,128,128);
 g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.arc(-7,-8,6,0,7);g.fill();return c});
const SCORCH=(()=>{const[c,g]=mkC(160,160);g.translate(80,80);const gr=g.createRadialGradient(0,0,0,0,0,70);gr.addColorStop(0,'rgba(8,6,6,.85)');gr.addColorStop(.6,'rgba(15,12,10,.45)');gr.addColorStop(1,'rgba(15,12,10,0)');g.fillStyle=gr;g.fillRect(-80,-80,160,160);
 g.strokeStyle='rgba(8,6,6,.5)';for(let i=0;i<18;i++){const a=rnd(0,7);g.lineWidth=rnd(2,6);g.beginPath();g.moveTo(Math.cos(a)*20,Math.sin(a)*20);g.lineTo(Math.cos(a)*rnd(50,78),Math.sin(a)*rnd(50,78));g.stroke()}return c})();
const TS={};function treeS(r){r=Math.round(r);if(TS[r])return TS[r];const[c,g]=mkC(r*4+8,r*4+8);g.scale(2,2);g.translate(r+2,r+2);
 const blobs=Array.from({length:8},()=>{const a=rnd(0,7),d=rnd(0,r*.45);return[Math.cos(a)*d,Math.sin(a)*d,rnd(r*.45,r*.65)]});
 g.fillStyle='#1f3d19';for(const[x,y,s]of blobs){g.beginPath();g.arc(x,y,s+1.2,0,7);g.fill()}
 for(const[x,y,s]of blobs){const gr=g.createRadialGradient(x-s*.4,y-s*.4,0,x,y,s);gr.addColorStop(0,'#77ad52');gr.addColorStop(.6,'#3f7431');gr.addColorStop(1,'#2a5222');g.fillStyle=gr;g.beginPath();g.arc(x,y,s,0,7);g.fill()}
 return TS[r]=c}
const SC=3,CS={},SHS={};
const VT={sedan:[40,19],compact:[34,17],suv:[43,21],pickup:[46,21],truck:[60,24],taxi:[40,19],bus:[92,26],sport:[41,19],van:[48,22],cop:[41,19]};
const TRAFFIC=[['sedan',38],['compact',18],['suv',18],['pickup',12],['truck',6],['taxi',6],['bus',2]];
function pickType(noBig){let tot=0;const L=TRAFFIC.filter(q=>!noBig||(q[0]!=='bus'&&q[0]!=='truck'));for(const q of L)tot+=q[1];let r=Math.random()*tot;for(const q of L){r-=q[1];if(r<=0)return q[0]}return'sedan'}
function carSpr(c){const ty=c.wreck?'w':c.type||'sedan',key=ty+c.col+c.len+'_'+c.wid;if(CS[key])return CS[key];
 const L=c.len,D=c.wid,pad=6,[cvs,g]=mkC((L+pad*2)*SC,(D+pad*2)*SC);g.scale(SC,SC);g.translate(pad+L/2,pad+D/2);
 const col=c.wreck?'#3a302b':c.col,boxy=ty==='truck'||ty==='bus'||ty==='van'||ty==='suv';
 g.fillStyle='#0d0d0f';const wx=ty==='bus'?[L*.36,-L*.3]:ty==='truck'?[L*.34,-L*.22,-L*.36]:[L*.3,-L*.3];for(const sx of wx)for(const sy of[-1,1]){rrect(g,sx-5,sy*D/2-2.4,10,4.8,1.8);g.fill()}
 const body=(x,y,w,h,r,cc)=>{const bg=g.createLinearGradient(0,y,0,y+h);bg.addColorStop(0,shade(cc,-.45));bg.addColorStop(.18,cc);bg.addColorStop(.5,shade(cc,.22));bg.addColorStop(.82,cc);bg.addColorStop(1,shade(cc,-.45));g.fillStyle=bg;rrect(g,x,y,w,h,r);g.fill();g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=.8;g.stroke()};
 const glass=(x0,x1,w0,w1)=>{const gr=g.createLinearGradient(x0,-D/2,x1,D/2);gr.addColorStop(0,'#2a4258');gr.addColorStop(.45,'#0f1a26');gr.addColorStop(1,'#1d3245');g.fillStyle=gr;g.beginPath();g.moveTo(x0,-w0/2);g.lineTo(x1,-w1/2);g.lineTo(x1,w1/2);g.lineTo(x0,w0/2);g.closePath();g.fill();
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=.8;g.beginPath();g.moveTo(x0+(x1-x0)*.3,-w0*.35);g.lineTo(x0+(x1-x0)*.7,w0*.1);g.stroke()};
 const fitText=(txt,x,y,maxW,size,colr)=>{g.save();g.font=size+'px Bungee,Impact,sans-serif';const w=g.measureText(txt).width;g.translate(x,y);if(w>maxW)g.scale(maxW/w,1);g.fillStyle=colr;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,.3);g.restore()};
 if(c.wreck){body(-L/2,-D/2,L,D,4,col);g.fillStyle='#120e0c';rrect(g,-L/2+6,-D/2+3,L-12,D-6,3);g.fill();g.fillStyle='rgba(255,110,30,.5)';for(let i=0;i<6;i++){g.beginPath();g.arc(rnd(-L/2+4,L/2-4),rnd(-D/2+3,D/2-3),rnd(.8,2),0,7);g.fill()}return CS[key]=cvs}
 if(ty==='truck'){const cab=15;body(L/2-cab,-D/2+1,cab,D-2,3,col);glass(L/2-4,L/2-9,D-6,D-7);g.fillStyle=shade(col,-.1);g.fillRect(L/2-cab+1,-D/2+3,5,D-6);
  body(-L/2,-D/2,L-cab-2,D,2,c.box||'#e8e6e0');g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=.7;for(let x=-L/2+5;x<L/2-cab-2;x+=6){g.beginPath();g.moveTo(x,-D/2+1.5);g.lineTo(x,D/2-1.5);g.stroke()}
  if(c.brand)fitText(c.brand,-cab/2-1,0,L-cab-10,7,c.brandC||'#2a64c4')}
 else if(ty==='bus'){body(-L/2,-D/2,L,D,4,col);g.fillStyle='#1a2633';for(let x=-L/2+8;x<L/2-14;x+=9){g.fillRect(x,-D/2+.6,7,2.2);g.fillRect(x,D/2-2.8,7,2.2)}
  glass(L/2-3,L/2-8,D-3,D-4);g.fillStyle='#cfd3d6';for(const x of[-L*.25,L*.08]){g.fillRect(x-6,-5,12,10);g.fillStyle='#8d9296';g.beginPath();g.arc(x,0,3,0,7);g.fill();g.fillStyle='#cfd3d6'}
  g.fillStyle='#ffd23a';g.fillRect(-L/2+3,-1.2,L-10,.8)}
 else if(ty==='van'){body(-L/2,-D/2,L,D,4,col);g.fillStyle=shade(col,-.05);rrect(g,-L/2+1.5,-D/2+2,L*.7,D-4,2);g.fill();
  g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=.6;for(let x=-L/2+6;x<-L/2+L*.7;x+=5){g.beginPath();g.moveTo(x,-D/2+3);g.lineTo(x,D/2-3);g.stroke()}
  g.fillStyle='#ff6a1a';g.fillRect(-L/2+1.5,-D/2+1,L*.7,2.2);g.fillRect(-L/2+1.5,D/2-3.2,L*.7,2.2);
  fitText('PARCELPAL',-L/2+1.5+L*.35,0,L*.62,6.5,'#ff6a1a');glass(L/2-10,L/2-15,D-4,D-6)}
 else if(ty==='pickup'){body(-L/2,-D/2,L,D,4,col);glass(L*.2,L*.08,D-4,D-6.5);g.fillStyle=shade(col,.1);rrect(g,-L*.04,-(D-6.5)/2,L*.12,D-6.5,2);g.fill();glass(-L*.04,-L*.1,D-6.5,D-5);
  g.fillStyle='#1c1c20';g.fillRect(-L/2+2,-D/2+2.5,L*.38,D-5);g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=.8;for(let y=-D/2+5;y<D/2-3;y+=3){g.beginPath();g.moveTo(-L/2+3,y);g.lineTo(-L/2+L*.38,y);g.stroke()}}
 else{body(-L/2,-D/2,L,D,ty==='suv'?4:ty==='compact'?7:6,col);
  if(ty==='cop'){g.fillStyle='#16161c';rrect(g,L/2-12,-D/2+.5,11.5,D-1,4);g.fill();rrect(g,-L/2+.5,-D/2+.5,7,D-1,4);g.fill()}
  const fw=ty==='compact'?L*.12:ty==='suv'?L*.24:L*.2,rl=ty==='suv'?L*.46:ty==='compact'?L*.32:L*.3,rw=D-7;
  g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.6;g.beginPath();g.moveTo(L/2-2,-D*.18);g.lineTo(fw+2,-D*.22);g.moveTo(L/2-2,D*.18);g.lineTo(fw+2,D*.22);g.stroke();
  glass(fw,fw-6,D-4,rw);const rg=g.createLinearGradient(0,-D/2,0,D/2);rg.addColorStop(0,shade(col,-.2));rg.addColorStop(.5,shade(col,ty==='cop'?0:.12));rg.addColorStop(1,shade(col,-.2));g.fillStyle=rg;rrect(g,fw-6-rl,-rw/2,rl,rw,2);g.fill();
  glass(fw-6-rl,fw-6-rl-5,rw,D-5);g.fillStyle='rgba(10,18,28,.85)';g.fillRect(fw-6-rl,-rw/2-1.3,rl,1.3);g.fillRect(fw-6-rl,rw/2,rl,1.3);
  if(ty==='suv'){g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.8;g.beginPath();g.moveTo(fw-6-rl+2,-rw/2+1.5);g.lineTo(fw-8,-rw/2+1.5);g.moveTo(fw-6-rl+2,rw/2-1.5);g.lineTo(fw-8,rw/2-1.5);g.stroke()}
  if(ty==='taxi'){g.fillStyle='#fff8d8';rrect(g,fw-6-rl/2-4,-3.5,8,7,1.5);g.fill();fitText('TAXI',fw-6-rl/2,0,7,3.4,'#111')}
  if(ty==='sport'){g.fillStyle='rgba(255,255,255,.85)';g.fillRect(-L/2+1,-2.2,L-2,1.4);g.fillRect(-L/2+1,.8,L-2,1.4)}
  if(ty==='cop'){g.fillStyle='#222';g.fillRect(fw-6-rl/2-4,-D/2+3.2,7,D-6.4)}
  g.fillStyle='#111';g.fillRect(fw-3,-D/2-1.4,2.2,1.6);g.fillRect(fw-3,D/2-.2,2.2,1.6)}
 g.fillStyle='#fff7d0';rrect(g,L/2-2.6,-D/2+2,2.4,3.8,1);g.fill();rrect(g,L/2-2.6,D/2-5.8,2.4,3.8,1);g.fill();
 g.fillStyle='#b81616';g.fillRect(-L/2,-D/2+2,1.6,3.6);g.fillRect(-L/2,D/2-5.6,1.6,3.6);
 return CS[key]=cvs}
function carShadow(c){const key=c.len+'x'+c.wid;if(SHS[key])return SHS[key];const pad=10,[cvs,g]=mkC((c.len+pad*2)*2,(c.wid+pad*2)*2);
 g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=12;g.shadowOffsetX=3000;g.fillStyle='#000';rrect(g,pad*2-3000,pad*2,c.len*2,c.wid*2,10);g.fill();cvs._w=c.len+pad*2;cvs._h=c.wid+pad*2;return SHS[key]=cvs}
try{document.fonts&&document.fonts.ready.then(()=>{for(const k in CS)delete CS[k]})}catch(e){}
let lc,lx,VIG,Ls=.5;
function mkLight(){[lc,lx]=mkC(W*Ls,H*Ls);const[v,g]=mkC(W,H),gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.6);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=gr;g.fillRect(0,0,W,H);VIG=v}
mkLight();addEventListener('resize',mkLight);

