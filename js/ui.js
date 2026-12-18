// Last Delivery: Full-screen map, waypoints with GPS, the weapon wheel and the quick-item wheel
// ---------- GPS: shortest drive along real streets, over the junction grid
const NODE=(i,j)=>({x:RX[i]+RWX[i]/2,y:RY[j]+RWY[j]/2});
function nearNode(x,y){let best=null,bd=1e18;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){if(legs(i,j)<1)continue;const n=NODE(i,j),d=(n.x-x)**2+(n.y-y)**2;if(d<bd){bd=d;best=[i,j]}}return best}
function route(ax,ay,bx,by){const s=nearNode(ax,ay),g=nearNode(bx,by);if(!s||!g)return null;const M1=N+1,K=(i,j)=>i*M1+j,n=M1*M1,dist=new Float64Array(n).fill(1e18),prev=new Int32Array(n).fill(-1),done=new Uint8Array(n);dist[K(s[0],s[1])]=0;
 for(;;){let u=-1,ud=1e18;for(let k=0;k<n;k++)if(!done[k]&&dist[k]<ud){ud=dist[k];u=k}if(u<0)break;done[u]=1;const i=Math.floor(u/M1),j=u%M1;if(i===g[0]&&j===g[1])break;
  const a=NODE(i,j),nb=[];for(const L of NDIAG[i*M1+j]){const g=DSEG[L.s];nb.push(L.d>0?g.b:g.a)}if(hLive(j,i-1))nb.push([i-1,j]);if(hLive(j,i))nb.push([i+1,j]);if(vLive(i,j-1))nb.push([i,j-1]);if(vLive(i,j))nb.push([i,j+1]);
  for(const[ni,nj]of nb){const b=NODE(ni,nj),v=K(ni,nj),nd=ud+hyp(a.x-b.x,a.y-b.y);if(nd<dist[v]){dist[v]=nd;prev[v]=u}}}
 let k=K(g[0],g[1]);if(dist[k]>=1e18)return null;const pts=[{x:bx,y:by}];while(k>=0){pts.push(NODE(Math.floor(k/M1),k%M1));k=prev[k]}pts.push({x:ax,y:ay});return pts.reverse()}
let gpsT=0,GPS=null;
function gpsTarget(){return P.wp||M.tg||null}
function updWaypoint(dt){const px=P.car?P.car.x:P.x,py=P.car?P.car.y:P.y;
 if(P.wp&&hyp(P.wp.x-px,P.wp.y-py)<70){P.wp=null;GPS=null;toast('You\'ve arrived');return}
 const tg=gpsTarget();if(!tg){GPS=null;return}gpsT-=dt;if(gpsT<=0){gpsT=.6;GPS=route(px,py,tg.x,tg.y);if(GPS)GPS.col=P.wp?'#4bd1ff':'#ffd23a'}}
