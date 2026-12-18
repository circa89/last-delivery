// Last Delivery: Effects, perks, damage, explosions, weapons and throwables
// ---------- effects
const GLOWC=new Set(['#ffb43a','#ff5a1a','#ffe28a','#ff7a1a','#fff2a8','#ffd27a','#ffe9a8']),SMOKEC=new Set(['#4a4a4a','#555','#666','#bbb']);
function burst(x,y,n,c,sp,life,sz){const add=GLOWC.has(c),gr=SMOKEC.has(c);for(let i=0;i<n;i++){if(fx.length>520)fx.shift();const a=rnd(0,7),v=rnd(.3,1)*sp;fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:life*rnd(.6,1),ml:life,c,s:sz*rnd(.6,1.3),add,gr})}}
function blood(x,y,big){dec.push({x,y,t:'b',i:Math.floor(Math.random()*6),r:rnd(0,7),s:big?rnd(.8,1.15):rnd(.3,.5)});if(dec.length>260)dec.shift()}
function scorch(x,y){dec.push({x,y,t:'s',r:rnd(0,7),s:rnd(.9,1.2)});if(dec.length>260)dec.shift()}
function toast(s){const e=$('toast');e.textContent=s;e.style.opacity=1;toastT=1.6}

// ---------- effects & perks
function fx_on(n){return !!(P&&P.eff&&P.eff[n]>0)}
const FITS=[['Hoodie','#3a3f4a','#222831','hide',150,'Wanted level fades 50% faster while hiding'],['Red tracksuit','#c4302b','#c4302b','fast',220,'Run 18% faster'],['Business suit','#2b2f3a',null,'incog',450,'Cops have to get much closer to recognize you'],['Hawaiian shirt','#2fa37a','#e8d36a','lucky',180,'People drop double cash'],['Camo jacket','#5b6b3a','#3d4a2a','camo',260,'Hide instantly in bushes and hedges'],['Biker leather','#1a1a1a','#4a4a4a','tough',380,'Take 25% less damage'],['Pink polo','#e78fb3',null,'deal',160,'20% off in every store'],['Flannel','#8a2f2f','#2f4f8a','brawl',140,'Punches hit 2.5x harder'],['Track jacket','#2a64c4','#f2f2f2','driver',240,'Cars handle better and go faster']];
const PERK=()=>P&&P.fit>=0?FITS[P.fit][3]:null;
const EFFN={sprint:'Sprint',focus:'Focus',drunk:'Drunk',calm:'Cool head',slow:'Slow time',inv:'Invincible',rush:'Rush',crash:'Crashing',trip:'Tripping'};
function heal(n){P.hp=Math.min(100,P.hp+n)}
function eff(n,d,x){if(!P.eff)P.eff={};if(P.eff[n]>0){P.eff[n]+=d*.5;P.hp=Math.max(1,P.hp-8);toast('Easy there… -8 health')}else P.eff[n]=d;if(x)Object.assign(P,x);if(n==='rush')delete P.eff.crash;lastH=''}
function tickEff(dt){if(!P.eff)return;for(const k in P.eff){if(P.eff[k]<=0)continue;P.eff[k]-=dt;if(P.eff[k]<=0){P.eff[k]=0;lastH='';if(k==='rush')P.eff.crash=10;if(k==='drunk'){P.drunkS=1;P.drunkW=0}}}}
function vib(ms){if(!vibOn)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
let radioT=0;function radio(s){const e=$('radio');e.textContent=s;e.hidden=false;radioT=4.5}

// ---------- damage
function hurt(n){if(mode!=='play'||fx_on('inv'))return;n*=DIFF[di].dmg;P.lastHurt=t;if(PERK()==='tough')n*=.75;if(fx_on('drunk'))n*=P.drunkS||.75;
 if(P.ar>0){const a=Math.min(P.ar,n*.65);P.ar-=a;n-=a}P.hp-=n;flash=.35;vib(25);if(P.hp<=0){P.hp=0;die()}}
function copsNear(x,y,r){return peds.some(p=>p.cop&&!p.dead&&hyp(p.x-x,p.y-y)<r)||cars.some(c=>c.cop&&!c.wreck&&c.drv&&hyp(c.x-x,c.y-y)<r*1.2)}
function crimeNow(h){heat=Math.min(50,heat+h);lastCrime=t;const tg=P.car||P;P.lastSeen={x:tg.x,y:tg.y}}
function crime(h,x,y){if(x===undefined){x=P.x;y=P.y}lastCrime=t;
 if(copsNear(x,y,450)){crimeNow(h);for(const p of peds)if(p.cop&&hyp(p.x-x,p.y-y)<450)p.alert=1;return}
 let w=null,bd=isNight()?190:300;for(const p of peds)if(!p.dead&&!p.cop&&!p.foe){const d=hyp(p.x-x,p.y-y);if(d<bd){bd=d;w=p}}
 if(!w){heat=Math.min(50,heat+h*.12);if(!P.nwT||t-P.nwT>8){P.nwT=t;toast('No witnesses')}return}
 if(!w.callT){w.callT=rnd(3,4.5);w.say='Hello, 911?';w.sayT=3;w.phone=1}w.callH=(w.callH||0)+h;w.panic=Math.max(w.panic,6)}
function panicAt(x,y,r){for(const q of peds)if(!q.cop&&!q.foe&&hyp(q.x-x,q.y-y)<r){if(!(q.panic>0)&&Math.random()<.35&&!fx_on('trip')){q.say=pick(PANIC);q.sayT=2}q.panic=fx_on('trip')?0:rnd(5,9)}}
function addCash(v){cash+=v;chime()}
function corpse(p,ox,oy){dec.push({x:p.x+(ox||0),y:p.y+(oy||0),t:'c',a:rnd(0,7),col:p.col,skin:p.skin,hair:p.hair,cop:p.cop});if(dec.length>260)dec.shift()}
function killPed(p,byP,how,ox,oy){if(p.dead)return;p.dead=1;blood(p.x+(ox||0),p.y+(oy||0),1);corpse(p,ox,oy);
 burst(p.x,p.y,how==='boom'?26:14,'#b3121b',how==='boom'?5:2.6,.7,3);if(how==='boom')burst(p.x,p.y,8,'#6a0a10',4,1.2,4.5);
 if(!p.foe)drops.push({x:p.x,y:p.y,k:'cash',v:Math.round((p.cop?rnd(60,220):rnd(10,140))*(PERK()==='lucky'?2:1)),l:30});
 if(p.boss)drops.push({x:p.x+12,y:p.y,k:'cash',v:15000,l:120});
 if((p.cop||p.foe)&&Math.random()<.6)drops.push({x:p.x+10,y:p.y,k:'pammo',l:30});
 if(byP){kills++;if(p.cop){copKills++;crime(4,p.x,p.y)}else if(!p.foe)crime(1.3,p.x,p.y)}panicAt(p.x,p.y,320)}
function hitPed(p,d,byP,how){p.hp-=d;burst(p.x,p.y,5,'#c0151f',2,.4,2.2);if(Math.random()<.4)blood(p.x+rnd(-6,6),p.y+rnd(-6,6),0);
 if(p.cop)p.alert=1;else if(p.foe)p.alert=1;else{p.panic=8;if(!p.say){p.say=pick(['Ow!','Are you crazy?!','Help me!']);p.sayT=1.5}}
 if(p.hp<=0)killPed(p,byP,how);else if(byP&&!p.foe)crime(p.cop?.8:.4,p.x,p.y)}
function hurtCar(c,d,byP){if(c.wreck)return;c.hp-=d;if(byP&&c.drv==='npc')c.panic=6;if(byP&&c.cop)crime(.3,c.x,c.y);if(c.hp<=0)boomCar(c,byP)}
function boomCar(c,byP){c.wreck=1;c.hp=0;c.v*=.3;c.wt=25;const wasP=c.drv==='p';c.drv=null;if(byP)crime(c.cop?5:2,c.x,c.y);
 if(wasP){P.car=null;P.x=c.x;P.y=c.y+30;solid(P,9);hurt(45)}explode(c.x,c.y,byP,c)}
let fires=[],pendXp=[],hs=0;
function explode(x,y,byP,src,big){const R0=big?135:100;snd('boom',x,y);fx.push({x,y,vx:0,vy:0,l:.45,ml:.45,ring:1,s:0,c:'#ffd27a',add:1});
 const near=clamp(1-hyp(x-P.x,y-P.y)/700,0,1);shake=Math.max(shake,(big?20:14)*near);if(near>.55)hs=big?.35:.2;vib(near>.4?60:0);
 burst(x,y,big?60:40,'#ffb43a',big?7:6,.6,6);burst(x,y,big?40:25,'#ff5a1a',4,.9,7);burst(x,y,big?28:18,'#4a4a4a',2,2,10);
 for(let i=0;i<(big?18:10);i++){const a=rnd(0,7),v=rnd(3,8);fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.8,1.5),ml:1.5,c:'#1c1a1a',s:rnd(1.5,3.2)})}
 scorch(x,y);panicAt(x,y,500);fires.push({x,y,l:big?16:6,r:big?34:20});
 for(const p of peds)if(!p.dead&&hyp(p.x-x,p.y-y)<R0*.95){const a=Math.atan2(p.y-y,p.x-x);killPed(p,byP,'boom',Math.cos(a)*24,Math.sin(a)*24)}
 for(const c of cars)if(c!==src&&!c.wreck){const d=hyp(c.x-x,c.y-y);if(d<R0)hurtCar(c,150*(1-d/(R0*1.2)),byP)}
 for(const b of blds)if(b.xp&&!b.gone&&!b.queued){const d=hyp(b.x+b.w/2-x,b.y+b.h/2-y);if(d<R0){b.queued=1;pendXp.push({b,t:rnd(.12,.3),byP})}}
 if(heli&&hyp(heli.x-x,heli.y-y)<R0)hurtHeli(120,byP);
 if(!P.car){const d=hyp(P.x-x,P.y-y);if(d<R0)hurt(55*(1-d/(R0*1.1)))}}
