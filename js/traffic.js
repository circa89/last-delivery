// Last Delivery: Traffic lights and car driving and collisions
// ---------- traffic
// Signals: every 3- and 4-way junction has one. Map corners and the canal bridges don't.
// One cycle: east-west green, yellow, all red, then north-south green, yellow, all red. Avenues get a longer green.
const YEL=1.8,ALLR=1;
const hasSig=(kx,ky)=>kx>=0&&ky>=0&&kx<=N&&ky<=N&&legs(kx,ky)>=3;
const SIG=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const gH=RWY[j]>=150?9:5.5,gV=RWX[i]>=150?9:5.5,gD=NDIAG[i*(N+1)+j].length?8:0,C=gH+gV+gD+(gD?3:2)*(YEL+ALLR);SIG[i*(N+1)+j]={gH,gV,gD,C,off:(i*3.1+j*1.7)%C}}
const lightOfD=(kx,ky)=>{if(!hasSig(kx,ky))return'g';const S=SIG[kx*(N+1)+ky];if(!S.gD)return'g';const p=(t+S.off)%S.C,v=p-(S.gH+S.gV+2*(YEL+ALLR));return v>=0&&v<S.gD?'g':v>=S.gD&&v<S.gD+YEL?'y':'r'};
const lightOf=(kx,ky,hor)=>{if(!hasSig(kx,ky))return'g';const S=SIG[kx*(N+1)+ky],p=(t+S.off)%S.C;
 if(hor)return p<S.gH?'g':p<S.gH+YEL?'y':'r';const v=p-(S.gH+YEL+ALLR);return v>=0&&v<S.gV?'g':v>=S.gV&&v<S.gV+YEL?'y':'r'};
const sigLeft=(kx,ky,hor)=>{const S=SIG[kx*(N+1)+ky],p=(t+S.off)%S.C;if(hor)return S.gH+YEL-p;const v=p-(S.gH+YEL+ALLR);return S.gV+YEL-v};
// Pull around a parked, abandoned or wrecked car: change lanes on an avenue, or use the oncoming lane on a street when it's clear
function roadLat(c,hor){const kx=cxOf(c.x),ky=cyOf(c.y),w=hor?RWY[ky]:RWX[kx],cen=hor?RY[ky]+w/2:RX[kx]+w/2,inI=c.x-RX[kx]<RWX[kx]&&c.y-RY[ky]<RWY[ky];return{w,cen,inI}}
function passLogic(c,blk,k,ux,uy,hor){const rx=-uy,ry=ux,L=roadLat(c,hor);
 if(blk&&((!blk.drv&&Math.abs(blk.v)<.2)||blk.wreck))c.bt=(c.bt||0)+k/60;else c.bt=0;
 if(c.bt>1.5&&c.lt===undefined&&!c.turn&&!L.inI){const n=nLanes(L.w),lat=(c.x-(hor?0:L.cen))*rx+(c.y-(hor?L.cen:0))*ry,ln=Math.abs(lat)>LW?1:0,tgt=n>1?laneOff(1-ln):-laneOff(0);
  let clear=true;for(const o of cars){if(o===c||o===blk)continue;const dx=o.x-c.x,dy=o.y-c.y,f=dx*ux+dy*uy,sd=(o.x-(hor?0:L.cen))*rx+(o.y-(hor?L.cen:0))*ry;if(f>-30&&f<240&&Math.abs(sd-tgt)<26){clear=false;break}}
  if(clear){c.lt=tgt;c.pass=n>1?null:blk;c.bt=0}}
 if(c.lt!==undefined){const lat=(c.x-(hor?0:L.cen))*rx+(c.y-(hor?L.cen:0))*ry,dl=clamp(c.lt-lat,-.9*k,.9*k);if(!L.inI){c.x+=rx*dl;c.y+=ry*dl}
  if(c.pass){const f=(c.pass.x-c.x)*ux+(c.pass.y-c.y)*uy;if(f<-(c.len+c.pass.len)/2-8||c.pass.gone){c.lt=laneOff(0);c.pass=null}}
  else if(Math.abs(c.lt-lat)<.6)c.lt=undefined}
 else if(!L.inI&&!c.turn){// drift back into the nearest lane after being bumped
  const lat=(c.x-(hor?0:L.cen))*rx+(c.y-(hor?L.cen:0))*ry,tg=nLanes(L.w)>1&&lat>LW?laneOff(1):laneOff(0),dl=clamp(tg-lat,-.35*k,.35*k);if(Math.abs(tg-lat)>.3){c.x+=rx*dl;c.y+=ry*dl}}}
