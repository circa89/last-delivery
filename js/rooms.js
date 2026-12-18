// Last Delivery: Building interiors, jewelry heists and lost parcels
// ---------- interiors
// Walking up to a store and pressing Enter takes you inside. The street pauses while you're in there.
// Inside you can shop at the counter, hold up the register, smash display cases and grab what's in them.
let room=null;
const RKIND={mart:'shop',gas:'shop',liquor:'shop',vape:'boutique',weed:'boutique',phone:'boutique',donut:'diner',taco:'diner',burger:'diner',pawn:'pawn',jewel:'jewel',bank:'bank',thrift:'thrift'};
const RSTYLE={shop:['#d9d4c8','#cdc7b9','#4a4f58'],boutique:['#8f8b86','#86827c','#26262e'],diner:['#efe9dc','#2c2a2e','#8a2a2a'],pawn:['#a9a08a','#9d947e','#3a332a'],jewel:['#2e2934','#262230','#16131a'],bank:['#cfc4ac','#c4b89e','#5a5246'],thrift:['#9a7650','#8d6a46','#4a3a5a']};
const LOOT=['Diamond ring','Gold chain','Ruby necklace','Silver watch','Pearl earrings','Sapphire bracelet','Gold watch','Emerald pendant'];
function srand(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296}}
const RPAT={};
function roomPat(kind){if(RPAT[kind])return RPAT[kind];const c=document.createElement('canvas'),S=kind==='thrift'?60:kind==='jewel'?40:24;c.width=c.height=S;const x=c.getContext('2d'),[a,b]=RSTYLE[kind];
 x.fillStyle=a;x.fillRect(0,0,S,S);
 if(kind==='thrift'){x.fillStyle=b;for(let i=0;i<S;i+=12){x.fillRect(0,i,S,11);x.fillStyle=i%24?b:shade(b,.06)}x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<S;i+=12)x.fillRect(0,i+11,S,1)}
 else if(kind==='jewel'){x.strokeStyle='rgba(200,170,90,.16)';x.lineWidth=1;x.beginPath();x.moveTo(S/2,0);x.lineTo(S,S/2);x.lineTo(S/2,S);x.lineTo(0,S/2);x.closePath();x.stroke()}
 else{x.fillStyle=b;x.fillRect(0,0,S/2,S/2);x.fillRect(S/2,S/2,S/2,S/2);x.strokeStyle='rgba(0,0,0,.08)';x.strokeRect(.5,.5,S-1,S-1)}
 return RPAT[kind]=ctx.createPattern(c,'repeat')}