function drawRoute(g,lw){if(!GPS)return;g.strokeStyle=GPS.col;g.globalAlpha=.85;g.lineWidth=lw;g.lineJoin='round';g.lineCap='round';g.beginPath();GPS.forEach((p,k)=>k?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.globalAlpha=1}
function drawWp(){if(!P.wp)return;const w=P.wp,r=18+Math.sin(t*4)*3;ctx.strokeStyle='rgba(75,209,255,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(w.x,w.y,r,0,7);ctx.stroke();ctx.fillStyle='rgba(75,209,255,.25)';ctx.beginPath();ctx.arc(w.x,w.y,r,0,7);ctx.fill();ctx.fillStyle='#4bd1ff';ctx.beginPath();ctx.moveTo(w.x,w.y-8);ctx.lineTo(w.x+6,w.y);ctx.lineTo(w.x,w.y+8);ctx.lineTo(w.x-6,w.y);ctx.fill()}
// ---------- full map
const MAPV={open:0,kind:'city',z:.2,cx:0,cy:0,base:null,ptr:new Map(),drag:null,pinch:null};
const DISTRICTS=[['West Side',1.5,2.5],['Freight Yards',1.5,8],['Downtown',6,5.4],['River North',6.5,1.8],['South Side',6.5,8.8]];
function mapBase(){if(MAPV.base)return MAPV.base;const S=1600,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),s=S/WS;g.scale(s,s);
 g.fillStyle='#24506e';g.fillRect(0,0,WS,WS);g.fillStyle='#3d3e45';g.fillRect(0,0,WS,WS);
 g.fillStyle='#44703a';g.fillRect(LX0,0,WS-LX0,WS);g.fillStyle='#d9c695';g.beginPath();g.moveTo(beachX(0),0);for(let y=0;y<=WS;y+=32)g.lineTo(beachX(y),y);g.lineTo(WS,WS);g.lineTo(WS,0);g.fill();
 g.fillStyle='#2b5d7a';g.beginPath();g.moveTo(shoreX(0),0);for(let y=0;y<=WS;y+=32)g.lineTo(shoreX(y),y);g.lineTo(WS+10,WS);g.lineTo(WS+10,0);g.fill();for(const w of canal)g.fillRect(w.x,w.y,w.w,w.h);g.fillRect(LX0,RY[KR],shoreX(RY[KR])-LX0,RWY[KR]);
 g.fillStyle='#5f6068';for(const b of BRIDGES)g.fillRect(b.x,b.y,b.w,b.h);
 {const x=RX[RF-1]+RWX[RF-1];g.fillStyle='#44703a';g.fillRect(x,RY[KR],RX[RF]-x,RWY[KR])}
 const col={down:'#a39d91',city:'#938e85',res:'#6f8f5e',park:'#4c7a3c',field:'#5f9a4a',lot:'#6b6c70',mall:'#a08a7a',ind:'#7b746c',build:'#8a7a5a',plaza:'#b8b0a0',gas:'#9a9488',shore:'#44703a'};
 for(const bl of blocks){g.fillStyle=col[bl.type]||'#888';g.fillRect(bl.x,bl.y,bl.w,bl.h)}
 g.strokeStyle='#3d3e45';g.lineWidth=DW;for(const d of DSEG){g.beginPath();g.moveTo(d.ax,d.ay);g.lineTo(d.bx,d.by);g.stroke()}
 g.fillStyle='rgba(25,24,30,.42)';for(const b of blds)if(!b.water)g.fillRect(b.x,b.y,b.w,b.h);
 g.fillStyle='#8a6a48';g.fillRect(PIER.x,PIER.y,PIER.w,PIER.h);
 g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=3;for(let q=0;q<=N;q++){for(let i=0;i<N;i++)if(hLive(q,i)){const y=RY[q]+RWY[q]/2;g.beginPath();g.moveTo(RX[i]+RWX[i],y);g.lineTo(RX[i+1],y);g.stroke()}for(let j=0;j<N;j++)if(vLive(q,j)){const x=RX[q]+RWX[q]/2;g.beginPath();g.moveTo(x,RY[j]+RWY[j]);g.lineTo(x,RY[j+1]);g.stroke()}}
 return MAPV.base=c}
function mapFit(){const r=$('mapc').getBoundingClientRect();return Math.min(r.width/WS,(r.height-90)/WS)*.96}
function openMap(){if(mode!=='play'||MAPV.open)return;mode='menu';inp.fire=0;joy=null;MAPV.open=1;MAPV.kind='city';$('mapv').hidden=false;sizeMap();MAPV.z=mapFit();MAPV.cx=WS/2;MAPV.cy=WS/2+10/MAPV.z;$('mreg').textContent='Region';$('mtitle').textContent='Port Ashby';}
function closeMap(){if(!MAPV.open)return;MAPV.open=0;$('mapv').hidden=true;MAPV.ptr.clear();MAPV.drag=MAPV.pinch=null;if(mode==='menu')mode='play'}
function sizeMap(){const c=$('mapc'),r=c.getBoundingClientRect();c.width=Math.round(r.width*DPR);c.height=Math.round(r.height*DPR)}
function mapClamp(){const fz=mapFit();MAPV.z=clamp(MAPV.z,fz*.9,1.1);MAPV.cx=clamp(MAPV.cx,0,WS);MAPV.cy=clamp(MAPV.cy,0,WS)}
const m2s=(x,y)=>{const r=$('mapc').getBoundingClientRect();return[(x-MAPV.cx)*MAPV.z+r.width/2,(y-MAPV.cy)*MAPV.z+r.height/2]},s2m=(sx,sy)=>{const r=$('mapc').getBoundingClientRect();return[(sx-r.width/2)/MAPV.z+MAPV.cx,(sy-r.height/2)/MAPV.z+MAPV.cy]};
function drawMapView(){const c=$('mapc'),g=c.getContext('2d'),r=c.getBoundingClientRect(),Wv=r.width,Hv=r.height;g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='#16151b';g.fillRect(0,0,Wv,Hv);
 if(MAPV.kind==='region'){drawRegion(g,Wv,Hv);return}
 const z=MAPV.z;g.save();g.translate(Wv/2-MAPV.cx*z,Hv/2-MAPV.cy*z);g.scale(z,z);g.imageSmoothingEnabled=true;g.drawImage(mapBase(),0,0,WS,WS);drawRoute(g,Math.max(10,5/z));g.restore();
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.miterLimit=2;
 // street names: one label per few blocks so the map stays readable
 g.font='600 11px Rubik,system-ui,sans-serif';g.lineWidth=3;g.strokeStyle='rgba(20,20,26,.85)';g.fillStyle='#f2efe6';
 const lab=(txt,x,y,rot)=>{const[sx,sy]=m2s(x,y);if(sx<-80||sx>Wv+80||sy<-80||sy>Hv+80)return;g.save();g.translate(sx,sy);if(rot)g.rotate(-Math.PI/2);g.strokeText(txt,0,0);g.fillText(txt,0,0);g.restore()};
 const every=z>.3?1:z>.17?2:3;
 for(let q=0;q<=N;q++){for(let i=0;i<N;i++){if(!hLive(q,i)||(i+q)%every)continue;const a=RX[i]+RWX[i],b=RX[i+1];if((b-a+60)*z>g.measureText(HNAME[q]).width+6)lab(HNAME[q],(a+b)/2,RY[q]+RWY[q]/2,0)}
  for(let j=0;j<N;j++){if(!vLive(q,j)||(j+q)%every)continue;const a=RY[j]+RWY[j],b=RY[j+1];if((b-a+60)*z>g.measureText(VNAME[q]).width+6)lab(VNAME[q],RX[q]+RWX[q]/2,(a+b)/2,1)}}
 for(const d2 of DSEG){if(d2.len*z<g.measureText(d2.n).width+10)continue;const[sx,sy]=m2s((d2.ax+d2.bx)/2,(d2.ay+d2.by)/2);let an=Math.atan2(d2.uy,d2.ux);if(Math.abs(an)>Math.PI/2)an+=Math.PI;g.save();g.translate(sx,sy);g.rotate(an);g.strokeText(d2.n,0,0);g.fillText(d2.n,0,0);g.restore()}
 g.font='italic 600 12px Rubik,system-ui,sans-serif';g.fillStyle='#9fd3f2';lab('Ashby River',RX[RF]+RWX[RF]/2,RY[2]+RWY[2]+BHs[2]/2,1);lab('Ashby River',(RX[6]+RX[7])/2+80,RY[KR]+RWY[KR]/2,0);lab('Lake Ashby',(shoreX(WS/2)+WS)/2,WS*.3,1);
 if(z<.2){g.font='12px Bungee,Impact,sans-serif';g.fillStyle='rgba(255,255,255,.5)';for(const[n,i,j]of DISTRICTS){const x=RX[Math.floor(i)]+(i%1)*(RX[Math.floor(i)+1]-RX[Math.floor(i)]),y=RY[Math.floor(j)]+(j%1)*(RY[Math.floor(j)+1]-RY[Math.floor(j)]);g.lineWidth=4;lab(n.toUpperCase(),x,y,0)}}
 // places
 const pin=(x,y,col,ch,ring)=>{const[sx,sy]=m2s(x,y);if(sx<-20||sx>Wv+20||sy<-20||sy>Hv+20)return;g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(sx+1,sy+2,10,0,7);g.fill();g.fillStyle=col;g.beginPath();g.arc(sx,sy,9.5,0,7);g.fill();if(ring){g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}g.fillStyle='#111';g.font='700 11px Rubik,system-ui,sans-serif';g.fillText(ch,sx,sy+.5)};
 for(const s of spots){const c2=s.menu==='bank'?['#ffd23a','B']:s.menu==='jewel'?['#e8c46a','J']:s.menu==='gas'?['#ff9a3a','G']:['#7dff8a','$'];pin(s.x,s.y,s.cd>0?'#666':c2[0],c2[1])}
 for(const s of thrifts)pin(s.x,s.y,'#d49bff','T');for(const s of dealers)pin(s.x,s.y,'#9a6bd0','D');
 g.fillStyle='#b07a44';for(const q of PARCELS)if(PFOUND.has(q.i)){const[sx,sy]=m2s(q.x,q.y);g.fillRect(sx-3,sy-3,6,6)}
 if(M.tg)pin(M.tg.x,M.tg.y,'#ffd23a','!',1);
 if(P.wp){const[sx,sy]=m2s(P.wp.x,P.wp.y);g.fillStyle='#4bd1ff';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(sx,sy-12);g.lineTo(sx+9,sy);g.lineTo(sx,sy+12);g.lineTo(sx-9,sy);g.closePath();g.fill();g.stroke()}
 {const px=P.car?P.car.x:P.x,py=P.car?P.car.y:P.y,a=P.car?P.car.a:P.a,[sx,sy]=m2s(px,py);g.save();g.translate(sx,sy);g.rotate(a);g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(12,0);g.lineTo(-8,-8);g.lineTo(-3,0);g.lineTo(-8,8);g.closePath();g.fill();g.stroke();g.restore();
  g.strokeStyle='rgba(255,255,255,'+(.4+.3*Math.sin(t*5))+')';g.lineWidth=2;g.beginPath();g.arc(sx,sy,18,0,7);g.stroke()}
 if(document.body.classList.contains('gpad')){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.beginPath();g.moveTo(Wv/2-10,Hv/2);g.lineTo(Wv/2+10,Hv/2);g.moveTo(Wv/2,Hv/2-10);g.lineTo(Wv/2,Hv/2+10);g.stroke()}}
// the five-city region (only Port Ashby is open so far)
const REGION=[{n:'Port Ashby',x:.78,y:.38,open:1,sub:'You are here'},{n:'Fairhaven',x:.5,y:.5,sub:'Capital · locked'},{n:'Harlow',x:.18,y:.45,sub:'Farm country · locked'},{n:'Red Mesa',x:.21,y:.73,sub:'Desert · locked'},{n:'Gull Shores',x:.56,y:.83,sub:'Beach town · locked'}];
function drawRegion(g,Wv,Hv){const S=Math.min(Wv-24,Hv-110),ox=(Wv-S)/2,oy=70+(Hv-90-S)/2,X=v=>ox+v*S,Y=v=>oy+v*S;
 g.fillStyle='#e8e1c8';g.fillRect(ox,oy,S,S);
 const poly=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach((p,k)=>k?g.lineTo(X(p[0]),Y(p[1])):g.moveTo(X(p[0]),Y(p[1])));g.closePath();g.fill()};
 poly([[0,0],[.37,0],[.34,.09],[.37,.17],[.31,.27],[0,.29]],'#b9ad98');poly([[.37,0],[.79,0],[.8,.09],[.76,.2],[.6,.25],[.42,.23],[.31,.27],[.37,.17],[.34,.09]],'#7fa36a');
 poly([[0,.29],[.31,.27],[.36,.38],[.34,.53],[.37,.64],[0,.65]],'#d7d39a');poly([[0,.65],[.37,.64],[.45,.72],[.42,.84],[0,.85]],'#e0a56c');
 poly([[.84,0],[1,0],[1,.68],[.95,.64],[.89,.5],[.87,.3],[.83,.12]],'#8fc6e8');poly([[0,.85],[.42,.84],[.53,.86],[.68,.85],[.79,.87],[1,.85],[1,1],[0,1]],'#6fb3dd');poly([[.76,.69],[.95,.64],[1,.68],[1,.85],[.79,.87],[.71,.79]],'#9db58a');
 g.fillStyle='#8fc6e8';g.beginPath();g.ellipse(X(.45),Y(.46),S*.06,S*.03,0,0,7);g.fill();g.beginPath();g.ellipse(X(.54),Y(.53),S*.05,S*.028,0,0,7);g.fill();
 g.strokeStyle='#e07b39';g.lineWidth=3;g.lineCap='round';const road=(a,b)=>{g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(b.x),Y(b.y));g.stroke()};const R=REGION;road(R[0],R[1]);road(R[1],R[2]);road(R[2],R[3]);road(R[3],R[4]);road(R[4],R[1]);road(R[4],R[0]);
 g.textAlign='center';g.textBaseline='middle';
 for(const c of R){const sx=X(c.x),sy=Y(c.y);g.fillStyle=c.open?'#ff6a1a':'#fff';g.strokeStyle='#222';g.lineWidth=2;g.beginPath();g.arc(sx,sy,c.open?10:7,0,7);g.fill();g.stroke();
  g.font='13px Bungee,Impact,sans-serif';g.fillStyle='#1f1f1f';g.fillText(c.n,sx,sy-20);g.font='600 11px Rubik,system-ui,sans-serif';g.fillStyle=c.open?'#b8420a':'#555';g.fillText(c.sub,sx,sy+20)}
 g.font='italic 600 11px Rubik,system-ui,sans-serif';g.fillStyle='#3d362c';for(const[n,x,y]of[['Pine Ridge',.16,.2],['North Woods',.57,.12],['Lake Ashby',.93,.3],['Cedar Marsh',.86,.76],['Sapphire Coast',.22,.93]])g.fillText(n,X(x),Y(y))}