// ---------- driving on the diagonal avenues
const dgVec=c=>{const g=DSEG[c.dg.s];return c.dg.d>0?[g.ux,g.uy]:[-g.ux,-g.uy]},dgEnd=c=>{const g=DSEG[c.dg.s];return c.dg.d>0?g.b:g.a};
// don't block the box: only head onto a diagonal if there's room at its start
function diagRoom(s,d,node){const n=NODE(node[0],node[1]);for(const o of cars){if(!o.dg||o.dg.s!==s||o.dg.d!==d)continue;if(hyp(o.x-n.x,o.y-n.y)<boxExit(node[0],node[1],1,1)+95)return false}return true}
function enterDiag(c,s,d,node){const g=DSEG[s],ux=d>0?g.ux:-g.ux,uy=d>0?g.uy:-g.uy,n=NODE(node[0],node[1]);c.dg={s,d};c.a=Math.atan2(uy,ux);c.x=n.x-uy*laneOff(0);c.y=n.y+ux*laneOff(0);c.turn=null;c.lt=undefined;c.pass=null}
function diagDrive(c,k){let want=c.panic>0?5.2:c.base;if(c.panic>0)c.panic-=k/60;const[ux,uy]=dgVec(c),g=DSEG[c.dg.s],end=dgEnd(c),n=NODE(end[0],end[1]);
 const ox=c.dg.d>0?g.ax:g.bx,oy=c.dg.d>0?g.ay:g.by,rx=-uy,ry=ux,lat=(c.x-ox)*rx+(c.y-oy)*ry;c.x-=rx*(lat-laneOff(0))*.15;c.y-=ry*(lat-laneOff(0))*.15;c.a=Math.atan2(uy,ux);
 if(c.panic<=0){const chk=o=>{const dx=o.x-c.x,dy=o.y-c.y,f=dx*ux+dy*uy,s=Math.abs(-dx*uy+dy*ux);return f>0&&f<c.len/2+(o.len||12)/2+24&&s<c.wid/2+(o.wid||10)/2+2};
  if(!(c.ghost>0))for(const o of cars)if(o!==c&&chk(o)){want=0;break}if(want)for(const p of peds)if(!p.dead&&chk(p)){want=0;break}if(want&&chk(P.car||P))want=0;
  const dist=(n.x-c.x)*ux+(n.y-c.y)*uy,bd=dist-diagStop(end[0],end[1],ux,uy)-c.len/2;
  if(want&&bd>-2&&bd<40&&!(c.stk>4)){let jam=false;for(const o of cars){if(o===c||Math.abs(o.v)>.3)continue;const d2=hyp(o.x-n.x,o.y-n.y);if(d2<Math.max(RWX[end[0]],RWY[end[1]])*.45){jam=true;break}}if(jam)want=Math.min(want,bd<4?0:(bd-4)*.07)}
  if(want&&bd>-2&&bd<60){const s=lightOfD(end[0],end[1]);if(s==='r'||(s==='y'&&bd>c.v*c.v*2+3)){want=Math.min(want,bd<4?0:(bd-4)*.07);c.redW=1}}}
 c.v+=clamp(want-c.v,-.25*k,.08*k);unstick(c,k);
 if((n.x-c.x)*ux+(n.y-c.y)*uy<=2){const i=end[0],j=end[1],opts=[];
  for(const L of NDIAG[i*(N+1)+j])if(L.s!==c.dg.s&&diagRoom(L.s,L.d,end))opts.push({dg:L});
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const live=dx?hLive(j,dx>0?i:i-1):vLive(i,dy>0?j:j-1);if(live&&dx*ux+dy*uy>-.4)opts.push({gr:[dx,dy]})}
  if(!opts.length){c.gone=1;return}const dg=opts.find(q=>q.dg),o=dg&&Math.random()<.65?dg:pick(opts);
  if(o.dg)enterDiag(c,o.dg.s,o.dg.d,end);else{const[dx,dy]=o.gr;c.dg=null;c.a=Math.atan2(dy,dx);c.x=n.x-dy*laneOff(0);c.y=n.y+dx*laneOff(0);c.ik=i*100+j}}}
