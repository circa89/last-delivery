// Last Delivery: Pedestrians, police and the helicopter
// ---------- sidewalks
const blockAt=(i,j)=>i>=0&&j>=0&&i<N&&j<N?blocks[i*N+j]:null;
function ringPos(bl,s,o){const w=bl.w,h=bl.h,P2=2*(w+h);s=((s%P2)+P2)%P2;if(s<w)return[bl.x+s,bl.y+o];if(s<w+h)return[bl.x+w-o,bl.y+s-w];if(s<2*w+h)return[bl.x+w-(s-w-h),bl.y+h-o];return[bl.x+o,bl.y+h-(s-2*w-h)]}
const edgeOf=(bl,s)=>{const w=bl.w,h=bl.h,P2=2*(w+h);s=((s%P2)+P2)%P2;return s<w?0:s<w+h?1:s<2*w+h?2:3};
const vtx=(bl,c)=>[0,bl.w,bl.w+bl.h,2*bl.w+bl.h][c];
function attachRing(p){let best=null,bd=1e9;const i0=cxOf(p.x),j0=cyOf(p.y);for(let i=i0-1;i<=i0;i++)for(let j=j0-1;j<=j0;j++){const bl=blockAt(i,j);if(!bl)continue;
  const cx=clamp(p.x,bl.x,bl.x+bl.w),cy=clamp(p.y,bl.y,bl.y+bl.h),d=hyp(p.x-cx,p.y-cy);if(d<bd){bd=d;best=bl}}
 if(!best)return false;const bl=best,lx=clamp(p.x-bl.x,0,bl.w),ly=clamp(p.y-bl.y,0,bl.h),e=[ly,bl.w-lx,bl.h-ly,lx],m=Math.min(...e),k=e.indexOf(m);
 p.blk=bl;p.o=p.o||rnd(13,SW-8);p.dir=p.dir||pick([1,-1]);p.s=k===0?lx:k===1?bl.w+ly:k===2?bl.w+bl.h+(bl.w-lx):2*bl.w+bl.h+(bl.h-ly);p.ret=1;return true}
const XOPT=[[[0,-1,3,'ns',0],[-1,0,1,'ew',0]],[[0,-1,2,'ns',0],[1,0,0,'ew',1]],[[0,1,1,'ns',1],[1,0,3,'ew',1]],[[0,1,0,'ns',1],[-1,0,2,'ew',0]]];
const INT=[[0,0],[1,0],[1,1],[0,1]];
function canCross(bl,c,o){const kx=bl.i+INT[c][0],ky=bl.j+INT[c][1];if(o[3]==='ns'){const road=bl.j+(o[1]>0?1:0);if(!hLive(road,bl.i))return null;return lightOf(kx,ky,true)==='r'}if(!vLive(bl.i+(o[0]>0?1:0),bl.j))return null;return lightOf(kx,ky,false)==='r'}
function walkRing(p,dt,k,sp){p.moving=1;
 if(p.cross){const c=p.cross,dx=c.tx-p.x,dy=c.ty-p.y,d=hyp(dx,dy),st=sp*1.15*k;if(d<=st){p.x=c.tx;p.y=c.ty;p.blk=c.bl;p.s=c.s;p.cross=null}else{p.x+=dx/d*st;p.y+=dy/d*st;p.a=Math.atan2(dy,dx)}return}
 if(!p.blk&&!attachRing(p)){p.moving=0;return}
 const bl=p.blk;
 if(p.ret){const[tx,ty]=ringPos(bl,p.s,p.o),dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy);if(d<2){p.ret=0}else{const st=Math.min(d,sp*k);p.x+=dx/d*st;p.y+=dy/d*st;p.a=Math.atan2(dy,dx)}return}
 if(p.wait){p.wait.t+=dt;p.moving=0;const ok=canCross(bl,p.wait.c,p.wait.o);if(ok){startCross(p,bl,p.wait.c,p.wait.o);p.wait=null}else if(p.wait.t>9||ok===null)p.wait=null;return}
 const e0=edgeOf(bl,p.s);p.s+=p.dir*sp*k;const e1=edgeOf(bl,p.s);
 if(e0!==e1){const c=p.dir>0?e1:e0;if(Math.random()<.4){const opts=XOPT[c].filter(o=>blockAt(bl.i+o[0],bl.j+o[1])&&(o[3]==='ns'?hLive(bl.j+(o[1]>0?1:0),bl.i):vLive(bl.i+(o[0]>0?1:0),bl.j))&&hasSig(bl.i+INT[c][0],bl.j+INT[c][1]));if(opts.length){const o=pick(opts);p.s=vtx(bl,c)+(p.dir>0?.01:-.01);const ok=canCross(bl,c,o);if(ok)startCross(p,bl,c,o);else p.wait={c,o,t:0};const[x,y]=ringPos(bl,p.s,p.o);p.x=x;p.y=y;return}}}
 const[x,y]=ringPos(bl,p.s,p.o);if(x!==p.x||y!==p.y)p.a=Math.atan2(y-p.y,x-p.x);p.x=x;p.y=y}
