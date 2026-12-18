// Last Delivery: Setup, helpers, city generation and collision
const $=id=>document.getElementById(id);
const cv=$('g'),ctx=cv.getContext('2d'),mm=$('mm'),mx=mm.getContext('2d');
let W=0,H=0,DPR=1;
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2,Math.sqrt(2.2e6/(W*H)));// big screens (iPad) get a pixel budget so fill rate stays phone-like
 cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W+'px';cv.style.height=H+'px'}
addEventListener('resize',resize);resize();

const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const ad=(a,b)=>{let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d};
const N=10,SW=28,GOAL=100000,AW=34,LW=40,KR=6,RF=4;
// Road widths: 4-lane avenues are 160 wide, regular 2-lane streets 80, the river 110. Every lane is 40 wide.
// The Ashby River runs down the whole of street column RF (north and south branches) and east along row KR (main branch) into Lake Ashby.
const AVX=new Set([2,6,9]),AVY=new Set([3,8]);
const RWX=Array.from({length:N+1},(_,q)=>q===RF?110:AVX.has(q)?160:80),RWY=Array.from({length:N+1},(_,q)=>q===KR?110:AVY.has(q)?160:80);
const nLanes=w=>w>=150?2:1,laneOff=l=>(l+.5)*LW;
const VNAME=['Western Ave','Gull St','Ashby Ave','Cooper St','Ashby River','Wells St','Grand Ave','Orchard St','Harbor St','Lakefront Dr','Lake Ashby'];
const HNAME=['North Shore Rd','Pine St','Elm St','Kessler Ave','Union St','Mill St','Kinzie St','Dock St','Market Blvd','Cedar St','Pier Rd'];
// Which street segments are real roads. segH(q,i): horizontal street q between junctions i and i+1. segV(q,j): vertical street q between junctions j and j+1.
const segH=(q,i)=>i<0||i>N-1?'x':i===N-1?'lake':q===KR&&i>=RF?'water':q===KR&&i===RF-1?'park':null,segV=(q,j)=>j<0||j>N-1?'x':q===N?'lake':q===RF?'water':null;
const hLive=(q,i)=>!segH(q,i),vLive=(q,j)=>!segV(q,j),legs=(i,j)=>(hLive(j,i-1)?1:0)+(hLive(j,i)?1:0)+(vLive(i,j-1)?1:0)+(vLive(i,j)?1:0);
// Hand-planned districts, north row first. d downtown, c city, r houses, p park, f ball field, l parking, m mall, i industry, b construction, z plaza, g gas station, s lakefront
const PLAN=['rrprcrcgps','rrrrccccds','mrrrcdcdcs','rrfrcddzds','rrrrddddcs','lrrbddddcs','giildzddcs','iilidddccs','igibrcccfs','iiirrrpcrs'];
// Port Ashby is the same city every time you play (fixed seed), so collectibles and businesses stay put
const CITY_SEED=1797;const _mrand=Math.random;{let a=CITY_SEED>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296}}
const BWs=[],BHs=[];{const gen=a=>{const w=Array.from({length:N},()=>rnd(.62,1.45)),sc=N*320/w.reduce((p,q)=>p+q,0);for(let i=0;i<N;i++)a.push(Math.round(w[i]*sc));a[N-1]+=N*320-a.reduce((p,q)=>p+q,0)};gen(BWs);gen(BHs);BWs[N-1]=Math.max(BWs[N-1],300)+300;const sx=RWX.reduce((p,q)=>p+q,0)+BWs.reduce((p,q)=>p+q,0),sy=RWY.reduce((p,q)=>p+q,0)+BHs.reduce((p,q)=>p+q,0);let df=sx-sy;for(let j=0;j<N;j++){const a=j<N-1?Math.round(df/N):sx-sy-Math.round(df/N)*(N-1);BHs[j]+=a}}
const RX=[0],RY=[0];for(let i=0;i<N;i++){RX.push(RX[i]+RWX[i]+BWs[i]);RY.push(RY[i]+RWY[i]+BHs[i])}
const WS=RX[N]+RWX[N];
const CXL=new Int16Array(Math.ceil(WS/8)+2).fill(N),CYL=new Int16Array(Math.ceil(WS/8)+2).fill(N);
for(let i=0;i<N;i++){for(let x=RX[i];x<RX[i+1];x+=8)CXL[x>>3]=i;for(let y=RY[i];y<RY[i+1];y+=8)CYL[y>>3]=i}
const cxOf=x=>CXL[clamp(x>>3,0,CXL.length-1)],cyOf=y=>CYL[clamp(y>>3,0,CYL.length-1)];
const onRoad=(x,y)=>{const kx=cxOf(x),ky=cyOf(y);return x-RX[kx]<RWX[kx]||y-RY[ky]<RWY[ky]||x<0||y<0||x>WS||y>WS};