function boomXp(b,byP){if(b.gone)return;b.gone=1;const L=grid[cxOf(b.x)+','+cyOf(b.y)];if(L){const i=L.indexOf(b);if(i>=0)L.splice(i,1)}const i2=blds.indexOf(b);if(i2>=0)blds.splice(i2,1);
 if(byP)crime(b.xp==='pump'?3:1,b.x,b.y);explode(b.x+b.w/2,b.y+b.h/2,byP,null,b.xp==='pump')}
function dmgXp(b,d,byP){if(b.gone)return;b.hp-=d;burst(b.x+b.w/2,b.y+b.h/2,2,'#ffe9a8',1.5,.15,1.5);if(b.hp<=0&&!b.queued){b.queued=1;pendXp.push({b,t:.05,byP})}}
function updFire(dt,k){for(const q of pendXp){q.t-=dt;if(q.t<=0){q.done=1;boomXp(q.b,q.byP)}}pendXp=pendXp.filter(q=>!q.done);
 for(const f of fires){f.l-=dt;if(Math.random()<.6*k)burst(f.x+rnd(-f.r,f.r)*.6,f.y+rnd(-f.r,f.r)*.6,1,Math.random()<.5?'#ff7a1a':'#ffb43a',1,.6,rnd(3,6));if(Math.random()<.12*k)burst(f.x,f.y,1,'#555',1,1.6,7);
  for(const p of peds)if(!p.dead&&hyp(p.x-f.x,p.y-f.y)<f.r*.8){p.hp-=40*dt;if(p.hp<=0)killPed(p,!!f.byP,'fire');else if(!(p.panic>0)&&!p.cop&&!p.foe){p.panic=6;p.say='I\'m on fire!';p.sayT=1.5}}
  if(!P.car&&hyp(P.x-f.x,P.y-f.y)<f.r*.75)hurt(22*dt);
  for(const c of cars)if(!c.wreck&&hyp(c.x-f.x,c.y-f.y)<f.r)hurtCar(c,14*dt,false)}
 fires=fires.filter(f=>f.l>0)}
