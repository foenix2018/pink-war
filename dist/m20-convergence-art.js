import {DOTO_CANVAS} from './doto-canvas.js';
import {solveChain} from './hero-posing.js';
import {GRIP} from './hands.js';
import {Assembly,matrix} from './geo.js';
import {createCompanionModel} from './companion-model.js';
import {CORE,QUIET_RELAYS,farewellPose,smooth} from './m20-farewell-rules.js';
const MODEL='./assets/m20-convergence/noyau-convergence.glb';
const theme=[0xff618f,0x71bfff];
const bySide=[-1,1];
const percent=t=>Math.max(0,Math.min(1,t));
export function createConvergenceArt(T,{scene,compact=false}){
 const root=new T.Group();root.name='N20 · CONVERGENCE / chambre du sacrifice';scene.add(root);
 const origin=new T.Group();origin.position.set(CORE.x,12,CORE.z);root.add(origin);
 const own=[],geo=[],staticMesh=new Assembly();
 const mat=(color,metalness,roughness,other={})=>{
  const m=new T.MeshStandardMaterial({color,metalness,roughness,...other});own.push(m);return m;
 };
 const dark=mat(0x24303a,.57,.53),steel=mat(0x737f86,.55,.42),copper=mat(0xab6438,.62,.44),concrete=mat(0x505456,.20,.77);
 const decking=mat(0x3e545c,.38,.31),deckInset=mat(0x25313c,.31,.52);
 const rails=theme.map(c=>mat(c,.21,.41,{emissive:c,emissiveIntensity:.75}));
 const white=mat(0xc8d7dc,.16,.4,{emissive:0xc9deec,emissiveIntensity:.45});
 const unit=new T.BoxGeometry(1,1,1);geo.push(unit);
 const block=(m,x,y,z,w,h,d)=>staticMesh.add(unit,m,matrix([x,y,z],[0,0,0],[w,h,d]),false);
 const tube=(m,a,b,r)=>{const a0=new T.Vector3(...a),d=new T.Vector3(...b).sub(a0);
  const c=new T.CylinderGeometry(r,r,d.length(),compact?9:14);
  c.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
  c.translate(...a0.add(new T.Vector3(...b)).multiplyScalar(.5).toArray());staticMesh.add(c,m,null,false);c.dispose();};
 // The existing transformer and cooler carry the vertical bus; the arch is
 // suspended over the passage. No decorative collider enters the centreline.
 for(const [i,s] of bySide.entries()){
  const x=s*8,z=1.7,y=2.28;
  block(dark,x,y,z,1.52,.32,1.35);
  for(const z1 of [-.40,.41]){
   const zz=z+z1;
   tube(dark,[x,y,zz],[x,5.9,zz],.114);
   tube(copper,[x+s*.21,y+.18,zz],[x+s*.21,6.12,zz],.063);
   tube(steel,[x,5.9,zz],[s*4.8,7.40,zz-.63],.122);
   tube(rails[i],[x+s*.20,6.10,zz],[s*4.7,7.48,zz-.63],.051);
   tube(dark,[s*4.8,7.40,zz-.63],[s*2.15,7.54,zz-.80],.13);
  }
  for(const a of [3.1,4.0,4.9,5.8]){
   block(steel,x,a,z,.41,.13,1.03);
   block(copper,x+s*.255,a,z,.091,.088,.99);
  }
  // An inset covered service line is not a generic objective circle.
  for(let j=0;j<12;j++){
   const zz=5.1+j*.63;
   block(concrete,s*2.13,.061,zz,.435,.048,.607);
   block(steel,s*2.13,.087,zz,.23,.015,.565);
   if(j%2===0)block(rails[i],s*2.128,.098,zz,.024,.007,.41);
  }
 }
 for(const s of [-1,1]){
  const x=s*3.13;
  block(steel,x,7.75,-.12,.74,.24,2.1);
  block(dark,x,7.81,-.12,.83,.09,2.22);
  for(let j=0;j<5;j++)block(copper,x,7.60,-.81+j*.33,.094,.069,.17);
 }
 // Repeated ceramic bus plates and overhead crown. Physical fixings read at
 // the foreground angle without changing the existing traversal envelope.
 for(const side of bySide){
  for(const z of [-4.6,-2.5,-.35,1.8]){
   const x=side*3.48;
   block(dark,x,6.65,z,.88,.25,1.58);
   block(steel,x,6.48,z,.61,.18,1.56);
   for(let j=0;j<4;j++)block(copper,x,6.33,z-.50+j*.33,.466,.13,.106);
   tube(steel,[x,6.59,z-.60],[side*4.86,7.44,z-.60],.052);
   tube(steel,[x,6.59,z+.61],[side*4.86,7.44,z+.61],.052);
   for(let j=0;j<3;j++)block(rails[side>0?1:0],x,6.367,z-.37+j*.37,.03,.006,.264);
  }
  for(const q of [-1,1]){
   const x=side*4.70+q*.17;
   tube(dark,[x,3.8,-1.7],[x,7.4,-1.7],.07);
   tube(copper,[x+side*.12,3.9,-1.7],[x+side*.12,6.45,-1.7],.036);
  }
 }
 // Rain dragged in from the gallery has polished and stained these plates.
 // Short separated plates give specular cues without any reflection viewport.
 for(let i=0;i<8;i++)for(let j=-2;j<=2;j++){
  const x=j*1.14,z=2.40+i*1.54;
  block((i+j+3)%3===0?deckInset:decking,x,.066,z,1.099,.010,1.492);
  if((i+j+5)%4===0)block(steel,x+.38,.076,z-.38,.14,.006,.42);
 }
 // Screen is housed and bolted, with inset mounting feet. No HUD label floats in the room.
 const panelZ=-7.65,panelCenter=2.92;
 block(dark,0,panelCenter,panelZ,5.86,1.37,.17);
 block(steel,0,panelCenter,panelZ+.107,5.72,1.25,.085);
 block(deckInset,0,panelCenter,panelZ+.158,5.48,1.05,.020);
 for(const side of bySide){
  block(copper,side*2.72,panelCenter,panelZ+.182,.044,.88,.032);
  for(const a of [-1,1])block(steel,side*2.82,panelCenter+a*.52,panelZ+.157,.146,.094,.069);
  tube(dark,[side*2.44,2.25,panelZ],[side*2.44,1.3,panelZ-.29],.060);
 }
 staticMesh.build(origin);
 for(const p of staticMesh.items)p.geometry.dispose();
 geo.push(...staticMesh.meshes.map(m=>m.geometry));
 const screenCanvas=document.createElement('canvas');screenCanvas.width=768;screenCanvas.height=144;
 const ctx=screenCanvas.getContext('2d'),texture=new T.CanvasTexture(screenCanvas);
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=compact?2:4;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
 const display=new T.MeshBasicMaterial({map:texture,toneMapped:false});own.push(display);
 const tele=new T.Mesh(new T.PlaneGeometry(5.36,.98),display);geo.push(tele.geometry);
 tele.position.set(0,panelCenter,panelZ+.174);tele.name='CONVERGENCE / état physique du réseau';origin.add(tele);
 let lastStatus='';
 function label(status){
  if(status===lastStatus)return;lastStatus=status;
  ctx.fillStyle='#102236';ctx.fillRect(0,0,768,144);
  ctx.strokeStyle='#4b677a';ctx.lineWidth=2;ctx.strokeRect(4,4,760,136);
  ctx.fillStyle=status==='off'?'#d9e7eb':'#f8a6c8';ctx.fillRect(22,20,4,104);
  ctx.font='700 18px '+DOTO_CANVAS;ctx.fillText('AEGIS / CONVERGENCE',41,47);
  ctx.fillStyle='#c9e5e9';ctx.font='800 29px '+DOTO_CANVAS;
  ctx.fillText(status==='off'?'AUTORITÉ HUMAINE RESTAURÉE':status==='live'?'TRANSFERT D’AUTORITÉ':'CANAL DE SÉPARATION',40,92);
  ctx.fillStyle='#92adbb';ctx.font='700 12px '+DOTO_CANVAS;
  ctx.fillText(status==='off'?'RÉSEAU AUTONOME ISOLÉ / CONTRÔLE LOCAL':status==='live'?'DEUX SIGNATURES / TRANSMISSION EN COURS':'ACCÈS AU CŒUR · TERMINAL AU PREMIER PLAN',42,117);
  for(let i=0;i<40;i++){const x=401+i*7,y=21+(i*31)%35;ctx.fillStyle=i%3?'#3e5a6e':'#687f90';ctx.fillRect(x,y,3,7+i%4);}
  texture.needsUpdate=true;
 }
 label('standby');
 const fallback=new T.Group();fallback.name='CONVERGENCE / repli hors ligne';origin.add(fallback);
 const ring=(r,t,z,m,parent=fallback)=>{const g=new T.TorusGeometry(r,t,compact?7:10,compact?30:48),o=new T.Mesh(g,m);geo.push(g);
  o.position.set(0,5.63,z);parent.add(o);return o;};
 ring(1.09,.24,-.08,dark);ring(1.05,.10,.53,steel);ring(1.11,.08,.28,copper);
 const activeMesh=new T.Group();activeMesh.name='CONVERGENCE / flux';origin.add(activeMesh);
 const spinBands=[ring(.912,.028,.635,rails[0],activeMesh),ring(.845,.024,.685,rails[1],activeMesh)];
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;
  const g=new T.CapsuleGeometry(.018,.28,2,6),m=new T.Mesh(g,i%2?rails[0]:rails[1]);geo.push(g);
  m.position.set(Math.sin(a)*.761,5.63+Math.cos(a)*.761,.683);m.rotation.z=-a;activeMesh.add(m);
 }
 const flaskMat=mat(0x709aa9,.37,.11,{transparent:true,opacity:.18,depthWrite:false,emissive:0x426371,emissiveIntensity:.08});
 const glass=new T.Mesh(new T.SphereGeometry(1,compact?20:30,compact?12:18),flaskMat);geo.push(glass.geometry);
 glass.scale.set(.65,.65,.19);glass.position.set(0,5.63,.304);origin.add(glass);
 // The data core dominates the shadowed hall, with two nearby motivated
 // sources. They are off in the playable silence and do not cast extra shadows.
 const accentLights=theme.map((c,i)=>{
  const o=new T.PointLight(c,0,10,2);o.position.set((i?1:-1)*1.78,4.55,3.8);origin.add(o);return o;
 });
 const center=new T.Mesh(new T.IcosahedronGeometry(.42,1),mat(0x5b96aa,.55,.35,{emissive:0x7ad4f4,emissiveIntensity:1.75}));geo.push(center.geometry);
 center.position.set(0,5.63,.395);center.name='CONVERGENCE / noyau logique';origin.add(center);
 // Outlying two locally operated maintenance units, placed on the existing terrain.
 const quietKit=new Assembly(),relays=[];
 const qbox=(m,p,size,rotation)=>quietKit.add(unit,m,matrix(p,rotation,size),false);
 for(const [i,r] of QUIET_RELAYS.entries()){
  const {x,y,z}=r;
  qbox(concrete,[x,y+.10,z],[.76,.20,.81]);
  qbox(dark,[x,y+.72,z],[.64,1.18,.70]);
  qbox(steel,[x,y+1.30,z],[.75,.19,.80],[0,0,.07*Math.sign(r.yaw)]);
  qbox(copper,[x+Math.sign(r.yaw)*.326,y+1.15,z],[.032,.24,.63]);
  for(let j=0;j<7;j++)qbox(dark,[x+Math.sign(r.yaw)*.354,y+.498+j*.069,z],[.041,.025,.51]);
  const lever=new T.Group();lever.position.set(x+Math.sign(r.yaw)*.362,y+1.19,z);lever.rotation.y=r.yaw;root.add(lever);
  const hinge=new T.Mesh(new T.CylinderGeometry(.037,.037,.172,12),steel);geo.push(hinge.geometry);hinge.rotation.x=Math.PI/2;lever.add(hinge);
  const arm=new T.Group();lever.add(arm);
  const shaft=new T.Mesh(new T.CylinderGeometry(.027,.027,.24,10),steel);shaft.position.y=.12;geo.push(shaft.geometry);arm.add(shaft);
  const grip=new T.Mesh(new T.CapsuleGeometry(.044,.045,2,9),copper);grip.position.y=.252;grip.rotation.z=Math.PI/2;geo.push(grip.geometry);arm.add(grip);
  const lampMat=mat(i===0?0xffbe7d:0xc2e9fa,.10,.45,{emissive:i===0?0xffbe7d:0xc2e9fa,emissiveIntensity:.07});
  const lamp=new T.Mesh(new T.BoxGeometry(.089,.035,.069),lampMat);geo.push(lamp.geometry);
  lamp.position.set(x+Math.sign(r.yaw)*.270,y+1.398,z);root.add(lamp);
  relays.push({id:r.id,arm,lampMat});
 }
 quietKit.build(root);geo.push(...quietKit.meshes.map(o=>o.geometry));
 for(const p of quietKit.items)p.geometry.dispose();
 const guides=new T.Group();guides.name='GAB-1 / CAR-14 · mise en scène';root.add(guides);
 let gloveFactory=null,actors=[],heldNodes=new Set();
 const gripFix=new T.Vector3(),position=new T.Vector3(),q=new T.Quaternion(),palms=[null,null];
 function mountHands(factory){gloveFactory=factory;}
 function setActors(ghju,lylu){
  const pair=[ghju,lylu];
  for(let i=0;i<2;i++){
   const model=pair[i];if(!model?.arms||!model.actor||actors[i]?.model===model)continue;
   if(actors[i])for(const g of actors[i].gloves){g.removeFromParent();g.userData.dispose?.();}
   const gloves=[0,1].map(j=>{
    const g=gloveFactory?.(i?'lylu':'ghju',j===0);if(!g)return null;
    g.name=(i?'LYLU':'GHJU')+(j?' / main droite':' / main gauche');g.visible=false;model.root.add(g);return g;
   });
   actors[i]={model,gloves};
  }
 }
 function restoreActors(){
  for(const o of heldNodes){if(o.gun)o.gun.visible=true;if(o.freeHand)o.freeHand.visible=true;}
  heldNodes.clear();
  for(const actor of actors)actor?.gloves.forEach(h=>{if(h)h.visible=false;});
 }
 function poseActors(t,dt){
  if(!state.active){restoreActors();return;}
  const raise=smooth(2,12,t)*(1-smooth(28,38,t));
  for(const [i,s] of bySide.entries()){
   const actor=actors[i];palms[i]=null;if(!actor)continue;
   const {model,gloves}=actor,root=model.root;
   root.visible=true;root.position.set(105+s*1.26,12.058,-53.53+s*.20);
   root.rotation.y=s*.44+.19*s*smooth(0,9,t)-.15*s*smooth(28,35,t);
   model.animate(t,false,0,0,0,Math.max(.018,dt),{unarmed:true});
   model.gun.visible=false;if(model.freeHand)model.freeHand.visible=false;
   heldNodes.add(model);
   if(model.actor.bone('Head'))model.actor.bone('Head').rotateX((i?-.06:.10)*raise);
   root.updateMatrixWorld(true);
   const inner=i===0?1:0;
   for(const [j,arm] of model.arms.entries()){
    const k=j===0?-1:1,open=i===0&&j===1||i===1&&j===0?raise:0;
    const wrist=root.localToWorld(new T.Vector3(k*(.283+.05*open),.935+.36*open,-.025-.36*open));
    const pole=root.localToWorld(new T.Vector3(k*.44,1.07,.15));
    solveChain(arm.upper,arm.fore,arm.hand,wrist,pole);root.updateMatrixWorld(true);
    const h=gloves[j];
    if(h){
     h.visible=true;h.userData.animate({relax:.81+.19*open},Math.max(.018,dt),j===0?-1:1);
     q.copy(root.getWorldQuaternion(new T.Quaternion())).invert().multiply(arm.hand.getWorldQuaternion(new T.Quaternion())).multiply(h.userData.rlh.quaternion.clone().invert());
     h.quaternion.copy(q);
     position.copy(root.worldToLocal(arm.hand.getWorldPosition(new T.Vector3())));
     gripFix.fromArray(GRIP.wrist).multiply(h.scale).applyQuaternion(h.quaternion);
     h.userData.setBasePosition(position.sub(gripFix).toArray());
    }
    if(j===inner){
     const p=arm.hand.getWorldPosition(new T.Vector3());
     p.y+=.15;p.z-=.072;palms[i]=p.toArray();
    }
   }
   model.actor.skeleton.update();
  }
 }
 let models=null;
 function mountSpheres(){
  if(models)return;
  models=bySide.map((s,i)=>{const rig=new T.Group();guides.add(rig);
   const model=createCompanionModel(T,rig,i===0);rig.scale.setScalar(.85);return {rig,model};});
 }
 const sparks=theme.map(c=>{const m=new T.MeshBasicMaterial({color:c,toneMapped:false,transparent:true,opacity:.86,depthWrite:false});own.push(m);
  const g=new T.BoxGeometry(.033,.035,.033);geo.push(g);const o=new T.InstancedMesh(g,m,compact?44:80);
  o.frustumCulled=false;o.visible=false;o.count=o.instanceMatrix.count;root.add(o);return o;});
 const ribbonSegs=24,ribbons=theme.map(c=>{
  const g=new T.BufferGeometry(),positions=new Float32Array((ribbonSegs+1)*6),indices=[];
  for(let i=0;i<ribbonSegs;i++){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
  g.setAttribute('position',new T.BufferAttribute(positions,3));g.setIndex(indices);geo.push(g);
  const m=new T.MeshBasicMaterial({color:c,toneMapped:false,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide});
  own.push(m);const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=2;
  root.add(o);return o;
 });
 const b=new T.Object3D();
 let state={active:false,quiet:false,elapsed:0},loaded=false,dead=false,meshModel=null,local={index:0,pending:null};
 const ready=import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL(MODEL,import.meta.url).href)).then(gltf=>{
  if(dead){gltf.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});return;}
  meshModel=gltf.scene;meshModel.scale.set(1.29,1.10,1.12);meshModel.position.y=-.563;meshModel.name='CONVERGENCE / corps Blender 4.3';
  meshModel.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=!compact;}});
  origin.add(meshModel);fallback.visible=false;loaded=true;
 }).catch(()=>{});
 function setFarewell(next){state=next||{active:false,quiet:false,elapsed:0};}
 function setRelays(index,pending){local={index,pending};}
 function update(time,dt){
  const t=state.elapsed||0,brightness=state.quiet?0:state.active?1-smooth(36.8,41.4,t):1;
  label(state.quiet||state.active&&t>39.4?'off':state.active?'live':'standby');
  center.material.emissiveIntensity=(.65+smooth(27,36.4,t)*1.15)*brightness;
  for(const l of accentLights)l.intensity=state.active?24*brightness:11*brightness;
  center.rotation.y+=dt*(.31+.25*smooth(27,35,t))*brightness;
  center.rotation.z=.14*Math.sin(time*.7)*brightness;
  activeMesh.visible=brightness>.018;
  flaskMat.opacity=.11+.06*brightness;
  for(const [i,r] of spinBands.entries()){
   r.scale.set(1.175+Math.sin(time*1.12+i)*.022*brightness,1.065+Math.sin(time*1.12+i)*.023*brightness,1);
   rails[i].emissiveIntensity=(.66+.17*Math.sin(time*1.21+i))*brightness;
  }
  for(const [i,r] of relays.entries()){
   const done=i<local.index,on=done||r.id===local.pending;
   r.arm.rotation.x=on?.84:-.43;
   r.lampMat.emissiveIntensity=done?1.31:on?.70+.18*Math.sin(time*1.42):.08;
  }
  guides.visible=!!state.active&&t<38.8;
  if(state.active)mountSpheres();
  poseActors(t,dt);
  for(const [i,s] of bySide.entries()){
   const p=farewellPose(t,s),unit=models?.[i],walk=t<38.6&&state.active;
   if(palms[i]&&t<36.7){
    const commit=smooth(0,9.3,t)*(1-smooth(26.7,36.7,t)),normal=farewellPose(20,s);
    for(let j=0;j<3;j++)p[j]+=(palms[i][j]-normal[j])*commit;
   }
   if(unit){
    unit.rig.visible=walk;unit.rig.position.fromArray(p);unit.rig.rotation.set(.08,Math.atan2(-s,.9),.01*s);
    unit.rig.scale.setScalar(.98*(1-smooth(36.5,38.7,t)*.86));
    if(walk)unit.model.update(Math.min(.05,Math.max(0,dt)),{pulse:.29+.37*smooth(24,36,t)});
   }
   const ribbon=ribbons[i];
   ribbon.visible=state.active&&t>27&&t<40;ribbon.material.opacity=.36*smooth(27,30.5,t)*(1-smooth(37.4,40,t));
   if(ribbon.visible){
    const ps=ribbon.geometry.getAttribute('position');
    for(let j=0;j<=ribbonSegs;j++){
     const v=j/ribbonSegs,t1=26.7+11.5*v,p1=farewellPose(t1,s);
     const visible=1-smooth(.10,.99,v)*.62,jitter=Math.sin(t*.55+v*12+i*2.7)*.095;
     for(let k=0;k<2;k++){
      const sign=k===0?-1:1;
      ps.setXYZ(j*2+k,p1[0]+jitter+sign*.044*visible,p1[1]+Math.sin(t*.47+v*10)*.065*visible,p1[2]+sign*.017);
     }
    }
    ps.needsUpdate=true;
   }
   const spark=sparks[i];
   spark.visible=state.active&&t>27&&t<41;spark.material.opacity=.86*(1-smooth(38,41,t));
   if(!spark.visible)continue;
   for(let j=0;j<spark.count;j++){
    const delay=(j*31%spark.count)/spark.count*.42,k=percent(smooth(26.9,38.2,t)-delay),a=j*2.399+time*.22;
    const conduit=farewellPose(26.7+k*11.7,s),r=.037+.26*k+.10*Math.sin(j*.47)**2;
    b.position.set(conduit[0]+Math.cos(a)*r,conduit[1]+Math.sin(a)*r*.57,conduit[2]+Math.cos(a*.81)*r);
    const sc=.40+(.5+.5*Math.sin(j*1.09+time*2))*.93;b.scale.setScalar(sc);b.rotation.set(a*.06,a*.27,j*.11);b.updateMatrix();spark.setMatrixAt(j,b.matrix);
   }
   spark.instanceMatrix.needsUpdate=true;
  }
 }
 return{root,ready,setFarewell,setRelays,mountHands,setActors,prepareActors:mountSpheres,update,stats:()=>({loaded,active:state.active,quiet:state.quiet,phase:state.phase??null,spheres:models?.filter(x=>x.rig.visible&&guides.visible).length||0,relays:local.index,actors:state.active?actors.filter(Boolean).length:0,staticDraws:staticMesh.meshes.length+quietKit.meshes.length}),dispose(){
  dead=true;texture.dispose();root.removeFromParent();models?.forEach(x=>x.model.dispose());restoreActors();for(const a of actors)for(const h of a.gloves){if(h){h.removeFromParent();h.userData.dispose?.();}}
  for(const o of sparks)o.dispose();for(const g of geo)g.dispose();for(const m of own)m.dispose();
  meshModel?.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});
 }};
}