// deadlock breaker: a car stuck for a while (not at a red light) eases through, and collisions sort out the rest
function unstick(c,k){if(c.ghost>0){c.ghost-=k/60;if(!c.redW&&c.v<.8)c.v=.8;c.redW=0;return}if(c.v<.1&&!c.redW)c.stk=(c.stk||0)+k/60;else c.stk=0;if(c.stk>6){c.stk=0;c.ghost=1.4}c.redW=0}
function npcDrive(c,k){if(c.dg){diagDrive(c,k);return}let want=c.panic>0?5.2:c.base;if(c.panic>0)c.panic-=k/60;
 const ux=Math.cos(c.a),uy=Math.sin(c.a),hor=Math.abs(ux)>Math.abs(uy),dir=hor?Math.sign(ux):Math.sign(uy);
 if(c.panic<=0){const chk=o=>{const dx=o.x-c.x,dy=o.y-c.y,f=dx*ux+dy*uy,s=Math.abs(-dx*uy+dy*ux);return f>0&&f<c.len/2+(o.len||12)/2+24&&s<c.wid/2+(o.wid||10)/2+2};
  let blk=null;if(!(c.ghost>0))for(const o of cars)if(o!==c&&o!==c.pass&&chk(o)){want=0;blk=o;break}
  passLogic(c,blk,k,ux,uy,hor);
  if(want)for(const p of peds)if(!p.dead&&chk(p)){want=0;
   // someone loitering in the road: after a few seconds (and a honk) they step back onto the sidewalk
   if(c.pb===p)c.pbt+=k/60;else{c.pb=p;c.pbt=0}if(c.pbt>3&&!p.cop&&!p.cross&&!p.moving){if(c.pbt<3.1)horn(c.x,c.y);if(c.pbt>4.5){p.beh='walk';p.blk=null;attachRing(p);c.pbt=0}}break}
  if(want&&chk(P.car||P))want=0;
  if(want&&!c.turn){const pos=hor?c.x:c.y,arr=hor?RX:RY,oth=hor?cyOf(c.y):cxOf(c.x),arm=hor?(dir>0?'w':'e'):(dir>0?'n':'s');let bq=-1,bd=1e9;for(let q=0;q<=N;q++){const sb=oth>=0&&oth<=N?armBack(hor?q:oth,hor?oth:q,arm):0,edge=dir>0?arr[q]-27-sb:arr[q]+(hor?RWX:RWY)[q]+27+sb,d=(edge-pos)*dir-c.len/2;if(d>-2&&d<bd){bd=d;bq=q}}
   if(bq>=0&&bd<60){const other=hor?cyOf(c.y):cxOf(c.x),s=lightOf(hor?bq:other,hor?other:bq,hor);if(s==='r'||(s==='y'&&bd>c.v*c.v*2+3)){want=Math.min(want,bd<4?0:(bd-4)*.07);c.redW=1}}}}
 c.v+=clamp(want-c.v,-.25*k,.08*k);unstick(c,k);
 const kx=cxOf(c.x),ky=cyOf(c.y);
 if(c.x-RX[kx]<RWX[kx]&&c.y-RY[ky]<RWY[ky]&&kx<=N&&ky<=N){const key=kx*100+ky;if(c.ik!==key){c.ik=key;const r=Math.random(),d=[hor?dir:0,hor?0:dir],rt=[-d[1],d[0]];let ch=null;
   // Which lane am I in? Outer lane may turn right, inner lane may turn left, both may go straight
   const myW=hor?RWY[ky]:RWX[kx],myC=hor?RY[ky]+myW/2:RX[kx]+myW/2,lat=Math.abs((hor?c.y:c.x)-myC),ln=nLanes(myW)>1&&lat>LW?1:0,outer=ln===nLanes(myW)-1,inner=ln===0;
   const xW=hor?RWX[kx]:RWY[ky],xn=nLanes(xW),R1={d2:rt,tg:-laneOff(xn-1)},L1={d2:[-rt[0],-rt[1]],tg:laneOff(0)};
   const ok=dd=>dd[0]?hLive(ky,dd[0]>0?kx:kx-1):vLive(kx,dd[1]>0?ky:ky-1);
   if(!ok(d)){const c2=[R1,L1].filter(o=>ok(o.d2));if(c2.length)ch=pick(c2);else c.gone=1}else if(outer&&r<.22&&ok(R1.d2))ch=R1;else if(inner&&r>.78&&ok(L1.d2))ch=L1;
   if(!ch&&r>.4&&r<.72){const dl=NDIAG[kx*(N+1)+ky].filter(L=>{const g=DSEG[L.s],vx=L.d>0?g.ux:-g.ux,vy=L.d>0?g.uy:-g.uy;return vx*d[0]+vy*d[1]>-.3&&diagRoom(L.s,L.d,[kx,ky])});if(dl.length){const L=pick(dl);ch={diag:L,node:[kx,ky],tg:0,d2:d}}}
   if(ch){ch.d=d;ch.cx=RX[kx]+RWX[kx]/2;ch.cy=RY[ky]+RWY[ky]/2;c.turn=ch}}}
 if(c.turn){const T=c.turn,along=(c.x-T.cx)*T.d[0]+(c.y-T.cy)*T.d[1];if(T.diag&&along>=0){if(diagRoom(T.diag.s,T.diag.d,T.node)){enterDiag(c,T.diag.s,T.diag.d,T.node);return}c.turn=null}if(along>=T.tg){const pd=(c.x-T.cx)*T.d2[0]+(c.y-T.cy)*T.d2[1];c.x=T.cx+T.d[0]*T.tg+T.d2[0]*pd;c.y=T.cy+T.d[1]*T.tg+T.d2[1]*pd;c.a=Math.atan2(T.d2[1],T.d2[0]);c.turn=null;c.lt=undefined;c.pass=null}}
 if((c.x<40||c.y<40||c.x>WS-40||c.y>WS-40)&&hyp(c.x-P.x,c.y-P.y)>500)c.gone=1}
