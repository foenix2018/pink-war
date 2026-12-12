import {WELDER_TIP,buildFactoryWelderKit,attachFactoryWelder,inspectionTrolleySites,detailInspectionTrolleys} from './m19bis-factory-modern-finish.js';
import {staggeredDeckPanels} from './m19bis-deck-layout-art.js';
import {buildFactoryPanel,detailFactoryGateFrame,detailBridgeJoint} from './m19bis-factory-controls.js';
import {detailFactoryOutfeed,detailFactoryInspectionVat} from './m19bis-factory-outfeed.js';
import {detailFactoryInfeed,INFEED_DRIVES,mountConveyorDrives} from './m19bis-factory-conveyor.js';
import {DATA_OUT} from './m19bis-data-plan.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {createEnemyFactory} from './enemies.js';
import {FACTORY_Y,FACTORY_Z,FACTORY_GATE,FACTORY_FLOORS,SLEEPERS} from './m19bis-factory-plan.js';

const tau=Math.PI*2;
const rand=i=>{const n=Math.sin(282.19+i*70.87)*62791.88;return n-Math.floor(n);};
function hazeMap(T){
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const c=cv.getContext('2d');c.globalCompositeOperation='lighter';
 for(let i=0;i<30;i++){
  const x=27+rand(i*4)*73,y=34+rand(i*4+1)*62,r=8+rand(i*4+3)*21,g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,255,255,.085)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 return new T.CanvasTexture(cv);
}
export function buildFactory(T,scene,M,surfaces,{low=false}={}){
 const group=new T.Group();group.name='19 bis / 09 La Naissance des machines';group.visible=false;scene.add(group);
 const roof=new T.Group();roof.name='09 / toiture pour coupe';group.add(roof);
 const rose=new T.MeshBasicMaterial({color:0xf461bc,toneMapped:false});
 const blue=new T.MeshBasicMaterial({color:0x79cefc,toneMapped:false});
 const white=new T.MeshBasicMaterial({color:0xffe6fc,toneMapped:false});
 const amber=new T.MeshStandardMaterial({color:0xa4713e,metalness:.40,roughness:.65});
 const wet=new T.MeshPhysicalMaterial({color:0x3e4555,metalness:.39,roughness:.31,clearcoat:.71,clearcoatRoughness:.24});
 const glass=new T.MeshPhysicalMaterial({color:0xc96ab7,transparent:true,opacity:.32,depthWrite:false,roughness:.26,metalness:.15,emissive:0x743c75,emissiveIntensity:.42,side:T.DoubleSide});
 const safetyPaint=new T.MeshStandardMaterial({color:0xc39146,roughness:.56,metalness:.31});
 const copper=new T.MeshStandardMaterial({color:0x9d694d,roughness:.47,metalness:.49});
 const frameSteel=new T.MeshStandardMaterial({color:0x39464b,roughness:.65,metalness:.37});
 const shopLight=new T.MeshBasicMaterial({color:0xffe6c6,toneMapped:false});
 const serviceSteel=new T.MeshStandardMaterial({color:0x69787c,roughness:.55,metalness:.48});
 const castSlab=new T.MeshStandardMaterial({color:0x41494b,roughness:.81,metalness:.035,normalMap:surfaces.bunker.normalMap,normalScale:new T.Vector2(.29,.29)});
 const mats={...M,safetyPaint,copper,frameSteel,shopLight,serviceSteel,castSlab,tread:surfaces.treads.service,steel:surfaces.plate,coal:surfaces.burnt,concrete:surfaces.bunker,rose,blue,white,wet,glass,amber};
 const scales={tread:1.16,steel:3.94,coal:3.07,concrete:5.7,castSlab:2.26};
 let batch=new Assembly();
 const add=(g,key,t)=>{if(scales[key]){const u=metricUvs(g,t,scales[key]);batch.add(u,mats[key],null,false);u.dispose();}else batch.add(g,mats[key],t,false);g.dispose();};
 const box=(key,p,dim,r=0,c=.08)=>add(Math.min(...dim)<.12?new T.BoxGeometry(...dim):bevelBox(...dim,c,1),key,matrix(p,[0,r,0]));
 const rod=(key,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?6:9),key);
 const ring=(key,r,t,x,y,z,rot=[-Math.PI/2,0,0])=>add(new T.TorusGeometry(r,t,low?5:7,low?24:34),key,matrix([x,y,z],rot));
 const y=FACTORY_Y,z=FACTORY_Z;
 const entry=FACTORY_FLOORS[0],hall=FACTORY_FLOORS[1],hallStart=hall.x-hall.hx;
 box('coal',[(DATA_OUT.naveEdge+hallStart)/2,y-.19,z],[hallStart-DATA_OUT.naveEdge,.38,entry.hz*2],0,.076);
 box('coal',[hall.x,y-.19,z],[hall.hx*2,.38,hall.hz*2],0,.16);
 const tread=(hallStart-DATA_OUT.naveEdge)/5;
 for(let i=0;i<5;i++){
  const x=DATA_OUT.naveEdge+(i+.5)*tread;
  box('tread',[x,y-.012,z],[tread-.023,.047,5.23],0,0);
 }
 box('iron',[hallStart,y+.020,z],[.345,.023,5.20],0,0);
 const f=FACTORY_FLOORS[1];
 const slabs=staggeredDeckPanels(f.hz*2-.033,f.hx*2-.025,{laneWidth:2.86,span:4.92,phase:41});
 for(const q of slabs)box('castSlab',[f.x+q.z,y-.015,z+q.x],[q.d-.027,.051,q.w-.026],0,0);
 for(let i=0;i<19;i+=2)for(const j of [2,9]){
  const w=f.hx*2/19,d=f.hz*2/12,xx=f.x-f.hx+(i+.50)*w,zz=z-f.hz+(j+.50)*d;
  box('serviceSteel',[xx,y+.019,zz],[.47,.016,d*.75],0,0);
  for(let n=0;n<6;n++)box('dark',[xx,y+.03,zz+(n-2.5)*.24],[.30,.009,.071],0,0);
 }
 const infeedRollers=detailFactoryInfeed(z,y,{box,rod});
 const outfeedRollers=detailFactoryOutfeed(z,y,{box,rod},low);
 for(const s of [-1,1]){
  const rz=z+s*8.01;
  box('concrete',[169.7,y+10.76,z+s*17.27],[61.65,21.5,1.30],0,.25);
  box('concrete',[139.34,y+10.81,z+s*10.0],[1.00,21.6,14.4],0,.22);
  for(let i=0;i<8;i++){
   const x=140.8+i*8.00,zz=z+s*16.40;
   box('coal',[x,y+10.72,zz],[1.97,21.23,1.97],0,.17);
   rod('steel',[x,y+.45,zz-s*.30],[x-.49,y+16.2,zz-s*.66],.24,.15);
   rod(i%3?'rose':'blue',[x+.26,y+12.26,zz-s*.89],[x+.26,y+17.54,zz-s*.90],.068);
   if(i<7){
    const zz2=z+s*15.51;
    box('steel',[x+3.99,y+8.18,zz2],[8.02,.52,3.54],0,.13);
    rod('iron',[x,y+9.33,zz2-s*1.84],[x+8.01,y+9.33,zz2-s*1.84],.047);
    for(let n=0;n<4;n++)rod('iron',[x+n*2.0,y+8.47,zz2-s*1.84],[x+n*2.0,y+9.36,zz2-s*1.84],.046);
    for(let n=0;n<3;n++)rod('steel',[x+n*2.46,y+6.01,zz2+s*.79],[x+n*2.46+1.51,y+8.0,zz2-s*1.56],.089);
   }
  }
  // Skeleton conveyor rails above the work line; spare cable tangles hang from the columns.
  for(const o of [-1.10,.99]){
   const zz=rz+o;
   rod('coal',[142.8,y+10.49,zz],[194.7,y+10.49,zz],.24);
   rod('serviceSteel',[142.8,y+11.68,zz],[194.7,y+11.68,zz],.14);
   for(let i=0;i<18;i++){
    const x=143.1+i*2.81;
    rod('steel',[x,y+10.61,zz],[x+2.35,y+11.63,zz],.100);
    if(i%3===0)box('rose',[x+.50,y+10.37,zz],[.73,.087,.11],0,0);
   }
  }
  for(let i=0;i<2;i++){
   const xx=144+i*8.2,zz=rz+s*3;
   const a=[xx,y+11.62,zz],b=[xx+1.54,y+9.32,zz-s*.94],c=[xx+3.62,y+10.43,zz-s*1.18];
   rod('coal',a,b,.056);rod('coal',b,c,.054);
   rod('iron',[xx,y+9.93,rz],[xx,y+17.2,rz+s*5.31],.13);
  }
 }
 for(const [i,x] of [144.7,161.0,178.5,192.4].entries()){
  const h=y+11.51+i*.40;
  box('frameSteel',[x,h,z],[2.25,.59,34.2],0,.17);
  for(const s of [-1,1]){
   rod('steel',[x,h-.82,z],[x,h-.81,z+s*16.84],.108);
   rod('iron',[x+s*.91,h+1.06,z-16.85],[x+s*.91,h+1.06,z+16.85],.042);
   for(let j=0;j<7;j++){
    const off=s*(.38+j*2.43);
    rod('steel',[x,h-.78,z+off],[x,h-.13,z+off+s*1.80],.092);
    if(j===1||j===3||(!low&&j===5)){
     box('dark',[x,h-.36,z+off],[1.44,.17,.42],0,.032);
     box('shopLight',[x,h-.449,z+off],[1.22,.021,.28],0,0);
    }
   }
  }
 }
 // The main inspection vat and its glowing top ring sit at the rear,
 // above the work line, clear of the center passage.
 for(const [i,[x,zz,r,hh]] of [[185.8,z-11.78,3.02,9.3],[190.7,z+11.9,2.15,6.6]].entries()){
  const CY=y+4.0+i*.20;
  detailFactoryInspectionVat(y,z,{x,zz,r,base:CY},{box,rod});
  rod('coal',[x,CY-.18,zz],[x,CY+.47,zz],r*1.05,r*.98);
  rod('glass',[x,CY+.50,zz],[x,CY+hh,zz],r*.91,r*.88);
  for(const cy of [CY+.61,CY+hh-.16]){
   ring('steel',r*.92,.215,x,cy,zz);ring('rose',r*.89,.074,x,cy+.15,zz);
  }
  for(let j=0;j<8;j++){
   const a=j*tau/8,c=Math.cos(a),s=Math.sin(a);
   rod('steel',[x+c*r,CY+.54,zz+s*r],[x+c*r*.94,CY+hh,zz+s*r*.94],.124);
  }
 }
 const panels=buildFactoryPanel(T,group,mats,{box,rod});
 const gate=FACTORY_GATE,updateGateLamp=detailFactoryGateFrame(T,group,{box,rod});
 detailBridgeJoint({box,rod});
 for(const s of [-1,1]){
  box('coal',[200.48,y+10.81,z+s*11.05],[1.05,21.55,12.42],0,.23);
  box('steel',[200.26,y+3.68,z+s*4.92],[1.65,7.36,.41],0,.082);
 }
 box('coal',[200.48,y+14.43,z],[1.05,14.38,9.96],0,.23);
 const welderStations=[[151.4,z-11.90],[160.7,z+11.55],[177.4,z+11.71],[183.2,z-11.7]];
 for(const [x,zz] of welderStations){
  const sign=Math.sign(zz-z),edge=z+sign*9.15;
  box('frameSteel',[x,y+.91,zz],[1.43,.22,1.22],0,.044);
  for(const s of [-1,1]){
   rod('serviceSteel',[x+s*.43,y+.81,zz],[x+s*.43,y+1.01,edge],.085);
   rod('frameSteel',[x+s*.40,y+.81,zz],[x+s*.40,y+.43,edge],.098);
  }
 }
 const trolleySites=inspectionTrolleySites(z,low);
 detailInspectionTrolleys(trolleySites,y,{box,rod});
 const n=(batch.build(group),batch.meshes.length);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const gateModel=new T.Group();gateModel.position.set(gate.x,y,z);group.add(gateModel);batch=new Assembly();
 box('coal',[0,gate.h*.50,0],[.58,gate.h,2*gate.half-.05],0,.18);
 for(let i=0;i<7;i++)box('steel',[-.31,gate.h*.50,(i-3)*gate.half*.261],[.21,gate.h-.31,.29],0,.08);
 box('rose',[-.43,gate.h*.45,0],[.065,.104,gate.half*.95],0,0);
 batch.build(gateModel);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 batch=new Assembly();
 for(let i=0;i<8;i++)box('coal',[142.9+i*7.58,y+21.74,z],[7.54,.56,34.59],0,.19);
 batch.build(roof);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;

 const enemyKit=createEnemyFactory({monster:mats.coal,monsterFace:mats.iron,cyan:mats.rose,rose:mats.rose,violet:mats.blue,pale:mats.white},{detail:low?'low':'medium'});
 const dormant=[],hanging=[];
 const cables=new T.InstancedMesh(new T.CylinderGeometry(.040,.042,1,low?5:7),mats.iron,trolleySites.length);
 const grips=new T.InstancedMesh(bevelBox(.11,.45,.38,.032,1),mats.safetyPaint,trolleySites.length*2);
 const cableDummy=new T.Object3D(),gripDummy=new T.Object3D();
 for(const mesh of [cables,grips]){
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(mesh);
 }
 for(const {x,z:zz,sway:i} of trolleySites){
  const r=enemyKit.create(false,true,'synth');r.name='SY-05 / châssis suspendu';r.position.set(x,y+5.63-(i%3)*.33,zz);r.rotation.set(-.04,-Math.PI*.5+Math.sin(i)*.089,.015);group.add(r);
  r.userData.optics.color.setHex(0x571945);
  hanging.push({r,x,zz,y:r.position.y,i});
 }
 for(const [i,s] of SLEEPERS.entries()){
  const r=enemyKit.create(false,s.form==='synth',s.form);r.position.set(s.x,y+.28,s.z);r.rotation.y=s.z<z?.2:Math.PI-.2;group.add(r);
  r.userData.optics.color.setHex(0x242c4e);
  const cap=new T.Group();cap.position.set(s.x,y+.08,s.z-.54*Math.sign(s.z-z));group.add(cap);
  const shell=new T.Mesh(bevelBox(1.71,2.88,.18,.19,1),mats.glass);shell.position.y=1.44;cap.add(shell);
  const frame=new T.Mesh(new T.TorusGeometry(.92,.064,6,22),mats.steel);frame.scale.y=1.48;frame.position.y=1.47;cap.add(frame);
  dormant.push({s,r,cap,i});
 }
 const driveFallback=new T.Group();group.add(driveFallback);batch=new Assembly();
 for(const side of [-1,1])for(const x of INFEED_DRIVES){
  const zz=z+side*8.01;
  rod('serviceSteel',[x-.39,y+.55,zz],[x+.34,y+.55,zz],.23);
  box('dark',[x-.34,y+.53,zz],[.29,.40,.43],0,.049);
 }
 batch.build(driveFallback);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const drives=mountConveyorDrives(T,group,z,y,driveFallback);
 // Articulated welders; sparks are a bounded visual pool. They are manufacturing
 // machines, not a fictional weapon or an enemy turret.
 const welders=[],welderKit=buildFactoryWelderKit(T);
 for(const [i,[x,zz]] of welderStations.entries()){
  const b=new T.Group();b.name='09 / soudure automatisée '+(i+1);b.position.set(x,y+1.04,zz);b.rotation.y=zz<z?Math.PI*.91:.11;group.add(b);
  const arm=new T.Group(),fore=new T.Group();arm.position.y=.53;fore.position.y=2.50;b.add(arm);arm.add(fore);
  attachFactoryWelder(T,welderKit,{base:b,arm,fore},mats);
  const tip=new T.Object3D();tip.position.set(...WELDER_TIP);fore.add(tip);welders.push({b,arm,fore,tip,i});
 }
 const carriers=[];for(let i=0;i<(low?8:14);i++){
  const r=new T.Group();const m=new T.Mesh(bevelBox(2.42,.65,2.05,.17,1),mats.steel);m.position.y=.32;r.add(m);
  const blank=new T.Mesh(new T.SphereGeometry(.65,10,7,0,tau,0,Math.PI*.66),mats.coal);blank.position.y=.82;r.add(blank);
  const light=new T.Mesh(new T.BoxGeometry(.83,.075,.041),i%2?mats.rose:mats.blue);light.position.set(0,.32,1.04);r.add(light);group.add(r);
  carriers.push({r,offset:i*4.29,zz:z+(i%2?1:-1)*8.01});
 }
 const vatActors=[[185.8,z-11.78,y+6.31,1.31],[190.7,z+11.9,y+6.26,1.06]].map(([x,zz,h,scale],i)=>{
  const r=enemyKit.create(false,true,'synth');r.name='SY-05 / inspection en cuve';r.position.set(x,h,zz);r.rotation.y=-Math.PI*.50+i*.47;r.scale.setScalar(scale);r.userData.optics.color.setHex(0xf694e5);group.add(r);return r;
 });
 for(const [i,[x,h,zz]] of [[152.9,y+8.20,z-5.62],[168.8,y+7.13,z-5.57],[181.5,y+7.9,z+8.34]].entries()){
  if(low&&i===1)continue;
  const lamp=new T.PointLight(i===2?0xec63b2:i===0?0xffd0a1:0xbadfff,i===2?31:38,19,1.43);lamp.position.set(x,h,zz);group.add(lamp);
  const c=new T.Mesh(new T.SphereGeometry(.10,6,6),i===2?mats.rose:mats.blue);c.position.set(x,h,zz);group.add(c);
 }
 const tint=hazeMap(T),fog=[];
 for(let i=0;i<(low?8:15);i++){
  const x=144+rand(i*4)*51,zz=z+(rand(i*4+1)-.5)*22;
  const s=new T.Sprite(new T.SpriteMaterial({map:tint,color:i%3===0?0xc477a5:0xbacee1,transparent:true,opacity:.57,depthWrite:false}));
  group.add(s);fog.push({x,z:zz,s,phase:rand(i)*tau});
 }
 const sparks=new T.InstancedMesh(new T.IcosahedronGeometry(.034,0),mats.white,low?28:60),dummy=new T.Object3D(),tipWorld=new T.Vector3();
 sparks.frustumCulled=false;group.add(sparks);
 const lamp=new T.PointLight(0xff548e,37,23,1.55);lamp.position.set(184.0,y+6.45,z-6.0);group.add(lamp);
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {stats:()=>({sourceConcept:9,infeedRollers,outfeedRollers,inspectionBrackets:4,consoleSignal:panels.signal(),drives:drives.count(),suspended:hanging.length,suspensionTrolleys:trolleySites.length,activeCapsules:dormant.length,welders:welders.length,batches:n}),ready:drives.ready,update(time,state,{near=true,cutaway=false,gameTime=time}={}){
  group.visible=near;roof.visible=!cutaway;if(!near)return;
  const t=reduced?.matches?1:time;
  gateModel.position.y=y+state.progress*gate.travel;
  updateGateLamp(state,t);panels.update(state);
  for(const h of hanging){
   h.r.position.y=h.y+.059*Math.sin(t*.92+h.i);h.r.rotation.z=.045*Math.sin(t*.72+h.i*.91);
   h.r.userData.optics.color.setHex(state.awake&&Math.sin(t+h.i)>.1?0x9b3b76:0x481733);
   const upper=y+9.94,pin=h.r.position.y+2.31;
   cableDummy.position.set(h.x,(upper+pin)/2,h.zz);cableDummy.scale.y=upper-pin;
   cableDummy.updateMatrix();cables.setMatrixAt(h.i,cableDummy.matrix);
   for(const [j,side] of [-1,1].entries()){
    gripDummy.position.set(h.x+side*.205,pin-.11,h.zz);gripDummy.rotation.z=side*.19;
    gripDummy.updateMatrix();grips.setMatrixAt(h.i*2+j,gripDummy.matrix);
   }
  }
  cables.instanceMatrix.needsUpdate=grips.instanceMatrix.needsUpdate=true;
  for(const [i,r] of vatActors.entries()){r.rotation.z=.067*Math.sin(t*.73+i);r.userData.optics.color.setHex(state.awake?0xffa4ef:0xaf4b8e);}
  for(const q of dormant){
   const f=state.units.find(u=>u.id===q.s.id),e=f?.body;
   q.cap.position.y=y+.08+(f?.charge||0)*3.11;q.cap.visible=!f?.released;
   q.r.visible=!!e||!f?.released;
   if(e){q.r.position.set(e.x,e.elevation,e.z);q.r.rotation.set(0,e.yaw||0,0);q.r.userData.animate(gameTime,e.phase,true,e,gameTime);}
   else q.r.userData.optics.color.setHex(f?.charge>.50?0xff707a:0x282f52);
  }
  for(const w of welders){
   const a=.87*t+w.i*1.59;w.arm.rotation.z=.53+Math.sin(a)*.39;w.fore.rotation.z=1.35+.45*Math.cos(a+.27);
  }
  for(const q of carriers)q.r.position.set(144+((.78*t+q.offset)%43),y+1.30,q.zz);
  for(const e of fog){const v=.5+.5*Math.sin(t*.46+e.phase);e.s.position.set(e.x+v*1.38,y+.41+v*.78,e.z+v*1.39);e.s.scale.set(6.6+v*3.1,2.7+v*.94,1);e.s.material.opacity=.52*v;}
  for(let i=0;i<sparks.count;i++){
   const w=welders[i%welders.length],a=(t*(1.9+rand(i)*.7)+rand(i*3))%1,k=rand(i*9)*tau,R=a*(.39+rand(i*4)*1.70);
   w.tip.getWorldPosition(tipWorld);dummy.position.set(tipWorld.x+Math.cos(k)*R,tipWorld.y+a*.58-a*a*1.8,tipWorld.z+Math.sin(k)*R);
   const v=(1-a)*(.63+rand(i)*.8)*(.44+.56*Math.max(0,Math.sin(t*4+w.i)));dummy.scale.set(v,v*1.9,v);dummy.updateMatrix();sparks.setMatrixAt(i,dummy.matrix);
  }
  sparks.instanceMatrix.needsUpdate=true;
 }};
}
