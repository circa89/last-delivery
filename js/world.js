// Last Delivery: Bullets, items, stores, robbery, hiding, ambience and spawning
// ---------- bullets
function updBul(k,dt){for(const b of bul){if(b.dead)continue;b.l-=dt;if(b.l<=0){if(b.rk)explode(b.x,b.y,b.own==='p');b.dead=1;continue}
 if(b.rk)burst(b.x,b.y,1,'#bbb',.5,.5,4);
 for(let s=0;s<3&&!b.dead;s++){b.x+=b.vx*k/3;b.y+=b.vy*k/3;
  if(heli&&b.own==='p'&&(b.x-heli.x)**2+(b.y-heli.y)**2<700){b.dead=1;if(b.rk)explode(b.x,b.y,true);else hurtHeli(b.dmg,true);break}
  let hb=b.air?null:inB(b.x,b.y);if(hb&&hb.water)hb=null;
  if(b.x<0||b.y<0||b.x>WS||b.y>WS||hb){b.dead=1;if(hb&&hb.xp)dmgXp(hb,b.rk?999:b.dmg,b.own==='p');if(b.rk)explode(b.x,b.y,b.own==='p');else burst(b.x,b.y,3,'#ffd27a',1.5,.15,1.5);break}
  for(const p of peds){if(p.dead||(b.own==='c'&&(p.cop||p.foe)))continue;if((b.x-p.x)**2+(b.y-p.y)**2<121){b.dead=1;if(b.rk)explode(b.x,b.y,b.own==='p');else hitPed(p,b.dmg,b.own==='p','gun');break}}
  if(b.dead)break;
  for(const c of cars){if((c.wreck&&!b.rk)||(b.own==='p'&&c===P.car)||(b.own==='c'&&c.cop))continue;if(inCar(c,b.x,b.y,1)){b.dead=1;if(b.rk)explode(b.x,b.y,b.own==='p');else{hurtCar(c,b.dmg*.45,b.own==='p');burst(b.x,b.y,3,'#ffe9a8',1.6,.15,1.5);if(c===P.car)hurt(b.dmg*.15)}break}}
  if(b.dead)break;
  if(b.own==='c'&&!P.car&&(b.x-P.x)**2+(b.y-P.y)**2<144){b.dead=1;hurt(b.dmg);burst(P.x,P.y,5,'#c0151f',2,.4,2.2)}}}
 bul=bul.filter(b=>!b.dead)}

// ---------- items, stores & robbery
function take(k,v){
 if(k==='cash'){addCash(v);toast('+$'+v.toLocaleString());return 1}
 if(k==='pammo'){P.ammo.pistol+=12;return 1}
 if(k==='health'){if(P.hp>=100)return 0;P.hp=Math.min(100,P.hp+50);toast('Health');chime();return 1}
 if(k==='armor'){if(P.ar>=100)return 0;P.ar=Math.min(100,P.ar+50);toast('Body armor');chime();return 1}
 if(k==='grenade'||k==='molotov'){P.thr[k]+=k==='grenade'?2:3;if(!(P.thr[P.tk]>0))P.tk=k;toast((k==='grenade'?'Grenades':'Molotovs')+' +'+(k==='grenade'?2:3));chime();lastH='';return 1}
 giveW(k,{smg:90,shotgun:16,rocket:4}[k]);return 1}
function giveW(k,add){if(!P.wpn.includes(k)){P.wpn.push(k);P.wpn.sort((a,b)=>ORDER.indexOf(a)-ORDER.indexOf(b))}P.ammo[k]+=add;P.wi=P.wpn.indexOf(k);toast(WD[k].n+' +'+add);chime()}
function updItems(dt){const px=P.car?P.car.x:P.x,py=P.car?P.car.y:P.y,r2=P.car?900:484;
 for(const s of itemSpots){if(s.t>0){s.t-=dt;continue}if((s.x-px)**2+(s.y-py)**2<r2&&take(s.k))s.t=30}
 for(const d of drops){d.l-=dt;if(d.l>0&&(d.x-px)**2+(d.y-py)**2<r2&&take(d.k,d.v))d.l=0}
 drops=drops.filter(d=>d.l>0)}