function startCross(p,bl,c,o){const b2=blockAt(bl.i+o[0],bl.j+o[1]);if(!b2)return;const s2=vtx(b2,o[2]),[tx,ty]=ringPos(b2,s2,p.o);p.cross={tx,ty,bl:b2,s:s2}}
// ---------- people
const CHAT=['Nice night out.','Did you see the game?','My rent went up again.','Ugh, my feet hurt.','Is that guy okay?','I need a coffee.','Traffic is insane today.','Call me back, okay?','Where did I park?','Love this weather.','Did you hear that?','I swear I locked it.','New phone, who dis?','Running late again.','My package never came.'];
const PHONE=['No, YOU hang up.','Can you hear me now?','Uh huh. Uh huh. Yeah.','I told her already!'];
const PANIC=['Help!','He has a gun!','Run!','Call 911!','Oh my god!','Somebody help!'];
const COPL=['Police! Freeze!','Drop the weapon!','Suspect on foot!','Get on the ground!','Stop right there!'];
function sightR(){let r=(P.car?470:390)*DIFF[di].sight;const pk=PERK();if(pk==='incog')r*=.62;if(pk==='hide')r*=.88;if(fx_on('trip'))r*=.6;if(isNight())r*=.7;return r}
function updPeds(k,dt){const st=stars(),tg=P.car||P,SR=sightR();let seen=false;
 for(const p of peds){if(p.dead)continue;if(p.sayT>0){p.sayT-=dt;if(p.sayT<=0)p.say=null}let sp=0;
  if(p.callT>0){p.callT-=dt;if(p.callT<=0){p.phone=0;crimeNow(p.callH||1);p.callH=0;radio('Dispatch: 911 call, suspect '+describe()+'. Units responding.')}}
  if(p.cop||p.foe){const d0=hyp(tg.x-p.x,tg.y-p.y),sees=!P.hid&&d0<SR*(p.foe?.85:1);
   if(p.cop&&P.hid&&P.hideSeen&&st>0&&d0<24){P.hid=0;P.still=0;P.hideSeen=0;p.alert=1;p.say='Got you! Come on out!';p.sayT=2;toast('They found your hiding spot!')}
   if(p.cop){if(st===0)p.alert=0;else if(sees){if(!p.alert&&Math.random()<.5){p.say=pick(COPL);p.sayT=2}p.alert=1;seen=true}else if(P.hid&&d0>45)p.alert=0;else if(d0>SR*1.3)p.alert=0}
   else if(sees&&(p.alert||d0<260))p.alert=1;
   if(p.alert){const dx=tg.x-p.x,dy=tg.y-p.y,d=hyp(dx,dy);p.a=Math.atan2(dy,dx);
    const arrest=p.cop&&st===1&&!P.car&&t-(P.lastShot||-99)>4;
    if(arrest){sp=d>14?2:0;if(d<18){P.arT=(P.arT||0)+dt;if(!p.say){p.say='You\'re under arrest!';p.sayT=2}if(P.arT>1.3&&mode==='play'){busted();return}}}
    else{if(d>160)sp=1.8;else if(d<90)sp=-1;
     p.cd-=dt;if(d<340&&p.cd<=0&&mode==='play'){p.cd=(p.boss?rnd(.7,1):rnd(.8,1.4))-st*.06;const n=p.boss?4:1;for(let q=0;q<n;q++){const aa=p.a+rnd(-.14,.14)*(p.boss?2:1),bx=p.x+Math.cos(aa)*12,by=p.y+Math.sin(aa)*12;
      bul.push({x:bx,y:by,vx:Math.cos(aa)*11,vy:Math.sin(aa)*11,l:p.boss?.5:1,dmg:p.boss?6:7,own:'c'});burst(bx,by,3,'#ffe28a',1.5,.1,2.5)}snd(p.boss?'shotgun':'pistol',p.x,p.y)}}}
   else if(p.cop&&st>0&&P.lastSeen){const dx=P.lastSeen.x-p.x,dy=P.lastSeen.y-p.y,d=hyp(dx,dy);if(d>40){p.a=Math.atan2(dy,dx);sp=1.4}else{p.tm-=dt;if(p.tm<=0){p.tm=rnd(1,3);p.a=rnd(0,7)}sp=.9}}
   else{walkRing(p,dt,k,.7)}}
  else if(p.panic>0){p.panic-=dt;p.blk=null;p.cross=null;p.wait=null;const ta=Math.atan2(p.y-P.y,p.x-P.x);p.a+=ad(p.a,ta)*Math.min(.2*k,1);sp=2.6}
  else if(p.beh==='go'){const dx=p.tx-p.x,dy=p.ty-p.y,dd=hyp(dx,dy);if(dd>6){p.a=Math.atan2(dy,dx);sp=.85}else{sp=0;p.arr=(p.arr||0)+dt;if(p.arr>2.2&&p.onArr){const f=p.onArr;p.onArr=null;f(p)}}}
  else if(p.beh==='idle'||p.beh==='phone'||p.beh==='group'){if(p.beh==='group'&&p.gx!==undefined)p.a=Math.atan2(p.gy-p.y,p.gx-p.x);sp=0}
  else walkRing(p,dt,k,p.beh==='jog'?1.6:.75)
  p.spd=Math.abs(sp);p.wob+=dt*(sp?3+p.spd*4.6:2);if(sp){p.x+=Math.cos(p.a)*sp*k;p.y+=Math.sin(p.a)*sp*k;p.moving=1}else if(!(p.blk||p.cross))p.moving=0;
  if(!p.blk&&!p.cross&&solid(p,8)&&!((p.cop||p.foe)&&p.alert))p.a+=Math.PI/2*pick([1,-1])}
 if(heli&&!P.hid&&hyp(heli.x-tg.x,heli.y-tg.y)<72&&st>0){seen=true;for(const p of peds)if(p.cop&&hyp(p.x-tg.x,p.y-tg.y)<700)p.alert=1}
 if(cars.some(c=>c.drv==='cop'&&!P.hid&&hyp(c.x-tg.x,c.y-tg.y)<SR*.8))seen=true;
 const was=P.seen;P.seen=seen&&st>0;if(P.seen){P.lastSeen={x:tg.x,y:tg.y};P.unseenT=0}else P.unseenT=(P.unseenT||0)+dt;
 if(was&&!P.seen&&st>0)radio('Dispatch: suspect lost. All units search the area.');
 if(!P.seen||st!==1)P.arT=0}
