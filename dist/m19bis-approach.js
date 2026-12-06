import {buildOrdreRoom} from './m19bis-ordre-art.js';
import {buildSentinelHall} from './m19bis-sentinel-art.js';
import {buildThreshold} from './m19bis-threshold-art.js';
import {buildFactory} from './m19bis-factory-art.js';
import {buildDataCathedral} from './m19bis-data-art.js';
import {buildAscent} from './m19bis-lift-art.js';
import {buildTunnel} from './m19bis-tunnel-art.js';
import {buildBasin} from './m19bis-basin-art.js';
import {buildForge} from './m19bis-forge-art.js';
import {buildRail} from './m19bis-rail-art.js';
import {RAIL_ROUTE} from './m19bis-rail-plan.js';
import {loadFrontMaterials,metricUvs,trenchShade} from './m19bis-front-materials.js';
import {FRONT_PATH,segmentDistance} from './m19bis-front-plan.js';
import {buildFront} from './m19bis-front-art.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {height,groundGrid,GRID,ROUTES,OUTCROPS,PIERS,START,CITADEL,CITADEL_OFFSET,END,pathGrade} from './m19bis-layout.js';
import {loadM15Scans} from './m15-scan-materials.js';
const rand=(n)=>{const x=Math.sin(214.137+n*77.91)*43758.5453;return x-Math.floor(x);};
const mix=(a,b,t)=>a+(b-a)*t;
const w=GRID.n;
function clouds(T,low){
 const cv=document.createElement('canvas');cv.width=low?1024:1536;cv.height=cv.width/2;const c=cv.getContext('2d');
 c.scale(cv.width/1200,cv.height/600);const bg=c.createLinearGradient(0,0,0,600);
 for(const [t,col] of [[0,'#1b2029'],[.32,'#252938'],[.67,'#5d616b'],[1,'#a5a4a8']])bg.addColorStop(t,col);
 c.fillStyle=bg;c.fillRect(0,0,1200,600);
 for(let i=0;i<295;i++){
  const x=rand(i*3)*1320-60,y=40+rand(i*3+1)*430,r=32+rand(i*3+2)*123,g=c.createRadialGradient(x,y,0,x,y,r);
  const contrast=rand(i*5)<.44;
  g.addColorStop(0,contrast?'rgba(13,17,30,.43)':'rgba(162,154,166,.25)');g.addColorStop(1,'rgba(39,42,49,0)');
  c.save();c.translate(x,y);c.scale(1.0,.62+rand(i*2)*.24);c.translate(-x,-y);
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
 }
 for(const [x,y,s] of [[654,263,186],[697,219,140],[613,315,120]]){
  const g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'rgba(255,77,174,.62)');g.addColorStop(.46,'rgba(196,45,138,.22)');g.addColorStop(1,'rgba(85,33,92,0)');c.fillStyle=g;c.fillRect(x-s,y-s,2*s,2*s);
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t;
}
function irregular(T,rings){
 const a=[],indices=[],uv=[];
 for(let j=0;j<rings.length;j++)for(const [i,p] of rings[j].entries()){a.push(...p);uv.push(i*.56,j*.74);}
 const n=rings[0].length;
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n;indices.push(a,b,a+n,b,b+n,a+n);
 }
 for(let i=1;i<n-1;i++){indices.push(0,i+1,i);const k=(rings.length-1)*n;indices.push(k,k+i,k+i+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
export function createApproach(T,scene,{low=false}={}){
 scene.background=new T.Color(0x5d616b);scene.fog=new T.FogExp2(0x89909f,.00405);
 const light=new T.DirectionalLight(0xdce5f1,2.5);light.position.set(-49,71,41);scene.add(light,new T.HemisphereLight(0xdbe5ff,0xa7aab8,2.60));
 const fill=new T.DirectionalLight(0xafc9ef,1.06);fill.position.set(17,29,-112);scene.add(fill);
 const root=new T.Group();root.name='19 bis / découverte';scene.add(root);
 const mk=(c,r=.68,m=.16)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:T.DoubleSide});
 const M={concrete:mk(0xa6a7aa,.92,.05),dark:mk(0x333944,.65,.42),wall:mk(0x5c6066,.87,.04),iron:mk(0x505664,.69,.54),rust:mk(0x715450,.91,.26),rock:mk(0xadb2bc,.92,.05),road:mk(0x88939f,.62,.08),face:mk(0x646b7a,.61,.41),rubber:mk(0x303239,.93,.01),
  rose:new T.MeshBasicMaterial({color:0xf63999,toneMapped:false}),hot:new T.MeshBasicMaterial({color:0xffa4da,toneMapped:false}),blue:new T.MeshBasicMaterial({color:0x9bd5f7,toneMapped:false})};
 const faded=m=>m.clone();
 const ground=faded(M.rock),roadGround=faded(M.road);ground.vertexColors=roadGround.vertexColors=true;ground.color.setHex(0xe4edff);roadGround.color.setHex(0xb4bdcd);
 const trenchGround=mk(0x99999a,.87,.02);trenchGround.vertexColors=true;
 const scans=loadM15Scans(T,{concrete:[M.concrete],road:[M.road,roadGround],mountain:[M.rock,ground],rust:[M.rust],steel:[M.iron,M.dark,M.face]}, {compact:low});
 const frontSurfaces={
   bunker:mk(0xc4c5c6,.93,.025),
   rubble:mk(0xb0b3b5,.94,.035),
   burnt:mk(0x85848f,.78,.20),
   plate:mk(0x999fad,.73,.30),thresholdConcrete:mk(0x777e89,.92,.035),thresholdDeck:mk(0x8c939b,.87,.09)
 };
 const textures=loadFrontMaterials(T,{ground:[trenchGround],concrete:[frontSurfaces.bunker,frontSurfaces.rubble,frontSurfaces.thresholdConcrete,frontSurfaces.thresholdDeck,M.wall],steel:[frontSurfaces.burnt,frontSurfaces.plate]},low);
 const sky=new T.Mesh(new T.PlaneGeometry(1510,720),new T.MeshBasicMaterial({map:clouds(T,low),toneMapped:false,fog:false,depthWrite:false}));
 sky.position.set(20,126,-435);sky.renderOrder=-10;root.add(sky);
 const S=new Assembly(),fort=new Assembly();let assembly=fort;
 const add=(g,m,p,ry=0)=>{
  const t=p?matrix(p,[0,ry,0]):null;
  if(m==='wall'){const world=metricUvs(g,t,7.6);assembly.add(world,M[m],null,false);world.dispose();}
  else assembly.add(g,M[m],t,false);
  g.dispose();
 };
 const block=(m,p,d,ry=0,c=.08)=>add(Math.min(...d)<.20||!c?new T.BoxGeometry(...d):bevelBox(...d,c,1),m,p,ry);
 const rod=(m,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?5:7),m);
 const oct=(x,y,z,wx,dz,jitter=0)=>[[-.34,-.5],[.32,-.5],[.5,-.29],[.5,.30],[.33,.5],[-.33,.5],[-.5,.28],[-.5,-.29]].map(([u,v],i)=>[x+wx*(u+jitter*(rand(i+wx)-.5)),y,z+dz*(v+jitter*(rand(i+dz)-.5))]);
 const tower=(x,z,dims,seed)=>{
  const y=CITADEL.base,rs=dims.map(([h,a,b,ox,oz])=>oct(x+(ox||0),y+h,z+(oz||0),a,b,.040));
  add(irregular(T,rs),'wall');
  const top=dims.at(-1)[0],bw=dims[0][1],bd=dims[0][2],front=z+bd*.42;
  for(let k=0;k<6;k++){
   const off=(k-2.5)*bw*.113,dd=(.51+rand(seed+k)*.35)*top;
   rod(k%3===0?'iron':'dark',[x+off,y+1,front+4],[x+off*.62,y+dd,front-3],.48,.24);
   for(let j=0;j<5;j++)if((seed+3*k+j)%4!==0){
    const yy=y+9+j*top*.125+rand(seed*19+k+j)*3.2;
    block('dark',[x+off,yy,front+1.4],[2.5,.67,1.2],0,.04);
    if((j+2*k+seed)%5===0)block(j%2?'rose':'blue',[x+off,yy+.04,front+2.02],[1.13,.14,.08],0,0);
   }
  }
  for(const s of [-1,1]){
   const h=top*(.43+.13*rand(seed+s));
   add(irregular(T,[oct(x+s*bw*.38,y,z+bd*.38,6,10),oct(x+s*bw*.31,y+h*.63,z+bd*.41,4,8),oct(x+s*bw*.27,y+h,z+bd*.30,3,4)]),'concrete');
  }
  for(let i=0;i<4;i++){const hx=x+(i-1.5)*bw*.147,hh=1.6+rand(seed*17+i)*4;rod('iron',[hx,y+top-1,z],[hx+.4,y+top+hh,z-.3],.32,.08);}
 };
 // Wide, connected lower curtain and asymmetrical upper keeps. No baked facade.
 for(const [x,z,h,bw,dd,i] of [[-45,-173,39,42,30,1],[-19,-172,72,25,26,2],[8,-178,96,26,25,3],[34,-181,114,27,30,4],[60,-177,90,25,27,5],[86,-168,64,28,21,6],[112,-159,41,26,22,7]]){
  tower(x,z,[[0,bw,dd,0,0],[h*.47,bw*.86,dd*.82,0,-1],[h*.52,bw*.68,dd*.72,1,-1],[h*.87,bw*.62,dd*.69,-1,-1],[h,bw*.33,dd*.42,3,-2]],i);
 }
 function boxBand(x,y,z,w,braces){
  block('dark',[x,y,z+1.44],[w,.19,1.80],0,.045);
  block('iron',[x,y+.20,z+2.19],[w,.13,.23],0,.035);
  if(braces)for(const d of [-1,1])rod('iron',[x+d*w*.27,y-.86,z+.2],[x+d*w*.27,y,z+2.17],.12,.10);
 }
 for(const q of [-1,1]){
  const x=20+q*58;
  add(irregular(T,[oct(x,-8,-150,82,24),oct(x,19,-151,72,22),oct(x,35,-157,42,16)]),'wall');
  for(let i=0;i<13;i++){
   const sx=x-39+i*6.4,zy=-137.8-Math.abs(i-6)*.22,hh=23+2.1*rand(i*19+q);
   add(irregular(T,[oct(sx,-5,zy,6.6,6),oct(sx,hh*.78,zy-.82,5.6,5.2),oct(sx,hh,zy-1.6,5.15,4.1)]),'wall');
   for(let j=0;j<4;j++){
    const y=4.4+j*4.8;
    boxBand(sx,y,zy,6.0,j%2===0);
   }
   if(i%3===0){block('iron',[sx,hh+.14,zy-2.25],[5.16,.43,3.8],0,.092);block('blue',[sx,hh-.40,zy+.026],[1.08,.14,.12],0,0);}
  }
  for(let i=0;i<8;i++){
   const sx=x-36+i*10;
   rod('concrete',[sx,-8,-136],[sx+q*3,33-rand(i)*12,-153],2.65,1.12);
   if(i%2===0)rod('blue',[sx,1,-134],[sx+q*2.7,21,-146],.06,.08);
  }
 }
 for(const [x,top] of [[21,81],[25,98],[28,99],[31,104],[38,97]]){
  const z=-165-(x-20)*.074;
  rod('dark',[x,9,z],[x,top,z-5],1.22,.72);rod('rose',[x,11,z+1],[x,top-5,z-3.8],.33,.35);
  if(x===31)rod('hot',[x,17,z+1.3],[x,top+1,z-3],.125,.24);
 }
 // The crown and its ribbed galleries are readable from the floor of the trench.
 const cx=29,cz=-176;
 for(let i=0;i<32;i++){
  const a=i/32*Math.PI*2,b=(i+1)/32*Math.PI*2;
  const at=(rx,rz,y,t)=>[cx+Math.cos(t)*rx,y,cz+Math.sin(t)*rz];
  rod('iron',at(29,13,91,a),at(29,13,91,b),.62);
  rod('dark',at(30,14,89.2,a),at(30,14,89.2,b),.55);
  if(i%5!==2)rod('rose',at(29.6,13.7,90.13,a),at(29.6,13.7,90.13,b),i%4?.17:.31);
  if(i%2===0)rod('iron',at(30,14,89.2,a),at(24,11,86,b),.28);
 }
 for(const [x,z,len,top] of [[-18,-148,43,43], [78,-152,42,45]]){
  rod('dark',[x-len/2,top,z],[x+len/2,top,z],.74);
  rod('iron',[x-len/2,top+2.6,z],[x+len/2,top+2.6,z],.28);
  for(let i=0;i<9;i++){
   const off=-len/2+i*len/9;
   rod('iron',[x+off,top,z],[x+off+len/15,top+2.6,z],.21);
   rod('concrete',[x+off,top-5.0,z-2],[x+off+2,top-.4,z],.48,.23);
   if(i%2===0)block('blue',[x+off+1,top+.15,z+.71],[1.76,.17,.14],0,0);
  }
 }
 const citadelFlags=new T.Group();root.add(citadelFlags);
 const cloth=new T.MeshStandardMaterial({color:0x7d204d,roughness:.89,side:T.DoubleSide});
 for(const [x,y,z,ww,hh] of [[-27,39,-137,9,25],[62,47,-147,10,32],[86,42,-145,8,27]]){
  const pos=[],ix=[],uv=[];
  for(let row=0;row<8;row++)for(let col=0;col<9;col++){
   const u=col/8,v=row/7,tail=Math.max(0,(v-.71)/.29);
   pos.push(x+(u-.5)*ww*(1-.27*tail),y-hh*v+(1-Math.abs(u-.5)*2)*2.8*tail,z+.17+Math.sin(u*19+.27*v)*(.16+.48*v)+v*.41);uv.push(u,v);
   if(row<7&&col<8){const k=row*9+col;ix.push(k,k+1,k+9,k+1,k+10,k+9);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  const flag=new T.Mesh(geo,cloth);flag.position.z=CITADEL_OFFSET;citadelFlags.add(flag);
  rod('iron',[x-ww*.54,y+.12,z],[x+ww*.54,y+.12,z],.13);
 }
 const fortGroup=new T.Group();fortGroup.name='19 bis / citadelle monumentale';fortGroup.position.z=CITADEL_OFFSET;root.add(fortGroup);
 fort.build(fortGroup);for(const q of fort.items)q.geometry.dispose();fort.items.length=0;assembly=S;
 // Background low town encloses the valley without competing with the fortress.
 for(let i=0;i<(low?34:53);i++){
  const x=-126+rand(i*4+10)*248,z=-100-rand(i*4+11)*46;if(x>-40&&x<41&&z>-151)continue;
  const y=height(x,z),h=1.8+rand(i*4+12)*11.5,d=4+rand(i*4+13)*7,ww=4+rand(i*17)*11;
  add(irregular(T,[oct(x,y-.8,z,ww,d),oct(x,y+h*.76,z,ww*.91,d*.95),oct(x+1.7,y+h,z,ww*.57,d*.72)]),i%4?'concrete':'dark');
  if(i%3===0)rod('iron',[x,y+h-.6,z],[x+.49,y+h+3.2,z],.085,.025);
 }
 // Foreground viaduct: exposed cross braces, recessed railway bed, torn ends.
 for(const [i,[x,z,h]] of PIERS.entries()){
  const y=height(x,z);
  add(irregular(T,[oct(x,y-.58,z,3.8,4.1,.24),oct(x+.48,y+h*.62,z,2.25,2.93,.18),oct(x-.12,y+h,z,3.34,3.52,.32)]),'concrete');
  for(let k=0;k<4;k++)rod(k%2?'rust':'iron',[x-.86+k*.48,y+h-1.2,z+1],[x-1+k*.48+rand(k+i)*.54,y+h+1.1,z+.8+rand(i*k)*.83],.045,.032);
 }
 for(const [i,[a,b]] of [[PIERS[0],PIERS[1]],[PIERS[1],PIERS[2]]].entries()){
  const z=(a[1]+b[1])/2,x=(a[0]+b[0])/2,y=21-i*.92,d=Math.abs(a[1]-b[1])+3;
  block('concrete',[x,y,z],[6.4,1.50,d],-.11,.27);
  for(const q of [-1,1]){
   rod('iron',[x+q*2.68,y-.52,z-d*.48],[x+q*2.68,y-.52,z+d*.48],.25,.25);
   rod('rust',[x+q*.72,y+.89,z-d/2],[x+q*.72,y+.89,z+d/2],.067);
   for(let j=0;j<6;j++){
    const zz=z-d*.40+j*d*.14;rod('iron',[x+q*2.77,y+.1,zz],[x+q*2.83,y+1.76,zz],.065);
    if(j<5)rod('iron',[x+q*2.83,y+1.69,zz],[x+q*2.83,y+1.69,zz+d*.14],.052);
    rod('dark',[x+q*1.54,y-.81,zz],[x+q*2.65,y+.09,zz],.18);
   }
  }
  for(let j=0;j<11;j++)block('dark',[x,y+.77,z+(j-5)*1.25],[2.83,.14,.24],-.09,.02);
 }
 const wagonX=-25.85,wagonZ=-6.5,wagonY=22.40;
 add(irregular(T,[oct(wagonX,wagonY,wagonZ,3.36,10.7),oct(wagonX-.12,wagonY+.59,wagonZ,3.7,11.0),oct(wagonX-.26,wagonY+2.86,wagonZ-.1,3.19,10.63),oct(wagonX-.33,wagonY+3.19,wagonZ,2.51,9.12)]),'rust');
 for(let i=0;i<6;i++)block('dark',[wagonX+1.56,wagonY+2.16,wagonZ-4.1+i*1.53],[.105,.74,1.02],0,.04);
 // Cut-down civil chassis, positioned against the rubble core on the shoulder.
 const wreck=[11.5,10.4],wy=height(...wreck),[wx,wz]=wreck;
 add(irregular(T,[oct(wx,wy+.10,wz,2.65,4.92,.17),oct(wx+.05,wy+.52,wz,2.81,4.97,.24),oct(wx-.14,wy+1.02,wz+.19,2.21,3.98,.17)]),'rust');
 for(const q of [-1,1]){
  rod('iron',[wx+q*1.14,wy+.87,wz-1.42],[wx+q*.88,wy+1.76,wz-.39],.062);
  rod('iron',[wx+q*1.14,wy+.91,wz+1.36],[wx+q*.89,wy+1.73,wz+.67],.057);
  rod('dark',[wx+q*.89,wy+1.74,wz-.44],[wx+q*.89,wy+1.72,wz+.75],.096);
  for(const z of [-1.4,1.37]){
   rod('rubber',[wx+q*1.15,wy+.52,wz+z],[wx+q*1.51,wy+.52,wz+z],.43);
   rod('iron',[wx+q*1.50,wy+.52,wz+z],[wx+q*1.54,wy+.52,wz+z],.244);
   rod('dark',[wx+q*1.54,wy+.52,wz+z],[wx+q*1.565,wy+.52,wz+z],.114);
  }
  block('dark',[wx+q*.84,wy+.68,wz+2.39],[.48,.24,.14],0,.04);
 }
 rod('iron',[wx-.89,wy+1.73,wz-.44],[wx+.90,wy+1.73,wz-.44],.071);
 block('iron',[wx,wy+.68,wz+2.49],[2.16,.116,.18],0,.04);
 // Rebar tangles interrupt the edge of the road without closing either route.
 for(let i=0;i<17;i++){
  const x=5.8+rand(i*4)*4.1,z=-7.5+rand(i*4+1)*20,y=height(x,z),dx=(rand(i*4+2)-.5)*.8,dz=(rand(i*4+3)-.5)*1.2;
  const a=[x,y-.16,z],b=[x+dx,y+.45,z+dz],c=[x+dx*2,y+.68+rand(i)*.56,z+dz*1.62];
  rod('rust',a,b,.041,.035);rod('rust',b,c,.035,.024);
 }
 // Rubble has authored foreground composition and matched core collision.
 for(const [i,[x,z,ww,hh,dd]] of OUTCROPS.entries()){
  const y=height(x,z);
  add(irregular(T,[oct(x,y-.77,z,ww,dd,.37),oct(x+ww*.07,y+hh*.53,z-dd*.03,ww*.91,dd*.96,.61),oct(x-ww*.17,y+hh,z+dd*.15,ww*.44,dd*.45,.67)]),i%2?'rock':'concrete');
  for(let j=0;j<4;j++){
   const n=i*15+j,b=[x+(rand(n)-.5)*ww*.66,y+hh*(.38+rand(n+4)*.43),z+dd*.26];
   rod('rust',b,[b[0]+(rand(n+6)-.5)*1.2,b[1]+.39+rand(n+8)*1.05,b[2]+rand(n+10)*.84],.025,.016);
  }
 }
 for(let i=0;i<(low?255:420);i++){
  const x=-48+rand(i*7+1)*96,z=27-rand(i*7+2)*122;
  if(pathGrade(x,z)<1.9&&i%7!==0)continue;
  const y=height(x,z),s=.16+rand(i*7+3)**2*2.2;
  add(irregular(T,[oct(x,y-s*.28,z,s*1.7,s*1.4,.51),oct(x+.12*s,y+s*.42,z-.16*s,s*.80,s*.64,.7)]),i%3?'concrete':'rock');
 }
 // First barrier: solid structure and physical operator station, distinct from the scenery.
 const y=height(END.x,END.z);
 for(const s of [-1,1]){
  const x=END.x+s*4.25;
  add(irregular(T,[oct(x,y-.25,END.z,3.5,2.6,.02),oct(x,y+3.6,END.z,2.26,1.83),oct(x,y+5.0,END.z-.4,1.8,1.46)]),'concrete');
  rod('iron',[x,y+.24,END.z+1.16],[x+s*.37,y+4.40,END.z+.4],.33,.11);
  rod('rose',[x-s*.9,y+.71,END.z+.67],[x-s*.9,y+3.63,END.z+.67],.075);
 }
 block('iron',[END.x,y+4.67,END.z],[8.6,.48,1.53],0,.16);
 const consoleX=END.x+2.7,cy=height(consoleX,END.z);
 block('iron',[consoleX,cy+.60,END.z],[.53,1.20,.69],0,.11);
 block('dark',[consoleX,cy+1.22,END.z],[.80,.24,.77],0,.04);
 block('blue',[consoleX,cy+1.27,END.z+.385],[.55,.073,.020],0,0);
 S.build(root);for(const q of S.items)q.geometry.dispose();S.items.length=0;
 const g=new T.BufferGeometry(),positions=[],colors=[],uv=[],rockTris=[],roadTris=[],frontTris=[],h=groundGrid();
 const clay=new T.Color(0xb6c4df),streak=new T.Color(0x869bb3),wet=new T.Color(0xa6b6cf);
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
  const x=GRID.min+i*GRID.step,z=GRID.min+j*GRID.step,k=j*w+i,d=pathGrade(x,z),n=rand(((x+256)/2+(z+256)/2*257)*13);
  positions.push(x,h[k],z);uv.push(x/4,z/4);
  const c=clay.clone().lerp(streak,n*.38).lerp(wet,d<3?.65:.10);
  const nearFront=z<=-94&&z>=-195&&Math.abs(x)<=42;
  if(nearFront)colors.push(...trenchShade(x,z,h[k],segmentDistance(x,z,z<-149?RAIL_ROUTE:FRONT_PATH)));
  else colors.push(c.r,c.g,c.b);
  if(i<w-1&&j<w-1){
   const f=(xx,zz)=>xx>-24&&xx<14&&zz<26&&zz>-96&&pathGrade(xx,zz)<2.13;
   (z<-94&&z>-195&&Math.abs(x)<41?frontTris:f(x+GRID.step/3,z+GRID.step/3)?roadTris:rockTris).push(k,k+w,k+1);
   (z<-94&&z>-195&&Math.abs(x)<41?frontTris:f(x+GRID.step*2/3,z+GRID.step*2/3)?roadTris:rockTris).push(k+1,k+w,k+w+1);
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(rockTris.concat(roadTris,frontTris));g.addGroup(0,rockTris.length,0);g.addGroup(rockTris.length,roadTris.length,1);g.addGroup(rockTris.length+roadTris.length,frontTris.length,2);g.computeVertexNormals();
 const earth=new T.Mesh(g,[ground,roadGround,trenchGround]);earth.name='19bis / terrain de marche';root.add(earth);
 const arc=[];
 function fork(a,b,seed,side=false){
  let p=a;
  for(let i=1;i<=9;i++){const t=i/9,q=a.map((v,k)=>mix(v,b[k],t)+(i===9?0:(rand(seed+i*6+k)-.5)*(k===2?9:9)));arc.push(...p,...q);
   if(!side&&(i===3||i===6))fork(q,[q[0]+(i===3?-1:1)*19,q[1]-12,q[2]+5],seed+i*3,true);p=q;}
 }
 for(const [i,p] of [[-83,134,-227],[-49,161,-244],[7,153,-223],[28,169,-232],[94,145,-249]].entries()){
  fork(p,[p[0]+24+rand(i)*19,p[1]-19-rand(i)*13,p[2]+16],i*32);
 }
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(arc,3));
 const lmat=new T.LineBasicMaterial({color:0xffa4de,opacity:.74,transparent:true,toneMapped:false,depthWrite:false,fog:false});
 root.add(new T.LineSegments(lg,lmat));
 // Small irregular water films reflect the storm tint without a second scene render.
 const puddleMat=new T.MeshPhysicalMaterial({color:0x9b7a9e,metalness:.50,roughness:.27,clearcoat:.76,emissive:0x431d42,emissiveIntensity:.13,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide});
 for(const [i,[x,z,r]] of [[2.3,12.2,1.23],[-.83,-7.7,1.20],[5.3,-17,1.65],[-9,-31,1.3],[2.8,-42,2.22],[5.7,-51,1.52],[-5.7,-72,1.38]].entries()){
  const a=[x,height(x,z)+.085,z],ix=[];
  for(let k=0;k<11;k++){
   const h=k/11*Math.PI*2,l=r*(.58+rand(i*27+k)*.47),xx=x+Math.sin(h)*l,zz=z+Math.cos(h)*l*.65;
   a.push(xx,height(xx,zz)+.084,zz);ix.push(0,k+1,(k+1)%11+1);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setIndex(ix);geo.computeVertexNormals();
  const water=new T.Mesh(geo,puddleMat);water.name='19bis / eau de ruissellement';water.renderOrder=2;root.add(water);
 }
 const glow=new T.PointLight(0xed439f,15,32,1.8);glow.position.set(2,y+2,END.z+1);root.add(glow);
 const front=buildFront(T,root,M,{low,surfaces:frontSurfaces});
 const rail=buildRail(T,root,M,frontSurfaces,{low});
 const forge=buildForge(T,root,M,frontSurfaces,{low});
 const basin=buildBasin(T,root,M,frontSurfaces,{low});
 const tunnel=buildTunnel(T,root,M,frontSurfaces,{low});
 const ascent=buildAscent(T,root,M,frontSurfaces,{low});
 const cathedral=buildDataCathedral(T,root,M,frontSurfaces,{low});
 const factory=buildFactory(T,root,M,frontSurfaces,{low});
 let ordreRoom=null;
 const ordre={
  update(t,state,opts){
   if(opts.near&&!ordreRoom)ordreRoom=buildOrdreRoom(T,root,M,frontSurfaces,{low});
   ordreRoom?.update(t,state,opts);
  },
  stats:()=>ordreRoom?.stats()??{canonicalFace:true,projection:null,batches:0}
 };
 const sentinel=buildSentinelHall(T,root,M,frontSurfaces,{low});
 const threshold=buildThreshold(T,root,M,frontSurfaces,sky.material,{low});
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {root,actors:front.actors,rail,forge,basin,tunnel,ascent,cathedral,factory,threshold,sentinel,ordre,showSkyline(on){fortGroup.visible=citadelFlags.visible=on;},ready:Promise.all([scans.ready,textures.ready]).then(()=>M.wall.normalScale.setScalar(.32)),update(t,combatTime){front.update(t,combatTime);lmat.opacity=reduced?.matches?.5:.48+.15*Math.sin(t*.47)+.10*Math.sin(t*1.8);},
  stats:()=>({routeCount:ROUTES.length,citadelScale:CITADEL.height,sourceConcept:1,scanMaps:scans.stats(),frontMaterials:textures.stats(),batches:S.meshes.length+fort.meshes.length,firstLine:front.stats(),checkpoint:rail.stats(),forge:forge.stats(),basin:basin.stats(),tunnel:tunnel.stats(),ascent:ascent.stats(),cathedral:cathedral.stats(),factory:factory.stats(),threshold:threshold.stats(),sentinel:sentinel.stats(),ordre:ordre.stats()})};
}