function mkRoom(s){const kind=RKIND[s.menu]||'shop',R=srand((s.b&&s.b.seed)||7),rr=(a,b)=>a+R()*(b-a),pk=a=>a[Math.floor(R()*a.length)];
 const W=kind==='bank'?470:kind==='jewel'?430:kind==='diner'?400:380,H=kind==='bank'?330:kind==='jewel'?300:270;
 const rm={s,kind,W,H,solids:[],shelves:[],coolers:[],cases:[],tables:[],racks:[],people:[],shots:[],fx:[],blood:[],alarm:0,alarmT:0,cleared:0,reg:1};
 // service counter along the back wall with the clerk behind it
 const cw=kind==='bank'?W-150:kind==='diner'?W*.5:W*.36,cx=kind==='bank'?75:kind==='diner'?W*.25:W-cw-34;
 rm.counter={x:cx,y:62,w:cw,h:22};rm.solids.push(rm.counter);
 const clerkCol={shop:'#2a8a4a',boutique:'#2a2a3a',diner:'#d23b3b',pawn:'#1b1820',jewel:'#1d1b24',bank:'#2b3a55',thrift:'#7a4bb0'}[kind];
 if(kind==='bank'){for(const f of[.3,.7])rm.people.push(mkPed(cx+cw*f,40,{a:Math.PI/2,clerk:1,col:clerkCol,beh:'idle'}));rm.vault={x:W-58,y:34,r:24};rm.solids.push({x:W-86,y:14,w:60,h:46})}
 else rm.people.push(mkPed(cx+cw/2,40,{a:Math.PI/2,clerk:1,col:clerkCol,beh:'idle'}));
 rm.clerk=rm.people[0];
 const add=(arr,o)=>{arr.push(o);rm.solids.push(o);return o};
 if(kind==='shop'||kind==='pawn'||kind==='boutique'){
  if(kind==='shop')for(let y=104;y<H-80;y+=52)add(rm.coolers,{x:14,y,w:20,h:44,c:pk(['#e05a47','#3b7dd8','#f0c33c','#4bb07a','#ff8a3a'])});
  const n=kind==='shop'?3:2,x0=kind==='shop'?62:40;for(let i=0;i<n;i++)add(rm.shelves,{x:x0+i*58,y:108,w:26,h:H-190,c:[0,1,2,3,4,5,6,7].map(()=>pk(['#e05a47','#3b7dd8','#f0c33c','#4bb07a','#d6d6d6','#9b59b6','#e8833a','#c74d8a']))});
  if(kind!=='shop'){const nc=kind==='pawn'?3:2,v=kind==='pawn'?[250,700]:[120,350];for(let i=0;i<nc;i++)add(rm.cases,{x:W-150+i*0,y:110+i*52,w:96,h:30,hp:3,broken:0,loot:Math.round(rr(v[0],v[1])/10)*10,items:Array.from({length:4},()=>[R(),R(),pk(['#ffd23a','#d6d6d6','#5cc8ff','#e05a47'])])})}}
 if(kind==='jewel'){rm.people.push(mkPed(W/2+60,H-70,{a:-Math.PI/2,guard:1,hp:70,col:'#2b2f3a',cap:'#1b1d24',beh:'idle'}));
  const cs=[];for(let i=0;i<3;i++){cs.push({x:22,y:100+i*58,w:28,h:44,v:1});cs.push({x:W-50,y:100+i*58,w:28,h:44,v:1})}cs.push({x:W/2-110,y:150,w:90,h:30},{x:W/2+20,y:150,w:90,h:30});
  for(const c of cs)add(rm.cases,Object.assign(c,{hp:3,broken:0,loot:Math.round(rr(700,1600)/10)*10,items:Array.from({length:c.v?5:6},()=>[R(),R(),pk(['#ffd23a','#f2f2f2','#5cc8ff','#e05a47','#4bd18a','#ffd23a'])])}))}
 if(kind==='bank'){rm.people.push(mkPed(60,H-70,{a:-Math.PI/2,guard:1,hp:70,col:'#2b2f3a',cap:'#1b1d24',beh:'idle'}),mkPed(W-60,H-70,{a:-Math.PI/2,guard:1,hp:70,col:'#2b2f3a',cap:'#1b1d24',beh:'idle'}));
  // a real switchback queue: stanchions and ropes you can't walk through, one lane in from the left, a turn on the right, out to the tellers on the left
  const x0=W/2-100,x1=W/2+100;rm.ropes=[[x0+44,120,x1,120],[x0,160,x1-44,160],[x0,200,x1,200],[x1,120,x1,200],[x0,120,x0,160]];
  for(const[a,b,c,d]of rm.ropes)rm.solids.push({x:Math.min(a,c)-2,y:Math.min(b,d)-2,w:Math.abs(c-a)+4,h:Math.abs(d-b)+4,rope:1});
  rm.qx=[x0,x1];rm.queue=[[171,100,-Math.PI/2],[299,100,-Math.PI/2],[x0+20,130,-Math.PI/2],[x0+58,140,Math.PI],[x0+100,140,Math.PI],[x1-22,140,Math.PI],[x1-22,180,-Math.PI/2],[x1-70,180,0],[x1-118,180,0]];rm.qT=rr(3,6);
  const nq=3+Math.floor(R()*5);for(let i=0;i<nq;i++){const[q,w,a]=rm.queue[i];rm.people.push(mkPed(q,w,{cust:1,beh:'idle',a,line:1,qi:i,path:[]}))}
  for(const p of[[24,H-40],[W-24,H-40],[24,110],[W-24,110]])rm.tables.push({x:p[0],y:p[1],r:13,plant:1})}
 if(kind==='diner'){for(let y=124;y<H-70;y+=70)for(const x of[W*.2,W*.5,W*.8]){const tb={x,y,r:17};rm.tables.push(tb);rm.solids.push({x:x-14,y:y-14,w:28,h:28})}}
 if(kind==='thrift'){for(let i=0;i<4;i++)add(rm.racks,{x:40+i*72,y:120,w:14,h:H-200,c:Array.from({length:9},()=>pk(['#c4302b','#2a64c4','#2fa37a','#e8d36a','#3a3f4a','#d49bff','#f2f2f2','#8a5a3a']))});rm.booth={x:W-80,y:110,w:56,h:60};rm.solids.push({x:W-80,y:110,w:56,h:6},{x:W-80,y:110,w:6,h:60},{x:W-30,y:110,w:6,h:60})}
 // a few customers wandering
 const nc=kind==='bank'?0:kind==='jewel'?2:kind==='diner'?3:Math.floor(rr(1,3.99));
 for(let i=0;i<nc;i++){const q=freeSpot(rm,rr);if(q)rm.people.push(mkPed(q.x,q.y,{cust:1,beh:'walk',tx:q.x,ty:q.y,tw:rr(0,3)}))}
 return rm}
function blockedR(rm,x,y,r){if(x<20+r||y<20+r||x>rm.W-20-r||y>rm.H-20-r)return 1;for(const b of rm.solids)if(x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r)return 1;return 0}
function freeSpot(rm,rr){for(let n=0;n<40;n++){const x=rr(40,rm.W-40),y=rr(100,rm.H-50);if(!blockedR(rm,x,y,14))return{x,y}}return null}
function roomSolid(rm,o,r){o.x=clamp(o.x,20+r,rm.W-20-r);if(!(Math.abs(o.x-rm.W/2)<26&&o.y>rm.H-30))o.y=clamp(o.y,20+r,rm.H-20-r);
 for(const b of rm.solids){const cx=clamp(o.x,b.x,b.x+b.w),cy=clamp(o.y,b.y,b.y+b.h),dx=o.x-cx,dy=o.y-cy,d=dx*dx+dy*dy;if(d>=r*r)continue;
  if(d<1e-6){const l=o.x-b.x,rr=b.x+b.w-o.x,u=o.y-b.y,dn=b.y+b.h-o.y,m=Math.min(l,rr,u,dn);if(m===l)o.x=b.x-r;else if(m===rr)o.x=b.x+b.w+r;else if(m===u)o.y=b.y-r;else o.y=b.y+b.h+r}
  else{const dd=Math.sqrt(d);o.x=cx+dx/dd*r;o.y=cy+dy/dd*r}}}
function enterRoom(s){if(!s||room)return;if(stars()>0&&P.seen){toast('Lose the cops first');return}
 if(!s.room||(s.room.restock!==undefined&&s.room.restock<=t))s.room=mkRoom(s);const rm=s.room;
 rm.ox=P.x;rm.oy=P.y;rm.alarm=0;rm.alarmT=0;rm.storm=0;room=rm;P.x=rm.W/2;P.y=rm.H-36;P.a=-Math.PI/2;P.rob=null;P.hid=0;P.near=null;rm.shots=[];rm.fx=[];
 for(const p of rm.people)if(!p.dead){p.panic=0;p.hands=0;p.hostile=0;if(p.cop)p.dead=1}rm.people=rm.people.filter(p=>!p.cop);
 $('act').hidden=true;lastH='';snd('punch');document.body.classList.add('inroom')}