function playerDrive(c,k){const mxv=({van:5.6,cop:7.3,sport:7.9,truck:4.8,bus:4.4,compact:6.2,suv:6.4,pickup:6.3,taxi:6.6}[c.type]||6.6)*(PERK()==='driver'?1.07:1)*(fx_on('rush')?1.12:1),m=hyp(inp.jx,inp.jy),hand=PERK()==='driver'?1.2:1;
 if(m>.15){const ta=Math.atan2(inp.jy,inp.jx),d=ad(c.a,ta);
  if(Math.abs(d)>2.4)c.v=Math.max(c.v-.3*k,-2.6);
  else{const tr=.075*hand*clamp(Math.abs(c.v)/2.5,.4,1)*k;c.a+=clamp(d,-tr,tr);c.v+=clamp(mxv*m-c.v,-.15*k,.17*k);
   if(Math.abs(d)>.5&&c.v>4.5&&dec.length<260){for(const s of[-1,1])dec.push({x:c.x-Math.cos(c.a)*15-Math.sin(c.a)*8*s,y:c.y-Math.sin(c.a)*15+Math.cos(c.a)*8*s,t:'k'});if(Math.random()<.3)burst(c.x-Math.cos(c.a)*18,c.y-Math.sin(c.a)*18,1,'#bbb',.6,.6,4)}}}
 else c.v*=Math.pow(.97,k)}
