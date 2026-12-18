// Last Delivery: Richer sound effects, city ambience and the car radio. Everything is synthesized, so there are no audio files and nothing to license.
// ---------- layered sound effects (replaces the simple versions in audio.js)
const SFX={pistol:{crack:.09,body:1600,thump:120,len:.22,vol:.55,echo:.25},smg:{crack:.05,body:2000,thump:140,len:.12,vol:.38,echo:.12},shotgun:{crack:.12,body:900,thump:85,len:.42,vol:.8,echo:.35},rocket:{crack:.2,body:500,thump:60,len:.6,vol:.6,echo:.3},
 boom:{crack:.25,body:320,thump:42,len:1.4,vol:1,echo:.5},punch:{crack:.02,body:600,thump:95,len:.12,vol:.5},hit:{crack:.03,body:1200,thump:180,len:.1,vol:.35}};
function nz(dest,t0,dur,type,freq,vol,q){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=type;f.frequency.value=freq;if(q)f.Q.value=q;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0008,t0+dur);s.connect(f);f.connect(g);g.connect(dest);s.start(t0,Math.random()*.3);s.stop(t0+dur+.05)}
function tone(dest,t0,f0,f1,dur,vol,type){const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0008,t0+dur);o.connect(g);g.connect(dest);o.start(t0);o.stop(t0+dur+.05)}
function snd(k,x,y){if(!AC||muted)return;let vol=1;if(x!==undefined){vol=clamp(1-hyp(x-P.x,y-P.y)/900,0,1);if(vol<.02)return}const n=AC.currentTime,D=MG||AC.destination;
 try{if(k==='glass'){for(let i=0;i<5;i++)nz(D,n+i*.025+Math.random()*.02,.18,'highpass',4000+Math.random()*3000,.25*vol);for(let i=0;i<4;i++)tone(D,n+Math.random()*.15,2500+Math.random()*2500,2000,.25,.04*vol,'triangle');return}
  if(k==='door'){tone(D,n,140,60,.12,.25*vol);nz(D,n,.08,'lowpass',900,.2*vol);return}
  const s=SFX[k];if(!s)return;const v=s.vol*vol;
  nz(D,n,s.crack,'highpass',3000,.5*v);nz(D,n,s.len,'lowpass',s.body,.55*v);tone(D,n,s.thump*1.8,s.thump*.4,s.len*.8,.45*v);
  if(s.echo){nz(D,n+.07+Math.random()*.03,s.len*1.6,'bandpass',s.body*.6,.12*v*s.echo*3,.7)}}catch(e){}}
// ---------- ambience: traffic hum, birds by day, crickets at night, waves by the lake, tire squeal
let AMB=null,lastCarA=0,squeal=0;
function initAmb(){if(AMB||!AC)return;try{const bus=AC.createGain();bus.gain.value=1;bus.connect(MG);
 const hum=AC.createBufferSource();hum.buffer=NB;hum.loop=true;const hf=AC.createBiquadFilter();hf.type='lowpass';hf.frequency.value=220;const hg=AC.createGain();hg.gain.value=0;hum.connect(hf);hf.connect(hg);hg.connect(bus);hum.start();
 const wv=AC.createBufferSource();wv.buffer=NB;wv.loop=true;const wf=AC.createBiquadFilter();wf.type='lowpass';wf.frequency.value=700;const wg=AC.createGain();wg.gain.value=0;wv.connect(wf);wf.connect(wg);wg.connect(bus);wv.start();
 const sq=AC.createBufferSource();sq.buffer=NB;sq.loop=true;const sf=AC.createBiquadFilter();sf.type='bandpass';sf.frequency.value=1900;sf.Q.value=6;const sg=AC.createGain();sg.gain.value=0;sq.connect(sf);sf.connect(sg);sg.connect(bus);sq.start();
 AMB={hg,wg,sg,birdT:2,crickT:1,hornT:8}}catch(e){AMB=null}}
function updAmb(dt){if(!AC||muted)return;if(!AMB)initAmb();if(!AMB)return;const n=AC.currentTime,play=mode==='play'&&!room,night=isNight(),tg=P.car||P;
 AMB.hg.gain.setTargetAtTime(play?.05:0,n,.4);
 const ds=tg.x>LX0?Math.max(0,1-Math.abs(tg.x-shoreX(tg.y))/500):0;AMB.wg.gain.setTargetAtTime(play?ds*(.08+.05*Math.sin(n*.7)):0,n,.3);
 // tire squeal from how hard the car is turning at speed
 if(P.car&&play){const da=Math.abs(ad(P.car.a,lastCarA))/Math.max(dt,.001),sp=Math.abs(P.car.v);squeal+=((da>1.6&&sp>3.2?Math.min(1,(da-1.6)*.35)*Math.min(1,sp/6):0)-squeal)*.3;lastCarA=P.car.a}else squeal*=.8;
 AMB.sg.gain.setTargetAtTime(squeal*.09,n,.05);
 if(!play)return;
 AMB.birdT-=dt;if(AMB.birdT<=0){AMB.birdT=rnd(2,6);if(!night&&!rain){const f=rnd(2600,4200);for(let i=0;i<3;i++)tone(MG,n+i*.09,f,f*rnd(1.1,1.4),.07,.012,'sine')}}
 AMB.crickT-=dt;if(AMB.crickT<=0){AMB.crickT=rnd(.6,1.6);if(night&&!rain)for(let i=0;i<4;i++)tone(MG,n+i*.05,4600,4500,.03,.006,'square')}
 AMB.hornT-=dt;if(AMB.hornT<=0){AMB.hornT=rnd(10,25);const f=rnd(330,420);tone(MG,n,f,f,.35,.008,'square');tone(MG,n,f*1.26,f*1.26,.35,.006,'square')}}