function mapTap(sx,sy){if(MAPV.kind==='region'){const r=$('mapc').getBoundingClientRect(),S=Math.min(r.width-24,r.height-110),ox=(r.width-S)/2,oy=70+(r.height-90-S)/2,c=REGION[0];if(hyp(sx-(ox+c.x*S),sy-(oy+c.y*S))<40)setMapKind('city');else toast('That area opens later in the story');return}
 const[wx,wy]=s2m(sx,sy);if(P.wp){const[px,py]=m2s(P.wp.x,P.wp.y);if(hyp(px-sx,py-sy)<26){P.wp=null;GPS=null;toast('Waypoint cleared');return}}
 P.wp={x:clamp(wx,0,WS),y:clamp(wy,0,WS)};gpsT=.6;{const px=P.car?P.car.x:P.x,py=P.car?P.car.y:P.y;GPS=route(px,py,P.wp.x,P.wp.y);if(GPS)GPS.col='#4bd1ff'}toast('Waypoint set: '+streetAt(P.wp.x,P.wp.y))}
function setMapKind(k){MAPV.kind=k;$('mreg').textContent=k==='city'?'Region':'Port Ashby';$('mtitle').textContent=k==='city'?'Port Ashby':'The region'}
{const c=$('mapc');
 c.addEventListener('pointerdown',e=>{e.preventDefault();c.setPointerCapture(e.pointerId);MAPV.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(MAPV.ptr.size===1)MAPV.drag={x:e.clientX,y:e.clientY,cx:MAPV.cx,cy:MAPV.cy,t:performance.now(),moved:0};else if(MAPV.ptr.size===2){const[a,b]=[...MAPV.ptr.values()];MAPV.pinch={d:hyp(a.x-b.x,a.y-b.y),z:MAPV.z};MAPV.drag=null}});
 c.addEventListener('pointermove',e=>{if(!MAPV.ptr.has(e.pointerId))return;MAPV.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(MAPV.pinch&&MAPV.ptr.size>=2){const[a,b]=[...MAPV.ptr.values()];MAPV.z=MAPV.pinch.z*hyp(a.x-b.x,a.y-b.y)/MAPV.pinch.d;mapClamp()}
  else if(MAPV.drag&&MAPV.kind==='city'){const d=MAPV.drag,dx=e.clientX-d.x,dy=e.clientY-d.y;if(hyp(dx,dy)>8)d.moved=1;if(d.moved){MAPV.cx=d.cx-dx/MAPV.z;MAPV.cy=d.cy-dy/MAPV.z;mapClamp()}}});
 const up=e=>{const d=MAPV.drag;MAPV.ptr.delete(e.pointerId);if(MAPV.ptr.size<2)MAPV.pinch=null;if(d&&!d.moved&&performance.now()-d.t<400){const r=c.getBoundingClientRect();mapTap(e.clientX-r.left,e.clientY-r.top)}if(!MAPV.ptr.size)MAPV.drag=null};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',e=>{MAPV.ptr.delete(e.pointerId);MAPV.drag=null;MAPV.pinch=null});
 c.addEventListener('wheel',e=>{e.preventDefault();MAPV.z*=e.deltaY<0?1.15:1/1.15;mapClamp()},{passive:false});
 $('mzin').addEventListener('click',()=>{MAPV.z*=1.4;mapClamp()});$('mzout').addEventListener('click',()=>{MAPV.z/=1.4;mapClamp()});
 $('mclose').addEventListener('click',closeMap);$('mreg').addEventListener('click',()=>setMapKind(MAPV.kind==='city'?'region':'city'));
 $('mm').addEventListener('click',()=>openMap());$('street').addEventListener('click',()=>openMap());
 addEventListener('resize',()=>{if(MAPV.open)sizeMap()})}