function exitRoom(){const rm=room;if(!rm)return;room=null;document.body.classList.remove('inroom');const s=rm.s;P.x=rm.ox;P.y=rm.oy;P.rob=null;robUI(null);P.near=null;lastH='';cam.x=P.x;cam.y=P.y;
 const st={n:'n',s:'s',w:'w',e:'e'}[s.side]||'s',ox={w:-1,e:1}[st]||0,oy={n:-1,s:1}[st]||0;P.x+=ox*10;P.y+=oy*10;solid(P,9);
 $('street').classList.remove('alarm');
 if(rm.alarm){const base=rm.kind==='bank'?20:rm.kind==='jewel'?15:rm.kind==='pawn'?10:6,late=rm.alarmT>rm.limit;crimeNow(base+(late?8:0));P.lastSeen={x:P.x,y:P.y};P.seen=1;P.unseenT=0;
  if(late)for(let i=0;i<3;i++){const a=rnd(0,7),q={x:P.x+Math.cos(a)*rnd(90,140),y:P.y+Math.sin(a)*rnd(90,140)};solid(q,8);peds.push(mkCop(q.x,q.y,{alert:1,say:i?null:'Freeze!',sayT:2}))}
  radio(late?'Dispatch: suspect exiting '+s.n+'. All units move in!':'Dispatch: alarm at '+s.n+'. Units responding.');
  rm.restock=t+150;rm.cleared=1}
 else if(heat>0)P.lastSeen={x:P.x,y:P.y}}
function alarmRoom(why){const rm=room;if(!rm||rm.alarm)return;rm.alarm=1;rm.alarmT=0;rm.limit=rm.kind==='bank'?35:rm.kind==='jewel'?28:24;
 for(const p of rm.people){if(p.dead)continue;if(p.guard)p.hostile=1;else{p.panic=1;p.say=pick(['Don\'t shoot!','Oh my god!','Please, no!','Take it, take it!']);p.sayT=2}}
 radio(rm.kind==='jewel'||rm.kind==='bank'?'Dispatch: silent alarm, '+rm.s.n+'.':'Dispatch: 211 in progress at '+rm.s.n+'.')}
// what's close enough to interact with
function roomTarget(){const rm=room;let best=null,bd=1e9;const chk=(o,d,lab)=>{if(d<bd){bd=d;best={o,lab}}};
 const cl=rm.clerk,fx=cl.x,fy=rm.counter.y+rm.counter.h+12,dC=hyp(P.x-fx,P.y-fy);
 if(dC<70){if(!cl.dead)chk('clerk',dC,rm.kind==='bank'?'Talk to the teller':rm.kind==='thrift'?'Browse the racks':rm.kind==='diner'?'Order at the counter':'Talk to the clerk');else if(rm.reg)chk('reg',dC,'Empty the register')}
 return best}
function roomAct(){const tg=roomTarget();if(!tg)return;
 if(tg.o==='clerk'){openShop(room.s);return}
 if(tg.o==='reg'){room.reg=0;const v=Math.round(rnd(200,600)/10)*10;addCash(v);toast('+$'+v+' from the register');alarmRoom('reg')}}
function doAct(){if(mode!=='play')return;if(room){roomAct();return}const n=P.near;if(!n)return;if(n.menu==='dealer'){openShop(n);return}if(n.menu==='weird'){encTalk(n.enc);return}if(n.menu==='worker'){workerTalk(n.wk);return}enterRoom(n)}
// shooting and punching inside
function roomFire(){const rm=room,w=curW(),d=WD[w];if(P.cd>0)return;if(!d.melee&&P.ammo[w]<=0){swap();return}
 P.cd=d.rate*(fx_on('rush')?.5:1)*(fx_on('focus')?.78:1);
 const near=(o,r)=>{let b=null,bd=r;for(const c of rm.cases){if(c.broken)continue;const cx=clamp(P.x,c.x,c.x+c.w),cy=clamp(P.y,c.y,c.y+c.h),dd=hyp(P.x-cx,P.y-cy);if(dd<bd){bd=dd;b=c}}return b};
 if(d.melee){snd('punch');P.punchT=t;P.punchS=!P.punchS;const c=near(0,30);if(c){hitCase(c,1);return}
  let tg=null,bd=30;for(const p of rm.people){if(p.dead)continue;const dd=hyp(p.x-P.x,p.y-P.y);if(dd<bd){bd=dd;tg=p}}if(tg){P.a=Math.atan2(tg.y-P.y,tg.x-P.x);roomHit(tg,d.dmg*(PERK()==='brawl'?2.5:1))}return}
 // guns: armed guards first, then a display case you're facing, then whoever you're aiming at
 let tg=null,bs=1e9;for(const p of rm.people){if(p.dead||!p.hostile)continue;const dd=hyp(p.x-P.x,p.y-P.y);if(dd<bs){bs=dd;tg=p}}
 if(!tg){let bc=null,bcs=1e9;for(const c of rm.cases){if(c.broken)continue;const cx=c.x+c.w/2,cy=c.y+c.h/2,dd=hyp(cx-P.x,cy-P.y),da=Math.abs(ad(P.a,Math.atan2(cy-P.y,cx-P.x)));if(dd<170&&da<.7&&dd*(1+da)<bcs){bcs=dd*(1+da);bc=c}}
  if(bc){P.a=Math.atan2(bc.y+bc.h/2-P.y,bc.x+bc.w/2-P.x);shotFx(bc.x+bc.w/2,bc.y+bc.h/2,w);P.ammo[w]--;hitCase(bc,3);alarmRoom('shot');return}
  for(const p of rm.people){if(p.dead)continue;const dd=hyp(p.x-P.x,p.y-P.y),da=Math.abs(ad(P.a,Math.atan2(p.y-P.y,p.x-P.x)));if(da<.35&&dd*(1+da*3)<bs){bs=dd*(1+da*3);tg=p}}}
 P.ammo[w]--;
 if(tg){P.a=Math.atan2(tg.y-P.y,tg.x-P.x);shotFx(tg.x,tg.y,w);roomHit(tg,d.dmg*d.c*(w==='shotgun'?.6:1))}
 else shotFx(P.x+Math.cos(P.a)*400,P.y+Math.sin(P.a)*400,w);
 alarmRoom('shot')}