// ---------- diagonal avenues: each runs junction to junction, cutting corner to corner through one block per step
const AVES=[{n:'Ogden Ave',nodes:[[0,1],[1,2],[2,3],[3,4]]},{n:'Lincoln Ave',nodes:[[5,4],[6,3],[7,2],[8,1]]},{n:'Archer Ave',nodes:[[5,7],[6,8],[7,9],[8,10]]}];
const DSEG=[],DIAGB=new Map(),NDIAG=Array.from({length:(N+1)*(N+1)},()=>[]),DW=80;
for(const av of AVES)for(let k=0;k<av.nodes.length-1;k++){const[a1,b1]=av.nodes[k],[a2,b2]=av.nodes[k+1],ax=RX[a1]+RWX[a1]/2,ay=RY[b1]+RWY[b1]/2,bx=RX[a2]+RWX[a2]/2,by=RY[b2]+RWY[b2]/2,len=hyp(bx-ax,by-ay);
 const sg={n:av.n,a:[a1,b1],b:[a2,b2],ax,ay,bx,by,len,ux:(bx-ax)/len,uy:(by-ay)/len,bi:Math.min(a1,a2),bj:Math.min(b1,b2)};sg.id=DSEG.length;DSEG.push(sg);DIAGB.set(sg.bi+','+sg.bj,sg);
 NDIAG[a1*(N+1)+b1].push({s:sg.id,d:1});NDIAG[a2*(N+1)+b2].push({s:sg.id,d:-1})}
// distance along a diagonal from a junction centre to where it leaves the junction box
const boxExit=(i,j,ux,uy)=>Math.min(RWX[i]/2/Math.max(Math.abs(ux),1e-3),RWY[j]/2/Math.max(Math.abs(uy),1e-3));
// How far back from a node a diagonal's full width has cleared the block corner: the crosswalk goes just past this, the stop line behind it.
const _dcl=new Map();function diagClear(i,j,ux,uy){const key=i+','+j+','+Math.sign(ux)+','+Math.sign(uy);if(_dcl.has(key))return _dcl.get(key);
 const nx=RX[i]+RWX[i]/2,ny=RY[j]+RWY[j]/2,sx=Math.sign(ux),sy=Math.sign(uy),cx=nx-sx*RWX[i]/2,cy=ny-sy*RWY[j]/2;let r=120;
 for(let s=0;s<400;s++){let ok=true;for(const k of[-1,1]){const x=nx-ux*s-uy*k*DW/2,y=ny-uy*s+ux*k*DW/2;if((cx-x)*sx<0||(cy-y)*sy<0){ok=false;break}}if(ok){r=s;break}}_dcl.set(key,r);return r}
const diagStop=(i,j,ux,uy)=>diagClear(i,j,ux,uy)+26;
// Where a diagonal eats a junction corner, that arm's crosswalk (and its stop bar) is set back until it lands on real pavement.
const _arm=new Map();function armBack(i,j,arm){const key=i+','+j+arm;if(_arm.has(key))return _arm.get(key);let last=-1;
 if(NDIAG[i*(N+1)+j]&&NDIAG[i*(N+1)+j].length)for(let d=0;d<170;d++){let pts;
  if(arm==='n')pts=[[RX[i],RY[j]-d],[RX[i]+RWX[i],RY[j]-d]];else if(arm==='s')pts=[[RX[i],RY[j]+RWY[j]+d],[RX[i]+RWX[i],RY[j]+RWY[j]+d]];
  else if(arm==='w')pts=[[RX[i]-d,RY[j]],[RX[i]-d,RY[j]+RWY[j]]];else pts=[[RX[i]+RWX[i]+d,RY[j]],[RX[i]+RWX[i]+d,RY[j]+RWY[j]]];
  if(pts.some(([x,y])=>inDiag(x,y,2)))last=d}
 const r=last<0?0:last+4;_arm.set(key,r);return r}
function inDiag(x,y,pad){for(const g of DSEG){const dx=x-g.ax,dy=y-g.ay,f=dx*g.ux+dy*g.uy;if(f<0||f>g.len)continue;if(Math.abs(-dx*g.uy+dy*g.ux)<DW/2+(pad||0))return g}return null}
// ---------- city
const blocks=[],blds=[],grid={},spots=[],alleys=[],lamps=[],props=[],holes=[],hides=[],thrifts=[],dealers=[];
const GAS=new Set();for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(PLAN[j][i]==='g')GAS.add(i+','+j);
const ROOF=['#6b6f7a','#7d5a48','#4d6170','#747058','#5b4e66','#6a4545','#4a5f52','#857d73','#5c5f66'];
const WALLS=['#b9a68f','#8f8a84','#a0624a','#6f7d8c','#c2b8a3','#7d6b5d','#94503c','#a7a49c'];
const indQ=[Math.random()<.5,Math.random()<.5],canal=[],boats=[],piers=[];
function addB(bl,o){const b=Object.assign({col:pick(ROOF),wall:pick(WALLS),h3:rnd(34,125),seed:Math.random()*1e6|0,ac:[]},o);blds.push(b);grid[bl.i+','+bl.j].push(b);return b}
function genLot(bl,R0,noTop){const SA=32,AIS=32,DEP=42,SWD=24,x0=R0.x+SA+12,x1=x0+Math.floor((R0.x+R0.w-SA-12-x0)/SWD)*SWD,rows=[],aisles=[];let y=R0.y+4;
 if(noTop){aisles.push(y);y+=AIS}else{rows.push({y,nose:-1});y+=DEP;aisles.push(y);y+=AIS}
 while(y+DEP*2+AIS+DEP<=R0.y+R0.h-4){rows.push({y,nose:1},{y:y+DEP,nose:-1,back:1});y+=DEP*2;aisles.push(y);y+=AIS}
 if(y+DEP<=R0.y+R0.h-2)rows.push({y,nose:1});
 for(const r of rows)for(let x=x0;x+SWD<=x1;x+=SWD)bl.stalls.push({x:x+SWD/2,y:r.y+DEP/2,a:r.nose*Math.PI/2});
 bl.lot={R0,SA,x0,x1,rows,aisles,DEP,AIS,drives:[{x:R0.x+4,w:SA-8},{x:R0.x+R0.w-SA+4,w:SA-8}]};
 for(const r of rows){if(r.back)continue;const h=rows.some(q=>q.back&&q.y===r.y+DEP)?DEP*2:DEP;for(const ix of[x0-11,x1+1]){bl.islands.push({x:ix,y:r.y+2,w:10,h:h-4});if(h>DEP)bl.trees.push({x:ix+5,y:r.y+h/2,r:8})}}
 for(const ay of aisles)for(const lx of[R0.x+SA/2,R0.x+R0.w-SA/2])if(Math.random()<.5)lamps.push({x:lx,y:ay+AIS/2,hx:lx,hy:ay+AIS/2})}
