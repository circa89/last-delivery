// Last Delivery: On-screen status display
// ---------- HUD
let lastH='',lastEf='';
let lastSt='';
function hud(){updWpnBtn();updActBtn();updClock();if(!room){const tg=P.car||P,sn=mode==='play'?streetAt(tg.x,tg.y):'';if(sn!==lastSt){lastSt=sn;const e=$('street');e.textContent=sn;e.classList.remove('alarm')}}else if(!room.alarm&&lastSt!==room.s.n){lastSt=room.s.n;$('street').textContent=room.s.n}let ef='';if(P.eff)for(const k in P.eff)if(P.eff[k]>0)ef+='<span>'+EFFN[k]+' '+Math.ceil(P.eff[k])+'s</span>';if(ef!==lastEf){lastEf=ef;$('effs').innerHTML=ef}
 $('phoneB').classList.toggle('ping',!M.active&&!!MIS[M.i]);
 const tc=(P.thr&&P.thr[P.tk])|0,st=stars(),w=curW(),s=P.tk+tc+'|'+(P.hid?1:0)+'|'+(P.seen?1:0)+'|'+cash+'|'+st+'|'+Math.round(P.hp)+'|'+Math.round(P.ar)+'|'+w+'|'+(P.ammo[w]||0);if(s===lastH)return;lastH=s;
 $('cash').textContent='$'+cash.toLocaleString();
 $('stars').innerHTML='<b>'+'★'.repeat(st)+'</b>'+'★'.repeat(5-st);$('stars').classList.toggle('lost',st>0&&!P.seen);$('hid').textContent=P.hid?'Hidden · heat dropping':st>0&&!P.seen?'Cops lost sight of you':'';
 $('hp').firstChild.style.width=Math.max(0,P.hp)+'%';$('ar').firstChild.style.width=P.ar+'%';
 $('wp').textContent=WD[w].n+(w==='fists'?'':' · '+P.ammo[w])+'   '+(P.tk==='grenade'?'Grenades':'Molotovs')+' ×'+tc;
 {const tb2=$('thr');tb2.innerHTML=(P.tk==='grenade'?'Grenade':'Molotov')+'<br>'+tc;tb2.classList.toggle('molo',P.tk==='molotov');tb2.classList.toggle('none',!tc)}}

