// Last Delivery: Day and night, corner crews and drug deals, street workers, and weirdos with odd jobs
// ---------- clock: one game day is the same length as the light cycle (about 4 minutes)
function gameHour(){let h=((t/38-Math.PI/2)/(2*Math.PI)*24)%24;if(h<0)h+=24;return h}
const isNight=()=>{const h=gameHour();return h>=20||h<5};
let wasNight=null,lastClk='';
function updClock(){const h=gameHour(),hh=Math.floor(h),mm=Math.floor((h-hh)*6)*10,n=isNight(),v=(n?'☾ ':'☀ ')+((hh%12)||12)+':'+String(mm).padStart(2,'0')+(hh<12?' AM':' PM');
 if(v!==lastClk){lastClk=v;const e=$('clock');e.textContent=v;e.classList.toggle('night',n)}
 if(wasNight!==null&&n!==wasNight&&mode==='play')toast(n?'Night falls. Cops see less and fewer people call 911':'Sunrise. More eyes on the street');wasNight=n}
// ---------- talk panel used by everyone on the street
let TALK=null;
function openTalk(title,sub,text,opts){mode='menu';inp.fire=0;joy=null;TALK=opts;const p=$('panel');p.dataset.kind='talk';p.classList.add('sheet');
 $('pbody').innerHTML=sheetHead(title,sub)+'<div class="pl"><p class="talk">'+text+'</p></div><div class="pf">'+opts.map((o,i)=>'<button data-tk="'+i+'"'+(o.hot?' class="hot"':o.ghost?' class="ghost2"':'')+(o.dis?' disabled':'')+'>'+o.lab+'</button>').join('')+'</div>';p.hidden=false}
$('pbody').addEventListener('click',e=>{const b=e.target.closest('[data-tk]');if(!b||!TALK)return;e.stopPropagation();const o=TALK[+b.dataset.tk];TALK=null;closePanel();if(o&&o.fn)o.fn()});
function fadeCut(text,then){const f=$('fade');f.textContent=text||'';f.classList.add('on');mode='cut2';setTimeout(()=>{if(then)then();setTimeout(()=>{f.classList.remove('on');if(mode==='cut2')mode='play'},700)},1500)}
// ---------- the rough side of town
const sketchy=bl=>bl.type==='ind'||bl.type==='lot'||bl.type==='build'||(bl.i<=3&&bl.j>=5)||(bl.j>=8&&bl.i>=4&&bl.type==='res');
const CREWS=[],WORKERS=[];{const R=srand(4242);
 for(const bl of blocks){if(!sketchy(bl)||bl.type==='shore')continue;if(CREWS.length<11&&R()<.55){let x,y;
   if(bl.lot&&bl.stalls.length&&R()<.5){const s=bl.stalls[Math.floor(R()*bl.stalls.length)];x=s.x;y=s.y}else{x=bl.x+(R()<.5?12:bl.w-12);y=bl.y+(R()<.5?12:bl.h-12)}
   if(!inB(x,y)&&!inDiag(x,y,30))CREWS.push({x,y,peds:[],bt:R()*10+4,day:R()<.35,off:0})}
  else if(WORKERS.length<6&&R()<.35){const x=bl.x+(R()<.5?11:bl.w-11),y=bl.y+bl.h*(.3+R()*.4);if(!inB(x,y)&&!inDiag(x,y,30))WORKERS.push({x,y,p:null,off:0})}}}
const LINES={deal:['You good?','What you need?','Keep it moving.','Cash first.'],look:['Five-oh!','Cops! Scatter!'],work:['Hey sugar.','Looking for a date?','Slow night, huh?','You lost, baby?','Nice van.']};
function spawnCrew(c){const d=mkPed(c.x,c.y,{beh:'group',gx:c.x+12,gy:c.y,keep:1,crewD:c,col:'#2a2a33',dark:'#1d1d24',cap:'#111',hp:55});const n=1+Math.floor(Math.random()*2);c.peds=[d];peds.push(d);
 for(let k=0;k<n;k++){const a=rnd(0,7),q={x:c.x+Math.cos(a)*18,y:c.y+Math.sin(a)*18};solid(q,8);const l=mkPed(q.x,q.y,{beh:'group',gx:c.x,gy:c.y,keep:1,crew:c,col:pick(['#3a3f4a','#5a2a2a','#2a4a3a','#8a8a8a']),hp:45});c.peds.push(l);peds.push(l)}}