function cityB(bl,inn,splits,minA,h0,h1){let ps=[inn];
 for(let k=0;k<splits;k++){const p=ps.shift();if(p.w*p.h<minA||Math.random()<.2){ps.push(p);continue}
  if(p.w>p.h){const c=p.w*rnd(.38,.62);ps.push({x:p.x,y:p.y,w:c-AW/2,h:p.h},{x:p.x+c+AW/2,y:p.y,w:p.w-c-AW/2,h:p.h});alleys.push({x:p.x+c-AW/2,y:p.y,w:AW,h:p.h,v:1})}
  else{const c=p.h*rnd(.38,.62);ps.push({x:p.x,y:p.y,w:p.w,h:c-AW/2},{x:p.x,y:p.y+c+AW/2,w:p.w,h:p.h-c-AW/2});alleys.push({x:p.x,y:p.y+c-AW/2,w:p.w,h:AW,v:0})}}
 for(const p of ps){const b=addB(bl,{...p,h3:rnd(h0,h1),inn,biz:1,
   tower:p.w>70&&p.h>70&&Math.random()<.2?{x:rnd(22,p.w-22),y:rnd(22,p.h-22)}:null,
   sky:p.w>80&&p.h>50&&Math.random()<.35?{x:rnd(10,p.w-52),y:rnd(10,p.h-32),w:rnd(22,40),h:rnd(12,20)}:null});
  if(b.w>48&&b.h>40)for(let k=0;k<Math.floor(rnd(0,4));k++)b.ac.push({x:rnd(10,b.w-26),y:rnd(10,b.h-22)})}}
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
 const x=RX[i]+RWX[i],y=RY[j]+RWY[j],w=BWs[i],h=BHs[j],d=hyp(i-(N-1)/2,j-(N-1)/2)/((N-1)/2*1.15),r=Math.random();
 const ind=(indQ[0]?i>=N-3:i<=2)&&(indQ[1]?j>=N-3:j<=2)&&r<.88;
 const ch=DIAGB.has(i+','+j)?'w':PLAN[j][i];let type={d:'down',c:'city',r:'res',p:'park',f:'field',l:'lot',m:'mall',i:'ind',b:'build',z:'plaza',g:'gas',s:'shore',w:'wedge'}[ch]||'city';if(type==='ind'&&r<.2)type='lot';
 const bl={x,y,w:type==='shore'?120:w,h,i,j,type,park:type==='park',trees:[],fences:[],stalls:[],islands:[]};blocks.push(bl);grid[i+','+j]=[];
 const inn={x:x+SW,y:y+SW,w:bl.w-2*SW,h:h-2*SW};bl.inn=inn;
 if(type==='wedge'){const sg=DIAGB.get(i+','+j),back=sg.ux*sg.uy>0;// "\" cuts NW to SE, so the free corners are NE and SW
  const corners=back?[[x+w,y,-1,1],[x,y+h,1,-1]]:[[x,y,1,1],[x+w,y+h,-1,-1]];
  // keep each corner building (and its tilted roof) clear of the diagonal's sidewalk: signed distance of every corner from the centre line
  const sdist=(px,py)=>-(px-sg.ax)*sg.uy+(py-sg.ay)*sg.ux,far=DW/2+SW+10,LF=.6/.82;
  for(const[cx0,cy0,sx,sy]of corners){let bw=w*rnd(.3,.36),bh=h*rnd(.3,.36);const h3=rnd(22,44),side=Math.sign(sdist(cx0,cy0));let ok=false,bx,by;
   for(let k=0;k<40&&!ok;k++){bx=sx>0?cx0+SW+4:cx0-SW-4-bw;by=sy>0?cy0+SW+4:cy0-SW-4-bh;
    ok=[[bx,by],[bx+bw,by],[bx,by+bh],[bx+bw,by+bh]].every(([px,py])=>sdist(px,py)*side>=far&&sdist(px,py-h3*LF)*side>=far-4);if(!ok){bw*=.93;bh*=.93}}
   if(ok&&bw>=30&&bh>=30)addB(bl,{x:bx,y:by,w:bw,h:bh,h3,inn,biz:1});else{pick(ROOF);pick(WALLS);rnd(0,1);Math.random()}}
  const L=hyp(w,h);for(let f=.2;f<.85;f+=.16)for(const sd of[-1,1]){const px=x+w*f,py=back?y+h*f:y+h*(1-f),nx=back?-h/L:h/L,ny=w/L;bl.trees.push({x:px+nx*sd*(DW/2+SW+16),y:py+ny*sd*(DW/2+SW+16),r:rnd(11,16)})}
  continue}
 if(type==='shore'){for(let ty=y+30;ty<y+h-20;ty+=rnd(46,70))bl.trees.push({x:x+rnd(40,95),y:ty,r:rnd(13,20)});continue}
 if(type==='park'){const n=Math.round(w*h/9000);for(let k=0;k<n;k++){const tx=x+rnd(30,w-30),ty=y+rnd(30,h-30);if(Math.abs(tx-x-w/2)>20&&Math.abs(ty-y-h/2)>20&&hyp(tx-x-w/2,ty-y-h/2)>50)bl.trees.push({x:tx,y:ty,r:rnd(14,24)})}}
 else if(type==='plaza'){for(const[a,c]of[[.2,.2],[.8,.2],[.2,.8],[.8,.8]])bl.trees.push({x:x+w*a,y:y+h*c,r:rnd(14,18)})}
 else if(type==='lot')genLot(bl,inn);
 else if(type==='mall'){const mh=Math.min(inn.h*.5,150),b=addB(bl,{x:inn.x+12,y:inn.y,w:inn.w-24,h:mh,h3:44,col:'#c9c3b5',wall:'#d8d0c0',inn,mall:1});bl.mallB=b;genLot(bl,{x:inn.x,y:inn.y+mh+2,w:inn.w,h:inn.h-mh-2},true)}
 else if(type==='field'){bl.field=1;addB(bl,{x:inn.x+inn.w*.2,y:inn.y+2,w:inn.w*.6,h:16,h3:12,col:'#9a9fa6',wall:'#7d8187',bleach:1});for(const[a,c]of[[.08,.1],[.92,.1],[.08,.9],[.92,.9]])bl.trees.push({x:inn.x+inn.w*a,y:inn.y+inn.h*c,r:rnd(11,15)})}
 else if(type==='build'){bl.site=1;const fw=inn.w*rnd(.45,.6),fh=inn.h*rnd(.45,.6),fx=inn.x+rnd(10,inn.w-fw-10),fy=inn.y+rnd(10,inn.h-fh-10);addB(bl,{x:fx,y:fy,w:fw,h:fh,h3:rnd(40,90),col:'#6f7378',wall:'#8a8f96',frame:1});
  bl.crane={x:fx+fw+12>inn.x+inn.w-10?fx-12:fx+fw+12,y:fy+fh/2,len:Math.max(fw,fh)*1.1,a:rnd(0,7)};for(let k=0;k<3;k++)addB(bl,{x:inn.x+8+k*13,y:inn.y+inn.h-18,w:11,h:11,h3:8,xp:'barrel',hp:35,col:'#b8321f',wall:'#7a1f14'});
  addB(bl,{x:inn.x+inn.w-22,y:inn.y+6,w:12,h:12,h3:16,col:'#2a64c4',wall:'#1f4a90'})}
 else if(type==='down')cityB(bl,inn,4,9000,95,215);
 else if(type==='city')cityB(bl,inn,3,14000,34,125);
 else if(type==='ind'){const vert=inn.w>inn.h,k=rnd(.55,.68);let wh,yard;
  if(vert){wh={x:inn.x,y:inn.y,w:inn.w*k,h:inn.h};yard={x:inn.x+inn.w*k+18,y:inn.y,w:inn.w*(1-k)-18,h:inn.h}}else{wh={x:inn.x,y:inn.y,w:inn.w,h:inn.h*k};yard={x:inn.x,y:inn.y+inn.h*k+18,w:inn.w,h:inn.h*(1-k)-18}}
  addB(bl,{...wh,h3:rnd(28,48),col:pick(['#9aa0a6','#7f8a93','#a39a8a','#8a8f80']),wall:pick(['#8d8f91','#6d7a85','#a58c6f']),inn,ware:1,biz:1});bl.yard=yard;
  for(let k=0;k<3;k++)addB(bl,{x:yard.x+yard.w-14-k*13,y:yard.y+2,w:11,h:11,h3:8,xp:'barrel',hp:35,col:'#b8321f',wall:'#7a1f14'});
  for(let yy=yard.y+18;yy+14<yard.y+yard.h-6;yy+=26)for(let xx=yard.x+8;xx+36<yard.x+yard.w-6;xx+=44)if(Math.random()<.6)addB(bl,{x:xx,y:yy,w:36,h:14,h3:16,col:pick(['#b03a2e','#2a6bb5','#d68a1a','#2e8b57','#7a3d8c','#5d6d7e']),wall:'#555',cont:1})}
 else if(type==='gas'){const sh=Math.min(64,inn.h*.3),st={x:inn.x+inn.w*.18,y:inn.y,w:inn.w*.64,h:sh};const b=addB(bl,{...st,h3:26,col:'#d9d4c8',wall:'#ece5d6',inn,gasStore:1});
  const can={x:inn.x+inn.w*.1,y:st.y+sh+34,w:inn.w*.8,h:Math.min(96,inn.h-sh-52)};bl.can=can;bl.gasDoor={x:st.x+st.w/2,y:st.y+sh+11,side:'s',b};
  for(const fy of[.3,.72])for(let k=1;k<=3;k++){const px=can.x+can.w*k/4,py=can.y+can.h*fy;addB(bl,{x:px-6,y:py-9,w:12,h:18,h3:10,xp:'pump',hp:70,col:'#c8302a',wall:'#9a2420'})}
  for(let k=0;k<2;k++)addB(bl,{x:st.x+st.w+8+k*14,y:st.y+8,w:11,h:11,h3:8,xp:'barrel',hp:35,col:'#b8321f',wall:'#7a1f14'})}
 else{const rows=inn.h>230?2:1,rh=inn.h/rows;bl.lots=[];bl.dstalls=[];
  const ROOFS=['#5a3b2e','#3e4a5a','#6b2f2a','#4a4a4a','#2f4a3a','#6a5a4a','#7a4b3a','#38404f'],WALLH=['#e8e1d1','#cfd8dc','#f0d9a8','#b9cfc0','#e6c3b3','#d7c4e0','#c9b7a0','#a8b8c8'];
  for(let rI=0;rI<rows;rI++){const top=rI===0;let lx=inn.x;
   while(lx<inn.x+inn.w-60){let lw=Math.min(rnd(115,170),inn.x+inn.w-lx);if(inn.x+inn.w-lx-lw<95)lw=inn.x+inn.w-lx;
    const lot={x:lx,y:top?inn.y:inn.y+inn.h-rh,w:lw,h:rh,top,tint:pick(['rgba(120,160,60,.12)','rgba(60,90,30,.14)','rgba(170,160,80,.1)','rgba(0,0,0,0)'])};bl.lots.push(lot);
    if(Math.random()<.12){lot.empty=1;lot.garden=Math.random()<.6}
    else{const set=rnd(14,30),hw=clamp(rnd(58,lw-40),48,lw-36),hh=clamp(rnd(50,80),36,rh-set-28),hx=lx+rnd(6,Math.max(7,lw-hw-30)),hy=top?lot.y+set:lot.y+lot.h-set-hh,roofc=pick(ROOFS),wallc=pick(WALLH),h3=rnd(20,32);
     addB(bl,{x:hx,y:hy,w:hw,h:hh,h3,col:roofc,wall:wallc,house:1});
     if(Math.random()<.5){const ww=rnd(20,Math.min(42,hw*.5)),wh=Math.min(rnd(16,34),(top?lot.y+lot.h-(hy+hh):hy-lot.y)-16);if(wh>14){const wx=Math.random()<.5?hx:hx+hw-ww;addB(bl,{x:wx,y:top?hy+hh:hy-wh,w:ww,h:wh,h3:h3-5,col:roofc,wall:wallc,house:1})}}
     const dx=hx+hw+3+23<=lx+lw-2?hx+hw+3:null;
     if(dx!==null){lot.drive=top?{x:dx,y:lot.y,w:23,h:hy+hh-lot.y}:{x:dx,y:hy,w:23,h:lot.y+lot.h-hy};if(Math.random()<.5)bl.dstalls.push({x:dx+11.5,y:top?lot.y+26:lot.y+lot.h-26,a:top?-Math.PI/2:Math.PI/2})}
     const by=top?hy+hh+8:lot.y+8,byh=top?lot.y+lot.h-(hy+hh)-14:hy-lot.y-16;
     if(byh>28){if(Math.random()<.3&&lw>80){const pw=rnd(30,42),ph=Math.min(rnd(18,24),byh-6);lot.pool={x:lx+rnd(8,lw-pw-30),y:by+rnd(0,byh-ph),w:pw,h:ph}}
      else if(Math.random()<.35)addB(bl,{x:lx+lw-24,y:top?by+byh-16:by,w:16,h:14,h3:12,col:'#6b5444',wall:'#8a7058',house:1,shed:1});
      if(Math.random()<.55)bl.trees.push({x:lx+rnd(14,lw-14),y:by+byh/2,r:rnd(10,16)})}
     if(Math.random()<.3){lot.hedge=1;hides.push({x:lx+lw/2,y:top?lot.y+5:lot.y+lot.h-5,k:'bush',r:0})}}
    if(lx>inn.x)bl.fences.push([lx,lot.y,lx,lot.y+lot.h]);lx+=lw}
   if(rows===2&&rI===0)bl.fences.push([inn.x,inn.y+rh,inn.x+inn.w,inn.y+rh])}}
}