function shotFx(x,y,w){const rm=room,ox=P.x+Math.cos(P.a)*14,oy=P.y+Math.sin(P.a)*14;rm.shots.push({x0:ox,y0:oy,x1:x,y1:y,l:.08});snd(w,ox,oy);shake=Math.max(shake,w==='shotgun'||w==='rocket'?5:1.5);
 const kk=w==='shotgun'?7:w==='smg'?2:3.5;P.kx=(P.kx||0)-Math.cos(P.a)*kk;P.ky=(P.ky||0)-Math.sin(P.a)*kk}
function rburst(x,y,n,c,sp,l,s){for(let i=0;i<n;i++){const a=rnd(0,7),v=rnd(.3,1)*sp;room.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l,ml:l,c,s})}}
function hitCase(c,dmg){c.hp-=dmg;rburst(c.x+c.w/2,c.y+c.h/2,6,'#cfe8ff',2.4,.5,2);snd(c.hp<=0?'glass':'hit');
 if(c.hp<=0&&!c.broken){c.broken=1;rburst(c.x+c.w/2,c.y+c.h/2,18,'#e8f6ff',3.2,.7,2.4);shake=Math.max(shake,2);vib(25);alarmRoom('smash')}}
function roomHit(p,dmg){const rm=room;p.hp-=dmg;rburst(p.x,p.y,5,'#c0151f',2,.4,2.2);alarmRoom('hit');
 if(p.hp<=0&&!p.dead){p.dead=1;p.da=rnd(0,7);rm.blood.push({x:p.x+rnd(-4,4),y:p.y+rnd(-4,4),i:Math.floor(Math.random()*6),r:rnd(0,7),s:rnd(.8,1.1)});kills++;if(p.cop)copKills++;
  if(p.guard||p.cop){const v=Math.round(rnd(20,80));addCash(v)}}}
// one frame inside
function stepRoom(dt,k,dtR,kR){const rm=room;
 if(!P.car){const m=hyp(inp.jx,inp.jy);P.run=m>.92&&(fx_on('sprint')||fx_on('rush'));const sp=2.2*(PERK()==='fast'?1.18:1)*(P.run?1.45:1);
  if(m>.1){P.a=Math.atan2(inp.jy,inp.jx);P.x+=inp.jx*sp*kR;P.y+=inp.jy*sp*kR;P.moving=1;P.wob+=dtR*(P.run?13:9)}else P.moving=0;roomSolid(rm,P,9)}
 if(P.y>rm.H-14&&Math.abs(P.x-rm.W/2)<30){exitRoom();return}
 if(inp.f)roomFire();
 // grab loot from smashed cases
 for(const c of rm.cases)if(c.broken&&c.loot>0){const cx=clamp(P.x,c.x,c.x+c.w),cy=clamp(P.y,c.y,c.y+c.h);if(hyp(P.x-cx,P.y-cy)<22){addCash(c.loot);toast('+$'+c.loot.toLocaleString()+' · '+pick(LOOT));c.loot=0;rburst(cx,cy,8,'#ffd23a',2,.5,2)}}
 // people
 const armed=curW()!=='fists';
 for(const p of rm.people){if(p.dead)continue;p.sayT=(p.sayT||0)-dt;
  if(p.guard||p.cop){if(!p.hostile&&armed&&hyp(p.x-P.x,p.y-P.y)<150&&!p.warned){p.warned=1;p.say='Put that away, sir.';p.sayT=2.2}
   if(p.hostile){const dx=P.x-p.x,dy=P.y-p.y,d=hyp(dx,dy);p.a=Math.atan2(dy,dx);if(d>150){p.x+=dx/d*1.3*k;p.y+=dy/d*1.3*k;p.moving=1;p.wob+=dt*9}else p.moving=0;roomSolid(rm,p,9);
    p.cd=(p.cd||1)-dt;if(p.cd<=0&&d<420){p.cd=rnd(.9,1.4);const hit=Math.random()<(P.moving?.42:.62)-(d>250?.15:0);const ex=hit?P.x:P.x+rnd(-30,30),ey=hit?P.y:P.y+rnd(-30,30);rm.shots.push({x0:p.x+Math.cos(p.a)*12,y0:p.y+Math.sin(p.a)*12,x1:ex,y1:ey,l:.08,e:1});snd('pistol',p.x,p.y);
     if(hit){hurt(p.cop?9:8);rburst(P.x,P.y,4,'#c0151f',2,.4,2)}}}}
  else if(p.clerk){p.hands=armed||rm.alarm?1:0;p.a=Math.atan2(P.y-p.y,P.x-p.x)}
  else if(p.line&&!p.panic&&!(rm.alarm||armed&&hyp(p.x-P.x,p.y-P.y)<90)){lineStep(rm,p,dt,k)}
  else if(p.cust){if(rm.alarm||armed&&hyp(p.x-P.x,p.y-P.y)<90){if(!p.panic){p.panic=1;p.say=pick(['Whoa, whoa!','Don\'t shoot!','I didn\'t see anything!']);p.sayT=1.8}p.moving=0;p.cower=1}
   else{p.tw-=dt;if(p.tw<=0){const q=freeSpot(rm,()=>Math.random());if(q){p.tx=q.x;p.ty=q.y}p.tw=rnd(2,5)}const dx=p.tx-p.x,dy=p.ty-p.y,d=hyp(dx,dy);if(d>3){p.x+=dx/d*.7*k;p.y+=dy/d*.7*k;p.a=Math.atan2(dy,dx);p.moving=1;p.wob+=dt*7}else p.moving=0;roomSolid(rm,p,8)}}}
 if(rm.queue&&!rm.alarm)queueTick(rm,dt);
 // alarm clock: when it runs out the police come through the door
 if(rm.alarm){rm.alarmT+=dt;const left=Math.max(0,Math.ceil(rm.limit-rm.alarmT));const el=$('street');el.classList.add('alarm');el.textContent=left>0?'ALARM · cops in '+left+'s':'COPS ARE HERE';
  if(rm.alarmT>rm.limit&&!rm.storm){rm.storm=1;radio('Dispatch: units entering '+rm.s.n+'.');for(const s of[-1,1])rm.people.push(mkCop(rm.W/2+s*20,rm.H-30,{hostile:1,alert:1,cd:1.2,say:s>0?'Police! Drop it!':null,sayT:2}))}
  if(rm.storm&&rm.alarmT>rm.limit+6&&Math.random()<dt*.5){const q={x:rm.W/2+rnd(-20,20),y:rm.H-30};rm.people.push(mkCop(q.x,q.y,{hostile:1,alert:1,cd:1.5}))}}
 for(const s of rm.shots)s.l-=dt;rm.shots=rm.shots.filter(s=>s.l>0);
 for(const f of rm.fx){f.x+=f.vx*k;f.y+=f.vy*k;f.vx*=Math.pow(.9,k);f.vy*=Math.pow(.9,k);f.l-=dt}rm.fx=rm.fx.filter(f=>f.l>0);
 // the act button
 const tg=roomTarget(),e=$('act');const lab=tg?(document.body.classList.contains('gpad')?'A · ':'')+tg.lab:null;if(lab!==rm.lab){rm.lab=lab;e.hidden=!lab;if(lab)e.textContent=lab}}