function die(){mode='dead';const lost=Math.round(cash*.1);cash-=lost;inp.fire=0;missionFail('You died');showOver('dead',lost)}
function busted(){mode='dead';const lost=Math.round(cash*.05);cash-=lost;inp.fire=0;missionFail('You got busted');showOver('busted',lost)}

// ---------- weapons
const curW=()=>P.wpn[P.wi];
function swap(manual){if(manual&&mode!=='play')return;for(let n=1;n<=P.wpn.length;n++){const i=(P.wi+n)%P.wpn.length,w=P.wpn[i];if(w==='fists'||P.ammo[w]>0){P.wi=i;break}}toast(WD[curW()].n)}
function aim(ox,oy,face,range,cone){let best=null,bs=1e9;
 const test=(o,wt)=>{const dx=o.x-ox,dy=o.y-oy,d=hyp(dx,dy);if(d>range)return;if(cone&&Math.abs(ad(face,Math.atan2(dy,dx)))>cone)return;const s=d*wt;if(s<bs){bs=s;best=o}};
 for(const p of peds)if(!p.dead)test(p,p.foe?.45:p.cop?(p.alert?.5:.9):1);
 for(const c of cars)if(c.cop&&!c.wreck&&c!==P.car&&c.drv)test(c,.8);
 if(heli)test(heli,.7);
 return best}