// the river: main branch along row KR, north and south branches down street column RF, and the fork where they meet
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)if(!grid[i+','+j])grid[i+','+j]=[];
const BOATC=['#f2f2f2','#c4302b','#2a64c4','#e0b12a'];
for(let i=RF;i<N-1;i++){const w={x:RX[i]+RWX[i],y:RY[KR],w:BWs[i],h:RWY[KR],water:1};canal.push(w);grid[i+','+KR].push(w);if(Math.random()<.55)boats.push({seg:w,x:w.x+rnd(30,w.w-30),y:w.y+w.h/2,dir:pick([1,-1]),col:pick(BOATC)})}
for(let j=0;j<N;j++){const w={x:RX[RF],y:RY[j]+RWY[j],w:RWX[RF],h:BHs[j],water:1,v:1};canal.push(w);grid[RF+','+j].push(w);if(Math.random()<.4)boats.push({seg:w,x:w.x+w.w/2,y:w.y+rnd(30,w.h-30),dir:pick([1,-1]),col:pick(BOATC)})}
{const w={x:RX[RF],y:RY[KR],w:RWX[RF],h:RWY[KR],water:1,fork:1};canal.push(w);grid[RF+','+KR].push(w)}
const BRIDGES=[];for(let i=RF+1;i<N;i++)BRIDGES.push({x:RX[i],y:RY[KR],w:RWX[i],h:RWY[KR],v:1});for(let j=0;j<=N;j++)if(j!==KR)BRIDGES.push({x:RX[RF],y:RY[j],w:RWX[RF],h:RWY[j],v:0});
// Lake Ashby: everything east of Lakefront Dr is park, beach and then open water, with a pier north of the river mouth
const LX0=RX[N-1]+RWX[N-1],SHX=[],BCX=[];for(let y=0;y<=WS+16;y+=16){const s=LX0+300+58*Math.sin(y*.0021+.8)+24*Math.sin(y*.0067+2);SHX.push(s);BCX.push(s-72-24*Math.sin(y*.004+1))}
const shoreX=y=>SHX[clamp(Math.round(y/16),0,SHX.length-1)],beachX=y=>BCX[clamp(Math.round(y/16),0,BCX.length-1)];
const PIER={y:RY[KR-1]+RWY[KR-1]/2-34,h:68};PIER.x=shoreX(PIER.y+34)-6;PIER.w=Math.min(340,WS-PIER.x-40);
const LAKEW=[];{const add=w=>{LAKEW.push(w);for(let i=cxOf(w.x);i<=N;i++)for(let j=cyOf(w.y);j<=cyOf(w.y+w.h);j++)if(grid[i+','+j])grid[i+','+j].push(w)};
 for(let y=0;y<WS;y+=20){const sx=Math.min(shoreX(y),shoreX(y+20));if(y+20>PIER.y&&y<PIER.y+PIER.h){add({x:sx,y,w:PIER.x-sx+2,h:20,water:1});add({x:PIER.x+PIER.w,y,w:WS+40-PIER.x-PIER.w,h:20,water:1})}else add({x:sx,y,w:WS+40-sx,h:20,water:1})}
 add({x:LX0,y:RY[KR],w:shoreX(RY[KR]+55)-LX0+20,h:RWY[KR],water:1,mouth:1})}