// ---------- the car radio: three stations of generated music
const RADIO={st:0,on:false,next:0,step:0,bus:null,lp:null,crackT:0};
const STATIONS=[{n:'Radio off'},
 {n:'KASH 88.1',g:'Synthwave Nights',bpm:96,prog:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],kind:'synth'},
 {n:'WLDY 94.7',g:'Low Beats',bpm:80,prog:[[50,53,57,60],[55,59,62,65],[48,52,55,59],[57,61,64,67]],kind:'lofi'},
 {n:'Gravel 101.5',g:'Roadhouse',bpm:116,prog:[[52,56,59],[57,61,64],[59,63,66],[52,56,59]],kind:'country'},
 {n:'KRSH 103.9',g:'Port Ashby Rock',bpm:132,prog:[[40,47,52],[43,50,55],[45,52,57],[38,45,50]],kind:'rock'}];
const mf=m=>440*Math.pow(2,(m-69)/12);
function radioBus(){if(RADIO.bus||!AC)return;RADIO.lp=AC.createBiquadFilter();RADIO.lp.type='lowpass';RADIO.lp.frequency.value=9000;RADIO.bus=AC.createGain();RADIO.bus.gain.value=0;RADIO.bus.connect(RADIO.lp);RADIO.lp.connect(MG);
 // overdrive for the rock station's guitars: a soft-clipping curve, then a cabinet-ish low-pass
 const ws=AC.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cv[i]=Math.tanh(x*9)*.8}ws.curve=cv;ws.oversample='2x';
 const pre=AC.createGain();pre.gain.value=3;const cab=AC.createBiquadFilter();cab.type='lowpass';cab.frequency.value=3200;const post=AC.createGain();post.gain.value=.11;
 pre.connect(ws);ws.connect(cab);cab.connect(post);post.connect(RADIO.bus);RADIO.dist=pre}