// ---------- wheels: hold the weapon or bag button, slide toward what you want, let go
const WH={open:0,kind:null,items:[],sel:-1,ox:0,oy:0};
function wheelItems(kind){if(kind==='w'){const a=P.wpn.map((w,i)=>({k:'w',i,lab:WD[w].n,sub:w==='fists'?'':(P.ammo[w]|0)+' rounds',dis:w!=='fists'&&!(P.ammo[w]>0)}));for(const q of['grenade','molotov'])if(P.thr[q]>0)a.push({k:'t',q,lab:q==='grenade'?'Grenades':'Molotovs',sub:'×'+P.thr[q]});return a}
 return Object.keys(P.inv).filter(k=>P.inv[k]>0&&GOODS[k]&&GOODS[k].u).slice(0,8).map(k=>({k:'i',q:k,lab:GOODS[k].n,sub:'×'+P.inv[k],ico:icon(k)}))}
function openWheel(kind,x,y){if(mode!=='play'||WH.open)return false;const it=wheelItems(kind);if(!it.length){toast(kind==='w'?'No weapons':'Backpack is empty');return false}
 WH.open=1;WH.kind=kind;WH.items=it;WH.ox=x;WH.oy=y;inp.fire=0;const n=it.length,R=n>6?112:100;
 $('wring').innerHTML=it.map((q,k)=>{const a=-Math.PI/2+k*2*Math.PI/n;return'<div class="wi'+(q.dis?' dis':'')+'" data-k="'+k+'" style="left:'+(140+Math.cos(a)*R)+'px;top:'+(140+Math.sin(a)*R)+'px">'+(q.ico||'')+'<b>'+q.lab+'</b><i>'+(q.sub||'')+'</i></div>'}).join('');
 setSel(kind==='w'?it.findIndex(q=>q.k==='w'&&q.i===P.wi):-1);$('wheel').hidden=false;vib(10);return true}
