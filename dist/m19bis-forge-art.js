import {dressForgeHeatShield} from './m19bis-forge-heat-shield.js';
import {buildForgeCarriers,detailForgeCarrierTrack} from './m19bis-forge-carriers.js';
import {makeFlowGeometry,forgeSurfaceMaterials} from './m19bis-forge-flow.js';
import {buildForgeBelvedere} from './m19bis-forge-belvedere.js?v=m19-modernisation-11';
import {buildForgeControl} from './m19bis-forge-control-art.js';
import {height} from './m19bis-layout.js?v=cretes-1';
import {renderForgeTransfer} from './m19bis-forge-transfer.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {FORGE_DECK,FORGE_BALCONY,FORGE_CONSOLE,FORGE_EXIT,FORGE_FLOOR,VATS,forgeCollisionParts} from './m19bis-forge-plan.js';

const pr=i=>{const n=Math.sin(263.923+i*76.32)*43758.54;return n-Math.floor(n);};
const tau=Math.PI*2;
function label(T,title,sub){
 const cv=document.createElement('canvas');cv.width=256;cv.height=128;
 const c=cv.getContext('2d');c.fillStyle='#192330';c.fillRect(0,0,256,128);c.strokeStyle='#6d9fac';c.strokeRect(4,4,248,120);
 c.fillStyle='#b8e4ed';c.font='bold 22px monospace';c.fillText(title,13,35);
 c.fillStyle='#f9ac6d';c.font='16px monospace';c.fillText(sub,13,66);c.fillText('F  /  ACTION',13,95);
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map:t,toneMapped:false});
}
function hotMaps(T){
 const smoke=document.createElement('canvas');smoke.width=smoke.height=96;
 const p=smoke.getContext('2d');p.globalCompositeOperation='lighter';
 for(let i=0;i<20;i++){
  const x=26+pr(i*5)*44,y=27+pr(i*5+4)*42,r=8+pr(i*5+2)*21,g=p.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,255,255,.075)');g.addColorStop(1,'rgba(255,255,255,0)');p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r);
 }
 return new T.CanvasTexture(smoke);
}
export function buildForge(T,world,M,surfaces,{low=false}={}){
 const root=new T.Group();root.name='19 bis / 04 La Forge d’ORDRE';world.add(root);
 const panel=new T.MeshStandardMaterial({color:0x465059,metalness:.33,roughness:.72});
 const hot=forgeSurfaceMaterials(T,low),smoke=hotMaps(T);
 const liquid=new T.MeshBasicMaterial({map:hot.jet,toneMapped:false,side:T.DoubleSide});
 const bath=new T.MeshBasicMaterial({map:hot.pool,toneMapped:false,side:T.DoubleSide});
 const hotCore=new T.MeshBasicMaterial({color:0xff8a30,toneMapped:false});
 const gold=new T.MeshStandardMaterial({color:0x9c6a37,metalness:.46,roughness:.69});
 const signal=new T.MeshBasicMaterial({color:0xff446f,toneMapped:false});
 const refractory=new T.MeshStandardMaterial({color:0x81706a,roughness:.99,metalness:0});
 const mats={...M,refractory,tread:surfaces.treads.warm,skin:surfaces.plate,coal:surfaces.burnt,concrete:surfaces.bunker,castShadow:surfaces.castShadow,panel,hotCore,gold,signal};
 const scale={tread:1.16,skin:2.55,coal:2.40,concrete:4.7,castShadow:3.3};
 let batch=new Assembly();
 const add=(g,key,t=null)=>{
  if(scale[key]){const u=metricUvs(g,t,scale[key]);batch.add(u,mats[key],null,false);u.dispose();}
  else batch.add(g,mats[key],t,false);
  g.dispose();
 };
 const box=(key,p,dim,r=0,c=.08)=>add(Math.min(...dim)<.12?new T.BoxGeometry(...dim):bevelBox(...dim,c,1),key,matrix(p,[0,r,0]));
 const rod=(key,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?6:9),key);
 const ring=(key,r,t,x,y,z,rotation=[-Math.PI/2,0,0])=>add(new T.TorusGeometry(r,t,low?5:7,low?18:28),key,matrix([x,y,z],rotation));
 const d=FORGE_DECK,f=FORGE_FLOOR;
 const transfer=renderForgeTransfer(T,d,height,{add,box,rod});
 // Steel catwalks and braces. The anti-slip ribs, visible rails and the playable
 // top use the same dimensions as the physics shapes.
 const belvedere=buildForgeBelvedere(FORGE_BALCONY,FORGE_DECK,{box,rod});
 for(const p of [FORGE_DECK]){
  box('coal',[p.x,p.y-.15,p.z],[2*p.hx,.30,2*p.hz],0,.092);
  for(let i=0;i<Math.floor(p.hz*2/.69);i++){
   const z=p.z-p.hz+.34+i*.69;
   box('tread',[p.x,p.y-.003,z],[p.hx*2-.18,.032,.638],0,0);
   if(i%2===0)box('iron',[p.x,p.y+.019,z-.20],[2*p.hx-.32,.031,.061],0,0);
   if(i%5===0)for(const side of [-1,1])box('gold',[p.x+side*(p.hx-.26),p.y+.024,z],[.29,.032,.64],.025,0);
  }
  for(const s of [-1,1]){
   const x=p.x+s*(p.hx-.45);
   rod('skin',[x,p.y-.65,p.z-p.hz],[x,p.y-.65,p.z+p.hz],.15);
   for(let z=p.z-p.hz+1;z<p.z+p.hz;z+=4.5){
    rod('coal',[x,p.y-2.46,z],[x,p.y-.35,z+2.10],.11);
    if(p===FORGE_DECK&&Math.round(z)%2===0)rod('coal',[x,p.y-.39,z],[x+s*.66,f-.06,z-.18],.27,.33);
   }
  }
 }
 for(const p of forgeCollisionParts().filter(b=>b.id.startsWith('garde-'))){
  const alongZ=p.hz>p.hx,L=alongZ?p.hz:p.hx,point=(q,h)=>[p.x+(alongZ?0:q),p.y+h,p.z+(alongZ?q:0)];
  for(const h of [.46,1.10])rod('skin',point(-L,h),point(L,h),h>1?.063:.043);
  for(let i=0,n=Math.ceil(2*L/2.2);i<=n;i++){
   const q=-L+2*L*i/n;rod('iron',point(q,.035),point(q,1.13),.058);
   if(i%3===1&&i<n)rod('rose',point(q,1.103),point(Math.min(L,q+.35),1.103),.029);
  }
 }
 // Repeating factory bays retain the view of the citadel above them.
 for(const side of [-1,1]){
  const x=side<0?-17:32;
  for(let i=0;i<8;i++){
   const z=-199-i*6.28,hh=side<0?15.6:12.4;
   box('concrete',[x,f+hh*.49,z],[2.18,hh,2.38],0,.30);
   box('coal',[x-side*.81,f+hh*.70,z],[.51,hh*.64,2.60],0,.11);
   rod('skin',[x,f+.42,z],[x-side*.67,f+hh+1.50,z],.27,.16);
   rod('iron',[x,f+hh-2.2,z],[x-side*2.35,f+hh+1.36,z-1.10],.125);
   box(i%2?'rose':'blue',[x-side*1.16,f+hh*.62,z+.71],[.064,.93,.12],0,0);
   if(i<7){
    const zz=z-3.13;
    box('castShadow',[x,f+7.0,zz],[1.75,13.50,5.93],0,.23);
    box('skin',[x-side*.92,f+7.25,zz],[.22,5.84,5.86],0,.07);
    for(let n=0;n<6;n++)box('iron',[x-side*1.08,f+8.84-n*.21,zz],[.18,.093,4.23],0,0);
    box('skin',[x-side*1.65,f+hh+.78,zz],[3.1,.37,6.15],0,.085);
    for(const s of [-1,1]){
     const xx=x-side*1.63+s*1.47;
     rod('iron',[xx,f+hh+1.68,z],[xx,f+hh+1.68,z-6.28],.036);
     for(let q=0;q<4;q++)rod('iron',[xx,f+hh+.87,z-q*1.72],[xx,f+hh+1.71,z-q*1.72],.041);
    }
   }
  }
 }
 // Elevated crossing and suspended girders. Nothing reaches the footpath.
 for(const [z,y] of [[-217.7,12.4],[-233.2,7.15]]){
  box('skin',[7.6,y,z],[49.1,.48,2.55],0,.16);
  for(const s of [-1,1]){
   rod('iron',[-16.72,y-.88,z+s*.99],[32,y-.88,z+s*.99],.139);
   rod('iron',[-16.72,y+1.18,z+s*1.21],[32,y+1.18,z+s*1.21],.046);
   for(let i=0;i<18;i++){
    const x=-16.6+i*2.76;
    rod('skin',[x,y-.88,z+s*.98],[x+2.32,y+.10,z+s*1.06],.113);
    rod('iron',[x,y+.24,z+s*1.20],[x,y+1.21,z+s*1.21],.049);
    if(i%3===1)box(i%2?'rose':'blue',[x,y+.02,z+s*1.27],[.83,.083,.05],0,0);
   }
  }
 }
 for(const x of [-4.6,-.62]){
  rod('skin',[x,12.83,-195.4],[x,12.83,-241.3],.22);
  rod('iron',[x,13.74,-195.4],[x,13.74,-241.3],.112);
  for(let i=0;i<13;i++){
   const z=-196-i*3.43;
   rod('skin',[x,12.8,z],[x,13.73,z-2.48],.119);
   if(i%2===0)box('blue',[x,12.53,z],[.12,.076,.93],0,0);
  }
 }
 // Tapered crucibles, segmented hoops, pouring lip, inlet pipe, support trunnions.
 const pools=[],columns=[],embers=[];let shieldTriangles=0;
 for(const [i,v] of VATS.entries()){
  const {x,z,r}=v,y= i===0?8.05:6.1;
  rod('skin',[x,y-1.68,z],[x-.56,y+3.46,z-.62],r*.72,r*.99);
  rod('coal',[x,y+3.37,z-.67],[x-.41,y+3.92,z-.83],r*.92,r*.74);
  ring('gold',r*.79,.135,x,y-1.53,z);
  ring('iron',r*.90,.18,x-.33,y+1.22,z-.38);
  ring('skin',r*.97,.16,x-.49,y+2.96,z-.51);
  ring('hotCore',r*.60,.103,x,y-1.66,z+.19);
  ring('gold',r*.67,.123,x,y-1.73,z+.22);
  for(let j=0;j<12;j++){
   const a=j*tau/12,c=Math.cos(a),s=Math.sin(a);
   rod('skin',[x+c*r*.75,y-1.49,z+s*r*.75],[x-.40+c*r*.96,y+3.03,z-.61+s*r*.96],.091,.081);
   rod('iron',[x+c*r*.83,y-1.44,z+s*r*.83],[x+c*r*.79,y-1.22,z+s*r*.79],.087);
   if(j%3===0)box('hotCore',[x+c*r*.72,y-1.49,z+s*r*.72],[.34,.14,.12],a,.04);
  }
  for(const s of [-1,1]){
   rod('gold',[x+s*(r*.69),y+.45,z-.26],[x+s*(r+1.43),y+.45,z-.26],.43);
   rod('skin',[x+s*(r+1.45),y+.48,z-.26],[x+s*(r+1.51),13.1,z-1.8],.31,.24);
   ring('iron',.59,.131,x+s*(r+.99),y+.45,z-.26,[0,Math.PI/2,0]);
  }
  rod('skin',[x-.86,y+3.71,z-1.48],[x-.86,y+5.33,z-1.48],.55);
  rod('skin',[x-.86,y+5.33,z-1.48],[-16.0,y+5.33,z-1.48],.55);
  for(let k=0;k<6;k++){
   const xx=x-1.0+k*(-15.0-x)/6;
   ring('iron',.59,.077,xx,y+5.33,z-1.48,[0,Math.PI/2,0]);
  }
  // The upper offtake meets an actual vertical extraction riser rather than
  // disappearing unsupported into the side of the room.
  const cz=z-1.48,lateral=-15.78,high=y+5.33,foot=f+.21;
  rod('skin',[lateral,high-.35,cz],[lateral,high+.11,cz],.86,.59);
  rod('skin',[lateral,foot+.64,cz],[lateral,high-.28,cz],.61,.64);
  box('coal',[lateral,foot+.31,cz],[1.68,.64,1.52],0,.13);
  for(let k=0;k<4;k++){
   const h=foot+2.55+k*(high-foot-3.2)/4.2;
   ring('iron',.681,.073,lateral,h,cz);
   box('iron',[lateral-.65,h,cz],[.87,.17,1.21],0,.038);
   for(const side of [-1,1])rod('iron',[lateral-.02,h,cz+side*.51],[lateral-1.07,h-.53,cz+side*.72],.062);
  }
  const access=high-6.02;
  box('coal',[lateral+.54,access,cz],[.43,2.14,1.38],0,.10);
  box('gold',[lateral+.781,access+.08,cz],[.043,.39,1.10],0,.02);
  for(let k=0;k<5;k++)box('iron',[lateral+.828,access-.73+k*.20,cz],[.061,.052,1.01],0,.020);
  const py=f+2.05;
  shieldTriangles+=dressForgeHeatShield(T,v,py-.38,{add,box,rod});
  meshPool(x+.27,py,z+.81,r*.95);
  box('coal',[x+.28,py-.51,z+.81],[r*2.70,1.03,r*2.66],0,.28);
  for(const s of [-1,1]){
   box('gold',[x+.28+s*r*1.12,py+.12,z+.81],[.22,.39,r*2.4],0,.067);
   box('gold',[x+.28,py+.12,z+.81+s*r*1.12],[r*2.52,.38,.27],0,.063);
  }
  const flow=makeFlowGeometry(T,low),drop=y-1.68-py;
  flow.update(drop,0,0,i);
  const stream=new T.Mesh(flow.geometry,liquid);
  stream.position.set(x,y-1.68,z+.19);stream.name='04 / coulée '+(i+1);root.add(stream);
  columns.push({stream,flow,drop});
  ring('coal',r*.98,.093,x+.27,py+.072,z+.81);
  for(const s of [-1,1]){
   rod('iron',[x+s*r*.88,py-.08,z+.81+r*1.10],[x+s*r*.88,py-1.11,z+.81+r*1.55],.071);
   box('skin',[x+s*r*1.12,py-.22,z+.81+r*.73],[.29,.57,.59],0,.048);
  }
  if(i===0||!low){const lamp=new T.PointLight(0xff7134,28,21,1.48);lamp.position.set(x,py+5.2,z+2.0);root.add(lamp);}
  for(let n=0;n<(low?3:6);n++){
   const s=new T.Sprite(new T.SpriteMaterial({map:smoke,transparent:true,opacity:.38,color:i?0x878293:0xc0a1a1,depthWrite:false}));root.add(s);
   embers.push({s,x,y:py,z,offset:pr(i*33+n)});
  }
 }
 function meshPool(x,y,z,r){
  const mesh=new T.Mesh(new T.CircleGeometry(r,low?22:32),bath);
  mesh.rotation.x=-Math.PI/2;mesh.scale.y=1.02;mesh.position.set(x,y+.012,z);root.add(mesh);pools.push(mesh);
 }
 // Molds and heat exchangers in the left bay break up the furnace silhouette.
 for(let i=0;i<6;i++){
  const x=-2.56-(i%3)*3.76,z=-218.9-Math.floor(i/3)*4.96,Y=f+1.84;
  box('coal',[x,Y-.53,z],[3.25,1.0,3.8],0,.23);
  box('skin',[x,Y+.03,z],[3.15,.22,3.75],0,.10);
  if(i!==3)meshPool(x,Y+.17,z,1.03);
  for(const s of [-1,1]){
   const sx=x+s*1.12;
   rod('iron',[sx,Y-.57,z-1.42],[sx-s*.14,Y+.46,z-1.02],.113);
   rod('gold',[sx,Y+.12,z-1.74],[sx,Y+.12,z+1.74],.086);
   box('rose',[sx,Y-.32,z+1.93],[.26,.084,.061],0,0);
  }
  rod('skin',[x-1.31,Y-.65,z+1.1],[x-1.55,Y-1.58,z+1.96],.12);
 }
 // Continuous manufacturing line on the right, with individual molds and
 // rails. Real capsule-shaped assemblies ride the tracks under the robot tips.
 for(const x of [22.45,27.15]){
  box('coal',[x,f+1.02,-221],[3.76,1.87,43.2],0,.25);
  for(const off of [-1.52,1.52]){
   rod('rose',[x+off,f+1.64,-201],[x+off,f+1.64,-242.3],.045);
  }
  for(let i=0;i<22;i++){
   const z=-202-i*1.78;
   rod('skin',[x-1.34,f+1.96,z],[x+1.34,f+1.96,z],.126);
   if(i%4===0)box('coal',[x,f+.32,z],[3.79,.65,.56],0,.12);
  }
 }
 detailForgeCarrierTrack(f,box,rod);
 const carriers=buildForgeCarriers(T,root,mats,f,{low});
 // Actuated arms with distinct pivots, cylinders and protected cables.
 const robots=[];
 const buildRobot=(x,z,index)=>{
  const base=new T.Group();base.position.set(x,f+1.75,z);base.rotation.y=.34-index*.13;root.add(base);
  box('coal',[x,f+.83,z],[2.5,1.8,2.4],0,.21);
  box('gold',[x,f+1.69,z],[2.59,.18,2.46],0,.09);
  const arm=new T.Group(),fore=new T.Group();arm.position.set(0,.64,0);base.add(arm);fore.position.set(0,3.55,0);arm.add(fore);
  const pieces=[
   [base,'coal',[0,.36,0],[2.2,.72,2.07]],
   [arm,'skin',[0,1.75,0],[.85,3.40,.74]],
   [arm,'gold',[.43,1.64,.12],[.19,2.52,.29]],
   [fore,'skin',[0,1.38,0],[.72,2.74,.61]],
   [fore,'dark',[0,2.82,.12],[.56,.52,.71]],
   [fore,'rose',[.395,1.05,.11],[.065,1.02,.08]]
  ];
  for(const [group,key,pos,dim] of pieces){const m=new T.Mesh(bevelBox(...dim,.092,1),mats[key]);m.position.set(...pos);group.add(m);}
  for(const g of [arm,fore]){
   const joint=new T.Mesh(new T.CylinderGeometry(.56,.56,.25,12),mats.gold);joint.rotation.z=Math.PI/2;g.add(joint);
   const sleeve=new T.Mesh(limb([-.52,.11,.09],[-.47,g===arm?3.4:2.63,.18],.102,.085,6),mats.coal);g.add(sleeve);
  }
  const glow=new T.Mesh(new T.SphereGeometry(.142,8,6),mats.hotCore);glow.position.set(0,3.08,.22);fore.add(glow);
  robots.push({arm,fore,base,glow,index});
 };
 for(let i=0;i<4;i++)buildRobot(31.3,-204.4-i*8.95,i);
 // Suspended shuttle under the overhead gantry, with moving captive chains.
 const shuttle=new T.Group();shuttle.position.set(-2.3,12.11,-209.5);root.add(shuttle);
 const top=new T.Mesh(bevelBox(4.10,.43,2.0,.13,1),mats.iron);shuttle.add(top);
 const crate=new T.Mesh(bevelBox(3.55,.97,2.25,.18,1),mats.skin);crate.position.y=-3.05;shuttle.add(crate);
 for(const x of [-1.42,1.42])for(const z of [-.56,.56]){const l=new T.Mesh(limb([x,-.15,z],[x,-2.62,z],.043,.051,6),mats.gold);shuttle.add(l);}
 const control=buildForgeControl(T,root,FORGE_CONSOLE,d.y,{box,rod,buttonMaterial:mats.signal});
 {
  const x=FORGE_EXIT.x+2.55,z=FORGE_EXIT.z,y=d.y;
  box('coal',[x,y+.54,z],[.67,1.10,.65],0,.15);
  box('skin',[x,y+1.16,z],[1.03,.22,.71],0,.073);
  const m=new T.Mesh(new T.PlaneGeometry(.76,.39),label(T,'BAIE 05','SORTIE / CONTRÔLE'));
  m.position.set(x,y+1.34,z+.23);m.rotation.x=-.48;root.add(m);
  box('rose',[x,y+.73,z+.35],[.051,.20,.030],0,0);
 }
 const n=low?24:60,spawn=new T.InstancedMesh(new T.IcosahedronGeometry(.043,0),mats.hotCore,n),pose=new T.Object3D();
 spawn.frustumCulled=false;root.add(spawn);
 batch.build(root);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {stats:()=>({sourceConcept:4,transfer,belvedere,control:control.stats(),crucibles:VATS.length,heatShields:VATS.length,extractionRisers:VATS.length,shieldTriangles,flowJets:columns.length,robotArms:robots.length,carriers:carriers.count,carrierWheels:carriers.wheels,walkableDecks:2,materialBatches:batch.meshes.length}),
  update(time,cycle){
   const t=reduced?.matches?1:time,redirect=cycle.position;
   control.update(cycle);
   hot.jet.offset.y=-t*.73;hot.pool.rotation=.12*Math.sin(t*.83);
   for(const [i,{flow,drop}] of columns.entries())flow.update(drop,redirect,t,i);
   for(const [i,p] of pools.entries())p.scale.setScalar(1+Math.sin(t*2.2+i)*.012);
   carriers.update(t);
   for(const a of robots){
    const k=t*(.73+a.index*.028)+a.index*1.70;
    a.base.rotation.y=.21+Math.sin(k*.52)*.26;
    a.arm.rotation.z=.51+Math.sin(k)*.35-redirect*.21;
    a.fore.rotation.z=1.44+Math.cos(k)*.42-redirect*.37;
    a.glow.visible=Math.sin(k*3.5)>.15;
   }
   shuttle.position.z=-210+Math.sin(t*.30)*6.8;crate.rotation.y=.035*Math.cos(t);
   for(const e of embers){
    const a=(t*.22+e.offset)%1,r=3.0+a*7.7;e.s.position.set(e.x+a*3.3,e.y+a*11,e.z+a*2.25);
    e.s.scale.set(r,r*.86,1);e.s.material.opacity=Math.sin(a*Math.PI)*.52;
   }
   for(let i=0;i<n;i++){
    const v=VATS[i%VATS.length],a=(t*(.68+pr(i)*.27)+pr(i*3))%1,k=pr(i*7)*tau,r=.38+a*(.85+pr(i*9)*3.8);
    pose.position.set(v.x+Math.cos(k)*r,f+2.07+a*5.3-a*a*3.0,v.z+.74+Math.sin(k)*r);
    const s=(1-a)*(.65+pr(i*4)*1.25);pose.scale.set(s,Math.max(.15,s*2.1),s);pose.updateMatrix();spawn.setMatrixAt(i,pose.matrix);
   }
   spawn.instanceMatrix.needsUpdate=true;
  }};
}