function dropCrew(c,scatter){for(const p of c.peds){if(p.dead)continue;if(scatter){p.keep=0;p.beh='walk';p.panic=rnd(4,7);attachRing(p)}else p.gone=1}if(!scatter)peds=peds.filter(p=>!p.gone);c.peds=[]}
function updCrews(dt){const night=isNight();
 for(const c of CREWS){const d=hyp(c.x-P.x,c.y-P.y),act=(night||c.day)&&t>c.off;
  if(act&&d<900&&!c.peds.length)spawnCrew(c);if((!act||d>1300)&&c.peds.length&&!c.peds.some(p=>p.dead))dropCrew(c,false);if(!c.peds.length)continue;
  const dl=c.peds[0];
  if(dl.dead&&!c.looted){c.looted=1;const v=Math.round(rnd(150,420)/10)*10;addCash(v);P.inv.weed=(P.inv.weed||0)+1;toast('+$'+v+' and a bag from the dealer\'s stash');c.off=t+220;for(const p of c.peds)if(!p.dead){p.keep=0;p.beh='walk';p.panic=8;attachRing(p)}c.peds=[];continue}
  if(c.looted&&t>c.off)c.looted=0;
  // lookouts call out the cops
  if(peds.some(q=>q.cop&&!q.dead&&hyp(q.x-c.x,q.y-c.y)<260)||cars.some(q=>q.drv==='cop'&&hyp(q.x-c.x,q.y-c.y)<300)){const l=c.peds.find(p=>!p.dead&&p!==dl)||dl;l.say=pick(LINES.look);l.sayT=2;dropCrew(c,true);c.off=t+60;continue}
  // buyers walk up, hand over cash, and walk off
  c.bt-=dt*(night?1.6:1);if(c.bt<=0&&d<750){c.bt=rnd(10,22);const a=rnd(0,7),b={x:c.x+Math.cos(a)*230,y:c.y+Math.sin(a)*230};solid(b,8);if(!inB(b.x,b.y)){const by=mkPed(b.x,b.y,{beh:'go',tx:c.x+rnd(-14,14),ty:c.y+rnd(10,18),keep:1,buyer:c,onArr:p=>{p.say='Thanks.';p.sayT=1.6;if(!dl.dead){dl.say=pick(LINES.deal);dl.sayT=1.6}burst(p.x,p.y-6,6,'#7dff8a',1.2,.5,2);p.keep=0;p.beh='walk';attachRing(p)}});peds.push(by)}}}}
function updWorkers(){const night=isNight();
 for(const w of WORKERS){const d=hyp(w.x-P.x,w.y-P.y),act=night&&t>w.off;
  if(act&&d<900&&!w.p){w.p=mkPed(w.x,w.y,{beh:'idle',keep:1,worker:w,col:pick(['#e0318a','#9b30ff','#ff4b4b','#f2f2f2','#2ad1c8']),hair:pick(['#111','#e8c46a','#a33','#5a3a1a','#d0d0d0']),skin:pick(['#f1c9a5','#d8a47f','#8d5a3b','#5c3a24']),hp:35});peds.push(w.p)}
  if(w.p&&(w.p.dead||!act||d>1300||!peds.includes(w.p))){if(!w.p.dead&&w.p.keep){w.p.gone=1;peds=peds.filter(p=>!p.gone)}w.p=null}
  if(w.p&&!w.p.dead&&d<260&&Math.random()<.004&&!w.p.say){w.p.say=pick(LINES.work);w.p.sayT=2.2;w.p.a=Math.atan2(P.y-w.p.y,P.x-w.p.x)}}}
function nearWorker(r){for(const w of WORKERS)if(w.p&&!w.p.dead&&hyp(w.p.x-(P.car||P).x,w.p.y-(P.car||P).y)<r)return w;return null}
function workerTalk(w){if(!P.car){openTalk('Working girl','On the corner','"Not out here, sugar. Come back with a car."',[{lab:'Okay',ghost:1}]);return}
 openTalk('Working girl','Leaning in the window','"Looking for some company? Sixty bucks."',[{lab:'Pay $60',hot:1,dis:cash<60,fn:()=>{addCash(-60);const p=w.p;w.p=null;if(p){p.gone=1;peds=peds.filter(q=>!q.gone)}w.off=t+180;
   const seen=peds.some(q=>q.cop&&!q.dead&&hyp(q.x-P.x,q.y-P.y)<300);fadeCut('Later…',()=>{P.hp=Math.min(100,P.hp+40);eff('calm',60);toast('Feeling relaxed. Wanted level fades faster for a minute');if(seen)crimeNow(4)})}},{lab:'Not tonight',ghost:1}])}
