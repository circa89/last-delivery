// Last Delivery: Portraits, cutscenes, missions and saving
// ---------- portraits
const PCOL={dale:'#35577a',rita:'#8e3b8a',marco:'#1f6f5f',penske:'#4a5568',dispatch:'#1d3f8a'};
function drawPortrait(g,who){g.fillStyle=PCOL[who];g.fillRect(0,0,100,100);g.fillStyle='rgba(255,255,255,.08)';g.beginPath();g.arc(78,18,40,0,7);g.fill();
 if(who==='dispatch'){g.fillStyle='#111';g.fillRect(32,30,36,56);g.fillRect(56,10,4,22);g.fillStyle='#333';for(let y=40;y<64;y+=6)g.fillRect(38,y,24,3);g.fillStyle='#ff3b3b';g.beginPath();g.arc(50,74,4,0,7);g.fill();return}
 const S={dale:{skin:'#e8b48a',shirt:'#1f2a44'},rita:{skin:'#c68e60',shirt:'#c2185b'},marco:{skin:'#d39a6a',shirt:'#f2f2f2'},penske:{skin:'#f1c9a5',shirt:'#f4f4f4'}}[who];
 if(who==='rita'){g.fillStyle='#6e1d22';for(const[x,y,r]of[[30,40,16],[70,40,16],[26,60,14],[74,60,14],[50,26,20],[36,26,14],[64,26,14],[30,76,10],[70,76,10]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
 g.fillStyle=S.shirt;g.beginPath();g.ellipse(50,112,46,36,0,0,7);g.fill();
 if(who==='dale'){g.fillStyle='#ff6a1a';g.fillRect(14,88,18,5);g.fillRect(68,88,18,5);g.fillStyle='#2c3a5c';g.beginPath();g.moveTo(38,80);g.lineTo(50,96);g.lineTo(62,80);g.closePath();g.fill()}
 if(who==='penske'){g.fillStyle='#ff6a1a';g.beginPath();g.moveTo(47,80);g.lineTo(53,80);g.lineTo(55,100);g.lineTo(45,100);g.closePath();g.fill()}
 if(who==='marco'){g.strokeStyle='#e6c040';g.lineWidth=2.4;g.beginPath();g.arc(50,78,14,.3,Math.PI-.3);g.stroke()}
 g.fillStyle=S.skin;g.fillRect(43,66,14,14);g.beginPath();g.ellipse(50,50,21,25,0,0,7);g.fill();g.beginPath();g.arc(29,52,4,0,7);g.arc(71,52,4,0,7);g.fill();
 g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(50,66,14,7,0,0,Math.PI);g.fill();
 if(who==='penske'){g.fillStyle='#b9b9b9';g.beginPath();g.ellipse(30,44,4,9,0,0,7);g.ellipse(70,44,4,9,0,0,7);g.fill()}
 if(who==='marco'){g.fillStyle='#111';g.beginPath();g.ellipse(50,30,22,11,0,Math.PI,0);g.fill();g.fillRect(29,28,42,5)}
 if(who==='rita'){g.fillStyle='#6e1d22';g.beginPath();g.ellipse(50,30,23,12,0,Math.PI,0);g.fill();g.fillStyle='#e6c040';g.beginPath();g.arc(28,60,3.5,0,7);g.arc(72,60,3.5,0,7);g.fill()}
 if(who==='dale'){g.fillStyle='#ff6a1a';g.beginPath();g.ellipse(50,31,23,13,0,Math.PI,0);g.fill();g.fillRect(27,29,46,5);g.fillStyle='#c4500f';g.fillRect(44,30,12,3)}
 g.fillStyle='#1a1a1a';
 if(who==='dale'){g.beginPath();g.roundRect?g.roundRect(32,44,15,9,3):g.rect(32,44,15,9);g.fill();g.beginPath();g.roundRect?g.roundRect(53,44,15,9,3):g.rect(53,44,15,9);g.fill();g.fillRect(46,46,8,2);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(35,46,5,2);g.fillRect(56,46,5,2);
  g.fillStyle='rgba(60,40,30,.28)';for(let i=0;i<40;i++){const a=rnd(.15,Math.PI-.15),r=rnd(15,21);g.fillRect(50+Math.cos(a)*r*.95,52+Math.sin(a)*r,1.3,1.3)}}
 else{g.fillStyle='#fff';g.beginPath();g.ellipse(41,49,4.5,3,0,0,7);g.ellipse(59,49,4.5,3,0,0,7);g.fill();g.fillStyle='#2a1a10';g.beginPath();g.arc(41.5,49,2,0,7);g.arc(59.5,49,2,0,7);g.fill();
  g.strokeStyle='#2a1a10';g.lineWidth=1.8;g.beginPath();g.moveTo(35,43);g.lineTo(46,42);g.moveTo(54,42);g.lineTo(65,43);g.stroke()}
 if(who==='penske'){g.strokeStyle='#222';g.lineWidth=1.5;g.beginPath();g.arc(41,49,6,0,7);g.moveTo(65,49);g.arc(59,49,6,0,7);g.moveTo(47,49);g.lineTo(53,49);g.stroke();g.fillStyle='#8a8a8a';g.beginPath();g.ellipse(50,62,9,3,0,0,7);g.fill()}
 if(who==='marco'){g.fillStyle='#111';g.fillRect(42,60,16,2);g.strokeStyle='#e6c040';g.lineWidth=1.5;g.strokeRect(33,33,13,6);g.strokeRect(54,33,13,6)}
 g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(50,51);g.lineTo(48,58);g.lineTo(51,58);g.stroke();
 g.strokeStyle=who==='rita'?'#b0122a':'#7a3b2a';g.lineWidth=who==='rita'?3:2;g.beginPath();if(who==='penske'){g.moveTo(43,67);g.quadraticCurveTo(50,63,57,67)}else if(who==='dale'){g.moveTo(43,64);g.quadraticCurveTo(52,67,58,62)}else{g.moveTo(43,64);g.quadraticCurveTo(50,69,57,64)}g.stroke()}
const PORT={};for(const w of['dale','rita','marco','penske','dispatch']){const[c,g]=mkC(168,168);g.scale(1.68,1.68);drawPortrait(g,w);PORT[w]=c.toDataURL()}
const WHO={dale:'Dale',rita:'Rita',marco:'Marco',penske:'Mr. Penske',dispatch:'Dispatch'};

// ---------- cutscenes
let scene=null,camOver=null;
function runScene(steps,done){scene={steps,i:-1,done,wait:0,ty:null};mode='cut';document.body.classList.add('cut');document.body.classList.remove('playing');inp.fire=0;joy=null;robUI(null);$('act').hidden=true;P.near=null;nextStep()}
function nextStep(){const s=scene;if(!s)return;s.i++;$('dlg').hidden=true;$('cap').hidden=true;s.ty=null;
 if(s.i>=s.steps.length){endScene();return}const st=s.steps[s.i];
 if(st.fn){st.fn();nextStep();return}
 if(st.cam){camOver={x:st.cam[0],y:st.cam[1]};s.wait=st.d||1.3;return}
 if(st.cap){$('cap').textContent=st.cap;$('cap').hidden=false;s.wait=st.d||2.8;return}
 if(st.say){$('dpi').src=PORT[st.say];$('dn').textContent=WHO[st.say];$('dt').textContent='';$('dlg').hidden=false;s.ty={full:st.t,n:0};s.wait=-1;snd('punch');return}
 s.wait=st.wait||.5}
function endScene(){const d=scene&&scene.done;scene=null;camOver=null;$('dlg').hidden=true;$('cap').hidden=true;document.body.classList.remove('cut');mode='play';document.body.classList.add('playing');lastH='';if(d)d()}
function updScene(dt){const s=scene;if(!s)return;if(s.ty&&s.ty.n<s.ty.full.length){s.ty.n=Math.min(s.ty.full.length,s.ty.n+dt*55);$('dt').textContent=s.ty.full.slice(0,Math.floor(s.ty.n))}
 if(s.wait>0){s.wait-=dt;if(s.wait<=0)nextStep()}}
function tapScene(){const s=scene;if(!s)return;if(s.ty&&s.ty.n<s.ty.full.length){s.ty.n=s.ty.full.length;$('dt').textContent=s.ty.full;return}nextStep()}
$('dlg').addEventListener('click',tapScene);$('cap').addEventListener('click',tapScene);$('lbtap').addEventListener('click',tapScene);
$('skip').addEventListener('click',e=>{e.stopPropagation();if(!scene)return;const st=scene.steps;for(let i=scene.i+1;i<st.length;i++)if(st[i].fn)st[i].fn();scene.i=st.length;endScene()});

// ---------- missions
const M={i:0,active:null};
const spotBy=m=>spots.find(s=>s.menu===m)||spots[0];
function vanCar(){return cars.find(c=>c.van&&!c.wreck)}
function ensureVan(){if(vanCar())return;const q=roadPt(150,400)||{x:P.x+60,y:P.y,a:0};cars.push(mkCar(q.x,q.y,q.a,{drv:null,van:1,col:'#f4efe6',hp:140,keep:1}))}
function garage(){if(!M.gar){const ws=blds.filter(b=>b.ware&&b.inn);const w=ws[0]||spots[0].b;M.gar=w.inn?{...edgeSpot(w),b:w}:{x:spots[0].x,y:spots[0].y,b:w}}return M.gar}
function depot(){if(!M.dep){const ws=blds.filter(b=>b.ware&&b.inn&&b!==garage().b);const w=ws.length?ws[ws.length-1]:garage().b;M.dep={...edgeSpot(w),b:w}}return M.dep}
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const MIS=[
 {t:'Hot Package',who:'rita',brief:'Rita wants the box in the back of your Parcelpal van. Drive the whole van to her pawn shop.',pay:3000,
  start(){this.s=spotBy('pawn');ensureVan()},
  intro(){const s=this.s,v=vanCar();return[{cam:[s.x,s.y],d:1.4},{say:'rita',t:'Dale, honey. That van of yours has a box in the back marked FRAGILE.'},{say:'dale',t:'They all say fragile. Nothing is fragile.'},{say:'rita',t:'This one is worth more than your pension. Bring the whole van to my shop, Pawn King. Don\'t scratch my merchandise.'},{cam:[v.x,v.y],d:1}]},
  obj(){const v=vanCar();if(!v)return null;return P.car===v?['Drive the van to Pawn King',this.s]:['Get in your Parcelpal van',v]},
  check(){const v=vanCar();if(!v)return'fail:The van got wrecked';if(P.car===v&&hyp(v.x-this.s.x,v.y-this.s.y)<75&&Math.abs(v.v)<2.5)return'win'},
  outro:[{say:'rita',t:'Look at you, a real professional. Three grand, like I promised.'},{say:'rita',t:'Keep the van. It\'s hot now anyway. My cousin Marco has work for you too.'}]},
 {t:'Wheels',who:'marco',brief:'Marco wants a cherry red Viper GT from a parking lot. Bring it to his garage without wrecking it.',pay:6000,
  start(){const st=[];for(const bl of blocks)for(const s of bl.stalls)if(hyp(s.x-P.x,s.y-P.y)>500&&clearAt(s.x,s.y))st.push(s);const s=st.length?pick(st):Object.assign(roadPt(500,900)||{x:P.x+400,y:P.y,a:0});
   this.car=mkCar(s.x,s.y,s.a,{drv:null,parked:1,sport:1,col:'#d01818',hp:120,keep:1});cars.push(this.car);this.al=0},
  intro(){const c=this.car,g=garage();return[{say:'marco',t:'Cuz! Rita says you drive like a lunatic. Good. I need a lunatic.'},{cam:[c.x,c.y],d:1.4},{say:'marco',t:'Cherry red Viper GT, parked in that lot. Owner is at the gym. Guy never skips leg day.'},{say:'dale',t:'And I just… take it?'},{cam:[g.x,g.y],d:1.2},{say:'marco',t:'Bring it to my garage. Not a scratch, or it comes out of your cut.'}]},
  obj(){const c=this.car;return P.car===c?['Bring the Viper GT to Marco\'s garage',garage()]:['Steal the red Viper GT',c]},
  check(){const c=this.car;if(c.wreck)return'fail:The Viper got wrecked';if(P.car===c&&!this.al){this.al=1;crimeNow(1.2);toast('Car alarm!')}
   if(P.car===c){const g=garage();if(hyp(c.x-g.x,c.y-g.y)<80&&Math.abs(c.v)<2.5){this.pay=Math.max(2500,Math.round(6000*c.hp/120/100)*100);return'win'}}},
  end(){if(this.car)this.car.keep=0},
  outro:[{say:'marco',t:'Look at this beauty. A few dings, but she\'ll sell.'},{say:'marco',t:'Rita has another job for you. Something about shopping.'}]},
 {t:'Smash and Grab',who:'rita',brief:'Rob any two stores in three minutes. Rita pays a bonus on top of what you take.',pay:8000,
  start(){this.T=180;this.done=new Set()},
  intro(){return[{say:'rita',t:'I need cash fast, and so do you. Hit two stores. Any two. You have three minutes.'},{say:'dale',t:'Why three minutes?'},{say:'rita',t:'Because after that my guy at the precinct goes back on lunch.'}]},
  onRob(s){if(s.menu!=='bank')this.done.add(s)},
  obj(){let tg=null,bd=1e9;for(const s of spots)if(s.menu!=='bank'&&!this.done.has(s)&&s.cd<=0){const d=hyp(s.x-P.x,s.y-P.y);if(d<bd){bd=d;tg=s}}return['Rob 2 stores ('+this.done.size+'/2) · '+fmt(Math.max(0,this.T)),tg]},
  check(dt){this.T-=dt;if(this.done.size>=2)return'win';if(this.T<=0)return'fail:Out of time'},
  outro:[{say:'rita',t:'Two stores in three minutes. I could cry. Here\'s your bonus.'},{say:'penske',t:'Dale. It\'s Penske. We need to talk about my van.'}]},
 {t:'Severance',who:'penske',brief:'Your old boss wants his van back and sent security after you. Pay a visit to the Parcelpal depot.',pay:5000,
  start(){const d=depot();this.foes=[];for(let n=0;n<5;n++){const a=n/5*Math.PI*2,q={x:d.x+Math.cos(a)*60,y:d.y+Math.sin(a)*60};solid(q,9);const f=mkPed(q.x,q.y,{foe:1,hp:70,col:'#ff6a1a',keep:1,beh:'idle'});this.foes.push(f);peds.push(f)}
   const b={x:d.x,y:d.y};solid(b,9);this.boss=mkPed(b.x,b.y,{foe:1,boss:1,hp:320,col:'#f4f4f4',skin:'#f1c9a5',hair:'#9a9a9a',keep:1,beh:'idle'});this.foes.push(this.boss);peds.push(this.boss);this.met=0},
  intro(){return[{say:'penske',t:'Dale. Corporate says a van went missing. A van with our logo on it.'},{say:'dale',t:'Weird.'},{say:'penske',t:'You\'re finished in this town. Come to the depot and return my property, or I come to you.'},{say:'dale',t:'On my way, boss.'}]},
  obj(){const left=this.foes.filter(f=>!f.dead).length;return this.met?['Take out Penske and his security ('+left+' left)',this.boss.dead?this.foes.find(f=>!f.dead):this.boss]:['Go to the Parcelpal depot',depot()]},
  check(){const d=depot();if(!this.met&&hyp(P.x-d.x,P.y-d.y)<330){this.met=1;runScene([{cam:[d.x,d.y],d:1.2},{cap:'Parcelpal Distribution Center',d:2},{say:'penske',t:'Well, well. Twelve years and he finally shows up early.'},{say:'dale',t:'Came to drop off my uniform.'},{say:'penske',t:'Boys. Make sure he never clocks in again.'},{fn:()=>{for(const f of this.foes)f.alert=1}}]);return}
   if(this.met&&this.foes.every(f=>f.dead))return'win'},
  end(){for(const f of this.foes||[])f.keep=0},
  outro:[{say:'dale',t:'Consider this my two weeks\' notice.'},{cap:'Penske\'s briefcase is full of cash.',d:2.2},{say:'rita',t:'Now that Penske is handled, let\'s talk about the big one.'}]},
 {t:'Early Retirement',who:'rita',brief:'Crack the vault at the biggest bank in town, then get the money to Marco\'s garage.',pay:40000,
  start(){this.b=spotBy('bank');this.ph=0},
  intro(){const b=this.b,g=garage();return[{say:'rita',t:'First Lakes Bank. Vault is fat after the holidays.'},{cam:[b.x,b.y],d:1.4},{say:'marco',t:'I\'ll be at the garage with a clean car. You bring the money, we split it three ways.'},{cam:[g.x,g.y],d:1.2},{say:'dale',t:'After this, I\'m done. No more routes. No more Penske.'},{say:'rita',t:'Then make it count, honey.'}]},
  onRob(s){if(s===this.b&&!this.ph){this.ph=1;heat=Math.max(heat,30);radio('Dispatch: all units, armed robbery at '+s.n+'. Air support inbound.')}},
  obj(){return this.ph?['Get the money to Marco\'s garage',garage()]:['Crack the vault at '+this.b.n,this.b]},
  check(){if(this.ph){const g=garage(),tg=P.car||P;if(hyp(tg.x-g.x,tg.y-g.y)<80)return'win'}},
  outro:[{say:'marco',t:'Cuz! You actually did it!'},{say:'rita',t:'Split three ways, it\'s still more than forty years of routes.'},{say:'dale',t:'I\'m never scanning another barcode as long as I live.'},{fn:()=>{heat=0;camOver={x:WS*.5,y:-200}}},{cap:'Dale split the take three ways.',d:2.6},{cap:'He never clocked in again.',d:2.8},{cap:'The end. The city is still yours.',d:2.6},{fn:()=>{won=true}}]}];
function startMission(i){if(M.active||i!==M.i||!MIS[i])return;$('panel').hidden=true;$('panel').dataset.kind='';mode='play';const m=MIS[i];m.idx=i;if(m.start)m.start();runScene(m.intro(),()=>{M.active=m;toast('New job: '+m.t)})}
function updMission(dt){const m=M.active;if(!m){if($('obj').textContent)$('obj').textContent='';return}const r=m.check(dt);if(mode!=='play')return;
 const o=m.obj();M.tg=o?o[1]:null;const txt=o?o[0]:'';if($('obj').textContent!==txt)$('obj').textContent=txt;
 if(r==='win'){M.active=null;M.tg=null;$('obj').textContent='';if(m.end)m.end();M.i=Math.max(M.i,m.idx+1);addCash(m.pay);heat=Math.min(heat,m.idx===4?0:heat);save();runScene(m.outro.concat([{cap:'Job complete: +$'+m.pay.toLocaleString(),d:2.2}]),()=>save())}
 else if(r&&r.startsWith('fail'))missionFail(r.slice(5))}
function missionFail(msg){const m=M.active;if(!m)return;M.active=null;M.tg=null;$('obj').textContent='';if(m.end)m.end();toast('Job failed: '+msg);radio('Job failed. Check your phone to try again.')}
function openPhone(){if(mode!=='play')return;mode='menu';inp.fire=0;joy=null;$('panel').dataset.kind='phone';renderPhone();$('panel').hidden=false}
function renderPhone(){let h='<div class="ph"><h2>Phone</h2><p>Jobs from people who owe you, or want something.</p><b class="pc">$'+cash.toLocaleString()+'</b></div><div class="pl">';
 if(M.active){const m=M.active;h+='<div class="job"><img alt="" src="'+PORT[m.who]+'"><div><b>Current job: '+m.t+'</b><span>'+(($('obj').textContent)||m.brief)+'</span></div></div><button class="ghost2" data-ab="1">Abandon job</button>'}
 else if(MIS[M.i]){const m=MIS[M.i];h+='<div class="job"><img alt="" src="'+PORT[m.who]+'"><div><b>'+WHO[m.who]+': '+m.t+'</b><span>'+m.brief+'</span><em>Pays $'+m.pay.toLocaleString()+'</em></div></div><button class="hot" data-m="'+M.i+'">Take the job</button>'}
 else h+='<p class="empty">No new jobs. You\'re retired, Dale. The city is still yours.</p>';
 h+='<h3>Contacts</h3><div class="cts">'+['rita','marco','penske'].map(w=>'<div><img alt="" src="'+PORT[w]+'"><span>'+WHO[w]+'</span></div>').join('')+'</div>';
 h+='<h3>Lost parcels</h3><p class="small2">'+PFOUND.size+' of '+PARCELS.length+' found. Parcelpal boxes that fell off the trucks are hidden in alleys, parks, yards and lots. Every 10th pays a bonus.'+(P.scan?' Your scanner shows nearby ones on the minimap.':' A parcel scanner from the Cell Shack shows them on the minimap.')+'</p>';
 h+='<p class="small2">Story progress: '+Math.min(M.i,MIS.length)+' of '+MIS.length+' jobs done.</p></div><div class="pf"><button class="ghost2" data-x="1">Close</button></div>';$('pbody').innerHTML=h}
function openPause(){if(mode!=='play')return;mode='menu';inp.fire=0;joy=null;$('panel').dataset.kind='pause';renderPause();$('panel').hidden=false}
function renderPause(){$('pbody').innerHTML='<div class="ph"><h2>Paused</h2><p>Your progress saves automatically.</p><b class="pc">$'+cash.toLocaleString()+'</b></div><div class="pl">'+
 '<h3>Settings</h3><div class="set"><span>Camera zoom</span><div class="seg">'+ZN.map((n,i)=>'<button data-z="'+i+'"'+(i===zi?' class="on"':'')+'>'+n+'</button>').join('')+'</div></div>'+
 '<div class="set"><span>Camera angle</span><div class="seg">'+VIEWS.map((v,i)=>'<button data-view="'+i+'"'+(i===vw?' class="on"':'')+'>'+v[0]+'</button>').join('')+'</div></div>'+
 '<div class="set"><span>Ring under Dale</span><div class="seg"><button data-ring="1"'+(ringOn?' class="on"':'')+'>On</button><button data-ring="0"'+(!ringOn?' class="on"':'')+'>Off</button></div></div>'+
 '<div class="set"><span>Difficulty</span><div class="seg">'+DIFF.map((d,i)=>'<button data-diff="'+i+'"'+(i===di?' class="on"':'')+'>'+d.n+'</button>').join('')+'</div></div>'+
 '<div class="set"><span>Sound</span><div class="seg"><button data-snd="1"'+(!muted?' class="on"':'')+'>On</button><button data-snd="0"'+(muted?' class="on"':'')+'>Off</button></div></div>'+
 '<div class="set"><span>Vibration</span><div class="seg"><button data-vib="1"'+(vibOn?' class="on"':'')+'>On</button><button data-vib="0"'+(!vibOn?' class="on"':'')+'>Off</button></div></div>'+
 '<div class="set"><span>Controller</span><span class="cst" id="cst">'+GP.status+'</span></div>'+
 '<p class="small2">Pair your controller in Bluetooth settings, then press any button on it. On iPhone, controllers work in Safari but not from a home screen icon, because of an Apple bug.</p>'+
 '<h3>How to play</h3><div class="help">'+
 '<p><b>Move</b>Drag anywhere on the left side. With an energy drink or Rush active, push the stick all the way to sprint.</p><p><b>Fire</b>Hold to shoot. It aims at the nearest threat.</p><p><b>Car</b>Jack the nearest ride or get out.</p><p><b>Enter</b>Walk up to a store door, thrift store or street dealer.</p><p><b>Backpack</b>Eat, drink and use what you bought.</p><p><b>Phone</b>Story jobs from your contacts.</p><p><b>Hide</b>Stand still in a dumpster, bush or hedge. Change clothes or use a burner phone to shake the cops.</p><p><b>Witnesses</b>Crimes only get reported if someone sees them and calls 911. Gas pumps and red barrels explode.</p><p><b>Keyboard</b>WASD, Space fire, G throw, T switch throwable, E car, Q swap, R enter, B bag, P phone, Esc pause.</p><p><b>Throw</b>Tap Throw to toss a grenade or Molotov at the nearest threat. Hold it to switch between them.</p><p><b>Controller</b>Left stick move, RT fire, LT throw, RB switch throwable, A enter or talk, X car, Y swap, LB bag, View phone, Menu pause. In menus: D-pad to pick, A to select, B to close. The touch buttons hide while you use a controller and come back when you touch the screen.</p>'+
 '</div></div><div class="pf"><button class="hot" data-x="1">Resume</button><button class="ghost2" data-ng="1">New game</button></div>'}
function startIntro(){runScene([{fn:()=>{camOver={x:P.x,y:P.y-60}}},{cap:'Port Ashby. 7:12 PM.',d:2.4},{say:'penske',t:'Dale! You\'re forty minutes behind on Route 9. Again.'},{say:'dale',t:'Yeah. About that, Mr. Penske.'},{say:'penske',t:'Don\'t "about that" me. Finish the route or don\'t bother coming back.'},{say:'dale',t:'Don\'t bother. Got it.'},{cap:'Twelve years. Forty thousand packages. Tonight, Dale quits.',d:3.2},{say:'rita',t:'Dale, it\'s Rita. From the pawn shop on Fifth? I buy things. Sometimes things that fell off trucks.'},{say:'rita',t:'Heard you finally told Penske off. Call me. I might have work for a man with a van.'}],()=>{toast('Tap Phone for your first job');save()})}