// drawing inside
function drawRoom(dt){const rm=room,[,,wallC]=RSTYLE[rm.kind];
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0d0c10';ctx.fillRect(0,0,cv.width,cv.height);
 // fit the room into the space the HUD and buttons leave free
 const land=W>H,top=land?100:130,bot=land?10:225,rgt=land?(document.body.classList.contains('gpad')?20:200):0,aw=W-rgt-12,ah=H-top-bot,mx0=6+aw/2,my0=top+ah/2;
 const Z=Math.min(aw/(rm.W+16),ah/(rm.H+16)),sx=(shake?rnd(-shake,shake):0)+(P.kx||0)*.5,sy=(shake?rnd(-shake,shake):0)+(P.ky||0)*.5;
 ctx.setTransform(DPR*Z,0,0,DPR*Z,DPR*(mx0-Z*(rm.W/2+sx)),DPR*(my0-Z*(rm.H/2+sy)));
 ctx.textAlign='center';ctx.textBaseline='middle';
 // floor
 ctx.fillStyle=roomPat(rm.kind);ctx.fillRect(0,0,rm.W,rm.H);
 const lg=ctx.createRadialGradient(rm.W/2,rm.H/2,40,rm.W/2,rm.H/2,rm.W*.7);lg.addColorStop(0,'rgba(255,250,230,.12)');lg.addColorStop(1,'rgba(0,0,0,.28)');ctx.fillStyle=lg;ctx.fillRect(0,0,rm.W,rm.H);
 for(const b of rm.blood)ctx.save(),ctx.translate(b.x,b.y),ctx.rotate(b.r),ctx.drawImage(BLOOD[b.i],-23*b.s,-23*b.s,46*b.s,46*b.s),ctx.restore();
 // fixtures
 for(const c of rm.coolers){ctx.fillStyle='#2b3a4a';ctx.fillRect(c.x,c.y,c.w,c.h);ctx.fillStyle='rgba(150,210,255,.35)';ctx.fillRect(c.x+3,c.y+3,c.w-6,c.h-6);ctx.fillStyle=c.c;for(let y=c.y+7;y<c.y+c.h-6;y+=8)for(let x=c.x+5;x<c.x+c.w-5;x+=5)ctx.fillRect(x,y,3,5)}
 for(const s of rm.shelves){ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(s.x+3,s.y+4,s.w,s.h);ctx.fillStyle='#e8e4dc';ctx.fillRect(s.x,s.y,s.w,s.h);ctx.fillStyle='#b9b3a8';ctx.fillRect(s.x+s.w/2-1,s.y,2,s.h);
  for(let i=0;i*12<s.h-8;i++){ctx.fillStyle=s.c[i%8];ctx.fillRect(s.x+2,s.y+4+i*12,s.w/2-4,8);ctx.fillStyle=s.c[(i+3)%8];ctx.fillRect(s.x+s.w/2+2,s.y+4+i*12,s.w/2-4,8)}}
 for(const r of rm.racks){ctx.fillStyle='#777';ctx.fillRect(r.x+r.w/2-1,r.y,2,r.h);for(let i=0;i<r.c.length;i++){const y=r.y+6+i*(r.h-12)/(r.c.length-1);ctx.fillStyle=r.c[i];ctx.beginPath();ctx.ellipse(r.x+r.w/2,y,r.w/2+5,5,0,0,7);ctx.fill()}}
 if(rm.booth){const b=rm.booth;ctx.fillStyle='#5a3a6a';ctx.fillRect(b.x,b.y,b.w,6);ctx.fillRect(b.x,b.y,6,b.h);ctx.fillRect(b.x+b.w-6,b.y,6,b.h);ctx.fillStyle='rgba(122,75,176,.55)';for(let x=b.x+6;x<b.x+b.w-6;x+=7)ctx.fillRect(x,b.y+b.h-4,5,6)}
 for(const tb of rm.tables){if(tb.plant){ctx.fillStyle='#6b4a2a';ctx.beginPath();ctx.arc(tb.x,tb.y,9,0,7);ctx.fill();ctx.fillStyle='#2e7a4a';for(let i=0;i<6;i++){const a=i*1.05;ctx.beginPath();ctx.ellipse(tb.x+Math.cos(a)*7,tb.y+Math.sin(a)*7,7,3.5,a,0,7);ctx.fill()}continue}
  ctx.fillStyle='#8a2a2a';for(const a of[0,Math.PI/2,Math.PI,Math.PI*1.5]){ctx.beginPath();ctx.arc(tb.x+Math.cos(a)*24,tb.y+Math.sin(a)*24,7,0,7);ctx.fill()}ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.arc(tb.x+3,tb.y+4,tb.r,0,7);ctx.fill();ctx.fillStyle='#f2f2f2';ctx.beginPath();ctx.arc(tb.x,tb.y,tb.r,0,7);ctx.fill();ctx.strokeStyle='#bbb';ctx.lineWidth=1.5;ctx.stroke()}
 if(rm.ropes){ctx.fillStyle='rgba(0,0,0,.25)';for(const[a,b,c,d]of rm.ropes){ctx.fillRect(Math.min(a,c)+2,Math.min(b,d)+3,Math.abs(c-a)||2,Math.abs(d-b)||2)}
  for(const[a,b,c,d]of rm.ropes){const L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/40));
   for(let k=0;k<n;k++){const ax=a+(c-a)*k/n,ay=b+(d-b)*k/n,bx=a+(c-a)*(k+1)/n,by=b+(d-b)*(k+1)/n;ctx.strokeStyle='#8a1a2a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo((ax+bx)/2+(b===d?0:3),(ay+by)/2+(b===d?5:0),bx,by);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1;ctx.stroke()}
   for(let k=0;k<=n;k++){const x=a+(c-a)*k/n,y=b+(d-b)*k/n;ctx.fillStyle='#6d5a24';ctx.beginPath();ctx.arc(x+1,y+1.5,5,0,7);ctx.fill();ctx.fillStyle='#d4b04a';ctx.beginPath();ctx.arc(x,y,3.6,0,7);ctx.fill();ctx.fillStyle='#fff3c0';ctx.beginPath();ctx.arc(x-1,y-1,1.2,0,7);ctx.fill()}}}
 if(rm.vault){const v=rm.vault;ctx.fillStyle='#4a4f58';ctx.fillRect(v.x-28,v.y-20,60,46);ctx.fillStyle='#9aa0a8';ctx.beginPath();ctx.arc(v.x,v.y,v.r,0,7);ctx.fill();ctx.strokeStyle='#5a5f68';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='#3a3f48';ctx.lineWidth=2.5;for(let i=0;i<6;i++){const a=i*1.047+(P.rob&&rm.kind==='bank'?t*2:0);ctx.beginPath();ctx.moveTo(v.x,v.y);ctx.lineTo(v.x+Math.cos(a)*14,v.y+Math.sin(a)*14);ctx.stroke()}}
 // display cases
 for(const c of rm.cases){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(c.x+3,c.y+4,c.w,c.h);ctx.fillStyle=rm.kind==='jewel'?'#c9a24a':'#6b6f78';ctx.fillRect(c.x,c.y,c.w,c.h);ctx.fillStyle='#1b1820';ctx.fillRect(c.x+3,c.y+3,c.w-6,c.h-6);
  if(c.loot>0){const n=c.items.length,vert=c.h>c.w,kinds=rm.kind==='pawn'?['watch','phone','ring','camera','chain','ring']:['ring','necklace','watch','earrings','bracelet','ring'];
   c.items.forEach((it,k)=>{const f=(k+.5)/n,x=vert?c.x+c.w/2:c.x+8+f*(c.w-16),y=vert?c.y+8+f*(c.h-16):c.y+c.h/2;caseItem(kinds[k%kinds.length],x,y,it[2]);if(Math.sin(t*2.5+x*.7+y)>.93){ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(x+1.5,y-4,.8,4.5);ctx.fillRect(x-.5,y-2.2,4.5,.8)}})}
  if(!c.broken){ctx.fillStyle='rgba(170,215,255,.28)';ctx.fillRect(c.x+3,c.y+3,c.w-6,c.h-6);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(c.x+5,c.y+5,c.w*.3,2);if(c.hp<3){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(c.x+c.w*.4,c.y+c.h*.3);ctx.lineTo(c.x+c.w*.6,c.y+c.h*.7);ctx.lineTo(c.x+c.w*.3,c.y+c.h*.6);ctx.stroke()}}
  else{ctx.fillStyle='rgba(220,240,255,.7)';for(let i=0;i<7;i++){const x=c.x+((i*37)%100)/100*c.w,y=c.y+((i*61)%100)/100*c.h;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4,y+2);ctx.lineTo(x+1,y+5);ctx.fill()}}}
 // counter and register
 {const c=rm.counter;ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(c.x+3,c.y+5,c.w,c.h);ctx.fillStyle=rm.kind==='jewel'?'#2a2530':rm.kind==='bank'?'#7a5a3a':'#8a6a4a';ctx.fillRect(c.x,c.y,c.w,c.h);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(c.x,c.y,c.w,4);
  if(rm.kind==='bank'){ctx.fillStyle='rgba(170,215,255,.3)';ctx.fillRect(c.x,c.y-4,c.w,3)}
  const rx=rm.clerk.x-10;ctx.fillStyle='#26262c';ctx.fillRect(rx,c.y+4,20,13);ctx.fillStyle=rm.reg?'#4bd18a':'#555';ctx.fillRect(rx+3,c.y+6,14,5)}
 // back wall decor: menu board / sign
 ctx.fillStyle=wallC;ctx.fillRect(0,0,rm.W,20);ctx.fillRect(0,0,20,rm.H);ctx.fillRect(rm.W-20,0,20,rm.H);ctx.fillRect(0,rm.H-20,rm.W/2-30,20);ctx.fillRect(rm.W/2+30,rm.H-20,rm.W/2-30,20);
 ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(0,18,rm.W,2);
 ctx.fillStyle='rgba(160,210,240,.45)';ctx.fillRect(34,rm.H-14,rm.W/2-80,8);ctx.fillRect(rm.W/2+46,rm.H-14,rm.W/2-80,8);
 ctx.fillStyle='#3a2f28';ctx.fillRect(rm.W/2-26,rm.H-22,52,12);ctx.fillStyle='rgba(255,255,255,.5)';ctx.font='700 7px Rubik,system-ui,sans-serif';ctx.fillText('EXIT',rm.W/2,rm.H-6);
 {const aw=AWN[rm.s.menu]||['#333','#ddd'];ctx.font='12px Bungee,Impact,sans-serif';const tw=ctx.measureText(rm.s.n.toUpperCase()).width+20;ctx.fillStyle=aw[0];ctx.fillRect(rm.W/2-tw/2,2,tw,16);ctx.fillStyle=aw[1];ctx.fillText(rm.s.n.toUpperCase(),rm.W/2,10.5)}
 // people, Dale, tracers
 for(const p of rm.people)if(p.dead)drawCorpse({x:p.x,y:p.y,a:p.da,col:p.col,skin:p.skin,hair:p.hair,cop:p.cop});
 for(const p of rm.people){if(p.dead)continue;const q=p.cower?Object.assign({},p,{moving:0}):p;drawPed(q,0);
  if(p.guard||p.cop){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle='#141414';ctx.fillRect(5,-1.4,9,2.8);ctx.restore()}
}
 drawDale(P.x,P.y,P.a,P.moving,P.wob,P.run);
 ctx.lineCap='round';for(const s of rm.shots){ctx.strokeStyle=s.e?'rgba(255,170,90,'+(s.l/.08)+')':'rgba(255,240,170,'+(s.l/.08)+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.x0,s.y0);ctx.lineTo(s.x1,s.y1);ctx.stroke()}ctx.lineCap='butt';
 for(const f of rm.fx){ctx.globalAlpha=clamp(f.l/f.ml,0,1);ctx.fillStyle=f.c;ctx.fillRect(f.x-f.s/2,f.y-f.s/2,f.s,f.s)}ctx.globalAlpha=1;
 // alarm strobe
 if(rm.alarm){const on=Math.sin(t*10)>0;ctx.fillStyle='rgba(255,20,30,'+(on?.16:.05)+')';ctx.fillRect(0,0,rm.W,rm.H);ctx.fillStyle=on?'#ff3030':'#5a1010';for(const[x,y]of[[24,24],[rm.W-24,24]]){ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}}
 // speech bubbles in screen space
 const toS=(x,y)=>[(x-(rm.W/2+sx))*Z+mx0,(y-(rm.H/2+sy))*Z+my0];ctx.setTransform(DPR,0,0,DPR,0,0);
 for(const p of rm.people)if(!p.dead&&p.say&&p.sayT>0){const[x,y]=toS(p.x,p.y);bubble(p.say,x,y-8*Z)}
 if(flash>0){ctx.fillStyle='rgba(255,40,40,'+(flash*.6)+')';ctx.fillRect(0,0,W,H)}}