function describe(){const f=P.fit>=0?FITS[P.fit][0].toLowerCase():'navy work jacket';return P.car?'driving a '+(P.car.cop?'stolen police cruiser':P.car.van?'Parcelpal van':'car'):'wearing a '+f}
let chatT=2;
function chatter(dt){chatT-=dt;if(chatT>0)return;chatT=rnd(2.5,5);const c=peds.filter(p=>!p.dead&&!p.cop&&!p.foe&&!(p.panic>0)&&!p.say&&hyp(p.x-P.x,p.y-P.y)<330);if(!c.length)return;const p=pick(c);p.say=p.beh==='phone'?pick(PHONE):pick(CHAT);p.sayT=2.6}

// ---------- police support: roadblocks & helicopter
let heli=null,heliCD=0,blockT=0;
function hurtHeli(d,byP){if(!heli)return;heli.hp-=d;burst(heli.x,heli.y,3,'#ffe9a8',1.6,.15,1.5);if(heli.hp<=0){const h=heli;heli=null;heliCD=40;if(byP)crimeNow(6);explode(h.x,h.y,byP,null,true);radio('Dispatch: Air One is down! Air One is down!')}}
function updPolice(dt,k){const st=stars();
 if(st>=4&&!heli&&heliCD<=0){const a=rnd(0,7);heli={x:P.x+Math.cos(a)*800,y:P.y+Math.sin(a)*800,hp:420,a:0,cd:2,sx:0,sy:0};radio('Dispatch: Air One is up. Searchlight on.')}
 heliCD-=dt;
 if(heli){if(st<3){heli.leave=1}const tg=heli.leave?{x:heli.x+(heli.x-P.x),y:heli.y+(heli.y-P.y)}:(P.seen?(P.car||P):(P.lastSeen||P));
  const sx=tg.x+(P.seen?0:Math.cos(t*.7)*120),sy=tg.y+(P.seen?0:Math.sin(t*.9)*120),dx=sx-heli.x,dy=sy-heli.y,d=hyp(dx,dy),spd=3.1*k;
  if(d>2){heli.x+=dx/d*Math.min(spd,d);heli.y+=dy/d*Math.min(spd,d);heli.a=Math.atan2(dy,dx)}
  if(heli.leave&&hyp(heli.x-P.x,heli.y-P.y)>1400)heli=null;
  else if(st>=5&&P.seen&&mode==='play'){heli.cd-=dt;if(heli.cd<=0){heli.cd=.12;heli.burst=(heli.burst||0)+1;if(heli.burst>8){heli.cd=2;heli.burst=0}const tg2=P.car||P,a=Math.atan2(tg2.y-heli.y,tg2.x-heli.x)+rnd(-.12,.12);bul.push({x:heli.x,y:heli.y,vx:Math.cos(a)*13,vy:Math.sin(a)*13,l:1,dmg:4,own:'c',air:1});snd('smg',heli.x,heli.y)}}}
 blockT-=dt;
 if(st>=3&&P.car&&blockT<=0&&Math.abs(P.car.v)>3){blockT=22;const c=P.car,hor=Math.abs(Math.cos(c.a))>Math.abs(Math.sin(c.a)),dir=hor?Math.sign(Math.cos(c.a)):Math.sign(Math.sin(c.a));
  const ahead=520,px=hor?c.x+dir*ahead:c.x,py=hor?c.y:c.y+dir*ahead;
  if(hor){const ry=cyOf(c.y);if(c.y-RY[ry]<RWY[ry]){const yc=RY[ry]+RWY[ry]/2;for(const s of[-1,1])cars.push(mkCar(px,yc+s*RWY[ry]/4,Math.PI/2,{cop:1,drv:'block',col:'#f2f2f2',hp:130,va:Math.PI/2}));for(const s of[-1,1])peds.push(mkCop(px-dir*26,yc+s*(RWY[ry]/2-6),{alert:1}));radio('Dispatch: roadblock set up ahead of the suspect.')}}
  else{const rx=cxOf(c.x);if(c.x-RX[rx]<RWX[rx]){const xc=RX[rx]+RWX[rx]/2;for(const s of[-1,1])cars.push(mkCar(xc+s*RWX[rx]/4,py,0,{cop:1,drv:'block',col:'#f2f2f2',hp:130,va:0}));for(const s of[-1,1])peds.push(mkCop(xc+s*(RWX[rx]/2-6),py-dir*26,{alert:1}));radio('Dispatch: roadblock set up ahead of the suspect.')}}}}