function vnote(t0,f,dur,type,vol,cut,det){const o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();o.type=type;o.frequency.value=f;if(det)o.detune.value=det;fl.type='lowpass';fl.frequency.value=cut||3000;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+Math.min(.02,dur*.2));g.gain.setTargetAtTime(0,t0+dur*.7,dur*.25);o.connect(fl);fl.connect(g);g.connect(RADIO.tgt||RADIO.bus);o.start(t0);o.stop(t0+dur*1.6+.1)}
function kick(t0,v){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t0);o.frequency.exponentialRampToValueAtTime(42,t0+.13);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.3);o.connect(g);g.connect(RADIO.bus);o.start(t0);o.stop(t0+.32)}
function drum(t0,kind,v){if(kind==='k')return kick(t0,v);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=kind==='h'?'highpass':'bandpass';f.frequency.value=kind==='h'?7500:kind==='sh'?5500:1900;const len=kind==='h'?.035:kind==='sh'?.06:.16;g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+len);s.connect(f);f.connect(g);g.connect(RADIO.bus);s.start(t0,Math.random()*.4);s.stop(t0+len+.02);if(kind==='s'){const o=AC.createOscillator(),og=AC.createGain();o.frequency.value=190;og.gain.setValueAtTime(v*.5,t0);og.gain.exponentialRampToValueAtTime(.001,t0+.08);o.connect(og);og.connect(RADIO.bus);o.start(t0);o.stop(t0+.1)}}
function radioStep(S,st,t0,sd){const bar=Math.floor(st/16)%4,i=st%16,ch=S.prog[bar],root=ch[0];
 if(S.kind==='synth'){if(i===0)for(const m of ch)for(const dt of[-8,8])vnote(t0,mf(m),sd*16,'sawtooth',.018,1400,dt);
  if(i%2===0)vnote(t0,mf(root-12),sd*1.8,'sawtooth',.05,600);
  vnote(t0,mf(ch[i%ch.length]+12+(i>=8?12:0)),sd*.9,'square',.012,2600);
  if(i===0||i===8)drum(t0,'k',.55);if(i===4||i===12)drum(t0,'s',.22);if(i%2===0)drum(t0,'h',.05)}
 else if(S.kind==='lofi'){const sw=i%2?sd*.3:0,tt=t0+sw;
  if(i===0||i===6)for(const m of ch)vnote(tt,mf(m),sd*7,'triangle',.022,1800,Math.random()*10-5);
  if(i===0||i===10)vnote(tt,mf(root-12),sd*3,'sine',.09,400);if(i===14&&Math.random()<.5)vnote(tt,mf(ch[2]+12),sd*2,'sine',.02,2000);
  if(i===0||i===7||i===10)drum(tt,'k',.45);if(i===4||i===12)drum(tt,'s',.12);if(i%2===0)drum(tt,'h',.035)}
 else if(S.kind==='rock'){// palm-muted eighths, a big open chord to start each bar, a riff fill on bar 4, driving drums
  RADIO.tgt=RADIO.dist;const five=[root,root+7,root+12];
  if(i===0)for(const m of five)vnote(t0,mf(m),sd*7,'sawtooth',.09,2400,Math.random()*8-4);
  else if(i%2===0&&!(bar===3&&i>=8))for(const m of five.slice(0,2))vnote(t0,mf(m),sd*.7,'sawtooth',.07,1300);
  if(bar===3&&i>=8&&i%2===0){const rf=[0,3,5,7][(i-8)/2];vnote(t0,mf(root+12+rf),sd*1.6,'sawtooth',.08,2600)}
  if(bar===1&&i===12&&Math.random()<.6)vnote(t0,mf(root+24+pick([0,3,7])),sd*4,'square',.05,3000,12);
  RADIO.tgt=null;
  if(i%2===0)vnote(t0,mf(root-12),sd*1.6,'sawtooth',.06,500);
  if(i===0||i===3||i===8||i===10)drum(t0,'k',.6);if(i===4||i===12)drum(t0,'s',.32);if(i%2===0)drum(t0,'h',i%4===2?.07:.045);
  if(i===0&&bar===0){const s2=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s2.buffer=NB;s2.loop=true;f.type='highpass';f.frequency.value=5000;g.gain.setValueAtTime(.12,t0);g.gain.exponentialRampToValueAtTime(.001,t0+1.4);s2.connect(f);f.connect(g);g.connect(RADIO.bus);s2.start(t0);s2.stop(t0+1.5)}}
 else{const tt=t0;if(i%4===0){const b=i%8===0?root-12:ch[2]-12;vnote(tt,mf(b),sd*2,'triangle',.08,900)}
  if(i%4===2)for(const m of ch)vnote(tt,mf(m),sd*.6,'triangle',.02,2200);
  if(i%2===0&&Math.random()<.35){const pent=[0,3,5,7,10,12];vnote(tt,mf(root+12+pick(pent)),sd*1.2,'sawtooth',.014,1800)}
  if(i===0||i===8)drum(tt,'k',.4);if(i===4||i===12)drum(tt,'s',.14);if(i%2===0)drum(tt,'sh',.03)}}
function setStation(k){RADIO.st=(k+STATIONS.length)%STATIONS.length;const S=STATIONS[RADIO.st];try{localStorage.setItem('ld_radio',String(RADIO.st))}catch(e){}updRadioPill();if(P.car||P.phones)toast(S.g?S.n+' · '+S.g:'Radio off');RADIO.next=0}
function nextStation(){setStation(RADIO.st+1)}
function updRadioPill(){const S=STATIONS[RADIO.st];$('radioP').textContent=S.g?'♪ '+S.n+' · '+S.g:'♪ Radio off'}
function updRadio(){if(!AC)return;radioBus();const n=AC.currentTime,S=STATIONS[RADIO.st],ears=!!(P.car||P.phones),on=!!(ears&&S.prog&&(mode==='play'||mode==='menu'||mode==='cut2')&&!muted);
 RADIO.bus.gain.setTargetAtTime(on?(mode==='menu'?.45:1.35):0,n,.25);RADIO.lp.frequency.setTargetAtTime(mode==='menu'?900:9000,n,.2);
 document.body.classList.toggle('driving',ears&&mode==='play');
 // on foot with headphones: a touch quieter and tighter, like earbuds
 if(on&&!P.car)RADIO.bus.gain.setTargetAtTime(mode==='menu'?.35:1.05,n,.25);
 if(!on||mode==='menu'){RADIO.next=0;return}const sd=60/S.bpm/4;if(!RADIO.next||RADIO.next<n)RADIO.next=n+.05;
 while(RADIO.next<n+.25){radioStep(S,RADIO.step,RADIO.next,sd);RADIO.next+=sd;RADIO.step++}}
{let s=1;try{const v=localStorage.getItem('ld_radio');if(v!==null)s=+v}catch(e){}RADIO.st=clamp(s|0,0,STATIONS.length-1)}
