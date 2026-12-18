// Last Delivery: Materials and grime. Rough areas look rough, downtown looks polished.
// ---------- which buildings sit in rough or polished blocks
const blockOfB=b=>blockAt(cxOf(b.x+b.w/2),cyOf(b.y+b.h/2));
for(const b of blds){if(b.water)continue;const bl=blockOfB(b);if(!bl)continue;const R=srand(b.seed|0);b._grit=sketchy(bl);b._down=bl.type==='down';
 if(b.house||b.cont||b.ware||b.bleach||b.frame||b.gasStore||b.mall||b.shop&&!b._grit)continue;
 if(b._down)b.wall=['#5d6f80','#6a7a86','#4d5f70','#7d868f','#8a9098'][Math.floor(R()*5)];
 else if(b._grit)b.wall=['#8a4a38','#7a3f30','#94503c','#6b4a3a','#7d7468','#86574a'][Math.floor(R()*6)]}
// ---------- roofs, cached per building
function roofCanvas(b){if(b._roof)return b._roof;const S=1.5,w=Math.max(4,Math.ceil(b.w)),h=Math.max(4,Math.ceil(b.h)),[c,g]=mkC(w*S,h*S);g.scale(S,S);const R=srand((b.seed|0)+11),rr=(a,z)=>a+R()*(z-a);
 const mat=b._down&&R()<.6?'membrane':'tar';
 if(mat==='membrane'){g.fillStyle='#cfd0cc';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,120,115,.35)';g.lineWidth=.8;g.beginPath();for(let x=14;x<w;x+=16){g.moveTo(x,0);g.lineTo(x,h)}g.stroke();
  for(let k=0;k<3;k++){const x=rr(0,w),y=rr(0,h),r=rr(8,22),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(90,90,85,.18)');gr.addColorStop(1,'rgba(90,90,85,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}}
 else{g.fillStyle=b.col;g.fillRect(0,0,w,h);g.globalAlpha=.45;g.fillStyle=PAT.grav;g.fillRect(0,0,w,h);g.globalAlpha=1}
 if(b._grit){// ponding stains, patched seams, tar cracks, moss and junk
  for(let k=0;k<Math.max(2,w*h/1800);k++){const x=rr(0,w),y=rr(0,h),r=rr(6,20),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(20,18,14,.35)');gr.addColorStop(.7,'rgba(20,18,14,.12)');gr.addColorStop(1,'rgba(20,18,14,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  for(let k=0;k<Math.max(1,w*h/4000);k++){const pw=rr(10,26),ph=rr(8,18),x=rr(2,w-pw-2),y=rr(2,h-ph-2);g.fillStyle='rgba(30,30,32,.55)';g.fillRect(x,y,pw,ph);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=.8;g.strokeRect(x,y,pw,ph)}
  g.strokeStyle='rgba(12,12,12,.5)';g.lineWidth=.9;for(let k=0;k<3;k++){let x=rr(0,w),y=rr(0,h);g.beginPath();g.moveTo(x,y);for(let s=0;s<4;s++){x+=rr(-12,12);y+=rr(-12,12);g.lineTo(x,y)}g.stroke()}
  g.fillStyle='rgba(70,95,45,.45)';for(let k=0;k<6;k++){const x=R()<.5?rr(1,7):rr(w-7,w-1),y=rr(0,h);g.beginPath();g.arc(x,y,rr(1.5,4),0,7);g.fill()}
  if(R()<.4){const x=rr(6,w-20),y=rr(6,h-14);g.fillStyle='#2b2b2e';g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(x,y,2,0,7);g.fill()}}
 return b._roof=c}
// a blue tarp on a beat-up house roof
function tarp(b,w,h){const R=srand((b.seed|0)+5),x=w*(.15+R()*.4),y=h*(.15+R()*.4),tw=w*.32,th=h*.32;ctx.fillStyle='#2f6fd1';ctx.fillRect(x,y,tw,th);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x,y,tw,2);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+tw,y+th);ctx.moveTo(x+tw,y);ctx.lineTo(x,y+th);ctx.stroke();ctx.fillStyle='#ddd';for(const[a,c2]of[[x,y],[x+tw,y],[x,y+th],[x+tw,y+th]])ctx.fillRect(a-1,c2-1,2,2)}
// graffiti on the street-facing wall
const TAGS=['ZEK','SLYM','VEXX','R U S T','404','MOB','KRAY','DOPE','ASHBY','NOPE','SK8','LOOT'];
function tagWall(b,D,C,d,c){const R=srand((b.seed|0)+29);if(R()<.3)return;const wh=D[1]-d[1];if(wh<12)return;const n=1+(R()<.4?1:0);
 for(let k=0;k<n;k++){const u=.15+R()*.6,x=D[0]+(C[0]-D[0])*u,y=D[1]-wh*(.18+R()*.18),txt=TAGS[Math.floor(R()*TAGS.length)],sz=Math.min(13,wh*.32)+R()*3,col=['#ff4fa3','#36e0ff','#ffe03a','#7dff6a','#ff7a2a','#f2f2f2'][Math.floor(R()*6)];
  ctx.save();ctx.translate(x,y);ctx.rotate((R()-.5)*.18);ctx.font=sz+'px Bungee,Impact,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=2.4;ctx.strokeStyle='rgba(15,10,20,.85)';ctx.strokeText(txt,0,0);ctx.fillStyle=col;ctx.fillText(txt,0,0);ctx.restore()}}
// ---------- street-level grime: trash, oil, cracks, weeds, potholes, puddles, junk
const DECALS=[];{const R=srand(7331),rr=(a,z)=>a+R()*(z-a);
 const put=(k,x,y,o)=>{if(inB(x,y)||inDiag(x,y,4))return;DECALS.push(Object.assign({k,x,y,r:R()*7,s:rr(.8,1.25)},o||{}))};
 for(const bl of blocks){if(bl.type==='shore')continue;const grit=sketchy(bl),n=Math.round(bl.w*bl.h/(grit?5200:26000));
  for(let k=0;k<n;k++){const x=bl.x+rr(6,bl.w-6),y=bl.y+rr(6,bl.h-6),q=R();
   if(!grit){put(q<.6?'litter':'crack',x,y);continue}
   put(q<.22?'trash':q<.38?'litter':q<.52?'oil':q<.66?'crack':q<.78?'weed':q<.84?'tire':q<.88?'cart':q<.94?'box':'puddle',x,y)}
  if(grit){// potholes and patches on the streets around rough blocks
   for(let k=0;k<3;k++){const sd=Math.floor(R()*4),x=sd<2?bl.x+rr(30,bl.w-30):sd===2?bl.x-rr(14,30):bl.x+bl.w+rr(14,30),y=sd<2?(sd===0?bl.y-rr(14,30):bl.y+bl.h+rr(14,30)):bl.y+rr(30,bl.h-30);if(onRoad(x,y)&&!canal.some(w=>x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h))put(R()<.5?'pothole':'patch',x,y)}}}
 for(const a of alleys)for(let k=0;k<Math.round((a.w*a.h)/2600);k++){const x=a.x+rr(4,a.w-4),y=a.y+rr(4,a.h-4),q=R();put(q<.4?'trash':q<.7?'litter':q<.85?'oil':'puddle',x,y)}}
function drawDecals(vis){const wet=rain>.3;
 for(const d of DECALS){if(!vis(d.x,d.y))continue;const x=d.x,y=d.y,s=d.s;
  switch(d.k){
   case'litter':ctx.fillStyle='rgba(235,230,215,.75)';ctx.fillRect(x,y,3*s,2*s);ctx.fillStyle='rgba(200,60,50,.7)';ctx.fillRect(x+6*s,y+3*s,2.5*s,2.5*s);ctx.fillStyle='rgba(240,240,240,.6)';ctx.fillRect(x-5*s,y+4*s,2*s,3*s);break;
   case'trash':ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x+2,y+3,9*s,6*s,d.r,0,7);ctx.fill();ctx.fillStyle='#1d241d';ctx.beginPath();ctx.ellipse(x,y,8*s,6*s,d.r,0,7);ctx.fill();ctx.fillStyle='#2a332a';ctx.beginPath();ctx.ellipse(x+7*s,y-3*s,6*s,5*s,d.r,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.12)';ctx.beginPath();ctx.arc(x-2*s,y-2*s,2*s,0,7);ctx.fill();break;
   case'oil':{const r=12*s,gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(10,10,12,.45)');gr.addColorStop(1,'rgba(10,10,12,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(x,y,r,r*.7,d.r,0,7);ctx.fill();break}
   case'crack':ctx.strokeStyle='rgba(25,22,18,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(d.r)*10*s,y+Math.sin(d.r)*10*s);ctx.lineTo(x+Math.cos(d.r+.6)*18*s,y+Math.sin(d.r+.6)*18*s);ctx.moveTo(x+Math.cos(d.r)*10*s,y+Math.sin(d.r)*10*s);ctx.lineTo(x+Math.cos(d.r-.7)*16*s,y+Math.sin(d.r-.7)*16*s);ctx.stroke();break;
   case'weed':ctx.strokeStyle='#5b7f35';ctx.lineWidth=1.2;ctx.beginPath();for(let k=0;k<6;k++){const a=d.r+k*1.05;ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*5*s,y+Math.sin(a)*5*s)}ctx.stroke();break;
   case'tire':ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(x+2,y+3,8*s,0,7);ctx.fill();ctx.fillStyle='#1c1c1e';ctx.beginPath();ctx.arc(x,y,8*s,0,7);ctx.fill();ctx.fillStyle='#3a3a3e';ctx.beginPath();ctx.arc(x,y,3.6*s,0,7);ctx.fill();break;
   case'cart':ctx.save();ctx.translate(x,y);ctx.rotate(d.r);ctx.strokeStyle='#9aa0a8';ctx.lineWidth=1;ctx.strokeRect(-8,-5,16,10);ctx.beginPath();for(let k=-4;k<8;k+=4){ctx.moveTo(k,-5);ctx.lineTo(k,5)}ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.moveTo(8,-6);ctx.lineTo(12,-6);ctx.stroke();ctx.restore();break;
   case'box':ctx.save();ctx.translate(x,y);ctx.rotate(d.r);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-6,-4,14,12);ctx.fillStyle='#a8865a';ctx.fillRect(-7,-6,14,11);ctx.strokeStyle='rgba(60,40,20,.5)';ctx.lineWidth=.7;ctx.strokeRect(-7,-6,14,11);ctx.beginPath();ctx.moveTo(-7,-1);ctx.lineTo(7,-1);ctx.stroke();ctx.restore();break;
   case'pothole':ctx.fillStyle='#1a1a1e';ctx.beginPath();ctx.ellipse(x,y,9*s,6*s,d.r,0,7);ctx.fill();ctx.strokeStyle='rgba(120,120,125,.35)';ctx.lineWidth=1;ctx.stroke();if(wet){ctx.fillStyle='rgba(120,150,180,.35)';ctx.beginPath();ctx.ellipse(x,y,7*s,4.5*s,d.r,0,7);ctx.fill()}break;
   case'patch':ctx.save();ctx.translate(x,y);ctx.rotate(Math.round(d.r/1.57)*1.57);ctx.fillStyle='rgba(20,20,24,.2)';ctx.fillRect(-14*s,-9*s,28*s,18*s);ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=.8;ctx.strokeRect(-14*s,-9*s,28*s,18*s);ctx.restore();break;
   case'puddle':ctx.fillStyle=wet?'rgba(120,150,185,.45)':'rgba(70,90,110,.3)';ctx.beginPath();ctx.ellipse(x,y,14*s,8*s,d.r,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.ellipse(x-4*s,y-2*s,5*s,1.6*s,d.r,0,7);ctx.fill();break}}}
// dirtier sidewalks in rough blocks
function gritWalk(bl){if(!sketchy(bl)||bl.type==='shore')return;ctx.fillStyle='rgba(45,35,25,.14)';ctx.fillRect(bl.x,bl.y,bl.w,bl.h);ctx.fillStyle='rgba(30,25,20,.07)';const R=srand(bl.i*31+bl.j*7);for(let k=0;k<8;k++){const x=bl.x+R()*bl.w,y=bl.y+R()*bl.h,a=R()*3;ctx.beginPath();for(let q=0;q<7;q++){const an=a+q*.9,rr=5+R()*9;ctx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr*.7)}ctx.closePath();ctx.fill()}}