function copDrive(c,k,dt){const st=stars();if(st===0){npcDrive(c,k);return}
 const tg=P.seen?(P.car||P):P.lastSeen;if(!tg||(!P.seen&&hyp(tg.x-c.x,tg.y-c.y)<90)){npcDrive(c,k);return}
 const dx=tg.x-c.x,dy=tg.y-c.y,d=hyp(dx,dy),dd=ad(c.a,Math.atan2(dy,dx));
 if(c.rev>0){c.rev-=dt;c.v=Math.max(c.v-.3*k,-2.5);c.a-=clamp(dd,-.04,.04)*k;return}
 const tr=.07*clamp(Math.abs(c.v)/2.5,.4,1)*k;c.a+=clamp(dd,-tr,tr);
 let want=(4.9+st*.3)*(Math.abs(dd)>1.2?.5:1);
 if(P.seen&&!P.car&&d<150){want=0;if(!c.drop){c.drop=1;for(const s of[1,-1]){const q={x:c.x-Math.sin(c.a)*26*s,y:c.y+Math.cos(c.a)*26*s};solid(q,8);peds.push(mkCop(q.x,q.y,{alert:1,say:s>0?'Police! Hands up!':null,sayT:2}))}}}
 c.v+=clamp(want-c.v,-.3*k,.16*k);
 if(Math.abs(c.v)<.4&&want>0){c.stuck+=dt;if(c.stuck>1.2){c.stuck=0;c.rev=.9}}else c.stuck=0}
function cornersOf(c){const ca=Math.cos(c.a),sa=Math.sin(c.a),hl=c.len/2,hw=c.wid/2;return[[c.x+ca*hl-sa*hw,c.y+sa*hl+ca*hw],[c.x+ca*hl+sa*hw,c.y+sa*hl-ca*hw],[c.x-ca*hl+sa*hw,c.y-sa*hl-ca*hw],[c.x-ca*hl-sa*hw,c.y-sa*hl+ca*hw]]}
function satCars(a,b){const A=cornersOf(a),B=cornersOf(b);let best=1e9,bx=0,by=0;for(const ang of[a.a,a.a+Math.PI/2,b.a,b.a+Math.PI/2]){const ax=Math.cos(ang),ay=Math.sin(ang);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
  for(const p of A){const d=p[0]*ax+p[1]*ay;if(d<a0)a0=d;if(d>a1)a1=d}for(const p of B){const d=p[0]*ax+p[1]*ay;if(d<b0)b0=d;if(d>b1)b1=d}const o=Math.min(a1,b1)-Math.max(a0,b0);if(o<=0)return null;if(o<best){best=o;bx=ax;by=ay}}
 if((b.x-a.x)*bx+(b.y-a.y)*by<0){bx=-bx;by=-by}return[bx*best,by*best]}
