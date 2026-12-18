// Last Delivery: Game state, spawning helpers and new-game reset
// ---------- state
const CARC=['#d23b3b','#2f6fd6','#e8e2d0','#3a3a40','#2e9e5b','#e0b12a','#8c4fd0','#c96a2b','#5fb8c9'];
const SKIN=['#f1c9a5','#c68e60','#8d5a3b','#5a3a26','#e8b48a'];
const WD={fists:{n:'Fists',rate:.35,melee:1,dmg:30},pistol:{n:'Pistol',rate:.28,dmg:34,sp:.05,v:15,c:1},smg:{n:'SMG',rate:.085,dmg:16,sp:.12,v:16,c:1},shotgun:{n:'Shotgun',rate:.75,dmg:22,sp:.32,v:14,c:7},rocket:{n:'Rocket launcher',rate:1.1,dmg:200,sp:0,v:9,c:1,ex:1}};
const ORDER=['fists','pistol','smg','shotgun','rocket'];
const IK={grenade:{c:'#6b8f3a',l:'GR'},molotov:{c:'#d86a20',l:'MO'},smg:{c:'#3aa0ff',l:'SMG'},shotgun:{c:'#ff9f1a',l:'SG'},rocket:{c:'#ff3b5c',l:'RPG'},health:{c:'#3ee07a',l:'+'},armor:{c:'#5cc8ff',l:'A'},cash:{c:'#3ecf5a',l:'$'},pammo:{c:'#e8d23a',l:'AM'}};
let P,cars=[],peds=[],bul=[],fx=[],dec=[],drops=[],itemSpots=[];
let heat=0,lastCrime=-99,cash=0,kills=0,copKills=0,t=0,mode='title',won=false,shake=0,flash=0,toastT=0;
const cam={x:0,y:0};
const stars=()=>heat>=35?5:heat>=20?4:heat>=10?3:heat>=4?2:heat>=1?1:0;

function mkCar(x,y,a,o){o=o||{};const ty=o.type||(o.cop?'cop':o.van?'van':o.sport?'sport':pickType(o.parked));const sz=VT[ty]||VT.sedan;
 const c=Object.assign({x,y,a,v:0,hp:{truck:170,bus:220,suv:120,pickup:120,compact:80}[ty]||100,col:ty==='taxi'?'#f2c21b':ty==='bus'?pick(['#2a64c4','#e8e6e0','#2e8b57']):pick(CARC),drv:'npc',cop:0,van:0,wreck:0,wt:0,stuck:0,rev:0,drop:0,type:ty,len:sz[0],wid:sz[1],base:ty==='bus'||ty==='truck'?rnd(1.8,2.3):rnd(2,2.8),panic:0},o);
 if(ty==='truck'&&!c.brand){const b=pick([['FRESHCO','#2e8b57'],['MOVE-IT','#c4302b'],['ACE MOVERS','#2a64c4'],['LAKE DAIRY','#2a64c4'],['',''],['','']]);c.brand=b[0];c.brandC=b[1]}
 c.len=sz[0];c.wid=sz[1];if(o.len)c.len=o.len;if(o.wid)c.wid=o.wid;return c}
function mkPed(x,y,o){return Object.assign({x,y,a:rnd(0,7),hp:40,cop:0,alert:0,col:pick(['#e05a47','#3b7dd8','#f0c33c','#4bb07a','#d6d6d6','#9b59b6','#e8833a','#333','#c74d8a']),skin:pick(SKIN),hair:pick(['#2a1a10','#4a2c17','#111','#a8742e','#d9c08a','#5a2a1a','#777']),panic:0,tm:0,cd:rnd(.5,1.5),wob:rnd(0,7),moving:0,beh:'walk'},o||{})}
const mkCop=(x,y,o)=>mkPed(x,y,Object.assign({cop:1,hp:60,col:'#1d3f8a'},o||{}));
function clearAt(x,y){for(const c of cars)if(hyp(c.x-x,c.y-y)<70)return false;return true}
function roadPt(minD,maxD){for(let n=0;n<30;n++){const h=Math.random()<.5,k=Math.floor(Math.random()*(N+1)),dir=Math.random()<.5?1:-1,rw=(h?RWY:RWX)[k],c=(h?RY:RX)[k]+rw/2,al=rnd(120,WS-120);if(h?!hLive(k,cxOf(al)):!vLive(k,cyOf(al)))continue;
  {const ar=h?RX:RY,aw=h?RWX:RWY;let bad=0;for(let q=0;q<=N;q++)if(al>ar[q]-45&&al<ar[q]+aw[q]+45){bad=1;break}if(bad)continue}
  const lo=laneOff(nLanes(rw)>1&&Math.random()<.5?1:0);let x,y,a;if(h){x=al;y=c+dir*lo;a=dir>0?0:Math.PI}else{x=c-dir*lo;y=al;a=dir>0?Math.PI/2:-Math.PI/2}
  const d=hyp(x-P.x,y-P.y);if(d>minD&&d<maxD)return{x,y,a}}return null}