// ---------- lost parcels
let PFOUND=new Set();
function updParcels(){const px=P.car?P.car.x:P.x,py=P.car?P.car.y:P.y,r=P.car?30:20;
 for(const q of PARCELS){if(PFOUND.has(q.i))continue;if(Math.abs(q.x-px)<r&&Math.abs(q.y-py)<r){PFOUND.add(q.i);const n=PFOUND.size;let v=150;
   if(n===PARCELS.length){v+=25000;toast('Every lost parcel found! +$25,150');radio('Parcelpal HQ: ...is that Dale? How did you find ALL of them?')}
   else if(n%10===0){v+=1000;toast('Lost parcel '+n+' of '+PARCELS.length+' · bonus +$1,150')}else toast('Lost parcel '+n+' of '+PARCELS.length+' · +$150');addCash(v);burst(q.x,q.y,14,'#ffd23a',2.4,.6,2.4);vib(20);save()}}}
function drawParcel(q){const g=Math.sin(t*2.2+q.i)>.93;ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(q.x-6,q.y-3,14,11);ctx.fillStyle='#b07a44';ctx.fillRect(q.x-7,q.y-6,14,11);ctx.fillStyle='#8a5a2e';ctx.fillRect(q.x-7,q.y+2,14,3);ctx.fillStyle='#e8d6a8';ctx.fillRect(q.x-1.2,q.y-6,2.4,11);ctx.fillStyle='#ff6a1a';ctx.fillRect(q.x+2,q.y-4,4,3);
 if(g){ctx.fillStyle='rgba(255,240,200,.95)';ctx.fillRect(q.x-.6,q.y-14,1.2,10);ctx.fillRect(q.x-5,q.y-9.6,10,1.2)}}

