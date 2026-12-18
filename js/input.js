// Last Delivery: Touch, keyboard and controller input
// ---------- input
const inp={jx:0,jy:0,fire:0,f:0},keys={};let joy=null;
const pad=$('pad');
pad.addEventListener('pointerdown',e=>{joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};try{pad.setPointerCapture(e.pointerId)}catch(_){}});
pad.addEventListener('pointermove',e=>{if(joy&&e.pointerId===joy.id){joy.x=e.clientX;joy.y=e.clientY}});
const endJ=e=>{if(joy&&e.pointerId===joy.id)joy=null};pad.addEventListener('pointerup',endJ);pad.addEventListener('pointercancel',endJ);
const fb=$('fire');
fb.addEventListener('pointerdown',e=>{e.preventDefault();inp.fire=1;try{fb.setPointerCapture(e.pointerId)}catch(_){}});
fb.addEventListener('pointerup',()=>inp.fire=0);fb.addEventListener('pointercancel',()=>inp.fire=0);
$('car').addEventListener('pointerdown',e=>{e.preventDefault();action()});

$('act').addEventListener('click',()=>doAct());
$('phoneB').addEventListener('click',()=>openPhone());$('menuB').addEventListener('click',()=>openPause());
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=1;if(e.code==='KeyE'||e.code==='KeyF')toggleCar();if(e.code==='KeyQ')swap(true);if(e.code==='KeyG')throwIt();if(e.code==='KeyT')cycleThrow();if(e.code==='KeyR')doAct();if(e.code==='KeyB')openBag();if(e.code==='KeyN'&&(P.car||P.phones))nextStation();if(e.code==='KeyM'){if(MAPV.open)closeMap();else openMap()}if(e.code==='KeyP')openPhone();if(e.code==='Escape'){if(MAPV.open)closeMap();else if(mode==='menu')closePanel();else openPause()}if(mode==='cut'&&(e.code==='Space'||e.code==='Enter'))tapScene();if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;inp.fire=0;joy=null});
function readInput(){let x=0,y=0;
 if(joy){let dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=hyp(dx,dy);if(d>60){joy.ox=joy.x-dx/d*60;joy.oy=joy.y-dy/d*60;dx=joy.x-joy.ox;dy=joy.y-joy.oy;d=60}if(d>6){const m=Math.min(d/55,1);x=dx/d*m;y=dy/d*m}}
 const kx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),ky=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
 if(kx||ky){const d=hyp(kx,ky);x=kx/d;y=ky/d}
 if(GP.on){const m=hyp(GP.lx,GP.ly);if(m>.18){const mm=Math.min(1,(m-.18)/.72);x=GP.lx/m*mm;y=GP.ly/m*mm}}
 inp.jx=x;inp.jy=y;inp.f=inp.fire||keys.Space||GP.fire}