const GOODS={
 water:{n:'Water',p:2,d:'+8 health',u:()=>heal(8)},soda:{n:'Cola',p:3,d:'+10 health',u:()=>heal(10)},
 coffee:{n:'Coffee',p:5,d:'Faster trigger finger for 25s',u:()=>eff('focus',25)},
 energy:{n:'Volt energy drink',p:6,d:'Unlocks sprinting for 40s: push the stick all the way',u:()=>eff('sprint',40)},
 donut:{n:'Glazed donut',p:4,d:'+15 health',u:()=>heal(15)},jerky:{n:'Beef jerky',p:6,d:'+18 health',u:()=>heal(18)},
 taco:{n:'Street tacos',p:7,d:'+25 health',u:()=>heal(25)},burger:{n:'Double burger',p:12,d:'+40 health',u:()=>heal(40)},
 beer:{n:'Beer',p:7,d:'Take 25% less damage for 30s, but your aim gets sloppy',u:()=>eff('drunk',30,{drunkS:.75,drunkW:0})},
 whiskey:{n:'Whiskey',p:28,d:'Take 45% less damage for 45s, aim gets very sloppy',u:()=>eff('drunk',45,{drunkS:.55,drunkW:1})},
 cigs:{n:'Cigarettes',p:12,d:'Cool head: wanted level fades 2x faster for 30s',u:()=>eff('calm',30)},
 vape:{n:'Vape',p:15,d:'Cool head for 20s',u:()=>eff('calm',20)},
 weed:{n:'Weed',p:30,d:'Slows time around you for 12s',u:()=>eff('slow',12)},
 edible:{n:'Space cake',p:45,d:'Slows time for 20s and +20 health',u:()=>{heal(20);eff('slow',20)}},
 pills:{n:'Painkillers',p:120,d:'Nothing can hurt you for 10s',u:()=>eff('inv',10)},
 rush:{n:'Rush',p:150,d:'Sprint and double fire rate for 15s. Then you crash',u:()=>eff('rush',15)},
 shrooms:{n:'Shrooms',p:90,d:'Trippy colors, and cops lose track of you more easily for 30s',u:()=>eff('trip',30)},
 armor:{n:'Body armor',p:250,d:'Full armor, put on right away',now:1,u:()=>{P.ar=100}},
 pammo:{n:'Pistol ammo',p:80,d:'24 rounds',now:1,u:()=>{if(!P.wpn.includes('pistol'))P.wpn.splice(1,0,'pistol');P.ammo.pistol+=24}},
 smgammo:{n:'SMG with 90 rounds',p:300,d:'Rapid fire',now:1,u:()=>giveW('smg',90)},
 gren:{n:'Grenades (3)',p:240,d:'Bounces, then blows up after 2 seconds',now:1,u:()=>{P.thr.grenade+=3;P.tk='grenade';lastH=''}},
 molo:{n:'Molotov cocktails (3)',p:120,d:'Smashes on impact and sets the area on fire',now:1,u:()=>{P.thr.molotov+=3;P.tk='molotov';lastH=''}},
 shells:{n:'Shotgun with 16 shells',p:350,d:'Big spread, big damage',now:1,u:()=>giveW('shotgun',16)},
 phones:{n:'Wireless headphones',p:250,d:'Take the radio with you on foot. Tap the radio pill (or N) to change stations',now:1,u:()=>{if(P.phones){toast('You already have headphones');return 0}P.phones=1;toast('Headphones on: the radio follows you on foot')}},
 scanner:{n:'Parcel scanner',p:500,d:'Shows lost Parcelpal parcels near you on the minimap',now:1,u:()=>{P.scan=1;toast('Scanner on: lost parcels show on your minimap')}},
 burner:{n:'Burner phone',p:400,d:'Call in a fake tip: drops 2 wanted stars if no cop can see you',u:()=>{if(P.seen){toast('Not while they can see you');return 0}heat=Math.max(0,heat-11);radio('Dispatch: all units, suspect reported across town.')}}};