// ---------- weirdos: someone strange shows up every few minutes with an odd job
const ENCS=[];let encT=90,cat=null;
const WEIRD=[
 {id:'terry',n:'Tinfoil Terry',sub:'Hat made of foil',col:'#7a7f88',cap:'#c9ced6',text:'"They\'re listening. Take this envelope to the drop spot. 90 seconds. Do NOT open it."',go(e){const q=walkPt(700,1300);if(!q)return;task={kind:'drop',x:q.x,y:q.y,left:90,pay:350,lab:'Deliver Terry\'s envelope'};P.wp={x:q.x,y:q.y};gpsT=0}},
 {id:'barb',n:'Bathrobe Barb',sub:'Fuzzy slippers, worried',col:'#e8a0c0',text:'"Have you seen my cat? Orange, fat, answers to Meatball. He got out again."',go(e){const q=walkPt(350,700);if(!q)return;cat={x:q.x,y:q.y,carried:0,e};task={kind:'cat',left:240,pay:250,lab:'Find Meatball the cat',e};P.wp={x:q.x+rnd(-140,140),y:q.y+rnd(-140,140)};gpsT=0;toast('Barb thinks he went that way')}},
 {id:'gary',n:'Sweaty Gary',sub:'Shuffling a coin',col:'#c9b48a',text:'"Pick a hand. Win and I double your hundred. Lose and it\'s mine."',bet:1},
 {id:'dennis',n:'Doomsday Dennis',sub:'Sandwich board: THE END IS NEAR',col:'#6b5a3a',text:'"The end is near, friend. Take my stuff. I won\'t be needing it."',gift:1},
 {id:'hank',n:'Hungry Hank',sub:'Staring at your pockets',col:'#4a6b8a',text:'"Got a burger? A taco? Anything? I\'d pay good money. Real money."',food:1}];
let task=null;
function spawnEnc(){const w=pick(WEIRD.filter(q=>!ENCS.some(e=>e.w===q)));if(!w)return;const q=walkPt(260,420);if(!q)return;
 const p=mkPed(q.x,q.y,{beh:'idle',keep:1,weird:w,col:w.col,cap:w.cap,hp:40});peds.push(p);ENCS.push({w,p,born:t});toast('Someone strange is hanging around nearby');}
function updEnc(dt){if(mode!=='play')return;encT-=dt;if(encT<=0&&!ENCS.length&&!task&&stars()===0){encT=rnd(150,260);spawnEnc()}
 for(let i=ENCS.length-1;i>=0;i--){const e=ENCS[i];if(e.p.dead||t-e.born>260||hyp(e.p.x-P.x,e.p.y-P.y)>1600){if(!e.p.dead)e.p.keep=0;ENCS.splice(i,1);continue}if(!e.p.say&&Math.random()<.01){e.p.say='?';e.p.sayT=1.4}}
 if(task){task.left-=dt;const px=(P.car||P).x,py=(P.car||P).y;
  if(task.kind==='drop'&&hyp(task.x-px,task.y-py)<60){addCash(task.pay);toast('Envelope delivered. Terry\'s cash: +$'+task.pay);P.wp=null;task=null}
  else if(task&&task.kind==='cat'&&cat){if(!cat.carried&&hyp(cat.x-px,cat.y-py)<26&&!P.car){cat.carried=1;task.lab='Bring Meatball back to Barb';const e=task.e;if(e&&!e.p.dead){P.wp={x:e.p.x,y:e.p.y};gpsT=0}toast('Got him. He\'s heavy')}
   if(cat.carried&&task.e&&!task.e.p.dead&&hyp(task.e.p.x-P.x,task.e.p.y-P.y)<50){addCash(task.pay);toast('"MEATBALL!" Barb pays you $'+task.pay);task.e.p.say='My baby!';task.e.p.sayT=2;P.wp=null;cat=null;task=null}}
  if(task&&task.left<=0){toast('Too slow. '+task.lab+' failed');if(task.kind==='drop')P.wp=null;cat=null;task=null}}
 const el=$('task'),v=task?task.lab+' · '+Math.ceil(task.left)+'s':'';if(el.textContent!==v){el.textContent=v;el.hidden=!v}}
