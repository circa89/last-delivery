// Last Delivery: Sound effects, engine, siren and rain audio
// ---------- sound
let AC=null,NB=null,muted=false,MG=null,ENG=null,SIR=null,RAIN=null;
function initAudio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate*.7|0,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const mk=(type,f,filt)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.value=0;if(filt){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=filt;o.connect(lp);lp.connect(g)}else o.connect(g);g.connect(MG);o.start();return{o,g}};
 ENG=mk('sawtooth',50,380);SIR=mk('triangle',700,0);const rs=AC.createBufferSource();rs.buffer=NB;rs.loop=true;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2500;const rg=AC.createGain();rg.gain.value=0;rs.connect(bp);bp.connect(rg);rg.connect(MG);rs.start();RAIN={g:rg}}catch(e){AC=null}}
function updAudio(){if(!AC||!ENG)return;const n=AC.currentTime;try{MG.gain.setTargetAtTime(muted?0:1,n,.05);const c=P.car,sp=c?Math.abs(c.v):0;ENG.g.gain.setTargetAtTime(c&&mode==='play'?.035+sp*.006:0,n,.1);ENG.o.frequency.setTargetAtTime(42+sp*15,n,.1);
 let sd=1e9;if(stars()>0)for(const q of cars)if(q.cop&&q.drv&&!q.wreck){const d=hyp(q.x-P.x,q.y-P.y);if(d<sd)sd=d}SIR.g.gain.setTargetAtTime(sd<800?.045*(1-sd/800):0,n,.2);SIR.o.frequency.setTargetAtTime(Math.floor(n*1.6)%2?950:680,n,.12);
 RAIN.g.gain.setTargetAtTime(.07*rain,n,.5)}catch(e){}}
const SND={pistol:[.12,1800,.5],smg:[.07,2200,.32],shotgun:[.28,900,.75],rocket:[.4,500,.5],boom:[.7,280,1],punch:[.06,500,.45],hit:[.08,1000,.35]};
function snd(k,x,y){if(!AC||muted)return;const s=SND[k];if(!s)return;let vol=s[2];if(x!==undefined){vol*=clamp(1-hyp(x-P.x,y-P.y)/900,0,1);if(vol<.02)return}
 try{const src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime;src.buffer=NB;f.type='lowpass';f.frequency.value=s[1];g.gain.setValueAtTime(vol*.55,n);g.gain.exponentialRampToValueAtTime(.001,n+s[0]);src.connect(f);f.connect(g);g.connect(MG||AC.destination);src.start(n);src.stop(n+s[0]+.05)}catch(e){}}
function chime(){if(!AC||muted)return;try{const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type='square';o.frequency.setValueAtTime(880,n);o.frequency.setValueAtTime(1320,n+.07);g.gain.setValueAtTime(.05,n);g.gain.exponentialRampToValueAtTime(.001,n+.25);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+.26)}catch(e){}}

