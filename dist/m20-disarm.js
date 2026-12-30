import {aTete,chargerTete} from './hero-head.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {solveChain} from './hero-posing.js';
import {createGlove,GRIP} from './hands.js';
const smooth=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
export const DISARM_CUT=3.38;
export function disarmWalk(t,i=0){
 const start=-.22+i*.072,end=3.18+i*.068,rise=.45,brake=.55,span=end-start;
 const q=Math.max(0,Math.min(span,t-start)),v=2.95/(span-.5*(rise+brake));
 const startU=Math.min(1,q/rise),endU=Math.max(0,(q-span+brake)/brake);
 const distance=v*(q-rise*(startU-startU**3+.5*startU**4)-brake*(endU**3-.5*endU**4));
 const speed=v*(startU*startU*(3-2*startU)-endU*endU*(3-2*endU));
 return {z:1.27-distance+i*.034,speed,moving:speed>.032,shot:t<DISARM_CUT?'boots':'horizon'};
}
export function disarmAt(t,i=0){
 const x=t-i*.26,h=t-i*.13,release=2.40,drop=.49;
 return {throw:smooth(1.61,release,x),air:Math.max(0,x-release),released:x>=release,landed:x>=release+drop,
  recoil:smooth(release,release+.14,x)*(1-smooth(release+.16,3.04,x)),
  reach:smooth(3.38,4.35,h),grip:smooth(4.14,4.37,h),lift:smooth(4.47,5.08,h),carry:smooth(5.06,5.75,h),off:h>=4.47,
  releaseHelmet:smooth(5.70,5.90,h),grounded:h>=6.09,settle:smooth(6.09,6.27,h)};
}
const mouthShapeCache=new WeakMap();
export function epilogueSpeech(t,line,id){
 const blink=Math.max(0,1-Math.abs(((t+(id==='lylu'?1.61:.65))%4.73)-2.5)/.105);
 if(!line||line.who.toLowerCase()!==id||t<line.at||t>=line.to)return {jawOpen:0,mouthPucker:0,mouthStretch:0,eyeBlinkLeft:blink,eyeBlinkRight:blink};
 let sounds=mouthShapeCache.get(line);
 if(!sounds){
  sounds=[...line.text.toLowerCase().matchAll(/[aeiouyàâäéèêëïîôöùûüœ]+|[.,?!]/g)].map(([a])=>/[.,?!]/.test(a)?'pause':/[oôöuùûüœ]/.test(a)?'round':/[éiêieyï]/.test(a)?'wide':'open');
  mouthShapeCache.set(line,sounds);
 }
 const span=Math.max(.15,line.to-line.at-.42),x=(t-line.at-.10)/span*sounds.length,group=sounds[Math.floor(x)];
 const voice=smooth(.08,.42,t-line.at)*(1-smooth(line.to-line.at-.51,line.to-line.at,t-line.at));
 const wave=group&&group!=='pause'?voice*Math.sin(Math.PI*(x%1))**1.22:0;
 return {jawOpen:wave*(group==='open'?.47:.25),mouthPucker:group==='round'?.40*wave:0,mouthStretch:group==='wide'?.40*wave:0,eyeBlinkLeft:blink,eyeBlinkRight:blink};
}
function disposeObject(root){
 const geometries=new Set(),mats=new Set(),maps=new Set();
 root?.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){
  mats.add(m);for(const val of Object.values(m))if(val?.isTexture)maps.add(val);
 }}});
 root?.removeFromParent();for(const g of geometries)g.dispose();for(const m of mats)m.dispose();for(const t of maps)t.dispose();
}
// Props use the approved in-game meshes. Only the bare head was cropped
// from the existing civilian model; no second body or animation rig is loaded.
export async function makeDisarm(T,scene,hero,index){
 const {model:m,character,kit}=hero,id=character.id,head=m.actor.bone('Head');
 const modern=m.shadowUnit.helmet,armour=m.shadowUnit.armour,outfits=m.shadowUnit.outfits;
 await modern.ready;
 modern.setPonytail(false);
 const faceUrl=new URL('./assets/m20-epilogue/'+id+(id==='lylu'?'-epilogue-speech-v2.glb.gz':'-epilogue-speech.glb.gz'),import.meta.url);
 const fallback=()=>Promise.all([import('./vendor/s19-gltf-loader.js?v=20261124b'),fetchPinkBinary(faceUrl,{
  expectedBytes:id==='lylu'?2887248:2250932,valid:data=>data[0]===103&&data[1]===108&&data[2]===84&&data[3]===70
 })]).then(([{GLTFLoader},data])=>new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),new URL('./',faceUrl).href)).then(g=>g.scene).catch(()=>null);
 const ancienne=()=>id==='ghju'?import('./ghju-portrait.js').then(m=>m.portrait(T)).catch(fallback):fallback();
 const bare=aTete(id)?await chargerTete(id).catch(ancienne):await ancienne();
 const attached=new T.Group(),faceMorphs=[];
 if(bare){
  const inv=new T.Matrix4().fromArray(m.actor.data.bones[m.actor.bones.indexOf(head)].inverse);
  inv.decompose(new T.Vector3(),attached.quaternion,new T.Vector3());
  bare.rotation.y=Math.PI;attached.add(bare);head.add(attached);attached.visible=false;
  bare.traverse(o=>{if(o.isMesh&&o.morphTargetDictionary)faceMorphs.push(o);});
 }
 const source=modern.replacesShadowHelmet?modern.anchor.children[0]:armour.helmet;
 const shell=new T.Group();shell.name='Épilogue / casque '+id;scene.add(shell);shell.visible=false;
 for(const o of source.children)if(o!==modern.face&&o!==modern.ponytail){
  const c=o.clone(true);c.visible=true;shell.add(c);
 }
 const gloves=m.arms.map((arm,i)=>{const g=createGlove(kit.gloves,{sleeve:false,mirror:i===0});m.root.add(g);g.visible=false;return g;});
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q=()=>new T.Quaternion(),fallbackFloor=.076;
 const baseHands=[v(),v()],baseHandRot=[q(),q()],restHands=[v(),v()];
 let off=false,helmetCenter=null,groundY=null,maxContact=0,contactCount=0,gripRadius=null;
 const restQ=q().setFromEuler(new T.Euler(.08,index?.59:-.51,index?.33:-.26));
 const liftDelta=v(),heldPosition=v(),restPosition=v(),gripTarget=v(),gripOffset=v(),baseRotation=q();
 const clearance=v(),startWorld=v(),helmetIdle=q(),carryWorld=v();
 let helmetAnchor=false;
 const helmetBox=new T.Box3();
 const s=index?1:-1,dual=m.weapon===7,sourceWeapon=m.gun.userData.weaponModels[m.weapon];
 const carriers=dual?['DUO right','DUO left'].map(label=>sourceWeapon.getObjectByName(label)):[m.gun];
 const props=carriers.map((carrier,j)=>{
  const root=new T.Group(),mesh=m.gun.userData.createWorkshopDisplay?.(dual?0:m.weapon);
  root.name='Épilogue / arme jetée '+id+' / '+j;scene.add(root);if(mesh)root.add(mesh);root.visible=false;
  const land=v(s*(dual?.86-.31*j:1.03),fallbackFloor+.09,0),rest=q().setFromEuler(new T.Euler(0,s*(dual?.97+.53*j:1.18),Math.PI*.50));
  return {root,carrier:carrier||m.gun,j,mesh,land,rest,from:v(),rot:q(),size:v(),released:false,ready:false};
 });
 const axes=new T.Matrix4(),reflect=new T.Matrix4().makeScale(-1,1,1),armToGlove=new T.Matrix4();
 function driveHand(i,target,pole,weight,roll=0,relax=.88,direct=false,contact=0){
  const a=m.arms[i],g=gloves[i];
  const aim=direct?target:baseHands[i].clone().lerp(target,weight);
  const {wrist,elbow}=solveChain(a.upper,a.fore,a.hand,aim,pole);
  const original=baseHandRot[i],forearm=wrist.clone().sub(elbow).normalize();
  const wristDelta=q().setFromAxisAngle(v(0,0,1),direct?roll*.24:roll);
  a.hand.quaternion.copy(a.hand.parent.getWorldQuaternion(q()).invert().multiply(original.clone().slerp(original.clone().multiply(wristDelta),weight)));
  a.hand.updateWorldMatrix(true,false);
  g.userData.animate({relax,wrap:direct},.02);
  const rootInv=m.root.getWorldQuaternion(q()).invert(),nativeInv=g.userData.rlh.quaternion.clone().invert();
  if(direct){
   // Fingers follow the forearm at rest and curl onto the shell as the palm meets it.
   // The mirrored glove has its reflection outside the native anatomical frame.
   const fingers=forearm.lerp(v(0,.88,-.47).normalize(),.54*contact).normalize();
   const side=i===0?-1:1;
   const outer=v(-side*contact,-.24*contact,-side*(1-contact)),knuckles=outer.addScaledVector(fingers,-outer.dot(fingers)).normalize();
   if(knuckles.lengthSq()<.1)knuckles.set(0,1,0);
   const cross=fingers.clone().cross(knuckles).normalize();
   axes.makeBasis(cross,fingers,knuckles);
   armToGlove.makeRotationFromQuaternion(nativeInv);
   if(i===0)axes.multiply(reflect).multiply(armToGlove).multiply(reflect);
   else axes.multiply(armToGlove);
   g.quaternion.copy(rootInv.multiply(q().setFromRotationMatrix(axes)));
  }else{
   g.quaternion.copy(rootInv.multiply(a.hand.getWorldQuaternion(q())).multiply(nativeInv));
  }
  const point=m.root.worldToLocal(a.hand.getWorldPosition(v()));
  point.sub(v(...GRIP.wrist).multiply(g.scale).applyQuaternion(g.quaternion));
  g.userData.setBasePosition(point.toArray());g.visible=true;
 }
 function tickFace(t,dialogue){
  if(off&&faceMorphs.length){const shapes=epilogueSpeech(t,dialogue,id);for(const mesh of faceMorphs)for(const [key,value] of Object.entries(shapes)){const i=mesh.morphTargetDictionary[key];if(i!==undefined)mesh.morphTargetInfluences[i]=value;}}
 }
 function tick(t,dialogue){
  const a=disarmAt(t,index),root=m.root;
  root.updateMatrixWorld(true);
  for(let i=0;i<2;i++){baseHands[i].copy(m.arms[i].hand.getWorldPosition(v()));baseHandRot[i].copy(m.arms[i].hand.getWorldQuaternion(q()));}
  const unmask=a.off&&!!bare;
  if(off!==unmask){off=unmask;outfits.setHelmetOverride(()=>off||modern.replacesShadowHelmet);outfits.refreshHelmet();}
  modern.anchor.visible=!off&&modern.replacesShadowHelmet;
  if(attached.parent)attached.visible=off;
  tickFace(t,dialogue);
  shell.visible=off&&root.visible;
  const local=(x,y,z)=>root.localToWorld(v(x,y,z));
  const shoulderPole=i=>local(i?.59:-.59,1.30,.16);
  m.gun.visible=!a.released;
  if(m.freeHand)m.freeHand.visible=false;
  for(const p of props)p.root.visible=a.released&&!!p.mesh&&root.visible;
  for(const g of gloves)g.visible=false;
  if(!a.released&&a.throw>0){
   // Move the entire held rig as a unit, then solve both wrists back onto the real grips.
   m.gun.position.set(.13*a.throw,.105*a.throw,.16*a.throw*s);
   m.gun.rotation.z=-.60*a.throw;
   m.gun.updateWorldMatrix(true,true);
   const main=m.gun.userData.hand;
   solveChain(m.arms[1].upper,m.arms[1].fore,m.arms[1].hand,main.localToWorld(v(...GRIP.wrist)),shoulderPole(1));
   if(m.gun.userData.support.visible)solveChain(m.arms[0].upper,m.arms[0].fore,m.arms[0].hand,m.gun.userData.support.localToWorld(v(...GRIP.wrist)),shoulderPole(0));
   for(const p of props){p.carrier.updateWorldMatrix(true,false);p.carrier.matrixWorld.decompose(p.from,p.rot,p.size);p.ready=true;}
  }
  if(a.released){
   for(const p of props){
    if(!p.mesh)continue;
    if(!p.ready){p.carrier.updateWorldMatrix(true,false);p.carrier.matrixWorld.decompose(p.from,p.rot,p.size);p.ready=true;}
    if(!p.released){
     p.land.z=p.from.z+(dual?.31:.46)-p.j*.23;
     p.root.position.copy(p.land);p.root.quaternion.copy(p.rest);p.root.scale.copy(p.size);p.root.updateMatrixWorld(true);
     const box=new T.Box3().setFromObject(p.root);if(!box.isEmpty())p.land.y+=fallbackFloor-box.min.y;p.released=true;
    }
    const u=Math.min(1,a.air/.49),bounce=a.landed?Math.max(0,1-(a.air-.49)/.20):0;
    p.root.position.copy(p.from).lerp(p.land,u);
    p.root.position.y=p.from.y+(p.land.y-p.from.y)*u*u+.13*Math.sin(Math.PI*u)+.036*Math.sin(Math.PI*bounce);
    p.root.quaternion.copy(p.rot).slerp(p.rest,smooth(0,1,u));p.root.scale.copy(p.size);
   }
   if(a.recoil>.02)driveHand(1,local(.39,1.14,-.38),shoulderPole(1),a.recoil,.72);
  }
  if(a.released){
   const x=t-index*.13,reach=a.reach,clear=a.lift,lower=a.carry;
   const lookDip=smooth(3.64,4.15,x)*(1-smooth(4.56,5.21,x));
   head.rotateX(-.072*lookDip);
   head.updateWorldMatrix(true,true);
   source.updateWorldMatrix(true,false);
   source.matrixWorld.decompose(shell.position,shell.quaternion,shell.scale);
   if(a.off&&!helmetAnchor){
    helmetAnchor=true;startWorld.copy(shell.position);helmetIdle.copy(shell.quaternion);
   }
   if(helmetAnchor){
    // Lift just far enough to clear the crown, then sweep forwards, and use
    // both hands to bring the shell down to upper chest level.
    const lift=smooth(4.47,4.89,x),forward=smooth(4.56,5.12,x);
    clearance.copy(startWorld).add(liftDelta.set(s*.008*lift,.222*lift,-.154*forward));
    carryWorld.copy(local(s*.135,1.28,-.249));
    heldPosition.copy(clearance).lerp(carryWorld,smooth(5.12,5.42,x));
    carryWorld.copy(local(s*.348,1.02,-.150));
    shell.position.copy(heldPosition).lerp(carryWorld,smooth(5.36,5.76,x));
    baseRotation.copy(helmetIdle).multiply(q().setFromEuler(new T.Euler(.25*forward,0,-s*.27*lower)));
    shell.quaternion.copy(baseRotation);
   }
   restPosition.copy(local(s*.38,0,.19));
   if(a.grounded||a.releaseHelmet>0){
    if(groundY===null){
     const priorPos=shell.position.clone(),priorQ=shell.quaternion.clone();
     shell.position.set(restPosition.x,0,restPosition.z);shell.quaternion.copy(restQ);shell.updateMatrixWorld(true);
     helmetBox.setFromObject(shell);
     groundY=helmetBox.isEmpty()?fallbackFloor+.14:fallbackFloor-helmetBox.min.y;
     shell.position.copy(priorPos);shell.quaternion.copy(priorQ);
    }
    const u=smooth(5.79,6.09,x),fall=u*u;
    restPosition.y=groundY;
    shell.position.x+=(restPosition.x-shell.position.x)*u;
    shell.position.z+=(restPosition.z-shell.position.z)*u;
    shell.position.y+=(restPosition.y-shell.position.y)*fall+.016*Math.sin(Math.PI*a.settle);
    shell.quaternion.slerp(restQ,u);
   }
   if(a.reach>.4&&gripRadius===null){
    shell.updateMatrixWorld(true);
    helmetBox.setFromObject(shell);
    const scale=shell.scale;
    gripRadius=Math.min(.181,Math.max(.127,(helmetBox.max.x-helmetBox.min.x)/(2*Math.max(.1,scale.x))*.89));
   }
   const socketY=source===armour.helmet?.01:.057;
   maxContact=0;contactCount=0;
   for(let i=0;i<2;i++){
    const d=i?1:-1,release=i===index?smooth(5.69,5.95,x):smooth(5.39,5.66,x);
    const contact=reach*(1-release),active=smooth(2.84,3.33,x)*(1-smooth(6.34,6.69,x));
    if(active<.001)continue;
    restHands[i].copy(local(d*.294,1.005,-.065));
    gripOffset.set(d*((gripRadius||.145)-.009),socketY-.016,-.025).multiply(shell.scale).applyQuaternion(shell.quaternion);
    gripTarget.copy(shell.position).add(gripOffset);
    // Arc out from the body before raising the wrists; no diagonal crossing.
    const approach=Math.sin(Math.PI*reach)*(1-release);
    gripTarget.lerp(restHands[i],1-contact);
    gripTarget.add(clearance.set(d*.035*approach,0,-.055*approach));
    const pole=local(d*(.41+.047*contact),1.23+.13*contact,-.20-.06*contact);
    driveHand(i,gripTarget,pole,active,0,.78-.52*a.grip*(1-release),true,contact);
    if(contact>.99&&active>.99){maxContact=Math.max(maxContact,gripTarget.distanceTo(m.arms[i].hand.getWorldPosition(v())));contactCount++;}
   }
  }
  m.actor.skeleton.update();
  return a;
 }
 return {tick,tickFace,get helmetGrounded(){return shell.visible&&groundY!==null&&Math.abs(shell.position.y-groundY)<.018;},
 get helmetContact(){return {wrists:contactCount,error:maxContact};},
 helmetInsert(){
  if(!shell.visible)return null;
  shell.updateMatrixWorld(true);
  if(!helmetCenter){
   const b=new T.Box3().setFromObject(shell);
   helmetCenter=b.isEmpty()?v():shell.worldToLocal(b.getCenter(v()));
  }
  return shell.localToWorld(helmetCenter.clone());
 },touchShoulder(target,weight){const aim=restHands[1].clone().lerp(target,weight);driveHand(1,aim,m.root.localToWorld(v(.38,1.09,-.10)),1,-.15,.72,true,.33*weight);},weaponInsert(){
  const p=props[0];
  return p?.root.visible?{x:p.land.x,z:p.land.z,y:p.root.position.y}:null;
 },hide(){shell.visible=false;for(const p of props)p.root.visible=false;},dispose(){for(const g of gloves){g.removeFromParent();g.userData.dispose?.();}attached.removeFromParent();disposeObject(bare);shell.removeFromParent();for(const p of props)p.root.removeFromParent();},get hasFace(){return !!bare;}};
}