// ---------- controller (Xbox / standard layout)
const GP={on:false,lx:0,ly:0,fire:false,prev:[],nav:0,fi:-1,status:'Checking…',live:''};
function padBtns(){const p=$('panel');if(!p.hidden)return[...p.querySelectorAll('button:not(:disabled)')];if(!$('title').hidden)return[...$('title').querySelectorAll('.btns button:not([hidden])')];if(!$('over').hidden)return[...$('over').querySelectorAll('button:not([hidden])')];return[]}
function pollPad(dt){let g=null,ps=[];
 if(typeof navigator.getGamepads!=='function'){GP.status='This browser has no controller support';return}
 try{ps=navigator.getGamepads()||[]}catch(e){GP.status='This view blocks controllers';return}
 for(const q of ps)if(q&&q.connected!==false&&(q.buttons||[]).length){g=q;break}
 if(!g){GP.status=(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches)&&/iPhone|iPad/.test(navigator.userAgent)?'Home Screen apps can\'t see controllers on iPhone. Play in Safari and use ••• → Hide Toolbar':'No controller yet: connect it and press any button';if(GP.on){GP.on=false;GP.fire=false;document.body.classList.remove('gpad')}return}
 GP.status='Connected: '+(g.id||'controller').slice(0,40);if(!GP.on){GP.on=true;toast('Controller connected')}
 if(g.buttons.some(q=>q.pressed)||Math.hypot(g.axes[0]||0,g.axes[1]||0)>.4)document.body.classList.add('gpad');
 const std=g.mapping==='standard',b=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.4)),pr=i=>b(i)&&!GP.prev[i];
 let lx=g.axes[0]||0,ly=g.axes[1]||0;if(std&&Math.abs(lx)<.2&&Math.abs(ly)<.2){lx=(b(15)?1:0)-(b(14)?1:0);ly=(b(13)?1:0)-(b(12)?1:0)}
 GP.lx=lx;GP.ly=ly;const trig=b(7)||(!std&&((g.axes[5]||-1)>.3));GP.fire=mode==='play'&&trig;
 GP.live=g.buttons.map((_,i)=>b(i)?i:-1).filter(i=>i>=0).join(' ')+(Math.hypot(lx,ly)>.3?' stick':'');
 if(MAPV.open){const z=MAPV.z;if(MAPV.kind==='city'){MAPV.cx+=lx*dt*520/z;MAPV.cy+=ly*dt*520/z}if(b(7))MAPV.z*=1+dt*1.6;if(b(6))MAPV.z/=1+dt*1.6;mapClamp();if(pr(0)){const r=$('mapc').getBoundingClientRect();mapTap(r.width/2,r.height/2)}if(pr(2))setMapKind(MAPV.kind==='city'?'region':'city');if(pr(1)||pr(11)||pr(10)||pr(9))closeMap();GP.prev=g.buttons.map((_,i)=>b(i));return}
 const list=padBtns();
 if(list.length){const up=b(12)||b(14)||ly<-.6||lx<-.6,dn=b(13)||b(15)||ly>.6||lx>.6;GP.nav-=dt;if((up||dn)&&GP.nav<=0){GP.nav=.22;GP.fi=clamp((GP.fi<0?-1:GP.fi)+(dn?1:-1),0,list.length-1);list[GP.fi].focus()}else if(!up&&!dn)GP.nav=0;
  if(GP.fi>=list.length)GP.fi=list.length-1;if(pr(0)){const t2=GP.fi>=0?list[GP.fi]:list[0];if(t2){unlock&&unlock();t2.click();GP.fi=-1}}
  if(pr(1)&&!$('panel').hidden)closePanel();if(pr(9)&&!$('panel').hidden&&$('panel').dataset.kind==='pause')closePanel()}
 else{GP.fi=-1;
  if(mode==='cut'){if(pr(0))tapScene();if(pr(9)&&scene)$('skip').click()}
  else if(mode==='play'){if(pr(0))doAct();if(pr(2))toggleCar();if(pr(6))throwIt();if(pr(5))cycleThrow();if(pr(8))openPhone();if(pr(9))openPause();if(pr(11)||pr(10))openMap();if((P.car||P.phones)&&(pr(14)||pr(15)))setStation(RADIO.st+(pr(15)?1:-1));
   // hold Y for the weapon wheel, hold LB for quick items; a quick tap swaps weapons / opens the bag
   for(const[bi,kind,tap]of[[3,'w',()=>swap(true)],[4,'i',()=>openBag()]]){const key='h'+bi;if(b(bi)){GP[key]=(GP[key]||0)+dt;if(GP[key]>.25&&!WH.open&&!GP[key+'o']){GP[key+'o']=1;openWheel(kind,0,0)}if(WH.open&&WH.kind===kind)wheelAim(lx*100,ly*100)}
    else if(GP[key]){if(WH.open&&WH.kind===kind)closeWheel(true);else if(!GP[key+'o'])tap();GP[key]=0;GP[key+'o']=0}}}}
 GP.prev=g.buttons.map((_,i)=>b(i))}
addEventListener('pointerdown',e=>{try{window.focus()}catch(_){}if(e.pointerType==='touch'||e.pointerType==='mouse')document.body.classList.remove('gpad')},true);
addEventListener('gamepadconnected',()=>toast('Controller connected'));