function fire(){const w=curW(),d=WD[w];if(P.cd>0)return;
 if(!d.melee&&P.ammo[w]<=0){swap();return}
 P.cd=d.rate*(fx_on('rush')?.5:1)*(fx_on('focus')?.78:1);P.lastShot=t;
 if(d.melee){if(P.car)return;snd('punch');P.punchT=t;P.punchS=!P.punchS;const tg=aim(P.x,P.y,P.a,40,0);if(tg&&!tg.len&&tg!==heli){P.a=Math.atan2(tg.y-P.y,tg.x-P.x);tg.x+=Math.cos(P.a)*10;tg.y+=Math.sin(P.a)*10;hitPed(tg,d.dmg*(PERK()==='brawl'?2.5:1),1,'punch')}return}
 let ox,oy,a;
 if(P.car){const c=P.car;a=c.a;const tg=aim(c.x,c.y,a,330,.45);if(tg)a=Math.atan2(tg.y-c.y,tg.x-c.x);ox=c.x+Math.cos(a)*30;oy=c.y+Math.sin(a)*30}
 else{const tg=aim(P.x,P.y,P.a,300,0);if(tg)P.a=Math.atan2(tg.y-P.y,tg.x-P.x);a=P.a;ox=P.x+Math.cos(a)*14;oy=P.y+Math.sin(a)*14}
 const wob=fx_on('drunk')?(P.drunkW?.22:.12):0;
 P.ammo[w]--;P.hid=0;P.still=0;
 for(let i=0;i<d.c;i++){const aa=a+rnd(-d.sp-wob,d.sp+wob),v=d.v*rnd(.9,1.1);bul.push({x:ox,y:oy,vx:Math.cos(aa)*v,vy:Math.sin(aa)*v,l:w==='shotgun'?.45:1.2,dmg:d.dmg,own:'p',rk:!!d.ex})}
 burst(ox,oy,4,'#ffe28a',2,.12,3);fx.push({x:ox,y:oy,vx:Math.cos(a+1.6)*rnd(1,2),vy:Math.sin(a+1.6)*rnd(1,2),l:.5,ml:.5,c:'#d9b44a',s:1.2});
 const kk=w==='shotgun'?7:w==='rocket'?9:w==='smg'?2:3.5;P.kx=(P.kx||0)-Math.cos(a)*kk;P.ky=(P.ky||0)-Math.sin(a)*kk;
 snd(w,ox,oy);panicAt(ox,oy,420);shake=Math.max(shake,w==='shotgun'||w==='rocket'?5:1.5);
 if(copsNear(ox,oy,350)&&stars()===0)crimeNow(1)}

function toggleCar(){if(mode!=='play'||room)return;snd('door');
 if(P.car){const c=P.car;let ok=0;for(const s of[1,-1]){const q={x:c.x-Math.sin(c.a)*(c.wid/2+12)*s,y:c.y+Math.cos(c.a)*(c.wid/2+12)*s};if(!inB(q.x,q.y)){P.x=q.x;P.y=q.y;ok=1;break}}if(!ok){P.x=c.x;P.y=c.y}solid(P,9);c.drv=null;P.car=null;return}
 let best=null,bd=1e9;for(const c of cars){if(c.wreck||c.drv==='block'||!inCar(c,P.x,P.y,22))continue;const d=hyp(c.x-P.x,c.y-P.y);if(d<bd){bd=d;best=c}}
 if(!best){toast('No ride nearby');return}
 if(best.drv==='npc'||best.drv==='cop'){const q={x:best.x-Math.sin(best.a)*28,y:best.y+Math.cos(best.a)*28};solid(q,8);
  const vic=best.drv==='cop'?mkCop(q.x,q.y,{alert:1}):mkPed(q.x,q.y,{panic:8,say:'My car!',sayT:2});peds.push(vic);
  if(best.drv==='cop')crimeNow(3);else crime(1,best.x,best.y);toast(best.drv==='cop'?'Stole a cop car!':'Carjacked!')}
 else if(best.parked&&!best.mine&&Math.random()<.35){crime(.8,best.x,best.y);toast('Car alarm!');snd('hit',best.x,best.y)}
 best.drv='p';best.panic=0;best.mine=1;P.car=best;P.rob=null}