const LBOATS=Array.from({length:7},()=>{const y=rnd(200,WS-200);return{x:rnd(shoreX(y)+60,WS-30),y,a:rnd(0,7),col:pick(BOATC),sail:Math.random()<.6}});
for(let k=0;k<5;k++)piers.push({x:RX[1+k*2]+RWX[1+k*2]/2-14,len:rnd(110,170)});
for(const bl of blocks){const{w,h}=bl;for(const[cx,cy,dx,dy]of[[0,0,-1,-1],[w,0,1,-1],[0,h,-1,1],[w,h,1,1]]){const x=bl.x+cx-dx*Math.min(38,w*.2),y=bl.y+cy-dy*3.5;lamps.push({x,y,hx:x,hy:y+dy*12})}
 if(bl.park||bl.type==='plaza'){for(let k=0;k<3;k++)props.push({k:'bench',x:bl.x+w/2+rnd(-w*.3,w*.3),y:bl.y+h/2+(k%2?40:-40),r:0})}
 if(bl.park)continue;
 for(let k=0;k<4;k++){const s=k%4,al=rnd(30,(s<2?w:h)-30),o=4;let x,y,r;if(s===0){x=bl.x+al;y=bl.y+o;r=0}else if(s===1){x=bl.x+al;y=bl.y+h-o;r=0}else if(s===2){x=bl.x+o;y=bl.y+al;r=Math.PI/2}else{x=bl.x+w-o;y=bl.y+al;r=Math.PI/2}
  props.push({k:pick(['hydrant','bin','bin','bench']),x,y,r})}}