function walkPt(minD,maxD){for(let n=0;n<30;n++){const bl=pick(blocks),s=Math.floor(Math.random()*4),of=rnd(13,SW-8),{w,h}=bl,al=rnd(0,s<2?w:h);let x,y;
  if(bl.park||bl.type==='plaza'){x=bl.x+rnd(10,w-10);y=bl.y+rnd(10,h-10)}else if(s===0){x=bl.x+al;y=bl.y+of}else if(s===1){x=bl.x+al;y=bl.y+h-of}else if(s===2){x=bl.x+of;y=bl.y+al}else{x=bl.x+w-of;y=bl.y+al}
  const d=hyp(x-P.x,y-P.y);if(d>minD&&d<maxD&&!inB(x,y))return{x,y}}return null}

function reset(full){room=null;if(typeof CREWS!=='undefined'){CREWS.forEach(c=>{c.peds=[];c.looted=0});WORKERS.forEach(w=>w.p=null);ENCS.length=0;task=null;cat=null}if(typeof P!=='undefined'&&P)P.wp=null;document.body.classList.remove('inroom');
 const vy=RY[4]+RWY[4]/2+laneOff(0),vx=RX[5]+RWX[5]+90,old=P;
 P={x:vx,y:vy+34,a:-Math.PI/2,hp:100,ar:0,car:null,wpn:['fists','pistol'],wi:1,ammo:{pistol:full?48:24,smg:0,shotgun:0,rocket:0},thr:{grenade:full?2:0,molotov:full?1:0},tk:'grenade',tcd:0,cd:0,hid:0,still:0,robT:0,hurtT:0,wob:0,moving:0,eff:{},
  fit:!full&&old?old.fit:-1,owned:!full&&old?old.owned:[],inv:!full&&old?old.inv:{},lastShot:-99,unseenT:99};
 cars=[mkCar(vx,vy,0,{drv:null,van:1,col:'#f4efe6',hp:140})];peds=[];bul=[];nades=[];fx=[];drops=[];fires=[];pendXp=[];heli=null;heliCD=0;flocks=[];heat=0;lastCrime=-99;
 if(full){PFOUND=new Set();P.scan=0;P.phones=0;dec=[];cash=150;kills=0;copKills=0;won=false;t=0;spots.forEach(s=>s.cd=0);mkItems();M.i=0;M.active=null;M.tg=null}
 for(let n=0;n<30;n++){const q=walkPt(60,800);if(q)peds.push(mkPed(q.x,q.y,{beh:pick(['walk','walk','walk','idle','phone','jog'])}))}
 for(let n=0;n<12;n++){const q=roadPt(160,900);if(q&&clearAt(q.x,q.y))cars.push(mkCar(q.x,q.y,q.a,{v:2.5}))}
 for(const bl of blocks){for(const st of bl.stalls)if(Math.random()<(bl.type==='mall'?.55:.42))cars.push(mkCar(st.x,st.y,st.a,{drv:null,parked:1}));for(const st of bl.dstalls||[])cars.push(mkCar(st.x,st.y,st.a,{drv:null,parked:1}))}
 cam.x=P.x;cam.y=P.y;lastH=''}
function mkItems(){itemSpots=[{x:RX[5]+RWX[5]+40,y:RY[4]+RWY[4]+12,k:'smg',t:0},{x:RX[5]+RWX[5]+150,y:RY[4]+RWY[4]+12,k:'shotgun',t:0}];
 const kinds='grenade grenade grenade grenade molotov molotov molotov molotov smg smg smg smg smg smg shotgun shotgun shotgun shotgun shotgun rocket rocket rocket health health health health health health health armor armor armor armor armor'.split(' ');
 for(const k of kinds){const q=walkPt(250,1e9);if(q)itemSpots.push({...q,k,t:0})}}

