// Last Delivery: One frame of game logic
// ---------- step
function step(dtR,kR){readInput();const play=mode==='play';if(!play){inp.jx=inp.jy=0;inp.f=0}
 const ts=(hs>0?.25:fx_on('slow')?.4:1)*(WH.open?.12:1);hs-=dtR;const dt=dtR*ts,k=kR*ts;
 P.cd-=dtR;P.tcd-=dtR;P.hurtT-=dtR;tickEff(dtR);P.kx=(P.kx||0)*Math.pow(.75,kR);P.ky=(P.ky||0)*Math.pow(.75,kR);
 if(room){stepRoom(dt,k,dtR,kR);if(room&&play)updRob(dt);else robUI(null);if(play&&DIFF[di].regen&&t-(P.lastHurt||-99)>7&&P.hp<DIFF[di].cap)P.hp=Math.min(DIFF[di].cap,P.hp+DIFF[di].regen*dt);uiTick(dtR);hud();return}
 if(!P.car){const m=hyp(inp.jx,inp.jy);P.run=m>.92&&(fx_on('sprint')||fx_on('rush'));
  const sp=2.4*(PERK()==='fast'?1.18:1)*(fx_on('crash')?.7:1)*(P.run?(fx_on('rush')?1.75:1.55):1);
  if(m>.1){P.a=Math.atan2(inp.jy,inp.jx);P.x+=inp.jx*sp*kR;P.y+=inp.jy*sp*kR;P.moving=1;P.wob+=dtR*(P.run?13:9);if(P.run&&Math.random()<.4)fx.push({x:P.x-Math.cos(P.a)*8,y:P.y-Math.sin(P.a)*8,vx:0,vy:0,l:.3,ml:.3,c:'#cfc9bd',s:2})}else P.moving=0;solid(P,9)}
 if(inp.f)fire();
 updCars(k,dt);if(P.car){P.x=P.car.x;P.y=P.car.y}
 updPeds(k,dt);if(mode==='dead')return;updBul(k,dt);updNades(dt);updFire(dt,k);updPolice(dt,k);updWorld(dt,k);
 for(const f of fx){f.x+=f.vx*k;f.y+=f.vy*k;const dr=Math.pow(.9,k);f.vx*=dr;f.vy*=dr;f.l-=dt;if(f.gr)f.s*=1+dt*1.6;if(f.ring)f.s+=dt*420}fx=fx.filter(f=>f.l>0);
 if(play){updItems(dt);updParcels();updWaypoint(dtR);updNight(dt);updRob(dt);updHide(dt);chatter(dt);updMission(dt)}else robUI(null);
 updAct();
 const calm=fx_on('calm')?2:1;
 if(play&&DIFF[di].regen&&t-(P.lastHurt||-99)>7&&P.hp<DIFF[di].cap)P.hp=Math.min(DIFF[di].cap,P.hp+DIFF[di].regen*dt);
 if(P.hid&&t-lastCrime>2)heat=Math.max(0,heat-dt*2.6*(stars()>=3?.45:1)*(PERK()==='hide'?1.5:1)*calm);else if(!P.seen&&(P.unseenT||0)>6)heat=Math.max(0,heat-dt*(heat>10?1.2:.7)*calm);
 if(heat<=0)P.lastSeen=null;
 populate();
 uiTick(dtR);hud()}
function uiTick(dtR){shake*=Math.pow(.85,dtR*60);if(shake<.2)shake=0;flash=Math.max(0,flash-dtR);
 if(toastT>0){toastT-=dtR;if(toastT<=0)$('toast').style.opacity=0}
 if(radioT>0){radioT-=dtR;if(radioT<=0)$('radio').hidden=true}}


// Hard guard: nobody on foot and no NPC car ever ends a frame in the river or the lake.
// Anything that gets pushed or steered into water goes back to where it last stood dry.
function wetAt(x,y){const L=grid[cxOf(x)+','+cyOf(y)];if(!L)return false;for(const b of L)if(b.water!==undefined||b.lake)if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)return true;return false}
{const step0=step;step=function(dt,k){step0(dt,k);if(mode!=='play')return;
 for(const p of peds){if(wetAt(p.x,p.y)){if(p._wx!==undefined){p.x=p._wx;p.y=p._wy}p.a+=Math.PI;p.alert&&(p.a=Math.atan2(p.y-p._wy,p.x-p._wx)||p.a)}else{p._wx=p.x;p._wy=p.y}}
 for(const c of cars){if(c===P.car)continue;if(wetAt(c.x,c.y)){if(c._wx!==undefined){c.x=c._wx;c.y=c._wy}c.v=0}else{c._wx=c.x;c._wy=c.y}}}}