const MENUS={mart:['water','soda','coffee','energy','donut','jerky','cigs','beer'],gas:['water','soda','coffee','energy','jerky','cigs','beer'],liquor:['beer','whiskey','cigs','molo'],donut:['donut','coffee','soda'],taco:['taco','soda','beer'],burger:['burger','soda','coffee'],vape:['vape','cigs','energy'],weed:['weed','edible'],pawn:['armor','pammo','smgammo','shells','gren','burner'],phone:['phones','burner','scanner'],jewel:[],dealer:['pills','rush','shrooms','weed','molo','gren'],bank:[]};
const TAG={mart:'Open 24 hours. Mostly.',gas:'Fuel, snacks and questionable hot dogs.',liquor:'Bottles, cans and bad decisions.',donut:'Fresh since 6 AM.',taco:'Cash only.',burger:'Smash it, stack it.',vape:'Clouds for days.',weed:'Licensed. Probably.',pawn:'No questions asked.',phone:'Phones, headphones, gadgets. No contract, no names.',dealer:'"Psst. You buying or what?"',bank:'Member FDIC.',jewel:'Fine jewelry since 1962. Please don\'t touch the glass.',thrift:'New you, old clothes.'};
const price=g=>Math.round(g.p*(PERK()==='deal'?.8:1));
let curShop=null;
function inters(){return[...spots,...thrifts,...dealers,...extraInters()]}
function updAct(){let n=null;if(!P.car&&!P.hid&&!P.rob&&mode==='play'){let bd=36;for(const s of inters()){const d=hyp(s.x-P.x,s.y-P.y);if(d<bd){bd=d;n=s}}}
 const e=$('act');if(n!==P.near){P.near=n;e.hidden=!n;if(n)e.textContent=(document.body.classList.contains('gpad')?'A · ':'')+(n.menu==='dealer'?'Talk to the dealer':n.menu==='weird'?'Talk to '+n.n:n.menu==='worker'?'Talk':'Enter '+n.n)}}