for(const bl of blocks){
 if(bl.park)for(let k=0;k<5;k++){const x=bl.x+rnd(30,bl.w-30),y=bl.y+rnd(30,bl.h-30);if(Math.abs(x-bl.x-bl.w/2)>14&&Math.abs(y-bl.y-bl.h/2)>14&&hyp(x-bl.x-bl.w/2,y-bl.y-bl.h/2)>45)hides.push({x,y,k:'bush',r:rnd(0,7)})}
 if(bl.type==='res')for(let k=0;k<3;k++){for(let n=0;n<8;n++){const x=bl.inn.x+rnd(10,bl.inn.w-10),y=bl.inn.y+rnd(10,bl.inn.h-10);if(!inB(x,y)&&![...blds].some(b=>b.house&&x>b.x-12&&x<b.x+b.w+12&&y>b.y-12&&y<b.y+b.h+12)){hides.push({x,y,k:'bush',r:rnd(0,7)});break}}}
 if(bl.type==='ind'&&bl.yard)hides.push({x:bl.yard.x+bl.yard.w-12,y:bl.yard.y+bl.yard.h-10,k:'dump',r:0})}
// manholes sit in the middle of a lane, mid-block: never on lane lines, crosswalks, diagonals or water.
// They draw from their own seeded stream (the old calls are still made) so the rest of the city stays exactly where it was.
{let a=CITY_SEED*977>>>0;const R=()=>{a=a+0x6D2B79F5|0;let q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296},rr=(lo,hi)=>lo+R()*(hi-lo);
 const lane=w=>{const n=nLanes(w),l=Math.floor(R()*n);return(R()<.5?-1:1)*laneOff(l)+rr(-3,3)};
 for(let q=0;q<=N;q++)for(let i=0;i<N;i++){
  if(hLive(q,i)){rnd(0,1);rnd(0,1);Math.random();if(BWs[i]>140)holes.push({x:RX[i]+RWX[i]+rr(60,BWs[i]-60),y:RY[q]+RWY[q]/2+lane(RWY[q]),steam:R()<.2})}
  if(vLive(q,i)){rnd(0,1);rnd(0,1);if(BHs[i]>140)holes.push({x:RX[q]+RWX[q]/2+lane(RWX[q]),y:RY[i]+RWY[i]+rr(60,BHs[i]-60)})}}
 for(let k=holes.length-1;k>=0;k--){const m=holes[k];if(inDiag(m.x,m.y,30)||!onRoad(m.x,m.y)||canal.some(w=>m.x>w.x-12&&m.x<w.x+w.w+12&&m.y>w.y-12&&m.y<w.y+w.h+12))holes.splice(k,1)}}