// ---------- the bank line: people wait, a teller frees up, everyone shuffles forward, the done customer walks out
function lineStep(rm,p,dt,k){if(!p.path.length){const q=rm.queue[p.qi];if(!q){p.moving=0;return}if(hyp(q[0]-p.x,q[1]-p.y)>2)p.path.push([q[0],q[1]]);else{p.moving=0;p.a+=ad(p.a,q[2])*.1;return}}
 const[tx,ty]=p.path[0],dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy);if(d<2.5){p.path.shift();if(!p.path.length&&p.out){p.gone=1;p.dead=1;p.x=-999}return}
 const sp=Math.min(d,.75*k);p.x+=dx/d*sp;p.y+=dy/d*sp;p.a=Math.atan2(dy,dx);p.moving=1;p.wob+=dt*7}
function queueTick(rm,dt){if(rm.people.some(p=>p.gone))rm.people=rm.people.filter(p=>!p.gone);const L=rm.people.filter(p=>p.line&&!p.dead&&!p.panic&&!p.out),busy=new Set(L.map(p=>p.qi)),[x0,x1]=rm.qx,W=rm.W,H=rm.H;
 rm.qT-=dt;if(rm.qT<=0){rm.qT=rnd(6,11);const done=L.filter(p=>p.qi<2&&!p.path.length);if(done.length){const p=pick(done);p.out=1;busy.delete(p.qi);p.qi=-1;const sx=p.x<W/2?x0-28:x1+28;p.path=[[sx,104],[sx,240],[W/2,H-14]];
}}
 rm.aT=(rm.aT===undefined?rnd(4,8):rm.aT)-dt;if(rm.aT<=0){rm.aT=rnd(6,12);if(L.length<6){const n=mkPed(W/2,H-16,{cust:1,beh:'idle',a:-Math.PI/2,line:1,qi:99,path:[[x0-26,232],[x0-26,180]]});n.walkIn=1;rm.people.push(n)}}
 // fill gaps from the front: tellers first, then each slot pulls in the person behind it
 for(let s=0;s<rm.queue.length;s++){if(busy.has(s))continue;const nxt=L.filter(p=>p.qi>s&&!(p.qi<2)).sort((a,b)=>a.qi-b.qi)[0];if(!nxt||nxt.path.length)continue;if(nxt.qi!==99){const q=rm.queue[nxt.qi];if(hyp(q[0]-nxt.x,q[1]-nxt.y)>4)continue}if(nxt.qi!==99&&nxt.qi!==s+1&&!(s<2&&nxt.qi===2))continue;
  if(s<2&&nxt.qi!==2)continue;busy.delete(nxt.qi);if(nxt.qi===99){const last=Math.max(1,...L.filter(p=>p.qi<99).map(p=>p.qi));if(last+1>=rm.queue.length)continue;nxt.qi=last+1;for(let q=rm.queue.length-1;q>nxt.qi;q--)nxt.path.push([rm.queue[q][0],rm.queue[q][1]])}else{if(s<2)nxt.path=[[171,108]];nxt.qi=s}busy.add(nxt.qi)}}