const ICO={phones:'<path d="M5 14v-2a7 7 0 0 1 14 0v2" fill="none" stroke="#2b2b33" stroke-width="2.4"/><rect x="3" y="13" width="5" height="8" rx="2" fill="#ff6a1a"/><rect x="16" y="13" width="5" height="8" rx="2" fill="#ff6a1a"/>',food:'<path d="M4 13h16a8 8 0 0 0-16 0Z" fill="#e0a040"/><rect x="3" y="14" width="18" height="3" rx="1.5" fill="#6b3a1e"/><rect x="4" y="17" width="16" height="3" rx="1.5" fill="#e0a040"/><path d="M4 13.5h16" stroke="#4bb07a" stroke-width="1.6"/>',
 drink:'<rect x="7" y="3" width="10" height="18" rx="2" fill="#d23b3b"/><rect x="7" y="8" width="10" height="5" fill="#f2f2f2"/><rect x="9" y="1.5" width="6" height="2" rx="1" fill="#bbb"/>',
 coffee:'<path d="M5 8h12l-1.5 12h-9Z" fill="#f2efe8"/><rect x="5" y="11" width="12" height="4" fill="#7a4b2a"/><path d="M17 10h2a2 2 0 0 1 0 4h-2.4" stroke="#f2efe8" stroke-width="1.6" fill="none"/><rect x="4" y="6" width="14" height="2.4" rx="1" fill="#3a2a1a"/>',
 energy:'<rect x="7" y="2" width="10" height="20" rx="2" fill="#1a1a1a"/><path d="M13 5l-4 8h3l-1 6 4-8h-3Z" fill="#c8ff3a"/>',
 booze:'<path d="M10 2h4v5l2 3v11H8V10l2-3Z" fill="#7a4b1a"/><rect x="8" y="12" width="8" height="5" fill="#f2e6c8"/><rect x="10" y="1" width="4" height="2" fill="#2a1a0a"/>',
 smoke:'<rect x="2" y="11" width="16" height="3" rx="1" fill="#f2f2f2"/><rect x="15" y="11" width="4" height="3" fill="#d88a3a"/><path d="M20 10c1-2-1-3 0-5" stroke="#aaa" stroke-width="1.4" fill="none"/>',
 weed:'<path d="M12 21V12M12 12c-1-4-1-7 0-10 1 3 1 6 0 10Zm0 0c-3-2-6-3-9-3 2 2 5 3 9 3Zm0 0c3-2 6-3 9-3-2 2-5 3-9 3Zm0 0c-2-3-5-5-7-6 1 3 4 5 7 6Zm0 0c2-3 5-5 7-6-1 3-4 5-7 6Z" fill="#4bb07a" stroke="#2e7a4a" stroke-width=".6"/>',
 pill:'<g transform="rotate(-35 12 12)"><rect x="4" y="8.5" width="16" height="7" rx="3.5" fill="#f2f2f2"/><path d="M12 8.5h4.5a3.5 3.5 0 0 1 0 7H12Z" fill="#e05a47"/></g>',
 shroom:'<path d="M3 12a9 7 0 0 1 18 0Z" fill="#d23b3b"/><circle cx="8" cy="9" r="1.4" fill="#fff"/><circle cx="14" cy="7.5" r="1.6" fill="#fff"/><rect x="9.5" y="12" width="5" height="8" rx="2" fill="#f2e6c8"/>',
 armor:'<path d="M6 3h3l3 2 3-2h3l2 4-2 2v11H6V9L4 7Z" fill="#3a5a7a"/><rect x="8" y="11" width="8" height="5" rx="1" fill="#5cc8ff"/>',
 ammo:'<g fill="#e0b84a"><rect x="5" y="8" width="3.4" height="12" rx="1"/><rect x="10.3" y="8" width="3.4" height="12" rx="1"/><rect x="15.6" y="8" width="3.4" height="12" rx="1"/></g><g fill="#b87a2a"><path d="M5 8a1.7 3 0 0 1 3.4 0Z"/><path d="M10.3 8a1.7 3 0 0 1 3.4 0Z"/><path d="M15.6 8a1.7 3 0 0 1 3.4 0Z"/></g>',
 gun:'<path d="M2 8h16v4h-6l-1 2h-3l-1 6H4l1-8H2Z" fill="#2a2a30"/><rect x="18" y="9" width="4" height="2" fill="#2a2a30"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="2.5" fill="#2a2a30"/><rect x="8" y="5" width="8" height="12" fill="#5cc8ff"/>',
 nade:'<ellipse cx="12" cy="14" rx="6.5" ry="7" fill="#4b6b2a"/><path d="M6 14h13M12 7.5v13" stroke="#2a3d16" stroke-width="1"/><rect x="10" y="4" width="4" height="4" fill="#999"/><circle cx="16" cy="5" r="2" fill="none" stroke="#bbb" stroke-width="1.2"/>',
 molo:'<path d="M9 8h6v13H9Z" fill="#3a6b3a"/><rect x="10.5" y="3" width="3" height="5" fill="#3a6b3a"/><path d="M12 3c-2-2 0-3 1-1 1-2 3 0 1 1Z" fill="#ff7a1a"/><rect x="9" y="12" width="6" height="4" fill="#e8dcc0"/>'};