function encTalk(e){const w=e.w,done=()=>{e.p.keep=0;e.p.beh='walk';attachRing(e.p);ENCS.splice(ENCS.indexOf(e),1)};
 if(w.bet){openTalk(w.n,w.sub,w.text,[{lab:'Bet $100',hot:1,dis:cash<100,fn:()=>{if(Math.random()<.5){addCash(100);toast('Left hand. You win $100');e.p.say='Aw, man.';e.p.sayT=2}else{addCash(-100);toast('Wrong hand. Gary keeps $100');e.p.say='Better luck next time!';e.p.sayT=2}done()}},{lab:'Pass',ghost:1}]);return}
 if(w.gift){openTalk(w.n,w.sub,w.text,[{lab:'Take it',hot:1,fn:()=>{const r=Math.random();done();
   if(r<.28){toast('It\'s a setup!');e.p.say='NOW, BOYS!';e.p.sayT=2;for(let k=0;k<3;k++){const a=rnd(0,7),q={x:P.x+Math.cos(a)*170,y:P.y+Math.sin(a)*170};solid(q,9);peds.push(mkPed(q.x,q.y,{foe:1,hp:50,col:'#3a3a3a',cap:'#1a1a1a',keep:1,beh:'idle'}))}}
   else if(r<.55){P.thr.grenade=(P.thr.grenade||0)+2;toast('Two grenades. Dennis was ready for the end')}else if(r<.8){addCash(500);toast('A coffee can full of cash: +$500')}else{P.inv.burger=(P.inv.burger||0)+1;P.inv.beer=(P.inv.beer||0)+2;toast('A burger and two warm beers')}lastH=''}},{lab:'No thanks',ghost:1}]);return}
 if(w.food){const f=['burger','taco','donut','jerky'].find(k=>P.inv[k]>0);openTalk(w.n,w.sub,f?w.text:'"Got a burger? A taco? Anything? Bring me something and I\'ll make it worth it."',
   f?[{lab:'Give '+GOODS[f].n,hot:1,fn:()=>{P.inv[f]--;addCash(250);toast('Hank pays $250 for a '+GOODS[f].n.toLowerCase()+'. Worth it');done()}},{lab:'Keep it',ghost:1}]:[{lab:'I\'ll look around',ghost:1}]);return}
 openTalk(w.n,w.sub,w.text,[{lab:'Deal',hot:1,fn:()=>{w.go(e);done()}},{lab:'No way',ghost:1}])}
function extraInters(){const a=[];for(const c of CREWS){const d=c.peds[0];if(d&&!d.dead&&!d.panic)a.push({x:d.x,y:d.y,n:'Corner dealer',menu:'dealer'})}
 for(const e of ENCS)if(!e.p.dead)a.push({x:e.p.x,y:e.p.y,n:e.w.n,menu:'weird',enc:e});for(const w of WORKERS)if(w.p&&!w.p.dead)a.push({x:w.p.x,y:w.p.y,n:'Working girl',menu:'worker',wk:w});return a}
function updNight(dt){updCrews(dt);updWorkers();updEnc(dt)}
function drawNight(vis){if(cat&&!cat.carried&&vis(cat.x,cat.y)){const x=cat.x,y=cat.y+Math.sin(t*3)*.5;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+2,y+3,9,5,0,0,7);ctx.fill();ctx.fillStyle='#e8892a';ctx.beginPath();ctx.ellipse(x,y,9,6,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(x+8,y-2,4.5,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(x+6,y-5);ctx.lineTo(x+7,y-9);ctx.lineTo(x+9,y-5);ctx.moveTo(x+9,y-5);ctx.lineTo(x+11,y-9);ctx.lineTo(x+12,y-4);ctx.fill();ctx.strokeStyle='#e8892a';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-8,y);ctx.quadraticCurveTo(x-14,y-4+Math.sin(t*4)*3,x-12,y-10);ctx.stroke();ctx.fillStyle='#b5651d';ctx.fillRect(x-3,y-5,2,8);ctx.fillRect(x+1,y-5,2,8)}
 if(cat&&cat.carried){ctx.fillStyle='#e8892a';ctx.beginPath();ctx.arc(P.x+7,P.y-7,4,0,7);ctx.fill()}
 for(const e of ENCS)if(!e.p.dead&&vis(e.p.x,e.p.y)){ctx.fillStyle='#ff8ad8';ctx.font='700 13px Rubik,system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('?',e.p.x,e.p.y-18-Math.abs(Math.sin(t*3))*4)}}