// display-case goods, drawn as the actual things on little velvet pads
function caseItem(k,x,y,gem){const c=ctx,gold='#e3b84a',silver='#d4d6da';c.fillStyle=k==='phone'||k==='camera'?'#2b2f3a':'#4a1830';c.fillRect(x-5,y-5,10,10);c.fillStyle='rgba(255,255,255,.06)';c.fillRect(x-5,y-5,10,2);
 c.lineWidth=1.1;
 if(k==='ring'){c.strokeStyle=gold;c.beginPath();c.arc(x,y+.6,2.4,0,7);c.stroke();c.fillStyle=gem;c.beginPath();c.moveTo(x,y-3.6);c.lineTo(x+1.4,y-2);c.lineTo(x,y-.8);c.lineTo(x-1.4,y-2);c.fill()}
 else if(k==='necklace'){c.strokeStyle=gold;c.setLineDash([1,1]);c.beginPath();c.moveTo(x-3.8,y-3.6);c.quadraticCurveTo(x,y+4.2,x+3.8,y-3.6);c.stroke();c.setLineDash([]);c.fillStyle=gem;c.beginPath();c.arc(x,y+1.6,1.3,0,7);c.fill()}
 else if(k==='watch'){c.fillStyle='#3a2a20';c.fillRect(x-1.2,y-4.6,2.4,9.2);c.fillStyle=silver;c.beginPath();c.arc(x,y,2.6,0,7);c.fill();c.fillStyle='#1a1d24';c.beginPath();c.arc(x,y,1.8,0,7);c.fill();c.strokeStyle=silver;c.lineWidth=.5;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-1.4);c.moveTo(x,y);c.lineTo(x+1,y);c.stroke()}
 else if(k==='earrings'){for(const o of[-1.8,1.8]){c.fillStyle=silver;c.beginPath();c.arc(x+o,y-1,.9,0,7);c.fill();c.fillStyle=gem;c.beginPath();c.arc(x+o,y+1.4,1.2,0,7);c.fill()}}
 else if(k==='bracelet'){c.strokeStyle=silver;c.lineWidth=1.3;c.beginPath();c.ellipse(x,y,3.6,2.4,0,0,7);c.stroke();c.fillStyle=gem;c.fillRect(x-.6,y-3,1.2,1.2)}
 else if(k==='chain'){c.strokeStyle=gold;c.lineWidth=1.4;c.setLineDash([1.4,.8]);c.beginPath();c.ellipse(x,y,3.4,3,0,0,7);c.stroke();c.setLineDash([])}
 else if(k==='phone'){c.fillStyle='#111';rrect(c,x-2.4,y-4,4.8,8,1);c.fill();c.fillStyle='#3d5a80';c.fillRect(x-1.8,y-3.2,3.6,6)}
 else if(k==='camera'){c.fillStyle='#1b1c20';c.fillRect(x-3.8,y-2.4,7.6,5);c.fillStyle='#2d2f36';c.fillRect(x-2.6,y-3.4,2.4,1.2);c.fillStyle='#5a6070';c.beginPath();c.arc(x+.6,y+.1,1.8,0,7);c.fill();c.fillStyle='#0a0b0e';c.beginPath();c.arc(x+.6,y+.1,1,0,7);c.fill()}}