const GICO={water:'drink',soda:'drink',coffee:'coffee',energy:'energy',donut:'food',jerky:'food',taco:'food',burger:'food',beer:'booze',whiskey:'booze',cigs:'smoke',vape:'smoke',weed:'weed',edible:'weed',pills:'pill',rush:'pill',shrooms:'shroom',armor:'armor',pammo:'ammo',smgammo:'gun',shells:'gun',burner:'phone',scanner:'phone',phones:'phones',gren:'nade',molo:'molo'};
const SHORT={water:'+8 health',soda:'+10 health',coffee:'Faster shooting, 25s',energy:'Sprint for 40s',donut:'+15 health',jerky:'+18 health',taco:'+25 health',burger:'+40 health',beer:'Tougher, sloppy aim',whiskey:'Much tougher, wild aim',cigs:'Heat fades 2x, 30s',vape:'Heat fades 2x, 20s',weed:'Slow time, 12s',edible:'Slow time 20s, +20 health',pills:'Invincible, 10s',rush:'Fast + rapid fire',shrooms:'Cops lose you easier',armor:'Full armor now',pammo:'24 pistol rounds',smgammo:'SMG + 90 rounds',shells:'Shotgun + 16 shells',burner:'Drop 2 stars',scanner:'Find lost parcels',phones:'Radio on foot',gren:'3 grenades',molo:'3 Molotovs'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICO[GICO[k]||'food']+'</svg>';
function sheetHead(title,sub){return'<div class="sh"><div><h2>'+title+'</h2><p>'+sub+'</p></div><b class="pc">$'+cash.toLocaleString()+'</b><button class="x" data-x="1" aria-label="Close">✕</button></div>'}
function keepScroll(fn){const pl=document.querySelector('#pbody .pl'),y=pl?pl.scrollTop:0;fn();const p2=document.querySelector('#pbody .pl');if(p2)p2.scrollTop=y}
function openShop(s){if(!s)return;curShop=s;mode='menu';inp.fire=0;joy=null;$('panel').dataset.kind='shop';$('panel').classList.add('sheet');renderShop();$('panel').hidden=false}
function closePanel(){$('panel').classList.remove('sheet');$('panel').hidden=true;$('panel').dataset.kind='';curShop=null;if(mode==='menu')mode='play';lastH='';save()}
function renderShop(){const s=curShop,isT=s.menu==='thrift',g=MENUS[s.menu]||[];let h=sheetHead(s.n,TAG[s.menu])+'<div class="pl">';
 if(isT){h+='<div class="fits">';const fit=(i,nm,col,cap,perk,pr)=>{const own=i<0||P.owned.includes(i),on=P.fit===i;return'<button class="fit'+(on?' on':'')+'" data-w="'+i+'"'+(!own&&cash<pr?' disabled':'')+'><i style="--c:'+col+';--k:'+(cap||'#2a1a10')+'"></i><b>'+nm+'</b><span>'+perk+'</span><em>'+(on?'Wearing':own?'Wear':'$'+pr)+'</em></button>'};
  h+=fit(-1,'Work jacket','#1f2a44','#ff6a1a','No perk',0);FITS.forEach((f,i)=>{h+=fit(i,f[0],f[1],f[2],f[5],Math.round(f[4]*(PERK()==='deal'?.8:1)))});h+='</div>'}
 else{h+='<div class="grid">';for(const k of g){const it=GOODS[k],pr=price(it),have=P.inv[k]||0;h+='<button class="tile" data-b="'+k+'"'+(cash<pr?' disabled':'')+'>'+icon(k)+(have?'<u>'+have+'</u>':'')+'<b>'+it.n+'</b><span>'+(SHORT[k]||it.d)+'</span><em>$'+pr+'</em></button>'}h+='</div>'}
 h+='</div>';if(s.val){const armed=curW()!=='fists';h+='<div class="pf"><button class="hot" data-rob="1"'+(!armed||s.cd>0?' disabled':'')+'>'+(s.cd>0?'Cleaned out for now':!armed?'Need a gun to rob this place':s.menu==='bank'?'Crack the vault':s.menu==='jewel'?'Make them open the safe':'Hold up the register')+'</button></div>'}
 $('pbody').innerHTML=h}
$('panel').addEventListener('click',e=>{if(e.target===$('panel')&&$('panel').classList.contains('sheet')){closePanel();return}const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.x){if(curShop||$('panel').dataset.kind)closePanel();return}
 if(b.dataset.b){const k=b.dataset.b,it=GOODS[k],pr=price(it);if(cash<pr)return;if(it.now&&it.u()===0)return;cash-=pr;chime();if(it.now){}else P.inv[k]=(P.inv[k]||0)+1;lastH='';keepScroll(renderShop);const nb=document.querySelector('[data-b="'+k+'"]');if(nb){nb.classList.add('bump');nb.focus({preventScroll:true})}return}
 if(b.dataset.w!==undefined){const i=+b.dataset.w;if(i>=0&&!P.owned.includes(i)){const pr=Math.round(FITS[i][4]*(PERK()==='deal'?.8:1));if(cash<pr)return;cash-=pr;P.owned.push(i)}changeFit(i);keepScroll(renderShop);return}
 if(b.dataset.rob){const s=curShop;closePanel();P.rob=s;P.robT=0;if(room)alarmRoom('rob');crimeNow(s.menu==='bank'?2:1);radio(s.menu==='bank'?'Dispatch: silent alarm at '+s.n+'.':'Dispatch: 211 in progress at '+s.n+'.');return}
 if(b.dataset.use){const k=b.dataset.use;if(!useGood(k))return;keepScroll(renderBag);const nb=document.querySelector('[data-use="'+k+'"]');if(nb){nb.classList.add('bump');nb.focus({preventScroll:true})}return}
 if(b.dataset.tk){P.tk=b.dataset.tk;lastH='';keepScroll(renderBag);return}
 if(b.dataset.m!==undefined){startMission(+b.dataset.m);return}
 if(b.dataset.ab){missionFail('Job abandoned');closePanel();return}
 if(b.dataset.snd){muted=b.dataset.snd==='0';renderPause();return}
 if(b.dataset.z!==undefined){zi=+b.dataset.z;try{localStorage.setItem('ld_zoom2',zi)}catch(_){}renderPause();return}
 if(b.dataset.view!==undefined){setView(+b.dataset.view);renderPause();return}
 if(b.dataset.ring){ringOn=b.dataset.ring==='1';try{localStorage.setItem('ld_ring',ringOn?'1':'0')}catch(_){}renderPause();return}
 if(b.dataset.diff!==undefined){di=+b.dataset.diff;try{localStorage.setItem('ld_diff',di)}catch(_){}renderPause();return}
 if(b.dataset.vib){vibOn=b.dataset.vib==='1';try{localStorage.setItem('ld_vib',vibOn?'1':'0')}catch(_){}if(vibOn)vib(30);renderPause();return}
 if(b.dataset.ng){if(b.dataset.ng==='1'){b.dataset.ng='2';b.textContent='Tap again to wipe Slot '+slot;return}wipeSlot(slot);closePanel();reset(true);M.i=0;M.active=null;startIntro();return}});