// ---------- throwables
let nades=[];
function cycleThrow(){if(mode!=='play')return;const o=P.tk==='grenade'?'molotov':'grenade';if(P.thr[o]>0||!(P.thr[P.tk]>0)){P.tk=o;toast(o==='grenade'?'Grenades':'Molotovs')}lastH=''}
function throwIt(){if(room){toast('Not in here');return}if(mode!=='play'||P.tcd>0)return;let k=P.tk;if(!(P.thr[k]>0)){const o=k==='grenade'?'molotov':'grenade';if(P.thr[o]>0)P.tk=k=o;else{toast('Nothing to throw');return}}
 P.tcd=.6;P.thr[k]--;lastH='';const src=P.car||P,fa=P.car?P.car.a:P.a;let tg=aim(src.x,src.y,fa,280,P.car?1.2:0),tx,ty;
 if(tg&&tg!==heli){tx=tg.x;ty=tg.y}else{const d=170;tx=src.x+Math.cos(fa)*d;ty=src.y+Math.sin(fa)*d}
 if(!P.car&&tg)P.a=Math.atan2(ty-P.y,tx-P.x);const dist=hyp(tx-src.x,ty-src.y),T=clamp(dist/260,.35,.75);
 nades.push({k,x:src.x,y:src.y,vx:(tx-src.x)/T,vy:(ty-src.y)/T,t:0,T,h:0,fuse:k==='grenade'?2:9,sp:rnd(0,7)});P.hid=0;P.lastShot=t;snd('punch',src.x,src.y);panicAt(src.x,src.y,200)}
function updNades(dt){for(const n of nades){n.t+=dt;n.sp+=dt*14;const air=n.t<n.T;
  if(air){n.x+=n.vx*dt;n.y+=n.vy*dt;n.h=Math.sin(Math.PI*n.t/n.T)*38;const ox=n.x-n.vx*dt,oy=n.y-n.vy*dt,q={x:n.x,y:n.y};if(solid(q,3)){n.x=ox;n.y=oy;n.vx*=-.45;n.vy*=-.45;if(n.k==='molotov'){n.t=n.T}}
   if(n.k==='molotov'&&Math.random()<.6)burst(n.x,n.y-n.h,1,'#ffb43a',.6,.25,2.5)}
  else{n.h=0;if(n.k==='molotov'){n.dead=1;smash(n.x,n.y);continue}n.vx*=Math.pow(.05,dt);n.vy*=Math.pow(.05,dt);const ox=n.x,oy=n.y;n.x+=n.vx*dt;n.y+=n.vy*dt;const q={x:n.x,y:n.y};if(solid(q,3)){n.x=ox;n.y=oy;n.vx*=-.5;n.vy*=-.5}}
  if(n.k==='grenade'&&n.t>=n.fuse){n.dead=1;explode(n.x,n.y,true,null,false)}}
 nades=nades.filter(n=>!n.dead)}
function smash(x,y){snd('hit',x,y);snd('shotgun',x,y);burst(x,y,26,'#ff7a1a',3.5,.7,5);burst(x,y,14,'#ffb43a',2.5,.5,4);burst(x,y,10,'#555',1.5,1.4,7);scorch(x,y);
 fires.push({x,y,l:8,r:42,byP:1});for(let k=0;k<4;k++){const a=k*Math.PI/2+rnd(-.4,.4);fires.push({x:x+Math.cos(a)*26,y:y+Math.sin(a)*26,l:rnd(5,7),r:22,byP:1})}
 panicAt(x,y,400);crime(1.5,x,y);fx.push({x,y,vx:0,vy:0,l:.3,ml:.3,ring:1,s:0,c:'#ffb43a',add:1})}
function drawNades(){for(const n of nades){const y=n.y-n.h;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(n.x+2,n.y+2,4,2.6,0,0,7);ctx.fill();ctx.save();ctx.translate(n.x,y);ctx.rotate(n.sp);
 if(n.k==='grenade'){ctx.fillStyle='#4b6b2a';ctx.beginPath();ctx.ellipse(0,0,4.4,3.4,0,0,7);ctx.fill();ctx.strokeStyle='#2a3d16';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(3,0);ctx.stroke();ctx.fillStyle='#999';ctx.fillRect(3,-1.2,2.4,2.4);
  if(n.t>n.T&&Math.floor(n.t*8)%2){ctx.fillStyle='#ff3030';ctx.beginPath();ctx.arc(0,0,1.4,0,7);ctx.fill()}}
 else{ctx.fillStyle='#3a6b3a';ctx.fillRect(-5,-2.4,8,4.8);ctx.fillRect(3,-1.2,3,2.4);ctx.fillStyle='#e8dcc0';ctx.fillRect(6,-1.4,2,2.8)}ctx.restore()}}
