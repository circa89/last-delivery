// Last Delivery: Screens, startup and the main loop
// ---------- screens
function start(){camOver=null;$('over').hidden=true;$('title').hidden=true;mode='play';document.body.classList.add('playing');document.body.classList.remove('titled');lastH='';inp.fire=0}
function showOver(kind,lost){document.body.classList.remove('playing');inp.fire=0;joy=null;robUI(null);$('act').hidden=true;P.near=null;
 if(kind==='busted'){$('oh').textContent='Busted';$('op').textContent='Dale spent the night in county lockup. Bail and a lawyer cost $'+lost.toLocaleString()+', and the cops kept his guns.'}
 else{$('oh').textContent='Clocked out';$('op').textContent='Dale woke up in the ER. The hospital took $'+lost.toLocaleString()+' for the stitches, and he lost his guns.'}
 $('ob1').textContent='Back on the street';$('ob1').onclick=()=>{reset(false);start();save()};$('ob2').hidden=true;
 $('os').innerHTML=[['Cash','$'+cash.toLocaleString()],['Takedowns',kills],['Cops dropped',copKills],['Jobs done',Math.min(M.i,MIS.length)+' of '+MIS.length]].map(([a,b])=>'<div><span>'+a+'</span><b>'+b+'</b></div>').join('');
 $('over').hidden=false;save()}
var unlock=()=>{initAudio();try{AC&&AC.resume()}catch(e){}};
$('go').addEventListener('click',()=>{const g=$('go');if(readSlot(slot)&&g.dataset.sure!=='1'){g.dataset.sure='1';g.textContent='Tap again to overwrite Slot '+slot;return}g.dataset.sure='';unlock();wipeSlot(slot);reset(true);playT=0;start();startIntro();save()});
$('cont').addEventListener('click',()=>{unlock();start();toast(M.i<MIS.length?'Welcome back. Check your phone for jobs':'Welcome back')});
$('ob1').addEventListener('pointerdown',unlock);

reset(true);
pickSlot(slot);
$('tport').src=PORT.dale;
const HOT=window.claude&&window.claude.hot;
try{HOT&&HOT.snapshot&&HOT.snapshot(()=>saveData());if(HOT&&HOT.ready)HOT.ready(d=>{if(d&&loadSave(d)){$('cont').hidden=false}});}catch(e){}

let last=performance.now(),saveT=0,lastFilt='';
function loop(now){const dt=Math.min((now-last)/1000,.05);last=now;
 try{pollPad(dt);document.body.classList.toggle('menuopen',mode==='menu');if(mode==='title')camOver={x:RX[6]+Math.cos(t*.04)*700,y:RY[5]+Math.sin(t*.04)*700};if(mode==='play')playT+=dt;if(mode!=='menu'){t+=dt;step(dt,dt*60)}if(mode==='cut')updScene(dt);draw(dt);if(MAPV.open)drawMapView();updAudio();updAmb(dt);updRadio();
  saveT+=dt;if(saveT>20&&mode==='play'){saveT=0;save()}
  {const e=$('cst');if(e){const v=GP.status+(GP.live?' · pressing '+GP.live:'');if(e.textContent!==v)e.textContent=v}}
  let f='';if(fx_on('trip'))f+='hue-rotate('+Math.round((t*90)%360)+'deg) saturate(1.8) ';if(fx_on('slow'))f+='saturate(.55) contrast(1.15) ';if(fx_on('drunk')&&P.drunkW)f+='blur(.6px) ';if(fx_on('crash'))f+='grayscale(.5) ';
  if(f!==lastFilt){lastFilt=f;cv.style.filter=f||'none'}}catch(e){console.error(e)}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);

// iPhone help: controllers only work in Safari itself, so point people there and to Safari's Hide Toolbar for full screen
{const ua=navigator.userAgent,ios=/iPhone|iPod|iPad/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
 stand=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true,
 safari=/Safari\//.test(ua)&&/Version\//.test(ua)&&!/CriOS|FxiOS|EdgiOS/.test(ua),el=$('iostip'),GH='https://circa89.github.io/last-delivery/';
 let seen=0;try{seen=+localStorage.getItem('ld_iostip')||0}catch(e){}
 const url=location.hostname.endsWith('github.io')?location.href:GH;
 let html='';
 if(ios&&stand)html='<b>Playing with a controller?</b> Apple doesn\'t let Home Screen apps see controllers on iPhone. <a href="'+url+'" target="_blank" rel="noopener">Open the game in Safari</a>, turn your phone sideways, then tap <b>•••</b> by the address bar → <b>Hide Toolbar</b> for full screen.';
 else if(ios&&safari&&!seen)html='<b>Full screen with a controller:</b> turn your phone sideways, then tap <b>•••</b> (or <b>aA</b>) by the address bar → <b>Hide Toolbar</b>. Your controller works here in Safari.';
 else if(ios&&!safari)html='<b>Playing with a controller?</b> This app can\'t pass controllers to games. <a href="'+GH+'" target="_blank" rel="noopener">Open the game in Safari</a>, turn your phone sideways, then tap <b>•••</b> → <b>Hide Toolbar</b> for full screen.';
 if(html&&el){el.innerHTML='<button class="x" aria-label="Close">×</button>'+html;el.hidden=false;el.querySelector('.x').addEventListener('click',()=>{el.hidden=true;try{localStorage.setItem('ld_iostip','1')}catch(e){}})}
 // Safari resizes when its toolbar hides; follow it
 if(window.visualViewport)visualViewport.addEventListener('resize',()=>{resize();mkLight()});
 addEventListener('orientationchange',()=>setTimeout(()=>{resize();mkLight()},350));}
document.body.classList.toggle('titled',!$('title').hidden);
$('radioP').addEventListener('click',e=>{e.stopPropagation();initAudio();nextStation()});updRadioPill();