// no trees growing out of roads, diagonals or water: test the trunk and the canopy edge
{const wet=(x,y)=>canal.some(w=>x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h)||LAKEW.some(w=>x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h);
 const bad=(x,y)=>onRoad(x,y)||inDiag(x,y,SW-4)||wet(x,y);
 for(const bl of blocks)bl.trees=bl.trees.filter(t=>{const e=t.r*.6;return!bad(t.x,t.y)&&!bad(t.x+e,t.y)&&!bad(t.x-e,t.y)&&!bad(t.x,t.y+e)&&!bad(t.x,t.y-e)})}
function edgeSpot(b){const i=b.inn,o=11;
 if(b.y+b.h>=i.y+i.h-6)return{x:b.x+b.w/2,y:i.y+i.h+o,side:'s'};
 if(b.y<=i.y+6)return{x:b.x+b.w/2,y:i.y-o,side:'n'};
 if(b.x<=i.x+6)return{x:i.x-o,y:b.y+b.h/2,side:'w'};
 return{x:i.x+i.w+o,y:b.y+b.h/2,side:'e'}}
{
 const STORES=[['Corner Mart','mart'],['Liquor Barn','liquor'],['Pawn King','pawn'],['Donut Hut','donut'],['Cell Shack Electronics','phone'],['Taco Loco','taco'],['Vape Cave','vape'],['Green Leaf','weed'],['Burger Bros','burger']],BANKS=['First Lakes Bank','Badger Savings','Union Trust'];
 const biz=blds.filter(b=>b.biz&&!b.ware&&!b.xp&&!b.mall),bySize=biz.slice().sort((a,b)=>b.w*b.h-a.w*a.h);
 bySize.slice(0,3).forEach((b,k)=>{b.bank=1;b.h3=Math.max(b.h3,rnd(165,200));b.wall='#d8d2c4';b.col='#8a8f96';spots.push({...edgeSpot(b),b,n:BANKS[k],menu:'bank',val:[18000,30000],heat:12,need:4.5,cd:0})});
 const rest=bySize.slice(3).sort(()=>Math.random()-.5);rest.slice(9,13).forEach(b=>{b.thrift=1;thrifts.push({...edgeSpot(b),b,cd:0,n:'Thrift store',menu:'thrift'})});
 const JEWEL=['Gold Coast Jewelers','Lakeshore Diamonds'];rest.slice(13).filter(b=>b.w*b.h>3200&&b.w*b.h<9000).slice(0,2).forEach((b,k)=>{b.shop=1;b.jewel=1;b.sname=JEWEL[k];b.wall='#2a2530';b.col='#4a4452';spots.push({...edgeSpot(b),b,n:JEWEL[k],menu:'jewel',val:[7000,12000],heat:14,need:4,cd:0})});
 rest.slice(0,9).forEach((b,k)=>{b.shop=1;b.sname=STORES[k][0];spots.push({...edgeSpot(b),b,n:STORES[k][0],menu:STORES[k][1],val:[1500,4000],heat:5,need:2.5,cd:0})});
 for(const bl of blocks)if(bl.mallB){const b=bl.mallB;b.shop=1;spots.push({x:b.x+b.w/2,y:b.y+b.h+11,side:'s',b,n:'MegaMart',menu:'mart',val:[3000,6000],heat:6,need:3,cd:0})}
 for(const bl of blocks)if(bl.gasDoor){const g=bl.gasDoor;g.b.shop=1;g.b.sname='Gas-N-Go';spots.push({x:g.x,y:g.y,side:'s',b:g.b,n:'Gas-N-Go',menu:'gas',val:[1200,3000],heat:5,need:2.5,cd:0})}
}
for(const al of alleys){const n=Math.random()<.3?1:0;for(let k=0;k<n;k++){for(let tries=0;tries<6;tries++){const side=Math.random()<.5?-1:1;let x,y,r;
  if(al.v){x=al.x+al.w/2+side*(al.w/2-8);y=al.y+rnd(26,al.h-26);r=Math.PI/2}else{y=al.y+al.h/2+side*(al.h/2-8);x=al.x+rnd(26,al.w-26);r=0}
  if(!spots.some(q=>hyp(q.x-x,q.y-y)<(q.menu==='bank'?320:170))&&!thrifts.some(q=>hyp(q.x-x,q.y-y)<170)&&!hides.some(q=>hyp(q.x-x,q.y-y)<40)){hides.push({x,y,k:'dump',r});break}}}}
{const parks=blocks.filter(b=>b.park).sort(()=>Math.random()-.5),als=alleys.slice().sort(()=>Math.random()-.5);
 for(const b of parks.slice(0,2))dealers.push({x:b.x+b.w/2+30,y:b.y+b.h/2+30,n:'Street dealer',menu:'dealer'});
 for(const a of als.slice(0,2))dealers.push({x:a.x+a.w/2,y:a.y+a.h/2,n:'Street dealer',menu:'dealer'})}