function changeFit(i){if(P.fit===i)return;P.fit=i;const seen=P.seen;if(heat>0){if(seen){heat=Math.max(0,heat-6);toast('They saw you change!')}else{heat=heat>=20?10:0;for(const p of peds)if(p.cop)p.alert=0;P.lastSeen=null;toast('New look. Nobody recognizes you')}}else toast(i<0?'Back in the work jacket':'Wearing: '+FITS[i][0]);lastH=''}
function useGood(k){const it=GOODS[k];if(!it||!(P.inv[k]>0))return false;if(it.u()===0)return false;P.inv[k]--;chime();toast(it.n);lastH='';return true}
function openBag(){if(mode!=='play')return;mode='menu';inp.fire=0;joy=null;$('panel').dataset.kind='bag';$('panel').classList.add('sheet');renderBag();$('panel').hidden=false}
function renderBag(){let h=sheetHead('Backpack','Tap an item to use it.')+'<div class="pl">';let any=0;h+='<div class="grid">';
 for(const k in GOODS){const n=P.inv[k]||0;if(!n)continue;any=1;h+='<button class="tile" data-use="'+k+'">'+icon(k)+'<u>'+n+'</u><b>'+GOODS[k].n+'</b><span>'+(SHORT[k]||GOODS[k].d)+'</span><em>Use</em></button>'}
 h+='</div>';if(!any)h+='<p class="empty">Your bag is empty. Stores, gas stations and street dealers sell food, drinks and more.</p>';
 const th=[['grenade','nade','Grenades'],['molotov','molo','Molotovs']].filter(q=>P.thr[q[0]]>0);if(th.length)h+='<h3>Throwables</h3><div class="grid">'+th.map(q=>'<button class="tile'+(P.tk===q[0]?' sel':'')+'" data-tk="'+q[0]+'"><svg viewBox="0 0 24 24">'+ICO[q[1]]+'</svg><u>'+P.thr[q[0]]+'</u><b>'+q[2]+'</b><span>'+(P.tk===q[0]?'Ready to throw':'Tap to ready')+'</span></button>').join('')+'</div>';
 $('pbody').innerHTML=h+'</div>'}