function setSel(k){WH.sel=k;[...$('wring').children].forEach((e,i)=>e.classList.toggle('on',i===k));const q=WH.items[k];$('wmid').innerHTML=q?'<b>'+q.lab+'</b><span>'+(q.dis?'Out of ammo':q.sub||'')+'</span>':'<b>'+(WH.kind==='w'?'Weapons':'Quick use')+'</b><span>Slide to pick</span>'}
function wheelAim(dx,dy){if(!WH.open||hyp(dx,dy)<20)return;const n=WH.items.length;let a=Math.atan2(dy,dx)+Math.PI/2;a=((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI);const k=Math.round(a/(2*Math.PI/n))%n;if(k!==WH.sel){setSel(k);vib(6)}}
function closeWheel(apply){if(!WH.open)return;WH.open=0;$('wheel').hidden=true;if(!apply)return;const q=WH.items[WH.sel];if(!q||q.dis)return;
 if(q.k==='w'){if(P.wi!==q.i){P.wi=q.i;toast(WD[curW()].n)}}else if(q.k==='t'){P.tk=q.q;toast(q.lab+' ready')}else useGood(q.q);lastH=''}
// a button that does one thing on a tap and opens a wheel when held
function holdBtn(id,kind,tap){const b=$(id);let tm=null,pid=null,opened=false,sx=0,sy=0;
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pid=e.pointerId;try{b.setPointerCapture(pid)}catch(_){}opened=false;sx=e.clientX;sy=e.clientY;clearTimeout(tm);tm=setTimeout(()=>{opened=openWheel(kind,sx,sy)},230)});
 b.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;if(WH.open)wheelAim(e.clientX-sx,e.clientY-sy)});
 const end=(e,ok)=>{if(e.pointerId!==pid)return;pid=null;clearTimeout(tm);if(opened||WH.open)closeWheel(ok);else if(ok)tap()};
 b.addEventListener('pointerup',e=>end(e,true));b.addEventListener('pointercancel',e=>end(e,false))}
