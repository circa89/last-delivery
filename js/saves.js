// Last Delivery: Save slots, save versions and upgrading old saves
// ---------- saving
const SAVE_VER=5,SLOTS=3;
let slot=1,playT=0;
const skey=n=>'ld_slot_'+n;
// Each entry upgrades a save from that version to the next one, so old saves keep working after updates
const MIGRATE={3:d=>Object.assign({},d,{ver:4,playT:0,at:0}),4:d=>Object.assign({},d,{ver:5,col:[],scan:0})};
function migrate(d){if(!d||typeof d!=='object')return null;let g=0;while(d.ver!==SAVE_VER&&MIGRATE[d.ver]&&g++<20)d=MIGRATE[d.ver](d);return d.ver===SAVE_VER?d:null}
function saveData(){return{ver:SAVE_VER,at:Date.now(),playT:Math.round(playT),cash,kills,copKills,won,mi:M.i,owned:P.owned,fit:P.fit,inv:P.inv,wpn:P.wpn,ammo:P.ammo,thr:P.thr,hp:Math.round(P.hp),ar:Math.round(P.ar),col:[...PFOUND],scan:P.scan?1:0,phones:P.phones?1:0}}
function save(){try{localStorage.setItem(skey(slot),JSON.stringify(saveData()));localStorage.setItem('ld_slot',String(slot))}catch(e){}}
function loadSave(d){d=migrate(d);if(!d)return false;cash=d.cash|0;kills=d.kills|0;copKills=d.copKills|0;won=!!d.won;M.i=d.mi|0;playT=d.playT||0;P.owned=Array.isArray(d.owned)?d.owned:[];P.fit=typeof d.fit==='number'?d.fit:-1;P.inv=d.inv||{};
 if(Array.isArray(d.wpn)&&d.wpn.length)P.wpn=d.wpn;P.ammo=Object.assign({pistol:0,smg:0,shotgun:0,rocket:0},d.ammo||{});P.thr=Object.assign({grenade:0,molotov:0},d.thr||{});P.wi=Math.min(P.wi,P.wpn.length-1);if(d.hp)P.hp=d.hp;P.ar=d.ar|0;PFOUND=new Set(Array.isArray(d.col)?d.col.filter(i=>i>=0&&i<PARCELS.length):[]);P.scan=d.scan?1:0;P.phones=!!d.phones;lastH='';return true}
function readSlot(n){try{return migrate(JSON.parse(localStorage.getItem(skey(n))||'null'))}catch(e){return null}}
function readSave(){return readSlot(slot)}
function wipeSlot(n){try{localStorage.removeItem(skey(n))}catch(e){}}
// One-time move of the old single save into slot 1
try{const old=localStorage.getItem('ld_save');if(old&&!localStorage.getItem(skey(1))){localStorage.setItem(skey(1),old);localStorage.removeItem('ld_save')}
 const k=+localStorage.getItem('ld_slot');if(k>=1&&k<=SLOTS)slot=k}catch(e){}
const fmtT=s=>{s=s|0;const h=s/3600|0,m=(s%3600)/60|0;return h?h+'h '+m+'m':m+'m'};
const fmtD=t=>{if(!t)return'Older save';const d=new Date(t);return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})};
function slotInfo(n){const d=readSlot(n);if(!d)return null;const jobs=Math.min(d.mi|0,MIS.length);return{jobs,cash:d.cash|0,t:d.playT||0,at:d.at||0}}
function pickSlot(n){slot=n;try{localStorage.setItem('ld_slot',String(n))}catch(e){}reset(true);const has=loadSave(readSlot(n));
 const go=$('go');go.dataset.sure='';$('cont').hidden=!has;go.textContent=has?'New game':'Start the shift';go.classList.toggle('alt',has);renderSlots()}
function renderSlots(){const el=$('slots');if(!el)return;let h='';
 for(let n=1;n<=SLOTS;n++){const f=slotInfo(n);
  h+='<button class="slot'+(n===slot?' on':'')+'" data-slot="'+n+'"><b>Slot '+n+'</b>'+(f?'<span>Job '+f.jobs+' of '+MIS.length+' · $'+f.cash.toLocaleString()+'</span><i>'+fmtT(f.t)+' played · '+fmtD(f.at)+'</i>':'<span>Empty</span><i>New story</i>')+'</button>'}
 el.innerHTML=h}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-slot]');if(b)pickSlot(+b.dataset.slot)});