// ---------- lost parcels (collectibles): 50 Parcelpal boxes that fell off trucks, hidden in alleys, parks, back yards and lots
const PARCELS=[];{const cand=[];
 for(const al of alleys){for(let k=0;k<2;k++){const f=Math.random();cand.push(al.v?{x:al.x+al.w/2+rnd(-8,8),y:al.y+20+f*(al.h-40)}:{x:al.x+20+f*(al.w-40),y:al.y+al.h/2+rnd(-8,8)})}}
 for(const bl of blocks){const i=bl.inn;if(bl.park||bl.type==='plaza'||bl.field)cand.push({x:i.x+rnd(10,i.w-10),y:i.y+rnd(10,i.h-10)});
  if(bl.lots)for(const l of bl.lots)if(Math.random()<.35)cand.push({x:l.x+rnd(8,l.w-8),y:l.top?l.y+l.h-10:l.y+10});
  if(bl.yard)cand.push({x:bl.yard.x+rnd(8,bl.yard.w-8),y:bl.yard.y+bl.yard.h-8});if(bl.site)cand.push({x:i.x+rnd(10,i.w-10),y:i.y+i.h-12})}
 for(let k=0;k<8;k++){const y=rnd(120,WS-120);if(Math.abs(y-RY[KR]-55)>90&&!(y>PIER.y-20&&y<PIER.y+PIER.h+20))cand.push({x:rnd(beachX(y)+8,shoreX(y)-14),y})}
 const ok=c=>!inB(c.x,c.y)&&!onRoad(c.x,c.y)&&!inDiag(c.x,c.y,30)&&!hides.some(h=>hyp(h.x-c.x,h.y-c.y)<26);
 cand.sort(()=>Math.random()-.5);for(const c of cand){if(PARCELS.length>=50)break;if(!ok(c))continue;if(PARCELS.some(q=>hyp(q.x-c.x,q.y-c.y)<300))continue;PARCELS.push({x:c.x,y:c.y,i:PARCELS.length})}
 for(const c of cand){if(PARCELS.length>=50)break;if(ok(c)&&!PARCELS.some(q=>hyp(q.x-c.x,q.y-c.y)<150))PARCELS.push({x:c.x,y:c.y,i:PARCELS.length})}}
for(const L of[lamps,props,hides])for(let k=L.length-1;k>=0;k--)if(inDiag(L[k].x,L[k].y,26))L.splice(k,1);
Math.random=_mrand;
function inB(x,y){const L=grid[cxOf(x)+','+cyOf(y)];if(!L)return null;for(const b of L)if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)return b;return null}
function solid(o,r){let hit=0;
 if(o.x<r){o.x=r;hit=1}if(o.y<r){o.y=r;hit=1}if(o.x>WS-r){o.x=WS-r;hit=1}if(o.y>WS-r){o.y=WS-r;hit=1}
 const gi=cxOf(o.x),gj=cyOf(o.y);
 for(let i=gi-1;i<=gi+1;i++)for(let j=gj-1;j<=gj+1;j++){const L=grid[i+','+j];if(!L)continue;
  for(const b of L){const cx=clamp(o.x,b.x,b.x+b.w),cy=clamp(o.y,b.y,b.y+b.h),dx=o.x-cx,dy=o.y-cy,d=dx*dx+dy*dy;
   if(d>=r*r)continue;hit=1;
   if(d<1e-6){const l=o.x-b.x,rr=b.x+b.w-o.x,u=o.y-b.y,dn=b.y+b.h-o.y,m=Math.min(l,rr,u,dn);
    if(m===l)o.x=b.x-r;else if(m===rr)o.x=b.x+b.w+r;else if(m===u)o.y=b.y-r;else o.y=b.y+b.h+r}
   else{const dd=Math.sqrt(d);o.x=cx+dx/dd*r;o.y=cy+dy/dd*r}}}
 return hit}


// Name of the street at a point: one road, a corner (A & B), or the nearest road to a sidewalk or building
function streetAt(x,y){if(x>=LX0+120&&!(y>RY[KR]&&y<RY[KR]+RWY[KR]&&x<shoreX(y)))return x>shoreX(y)?(y>PIER.y&&y<PIER.y+PIER.h&&x<PIER.x+PIER.w?'Ashby Pier':'Lake Ashby'):x>beachX(y)?'Ashby Beach':'Lakefront Park';
 const kx=cxOf(x),ky=cyOf(y),onV=x-RX[kx]<RWX[kx],onH=y-RY[ky]<RWY[ky];
 {const dg=inDiag(x,y,0);if(dg&&!(onV&&onH))return dg.n}
 if(onV&&onH){if(ky===KR&&kx>RF)return VNAME[kx]+' Bridge';if(kx===RF)return ky===KR?'Ashby River':HNAME[ky]+' Bridge';return VNAME[kx]+' & '+HNAME[ky]}
 if(onV)return VNAME[kx];if(onH)return segH(ky,kx)==='water'||segH(ky,kx)==='lake'&&ky===KR?'Ashby River':segH(ky,kx)==='park'?'Riverwalk':HNAME[ky];
 const dw=x-(RX[kx]+RWX[kx]),de=RX[kx+1]-x,dn=y-(RY[ky]+RWY[ky]),ds=RY[ky+1]-y,m=Math.min(dw,de,dn,ds);
 return m===dw?VNAME[kx]:m===de?VNAME[kx+1]:m===dn?HNAME[ky]:HNAME[ky+1]}