holdBtn('wpn','w',()=>swap(true));holdBtn('thr','w',()=>throwIt());holdBtn('itm','i',()=>openBag());
// wheel items can also be tapped directly
$('wring').addEventListener('pointerup',e=>{const d=e.target.closest('.wi');if(!d||!WH.open)return;setSel(+d.dataset.k);closeWheel(true)});
$('wheel').addEventListener('pointerdown',e=>{if(e.target===$('wheel'))closeWheel(false)});
// weapon button label
let lastWp='';function updWpnBtn(){const w=curW(),sh={fists:'Fists',pistol:'Pistol',smg:'SMG',shotgun:'Shotgun',rocket:'Rocket'}[w]||WD[w].n,am=w==='fists'?'':String(P.ammo[w]|0),v=sh+'|'+am;if(v===lastWp)return;lastWp=v;$('wpn').innerHTML='<b>'+sh+'</b>'+(am?'<i>'+am+'</i>':'')}

// ---------- the Action button: one button that does whatever makes sense right here
function nearCar(){let best=null,bd=64;for(const c of cars){if(c.drv==='cop'&&c.v>.5)continue;const d=hyp(c.x-P.x,c.y-P.y);if(d<bd){bd=d;best=c}}return best}
function action(){if(mode!=='play')return;if(room){if(roomTarget())roomAct();return}if(P.car){const w=nearWorker(80);if(w&&Math.abs(P.car.v)<1.4){workerTalk(w);return}toggleCar();return}if(P.near){doAct();return}toggleCar()}
let lastAct='';function updActBtn(){let l='Action';if(room)l=roomTarget()?(room.kind==='thrift'?'Browse':'Talk'):'Action';else if(P.car)l=nearWorker(80)&&Math.abs(P.car.v)<1.4?'Pull over':'Get out';else if(P.near)l=P.near.menu==='dealer'?'Buy':P.near.menu==='weird'||P.near.menu==='worker'?'Talk':'Enter';else if(nearCar())l='Get in';
 if(l!==lastAct){lastAct=l;const b=$('car');b.textContent=l;b.classList.toggle('long',l.length>5)}}
