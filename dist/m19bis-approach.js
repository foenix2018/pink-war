import {campaignArchitecture} from './m19-architecture-v2.js';
import {attachTalus,createTalusPlan,talusMask} from './pw-talus.js?v=1';
import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {citadelOuterMassif,rockRib} from './campaign-massif-sculpt.js?v=cretes-1';
import {createNeriticSurface} from './neritic-surface.js?v=pw-water-2';
import {paintDeckWear} from './m19bis-deck-layout-art.js';
import {loadChapter19Treads,chapter19CliffBands} from './m19bis-surface-family.js';
import {buildRockFaces} from './m19bis-basin-rock-faces.js?v=eboulis-1';
import {approachRockRings,finishViaductConcrete,attachApproachFringe,finishCitadelSilhouette} from './m19bis-approach-finish.js?v=eboulis-1';
import {renderReconSas} from './m19bis-recon-sas-art.js?v=blender-console-1';
import {approachGroundSample,partitionApproachTriangle,approachGroundColor} from './m19bis-approach-ground.js';
import {planApproachViaduct,renderApproachViaduct} from './m19bis-viaduct-service.js';
import {buildOrdreRoom} from './m19bis-ordre-art.js?v=m19-modernisation-19';
import {buildSentinelHall} from './m19bis-sentinel-art.js?v=m19-modernisation-18';
import {buildThreshold} from './m19bis-threshold-art.js?v=massifs-campagne-1';
import {buildFactory} from './m19bis-factory-art.js?v=m19-modernisation-16';
import {buildDataCathedral} from './m19bis-data-art.js?v=m19-modernisation-15';
import {buildAscent} from './m19bis-lift-art.js?v=m19-modernisation-14';
import {buildTunnel} from './m19bis-tunnel-art.js?v=pw-water-2';
import {buildBasin} from './m19bis-basin-art.js?v=pw-water-1';
import {buildForge} from './m19bis-forge-art.js?v=m19-modernisation-12';
import {buildRail} from './m19bis-rail-art.js?v=m19-modernisation-12-blender-console-1';
import {RAIL_ROUTE} from './m19bis-rail-plan.js';
import {loadFrontMaterials,metricUvs,trenchShade} from './m19bis-front-materials.js';
import {FRONT_PATH,segmentDistance} from './m19bis-front-plan.js';
import {buildFront} from './m19bis-front-art.js?v=m19-modernisation-12-nano-v2';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {height,groundGrid,GRID,ROUTES,OUTCROPS,PIERS,START,CITADEL,CITADEL_OFFSET,END,pathGrade} from './m19bis-layout.js?v=cretes-1';
import {loadM15Scans} from './m15-scan-materials.js';
const rand=(n)=>{const x=Math.sin(214.137+n*77.91)*43758.5453;return x-Math.floor(x);};
const mix=(a,b,t)=>a+(b-a)*t;
const w=GRID.n;
// A single wrapped cloud layer, shared by the approach and the last bridge.
function clouds(T,low){
 const cv=document.createElement('canvas');cv.width=low?1024:2048;cv.height=cv.width/2;const c=cv.getContext('2d');
 c.scale(cv.width/1200,cv.height/600);const bg=c.createLinearGradient(0,0,0,600);
 for(const [t,col] of [[0,'#1b2029'],[.18,'#252938'],[.37,'#45495a'],[.46,'#555863'],[.52,'#81818d'],[.68,'#777e8d'],[1,'#646b7a']])bg.addColorStop(t,col);
 c.fillStyle=bg;c.fillRect(0,0,1200,600);
 const clump=(x,y,r,s,stops)=>{
  for(const offset of [-1200,0,1200]){
   const xx=x+offset;if(xx+r<0||xx-r>1200)continue;
   c.save();c.translate(xx,y);c.scale(1,s);
   const g=c.createRadialGradient(0,0,0,0,0,r);
   for(const [at,color] of stops)g.addColorStop(at,color);
   c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
  }
 };
 for(let i=0;i<350;i++){
  const x=rand(i*3)*1200,theta=x/1200*Math.PI*2;
  const y=82+rand(i*3+1)*179+18*Math.sin(theta*3+.4),r=18+rand(i*3+2)*75;
  const dark=rand(i*5)<.51,alpha=(.08+rand(i*7+2)*.24)*Math.min(1,(y-55)/75);
  clump(x,y,r,.24+rand(i*2)*.35,[[0,dark?`rgba(14,18,31,${alpha})`:`rgba(161,157,179,${alpha*.62})`],[1,'rgba(39,42,49,0)']]);
 }
 // The broad wash behind the citadel is stronger than the distant echo over the bridge.
 for(const [x,y,r,s,opacity] of [[892,220,159,.47,.56],[910,207,77,.61,.41],[854,235,109,.38,.31],[707,227,71,.76,.42],[956,205,88,.31,.29]]){
  clump(x,y,r,s,[[0,`rgba(247,62,143,${opacity})`],[.46,`rgba(188,37,96,${opacity*.51})`],[1,'rgba(85,33,92,0)']]);
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;return t;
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
// `interieur` : salles déjà modelées dans Blender (m19-citadelle-decor.js) ; seul l'extérieur est alors construit ici.
export function createApproach(T,scene,{low=false,webgpu=false,interieur=null,consoles=null}={}){
 scene.background=new T.Color(0x5d616b);scene.fog=new T.FogExp2(0x89909f,.00405);
 const light=new T.DirectionalLight(0xdce5f1,2.5);light.position.set(-49,71,41);scene.add(light,new T.HemisphereLight(0xdbe5ff,0xa7aab8,2.60));
 const fill=new T.DirectionalLight(0xafc9ef,1.06);fill.position.set(17,29,-112);scene.add(fill);
 const root=new T.Group();root.name='19 bis / découverte';scene.add(root);
 const exteriorShell=interieur?.architecture||campaignArchitecture(T);const architectureReady=exteriorShell.load('ile',root);
 const mk=(c,r=.68,m=.16)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:T.DoubleSide});
 const M={concrete:mk(0xa6a7aa,.92,.05),dark:mk(0x333944,.65,.42),wall:mk(0x5c6066,.87,.04),iron:mk(0x505664,.69,.54),rust:mk(0x715450,.91,.26),rock:mk(0xada39c,.92,.05),road:mk(0x88939f,.62,.08),face:mk(0x646b7a,.61,.41),rubber:mk(0x303239,.93,.01),
  rose:new T.MeshBasicMaterial({color:0xf63999,toneMapped:false}),hot:new T.MeshBasicMaterial({color:0xffa4da,toneMapped:false}),blue:new T.MeshBasicMaterial({color:0x9bd5f7,toneMapped:false})};
 const faded=m=>m.clone();
 const ground=faded(M.rock),roadGround=faded(M.road);ground.vertexColors=roadGround.vertexColors=true;ground.color.setHex(0xd0c8ba);roadGround.color.setHex(0xb4bdcd);
 M.viaduct=mk(0xafafad,.97,0);
 const outcrop=M.rock.clone();outcrop.color.setHex(0x878987);outcrop.flatShading=true;M.outcrop=outcrop;
 const weathered=outcrop.clone(),oxidized=outcrop.clone();
 weathered.color.setHex(0x929da2);oxidized.color.setHex(0x9e8e7f);M.outcropWeathered=weathered;M.outcropOxidized=oxidized;
 const stoneKind=i=>i%5===1?'outcropOxidized':i%4===0?'outcropWeathered':'outcrop';
 const trenchGround=mk(0x99999a,.87,.02);trenchGround.vertexColors=true;
 const shoulder=mk(0xa6a7a5,.92,.025);shoulder.vertexColors=true;
 const scans=loadM15Scans(T,{concrete:[M.concrete],road:[M.road,roadGround],rust:[M.rust],steel:[M.iron,M.dark,M.face]}, {compact:low});
 const geology=createGeologicalSurface(T,19,{compact:low});geology.bind(M.rock);geology.bind(ground,{strength:.95});geology.bind(outcrop);geology.bind(weathered);geology.bind(oxidized);
 const treads=loadChapter19Treads(T,{low});
 const frontSurfaces={treads,
   bunker:mk(0xafb2b1,.93,0),
   facade:mk(0xbfc4c6,.92,0),
   castShadow:mk(0x858d92,.96,0),
   castDamp:mk(0x929e9f,.79,0),
   rubble:mk(0xa6a49b,.94,.035),
   burnt:mk(0x85848f,.78,.20),
   plate:mk(0x999fad,.73,.30),thresholdConcrete:mk(0x777e89,.92,.035),thresholdDeck:mk(0x8c939b,.87,.09)
 };
 frontSurfaces.facade.vertexColors=true;
 const castWalls=[M.wall,frontSurfaces.bunker,frontSurfaces.facade,frontSurfaces.thresholdConcrete,frontSurfaces.castShadow,frontSurfaces.castDamp];
 const castConcrete=loadM15Scans(T,{cast:castWalls},{compact:low,assets:{cast:'m19bis/bunker-coffrage'}});
 const textures=loadFrontMaterials(T,{ground:[trenchGround,shoulder],concrete:[M.viaduct,frontSurfaces.rubble,frontSurfaces.thresholdDeck],steel:[frontSurfaces.burnt,frontSurfaces.plate]},low);
 const sky=new T.Mesh(new T.SphereGeometry(470,32,16),new T.MeshBasicMaterial({map:clouds(T,low),side:T.BackSide,toneMapped:false,fog:false,depthWrite:false}));
 sky.name='19bis / ciel continu';sky.position.set(0,25,-135);sky.renderOrder=-10;root.add(sky);
 const S=new Assembly(),fort=new Assembly();let assembly=fort;
 const add=(g,m,p,ry=0)=>{
  const t=p?matrix(p,[0,ry,0]):null;
  if(m==='wall'||m==='viaduct'||m.startsWith('outcrop')){const world=metricUvs(g,t,m==='wall'?7.6:m==='viaduct'?3.4:2.6);assembly.add(world,M[m],null,false);world.dispose();}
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
 fort.build(fortGroup);const silhouette=finishCitadelSilhouette(T,fortGroup,citadelFlags);for(const q of fort.items)q.geometry.dispose();fort.items.length=0;assembly=S;
 // Background low town encloses the valley without competing with the fortress.
 for(let i=0;i<(low?34:53);i++){
  const x=-126+rand(i*4+10)*248,z=-100-rand(i*4+11)*46;if(x>-40&&x<41&&z>-151)continue;
  const y=height(x,z),h=1.8+rand(i*4+12)*11.5,d=4+rand(i*4+13)*7,ww=4+rand(i*17)*11;
  add(irregular(T,[oct(x,y-.8,z,ww,d),oct(x,y+h*.76,z,ww*.91,d*.95),oct(x+1.7,y+h,z,ww*.57,d*.72)]),i%4?'wall':'dark');
  if(i%3===0)rod('iron',[x,y+h-.6,z],[x+.49,y+h+3.2,z],.085,.025);
 }
 // The exposed rail deck rests on three surviving piers; two lower piers end in broken stems.
 const viaduct=planApproachViaduct(PIERS,height);
 for(const [i,p] of viaduct.supports.entries()){
  const {x,z,foot:y,shaftTop,linked}=p,h=shaftTop-y;
  add(irregular(T,[oct(x,y-.58,z,3.8,4.1,.24),oct(x+.30,y+h*.63,z,2.25,2.93,.18),oct(x-.12,shaftTop,z,3.34,3.52,.23)]),'viaduct');
  if(!linked)for(let k=0;k<4;k++)rod(k%2?'rust':'iron',[x-.86+k*.48,shaftTop-1.2,z+1],[x-1+k*.48+rand(k+i)*.54,shaftTop+1.1,z+.8+rand(i*k)*.83],.045,.032);
 }
 const bridgeSurface=m=>m==='concrete'||m==='wall'?'viaduct':m;
 const viaductStats=renderApproachViaduct(T,viaduct,{
  add:(g,m,...args)=>add(g,bridgeSurface(m),...args),
  block:(m,...args)=>block(bridgeSurface(m),...args),rod
 });
 const wagonX=-25.85,wagonZ=-6.5,wagonY=21.26;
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
 // Sink the foot into the real slope even when opposite ends of one block span a steep grade.
 const seatNatural=(rings)=>{for(const pt of rings[0])pt[1]=Math.min(pt[1],height(pt[0],pt[2])-.48);return rings;};
 // Rubble has authored foreground composition and matched core collision.
 for(const [i,[x,z,ww,hh,dd]] of OUTCROPS.entries()){
  const y=height(x,z);
  add(irregular(T,seatNatural(approachRockRings(x,y,z,ww,hh,dd,i))),i===4||i===8?'concrete':stoneKind(i));
  // Exposed rods belong to isolated concrete wreckage, not natural outcrops.
  if(i===4||i===8)for(let j=0;j<4;j++){
   const n=i*15+j,b=[x+(rand(n)-.5)*ww*.66,y+hh*(.38+rand(n+4)*.43),z+dd*.26];
   rod('rust',b,[b[0]+(rand(n+6)-.5)*1.2,b[1]+.39+rand(n+8)*1.05,b[2]+rand(n+10)*.84],.025,.016);
  }
 }
 for(let i=0;i<(low?255:420);i++){
  const x=-48+rand(i*7+1)*96,z=27-rand(i*7+2)*122;
  if(pathGrade(x,z)<1.9&&i%7!==0)continue;
  const y=height(x,z),s=.16+rand(i*7+3)**2*2.2;
  if(z> -38&&s>1.17&&pathGrade(x,z)>3.8){
   add(irregular(T,seatNatural(approachRockRings(x,y,z,1.66*s,.68*s,1.4*s,i+137))),stoneKind(i+137));continue;
  }
  add(irregular(T,[oct(x,y-s*.28,z,s*1.7,s*1.4,.51),oct(x+.12*s,y+s*.42,z-.16*s,s*.80,s*.64,.7)]),i%3?'concrete':'rock');
 }
 const reconSas=renderReconSas(T,root,M,frontSurfaces,height,{low,consoles});
 S.build(root);for(const q of S.items)q.geometry.dispose();S.items.length=0;
 // The two rocked approaches, rail, water vaults and the full viaduct envelope stay clear.
 const slopeFans=createTalusPlan(19,{sample:height,protect:(x,z)=>pathGrade(x,z)<9||z<-84||z>33||PIERS.some(([u,v])=>Math.hypot(u-x,v-z)<2.1),compact:low});
 const talus=attachTalus(T,root,geology,slopeFans,{compact:low}),deposit=new T.Color(0x9f9083);
 const g=new T.BufferGeometry(),positions=[],colors=[],uv=[],rockTris=[],roadTris=[],frontTris=[],vergeTris=[],baseTris=[],h=groundGrid();
 const clay=new T.Color(0xb6c4df),streak=new T.Color(0x869bb3),wet=new T.Color(0xa6b6cf);
 let edgeTiles=0;
 let normals;
 const surfaceTriangles={road:roadTris,gravel:vergeTris,rock:rockTris};
 const insert=(ids)=>{
  const points=ids.map(k=>{
   const x=GRID.min+k%w*GRID.step,z=GRID.min+Math.floor(k/w)*GRID.step;
   return {x,z,y:h[k],nx:normals[3*k],ny:normals[3*k+1],nz:normals[3*k+2],r:colors[k*3],g:colors[k*3+1],b:colors[k*3+2],...approachGroundSample(x,z)};
  });
  const a=points.every(p=>p.asphalt>0),b=points.every(p=>p.gravel>=0);
  if(a&&b){rockTris.push(...ids);return;}
  for(const [name,poly] of Object.entries(partitionApproachTriangle(points))){
   if(poly.length<3)continue;
   const start=positions.length/3,scale=name==='gravel'?2.8:4;
   // The base grid is filled first; clipped vertices are appended later.
   for(const p of poly){
    positions.push(p.x,p.y,p.z);uv.push(p.x/scale,p.z/scale);
    const n=Math.hypot(p.nx,p.ny,p.nz)||1;normals.push(p.nx/n,p.ny/n,p.nz/n);
    colors.push(...(name==="rock"?[p.r,p.g,p.b]:approachGroundColor(name,p)));
   }
   for(let q=1;q<poly.length-1;q++)surfaceTriangles[name].push(start,start+q,start+q+1);
  }
  edgeTiles++;
 };
 const deferred=[];
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
  const x=GRID.min+i*GRID.step,z=GRID.min+j*GRID.step,k=j*w+i,d=pathGrade(x,z),n=rand(((x+256)/2+(z+256)/2*257)*13);
  const relief=citadelOuterMassif(x,z);
  positions.push(x,h[k],z);uv.push(x/4,(z-relief*.30)/4);
  const c=clay.clone().lerp(streak,n*.38).lerp(wet,d<3?.65:.10);
  c.lerp(deposit,talusMask(slopeFans,x,z)*.34);
  if(relief>0)c.multiplyScalar(.94+rockRib(x,h[k],z,1906,11)*.36);
  const nearFront=z<=-94&&z>=-195&&Math.abs(x)<=42;
  if(nearFront){
   const lane=segmentDistance(x,z,z<-149?RAIL_ROUTE:FRONT_PATH),rgb=trenchShade(x,z,h[k],lane);
   const accent=z>-146&&z<-99?Math.max(0,1-Math.abs(lane-3.1)/2.15)*(.62+.38*Math.cos(z*.54+x*.45)):0;
   colors.push(rgb[0]*(1-.12*accent),rgb[1]*(1-.16*accent),rgb[2]*(1-.13*accent));
  }
  else colors.push(c.r,c.g,c.b);
  if(i<w-1&&j<w-1){
   baseTris.push(k,k+w,k+1,k+1,k+w,k+w+1);
   if(x>=-25&&x<=14&&z>=-94&&z<=28)deferred.push([k,k+w,k+1],[k+1,k+w,k+w+1]);
   else{
    const target=z<-94&&z>-195&&Math.abs(x)<41?frontTris:rockTris;
    target.push(k,k+w,k+1,k+1,k+w,k+w+1);
   }
  }
 }
 // Preserve the smooth original vertex normals on both sides of each material boundary.
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setIndex(baseTris);g.computeVertexNormals();normals=Array.from(g.attributes.normal.array);
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
  const k=j*w+i,x=GRID.min+i*GRID.step,z=GRID.min+j*GRID.step;
  if(z< -94||z>32||Math.abs(x)>46)continue;
  const d=pathGrade(x,z),edge=Math.min(1,Math.max(0,(d-2.95)/2.8));
  const slope=Math.min(1,(1-normals[3*k+1])*1.44);
  const strata=.5+.5*Math.sin(h[k]*2.22+x*.46-z*.21+Math.sin(z*.71)*.81);
  const f=1-edge*(.071+.18*slope+.115*strata*slope);
  for(let c=0;c<3;c++)colors[3*k+c]*=f;
 }
 for(const ids of deferred)insert(ids);
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(rockTris.concat(roadTris,frontTris,vergeTris));g.addGroup(0,rockTris.length,0);g.addGroup(rockTris.length,roadTris.length,1);g.addGroup(rockTris.length+roadTris.length,frontTris.length,2);g.addGroup(rockTris.length+roadTris.length+frontTris.length,vergeTris.length,3);g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 const earth=new T.Mesh(g,[ground,roadGround,trenchGround,shoulder]);earth.name='19bis / terrain de marche';root.add(earth);
 const fringe=attachApproachFringe(T,root,{height,pathGrade,low});
 const cliffBands=chapter19CliffBands({low}).map(({id,sites})=>{
  const {geo,triangles}=buildRockFaces(T,height,sites,{low});
  const rock=metricUvs(geo,null,3.8);geo.dispose();
  const mesh=new T.Mesh(rock,outcrop);mesh.name='N19 / escarpements '+id;root.add(mesh);
  return {id,sites:sites.length,triangles};
 });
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
 const runoff=createNeriticSurface(T,{webgpu,low,profile:'runoff',puddle:true,flow:.34,color:0x36394a,skyColor:0x9b7a9e,opacity:.60,refraction:false,side:T.DoubleSide});
 for(const [i,[x,z,r]] of [[2.3,12.2,1.23],[-.83,-7.7,1.20],[5.3,-17,1.65],[-9,-31,1.3],[2.8,-42,2.22],[5.7,-51,1.52],[-5.7,-72,1.38]].entries()){
  const a=[x,height(x,z)+.085,z],uv=[.5,.5],ix=[];
  for(let k=0;k<11;k++){
   const h=k/11*Math.PI*2,l=r*(.58+rand(i*27+k)*.47),xx=x+Math.sin(h)*l,zz=z+Math.cos(h)*l*.65;
   a.push(xx,height(xx,zz)+.084,zz);uv.push(.5+.5*Math.sin(h)*l/r,.5+.5*Math.cos(h)*l/r);ix.push(0,k+1,(k+1)%11+1);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  const water=new T.Mesh(geo,runoff.material);water.name='19bis / eau de ruissellement';water.renderOrder=2;root.add(water);
 }
 const glow=new T.PointLight(0xed439f,15,32,1.8);glow.position.set(2,height(END.x,END.z)+3.6,END.z+1);root.add(glow);
 const front=buildFront(T,root,M,{low,surfaces:frontSurfaces});
 const rail=buildRail(T,root,M,frontSurfaces,{low,consoles});
 const forge=interieur?.forge??buildForge(T,root,M,frontSurfaces,{low});
 const basin=interieur?.basin??buildBasin(T,root,M,frontSurfaces,{low,webgpu});
 const tunnel=interieur?.tunnel??buildTunnel(T,root,M,frontSurfaces,{low,webgpu});
 const ascent=interieur?.ascent??buildAscent(T,root,M,frontSurfaces,{low});
 const cathedral=interieur?.cathedral??buildDataCathedral(T,root,M,frontSurfaces,{low});
 const factory=interieur?.factory??buildFactory(T,root,M,frontSurfaces,{low});
 let ordreRoom=null;
 const ordre=interieur?.ordre??{
  update(t,state,opts){runoff.update(t);
   if(opts.near&&!ordreRoom){ordreRoom=buildOrdreRoom(T,root,M,frontSurfaces,{low});paintDeckWear(T,root,treads);}
   ordreRoom?.update(t,state,opts);
  },
  stats:()=>ordreRoom?.stats()??{canonicalFace:true,projection:null,batches:0}
 };
 const sentinel=interieur?.sentinel??buildSentinelHall(T,root,M,frontSurfaces,{low});
 const threshold=interieur?.threshold??buildThreshold(T,root,M,frontSurfaces,{low});
 const weatheredDeckBatches=paintDeckWear(T,root,treads);
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {root,sun:light,reconSas,disposeTerrainDetail:()=>{if(!interieur?.architecture)exteriorShell.dispose();talus.dispose()},actors:front.actors,rail,forge,basin,tunnel,ascent,cathedral,factory,threshold,sentinel,ordre,showSkyline(on){fortGroup.visible=citadelFlags.visible=on;},ready:Promise.all([architectureReady,scans.ready,textures.ready,castConcrete.ready,treads.ready,front.ready,basin.ready,ascent.ready,factory.ready,threshold.ready]).then(()=>{for(const wall of castWalls)wall.normalScale.setScalar(low?.52:.69);M.wall.normalScale.setScalar(.36);frontSurfaces.castDamp.roughness=.91;M.viaduct.normalScale.setScalar(low?.26:.34);finishViaductConcrete(T,M.viaduct);ground.normalScale.setScalar(low?.82:1.13);outcrop.normalScale.setScalar(low?.72:.98);silhouette.syncMaps();}),update(t,combatTime){front.update(t,combatTime);lmat.opacity=reduced?.matches?.5:.48+.15*Math.sin(t*.47)+.10*Math.sin(t*1.8);},
  stats:()=>({talus:talus.stats(),edgeTiles,cliffBands,treads:treads.stats(),weatheredDeckBatches,fringe:fringe.stats,citadelFinishMaterials:silhouette.materials,reconSas:reconSas.stats(),viaduct:viaductStats,routeCount:ROUTES.length,citadelScale:CITADEL.height,sourceConcept:1,scanMaps:scans.stats(),frontMaterials:textures.stats(),castWalls:castConcrete.stats(),batches:S.meshes.length+fort.meshes.length,firstLine:front.stats(),checkpoint:rail.stats(),forge:forge.stats(),basin:basin.stats(),tunnel:tunnel.stats(),ascent:ascent.stats(),cathedral:cathedral.stats(),factory:factory.stats(),threshold:threshold.stats(),sentinel:sentinel.stats(),ordre:ordre.stats()})};
}