function inCar(c,x,y,r){const dx=x-c.x,dy=y-c.y,ca=Math.cos(c.a),sa=Math.sin(c.a),lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca,ox=c.len/2+r-Math.abs(lx),oy=c.wid/2+r-Math.abs(ly);if(ox<=0||oy<=0)return null;return ox<oy?[ca*Math.sign(lx||1)*ox,sa*Math.sign(lx||1)*ox]:[-sa*Math.sign(ly||1)*oy,ca*Math.sign(ly||1)*oy]}
function carWall(c){const r=c.wid/2,n=Math.max(2,Math.ceil(c.len/r/1.5)),ca=Math.cos(c.a),sa=Math.sin(c.a);let hit=0;for(let i=0;i<n;i++){const off=-c.len/2+r+(c.len-2*r)*i/(n-1),o={x:c.x+ca*off,y:c.y+sa*off},ox=o.x,oy=o.y;if(solid(o,r*.95)){hit=1;c.x+=o.x-ox;c.y+=o.y-oy}}return hit}
const massOf=c=>c.len*c.wid*(c.drv?1:1.6);
function updCars(k,dt){
 for(const c of cars){
  if(c.wreck){c.wt-=dt;c.v*=Math.pow(.9,k);if(Math.random()<.3)burst(c.x+rnd(-10,10),c.y+rnd(-6,6),1,Math.random()<.5?'#ff7a1a':'#555',1,.9,6)}
  else if(c.drv==='p')playerDrive(c,k);
  else if(c.drv==='npc')npcDrive(c,k);
  else if(c.drv==='cop')copDrive(c,k,dt);
  else c.v*=Math.pow(.96,k);
  if(!c.wreck&&c.hp<35&&Math.random()<.25)burst(c.x+Math.cos(c.a)*18,c.y+Math.sin(c.a)*18,1,'#666',.8,1,6);
  c.brk=!c.wreck&&c.drv&&(c.v<(c.pv||0)-.03||(c.drv==='npc'&&c.v<.5));c.pv=c.v;
  c.va=c.va===undefined?c.a:c.va+ad(c.va,c.a)*Math.min(1,(c.drv==='p'?.5:.16)*k);
  c.x+=Math.cos(c.a)*c.v*k;c.y+=Math.sin(c.a)*c.v*k;
  if(carWall(c)){const sp=Math.abs(c.v);if(sp>3.5){hurtCar(c,sp*2.2,false);snd('hit',c.x,c.y);if(c.drv==='p'){shake=Math.max(shake,sp);vib(30)}}c.v*=-.25}
  if(Math.abs(c.v)>1.6)for(const p of peds){if(p.dead)continue;if(inCar(c,p.x,p.y,5)){killPed(p,c.drv==='p','car',Math.cos(c.a)*c.v*6,Math.sin(c.a)*c.v*6);c.v*=.85;if(c.drv==='p')shake=Math.max(shake,4)}}
 }
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];if((!a.drv||a.drv==='block')&&(!b.drv||b.drv==='block')&&Math.abs(a.v)<.3&&Math.abs(b.v)<.3)continue;
  const rr=(a.len+b.len)/2;if(Math.abs(b.x-a.x)>rr||Math.abs(b.y-a.y)>rr)continue;const m=satCars(a,b);if(!m)continue;
  const ma=massOf(a),mb=massOf(b),fa=mb/(ma+mb),fb=ma/(ma+mb);a.x-=m[0]*fa;a.y-=m[1]*fa;b.x+=m[0]*fb;b.y+=m[1]*fb;
  const rel=Math.abs(a.v-b.v*Math.cos(b.a-a.a));
  if(rel>2.5){const ap=a.drv==='p',bp=b.drv==='p';hurtCar(a,rel*2.5*fa*2,bp);hurtCar(b,rel*2.5*fb*2,ap);if(ap||bp){shake=Math.max(shake,rel*1.2);vib(40)}snd('hit',a.x,a.y);if((a.cop&&bp)||(b.cop&&ap))crimeNow(.5)}
  a.v*=.6+.3*(1-fa);b.v*=.6+.3*(1-fb)}
 if(!P.car)for(const c of cars){const m=inCar(c,P.x,P.y,7);if(m){const sp=Math.abs(c.v);if(!c.wreck&&sp>2&&P.hurtT<=0){hurt(sp*2.2);P.hurtT=.6;blood(P.x,P.y,0)}P.x+=m[0];P.y+=m[1];solid(P,9)}}
}