let robTxt=null,robP=-1;
function robUI(s,p){if(s!==robTxt){robTxt=s;$('rob').hidden=!s;if(s)$('robt').textContent=s}const q=s?Math.round((p||0)*100):-1;if(q!==robP){robP=q;$('robb').style.width=Math.max(0,q)+'%'}}
function updRob(dt){for(const s of spots)if(s.cd>0)s.cd-=dt;const s=P.rob;if(!s){robUI(null);return}
 const rx=room?room.clerk.x:s.x,ry=room?room.counter.y+room.counter.h+12:s.y;if(P.car||hyp(rx-P.x,ry-P.y)>(room?80:46)||curW()==='fists'||(room&&room.clerk.dead)){P.rob=null;robUI(null);toast('Holdup aborted');return}
 P.robT+=dt;panicAt(s.x,s.y,200);robUI((s.menu==='bank'?'Cracking the vault at ':'Holding up ')+s.n+'…',P.robT/s.need);
 if(P.robT>=s.need){const v=Math.round(rnd(s.val[0],s.val[1])/10)*10;crimeNow(s.heat);s.cd=s.menu==='bank'?150:90;P.rob=null;robUI(null);addCash(v);toast('+$'+v.toLocaleString()+' from '+s.n);if(M.active&&M.active.onRob)M.active.onRob(s)}}

// ---------- hiding
function updHide(dt){
 if(P.car){P.hid=0;P.still=0;return}const h=hides.find(q=>hyp(q.x-P.x,q.y-P.y)<(q.k==='bush'?16:15));
 if(h&&!P.moving&&!inp.f){P.still+=dt;const need=h.k==='bush'&&PERK()==='camo'?0:.5;if(P.still>=need&&!P.hid){P.hid=h;P.hideSeen=P.seen;if(P.seen)P.lastSeen={x:P.x,y:P.y};toast(h.k==='bush'?'Hiding in the bushes':'Hiding in a dumpster')}}else{P.still=0;P.hid=0}}

// ---------- pigeons, rain & ambience
let flocks=[],rain=0,rainTarget=0,weatherT=rnd(90,160);
function updWorld(dt,k){for(const b of boats){const s=b.seg;if(s.v){b.y+=b.dir*.35*k;if(b.y<s.y+26||b.y>s.y+s.h-26)b.dir*=-1}else{b.x+=b.dir*.35*k;if(b.x<s.x+26||b.x>s.x+s.w-26)b.dir*=-1}}
 for(const b of LBOATS){b.a+=Math.sin(t*.1+b.y)*.002*k;b.x+=Math.cos(b.a)*.25*k;b.y+=Math.sin(b.a)*.25*k;const sx=shoreX(b.y);if(b.x<sx+50||b.x>WS-30||b.y<60||b.y>WS-60||(b.y>PIER.y-40&&b.y<PIER.y+PIER.h+40&&b.x<PIER.x+PIER.w+40)){b.a+=Math.PI;b.x+=Math.cos(b.a)*4;b.y+=Math.sin(b.a)*4}}
 weatherT-=dt;if(weatherT<=0){rainTarget=rainTarget>0?0:rnd(.5,1);weatherT=rainTarget?rnd(60,110):rnd(120,220)}rain+=clamp(rainTarget-rain,-dt*.08,dt*.08);
 flocks=flocks.filter(f=>hyp(f.x-P.x,f.y-P.y)<1100&&!(f.fly&&f.ft>2.5));
 if(flocks.length<5&&Math.random()<.02){const q=walkPt(250,800);if(q){const n=3+Math.floor(Math.random()*5);flocks.push({x:q.x,y:q.y,fly:0,ft:0,b:Array.from({length:n},()=>({dx:rnd(-16,16),dy:rnd(-16,16),a:rnd(0,7),ph:rnd(0,7),c:pick(['#8a8f98','#6f747c','#a3a7ad','#5d6168'])}))})}}
 for(const f of flocks){if(f.fly){f.ft+=dt;for(const b of f.b){b.dx+=Math.cos(b.a)*4*k;b.dy+=Math.sin(b.a)*4*k}continue}
  const tg=P.car||P,thr=P.car?120:60;if(hyp(tg.x-f.x,tg.y-f.y)<thr||fires.some(q=>hyp(q.x-f.x,q.y-f.y)<200)||(P.lastShot&&t-P.lastShot<.1&&hyp(P.x-f.x,P.y-f.y)<350)){f.fly=1;for(const b of f.b)b.a=Math.atan2(b.dy,b.dx)+rnd(-.5,.5)}
  else for(const b of f.b){b.ph+=dt*rnd(3,6);if(Math.random()<.01*k){b.a+=rnd(-1,1);b.dx+=Math.cos(b.a)*2;b.dy+=Math.sin(b.a)*2}}}
 for(const m of holes)if(m.steam&&Math.random()<.05*k&&hyp(m.x-P.x,m.y-P.y)<600)fx.push({x:m.x+rnd(-3,3),y:m.y+rnd(-3,3),vx:rnd(-.2,.2),vy:-rnd(.2,.5),l:1.6,ml:1.6,c:'#bbb',s:rnd(3,5),gr:1})}

// ---------- spawning
function populate(){const st=stars();
 peds=peds.filter(p=>!p.dead&&(p.keep||hyp(p.x-P.x,p.y-P.y)<1200));
 cars=cars.filter(c=>c===P.car||(c.van&&!c.wreck)||c.keep||(c.parked&&!(c.wreck&&c.wt<=0))||(!c.gone&&hyp(c.x-P.x,c.y-P.y)<1300&&!(c.wreck&&c.wt<=0)));
 let civ=0,cops=0,traffic=0,cc=0;for(const p of peds){if(p.cop)cops++;else if(!p.foe)civ++}for(const c of cars){if(c.drv==='cop')cc++;else if(c.drv==='npc')traffic++}
 if(civ<40){const q=walkPt(520,1000);if(q){const r=Math.random();if(r<.08){for(let n=0;n<3;n++){let gx=q.x+rnd(-12,12),gy=q.y+rnd(-12,12);if(onRoad(gx,gy)||inB(gx,gy)){gx=q.x+rnd(-3,3);gy=q.y+rnd(-3,3)}peds.push(mkPed(gx,gy,{beh:'group',gx:q.x,gy:q.y}))}}else peds.push(mkPed(q.x,q.y,{beh:r<.62?'walk':r<.74?'idle':r<.86?'phone':'jog'}))}}
 if(traffic<16){const q=roadPt(600,1100);if(q&&clearAt(q.x,q.y))cars.push(mkCar(q.x,q.y,q.a,{v:2.5}))}
 const wantC=st?Math.min(st*2,10):2;
 if(cops<wantC&&(st||Math.random()<.01)){const q=walkPt(520,850);if(q)peds.push(mkCop(q.x,q.y,{alert:0}))}
 const wantCC=st>=2?Math.min(st-1,4):0;
 if(cc<wantCC){const q=roadPt(650,950);if(q&&clearAt(q.x,q.y))cars.push(mkCar(q.x,q.y,q.a,{cop:1,drv:'cop',col:'#f2f2f2',hp:130,v:4}))}}

