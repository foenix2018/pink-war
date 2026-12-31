import {createHeroMantlePose} from './hero-mantle-pose.js?v=nox-1';
import {createHeroMotionActor,ALLONGE_COU} from './hero-motion-actor.js';
import {naturalHeroClips} from './hero-motion.js';
import * as T from './vendor/three.webgpu.min.js';
import {decompressSync} from './vendor/fflate.module.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {solveChain,fitFreeGlove,settleSixHand} from './hero-posing.js';
export {solveChain,poseUnarmedForInspection} from './hero-posing.js';
import {createGlove,GRIP} from './hands.js';
import {WEAPON_FRAME} from './weapons.js';
import {createAegisArmor} from './aegis-v3.js';
import {heroGaitReference} from './hero-locomotion.js';
import {heroMeleeSample} from './hero-melee-pose.js';
import {HERO_MELEE_MOTION} from './hero-melee-motion-data.js';
import {createHeroFreefallPose} from './hero-freefall-pose.js';
import {createHeroComboPose} from './hero-combo-pose.js';
import {createHeroBodyMotion} from './hero-body-motion.js';
import {createJetpackFX} from './jetpack-fx.js?v=ajustement-229';

let cached,binaryRig=null,legacyGzip=null;
const binaryRigURL=new URL('./assets/heroes/rlh-firefighter-rig.pwgz',import.meta.url);
// Dans sa propre fonction : attendu au niveau du module, le fichier (17 Mo) restait en mémoire toute la partie.
async function lireRig(){
 try{binaryRig=await fetchPinkBinary(binaryRigURL.href,{expectedBytes:16806454,valid:b=>b[0]===123});}catch{ /* Older deployments and offline clients retain the original bundle. */ }
}
if(binaryRigURL.protocol==='http:'||binaryRigURL.protocol==='https:')await lireRig();
if(!binaryRig)legacyGzip=(await import('./rlh-firefighter-data.js')).RLH_FIREFIGHTER_GZIP;
const kits=new WeakMap(),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function bytes(text){return Uint8Array.from(atob(text),c=>c.charCodeAt(0));}
function array(text,Type){const b=bytes(text);return new Type(b.buffer);}
export function rlhFirefighterData(){
  if(cached)return cached;
  const data=JSON.parse(new TextDecoder().decode(binaryRig??decompressSync(bytes(legacyGzip))));
  binaryRig=null;legacyGzip=null;
  for(const part of data.parts){
    const g=new T.BufferGeometry();
    for(const [key,size] of [['position',3],['normal',3],['uv',2],['color',3],['skinWeight',4]]){g.setAttribute(key,new T.BufferAttribute(array(part[key],Float32Array),size));delete part[key];}
    // Float indices keep shared rigs compatible with WebGL after WebGPU has
    // rendered them: WebGPU otherwise promotes Uint16 to Uint32 in-place.
    g.setAttribute('skinIndex',new T.Float32BufferAttribute(array(part.skinIndex,Uint16Array),4));g.setIndex(new T.BufferAttribute(array(part.index,Uint32Array),1));delete part.skinIndex;delete part.index;
    g.computeBoundingBox();g.computeBoundingSphere();part.geometry=g;
  }
  for(const clip of data.clips){clip.tracks=clip.tracks.map(t=>new (t.type==='vector'?T.VectorKeyframeTrack:T.QuaternionKeyframeTrack)(t.name,array(t.times,Float32Array),array(t.values,Float32Array)));clip.animation=new T.AnimationClip(clip.name,clip.duration,clip.tracks);}
  cached=data;return data;
}
export function syncRLHFirefighterMaterials(kit){
  const m=kits.get(kit);if(!m)return;
  const base=kit.materials;
  m.helmet.color.copy(base.rose.color);m.band.color.copy(base.suit.color);
  m.fabric.color.copy(base.suit.color).lerp(base.rose.color,.045);
  m.visor.color.copy(base.visor.color);m.visor.emissive.copy(base.rose.color).multiplyScalar(.012);
  m.reflect.color.copy(base.suit.color);m.stitch.color.copy(base.pearl.color);
}
function materials(kit){
  if(kits.has(kit))return kits.get(kit);
  const surface=kit.materials.steel.envMap,solid=p=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...p});
  const m={fabric:solid({roughness:.93,bumpMap:kit.materials.suit.bumpMap,bumpScale:.00035}),band:solid({roughness:.91,bumpMap:kit.materials.suit.bumpMap,bumpScale:.00035}),reflect:solid({roughness:.93,metalness:0,bumpMap:kit.materials.suit.bumpMap,bumpScale:.00035}),rubber:solid({color:0x22282f,roughness:.9}),detail:solid({color:0xffffff,roughness:.72}),leather:solid({color:0x242a30,roughness:.67}),stitch:solid({roughness:.85}),metal:solid({color:0x9aa6b3,roughness:.32,metalness:.85,envMap:surface,envMapIntensity:.4}),pearl:solid({color:0xbcc6cd,roughness:.45}),helmet:new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.26,metalness:.2,clearcoat:.65,clearcoatRoughness:.3,envMap:surface,envMapIntensity:.45}),visor:new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,color:0x101827,roughness:.17,metalness:.6,clearcoat:.65,emissive:0x000000,envMap:surface,envMapIntensity:.4})};
  kits.set(kit,m);syncRLHFirefighterMaterials(kit);return m;
}
const militaryGeometries=new WeakMap();
function militaryGeometry(part){
  if(militaryGeometries.has(part))return militaryGeometries.get(part);
  const source=part.geometry,p=source.attributes.position,index=source.index,indices=[];
  let removed=0;
  for(let t=0;t<index.count;t+=3){
    const ids=[index.getX(t),index.getX(t+1),index.getX(t+2)];
    // Only the external breathing cylinder/harness is removed. The original
    // jacket is entirely in front of z=.184, and the helmet ends at z=.148.
    const pack=ids.every(i=>p.getZ(i)>.185&&p.getY(i)>1.04&&p.getY(i)<1.72&&Math.abs(p.getX(i))<.24);
    if(pack){removed++;continue;}indices.push(...ids);
  }
  const geometry=removed?source.clone():source;
  if(removed){geometry.setIndex(indices);geometry.userData.removedRescuePackTriangles=removed;}
  militaryGeometries.set(part,geometry);return geometry;
}
export function createRLHFirefighterActor(kit,{includeGloves=true,military=false,cou=0}={}){
  const original=rlhFirefighterData(),data=military?{...original,clips:naturalHeroClips(original)}:original,api=createHeroMotionActor(data,{label:'RLH pompier complet',cou,legacyIdle:military?original.clips.find(c=>c.name==='idle').animation:null}),{root,bones}=api;
  const skeleton=new T.Skeleton(bones,data.bones.map(b=>new T.Matrix4().fromArray(b.inverse))),m=materials(kit),parts=[];
  for(const part of data.parts){const mesh=new T.SkinnedMesh(military?militaryGeometry(part):part.geometry,m[part.key]);mesh.name='RLH '+part.key;root.add(mesh);mesh.bind(skeleton,new T.Matrix4());mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.boundingBox=new T.Box3(new T.Vector3(-1,-.2,-1),new T.Vector3(1,2.35,1));mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.8);parts.push(mesh);}
  const {bone}=api;
  const gloves=includeGloves?[createGlove(kit.gloves,{mirror:true,sleeve:false}),createGlove(kit.gloves,{sleeve:false})]:[];
  for(const g of gloves)root.add(g);
  function attachGloves(){root.updateMatrixWorld(true);for(let i=0;i<gloves.length;i++){const b=bone((i===0?'Left':'Right')+'Hand'),g=gloves[i],p=root.worldToLocal(b.getWorldPosition(new T.Vector3()));g.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()).invert().multiply(b.getWorldQuaternion(new T.Quaternion())).multiply(g.userData.rlh.quaternion.clone().invert()));g.userData.setBasePosition(p.sub(new T.Vector3(...GRIP.wrist).multiply(g.scale).applyQuaternion(g.quaternion)).toArray());}}
  const animate=api.animateNative.bind(api),dispose=api.dispose.bind(api);
  Object.assign(api,{skeleton,parts,gloves});
  api.animateNative=(...args)=>{animate(...args);const dt=args[1]??.016;for(const g of gloves)g.userData.animate({relax:.65},dt);attachGloves();};
  api.dispose=()=>{dispose();skeleton.dispose();for(const g of gloves)g.userData.dispose();};
  attachGloves();
  return api;
}

// Pose a real Mixamo chain. The child's rest offset defines its anatomical axis;
// no scaled or stretched arm/leg geometry is used to meet a target.
// Le squelette d'origine n'a que 6 cm entre la base du cou et la tête : le menton (et le casque de la tenue 6) reposait sur le
// plastron. Allonge jusqu'à la longueur d'un cou réel (≈ 10 cm), en mètres du squelette.
export {ALLONGE_COU};
export function createRLHSoldier(kit,createGun,profile){
  const allonge=profile?.masculine?ALLONGE_COU.lylu:ALLONGE_COU.ghju;   // l'échelle du corps reste celle d'avant l'allonge
  const actor=createRLHFirefighterActor(kit,{includeGloves:false,military:true,cou:allonge}),{root,bone,data}=actor,targetHeight=profile?.masculine?1.8:1.7;
  // Retain the source rig/clips intact for native animation and foot samples;
  // render the new fitted soldier instead of the former rescue clothing.
  for(const part of actor.parts)part.removeFromParent();
  root.name=profile?.name||'GHJU';for(const glove of actor.gloves)glove.removeFromParent();
  const hips=bone('Hips'),spine=bone('Spine'),body=bone('Spine2'),headBone=bone('Head'),head=new T.Group();head.name='ClosedHelmet';headBone.add(head);
  root.updateMatrixWorld(true);head.position.copy(headBone.worldToLocal(new T.Vector3(0,1.751,.018)));
  const legs=['LeftUpLeg','RightUpLeg'].map(bone),knees=['LeftLeg','RightLeg'].map(bone),feet=['LeftFoot','RightFoot'].map(bone);
  const mount=new T.Group(),gun=createGun({sleeve:false}),rest=createGlove(kit.gloves,{mirror:true,sleeve:false});rest.name='Free RLH hand';root.add(mount,rest);mount.add(gun);gun.scale.setScalar(.88);
  const arms=['Left','Right'].map(side=>({side,shoulder:bone(side+'Arm'),upper:bone(side+'Arm'),fore:bone(side+'ForeArm'),hand:bone(side+'Hand'),elbow:new T.Vector3(),wrist:new T.Vector3()}));
  const armor=createAegisArmor(actor,kit,profile);
  const chestRest=body.getWorldPosition(new T.Vector3());
  const climbPose=createHeroMantlePose(actor);
  let rightClimb=null,rightClimbStage=null,freefall=null,slung=false;
  // Same native, articulated glove as the armed rig. Allocate lazily only
  // when both hands are detached from the weapon, and follow the current suit
  // even when installOutfitStages replaces the underlying level setter.
  function bothHands(dt,pose={relax:.65},plants=[0,0],correctFreeRoll=true){
    if(!rightClimb){rightClimb=createGlove(kit.gloves,{sleeve:false});rightClimb.name='Main droite en appui';root.add(rightClimb);}
    const stage=api.equipmentLevel;
    if(rightClimbStage!==stage){rightClimb.userData.setLevel(stage);rightClimbStage=stage;}
    fitFreeGlove(rest.userData.rlh);fitFreeGlove(rightClimb.userData.rlh);
    rest.visible=rightClimb.visible=true;
    if(correctFreeRoll&&pose.relax===.65){
      settleSixHand(rest.userData.rig,dt);settleSixHand(rightClimb.userData.rig,dt);
    }else{
      rest.userData.animate(pose,dt);rightClimb.userData.animate(pose,dt);
    }
    fitClimbGlove(rest,arms[0].hand,plants[0],false,correctFreeRoll);fitClimbGlove(rightClimb,arms[1].hand,plants[1],correctFreeRoll,correctFreeRoll);
  }
  // Chute libre (flight.fall) : poses entières par-dessus l'animation de base, arme sanglée sur la poitrine, mains nues ouvertes.
  const slingQ=new T.Quaternion().setFromEuler(new T.Euler(-1.45,0,.42)),slingP=new T.Vector3();
  function poseFreefall(fall,dt){
    freefall??=createHeroFreefallPose({root,actor,hips});
    // Before the cinematic lift, keep the genuine planted standing legs.
    // Blend the suspended posture only as the aircraft raises the heroes.
    if(fall.gripTargets&&Number.isFinite(fall.suspensionBlend)){
      if(fall.suspensionBlend>0)freefall.poser({...fall,w:fall.w*fall.suspensionBlend});
      else freefall.etat.w=0;
    }else if(!freefall.poser(fall))return;
    const w=fall.w,open=w>.45;root.updateMatrixWorld(true);
    slingP.copy(root.worldToLocal(body.getWorldPosition(new T.Vector3()))).add(new T.Vector3(.10,.02,-.17));mount.position.lerp(slingP,w);mount.quaternion.identity().slerp(slingQ,w);
    if(!open)return;
    slung=true;gun.userData.hand.visible=gun.userData.support.visible=false;
    // Film-only Goéland contact: reuse the native wrist IK and the real
    // articulated gloves. No change to the original drop when no targets exist.
    const contacts=fall.gripTargets?.map(v=>new T.Vector3().fromArray(v));
    if(contacts?.length===2&&contacts.every(v=>v.toArray().every(Number.isFinite))){
      const w=clamp(fall.gripMix??1);
      for(let i=0;i<2;i++){
        const a=arms[i],goal=a.hand.getWorldPosition(new T.Vector3()).lerp(contacts[i],w);
        solveChain(a.upper,a.fore,a.hand,goal,root.localToWorld(new T.Vector3(i===0?-.60:.60,1.02,.08)));
      }
      bothHands(dt,{wrap:true,prise:[.92,.93,.95,.94,.85,.85]},[0,0],false);
    }else bothHands(dt,{relax:.8},[0,0],false);
  }
  // Combo vu de l'extérieur : corps entier, arme sanglée en travers de la poitrine, poings nus fermés.
  let combo=null;const POING={wrap:true,prise:[.95,.95,.95,.93,.8,.9]};
  function poseCombo(blow,dt){
    combo??=createHeroComboPose({root,actor,hips});const w=combo.poser(blow,dt);if(!w)return false;
    slingP.copy(root.worldToLocal(body.getWorldPosition(new T.Vector3()))).add(new T.Vector3(.08,-.06,-.16));mount.position.lerp(slingP,w);mount.quaternion.identity().slerp(slingQ,w);
    if(w<=.45)return true;
    if(WEAPON_FRAME[weapon].dual)mount.visible=false; // les deux pistolets passent à la ceinture
    slung=true;gun.userData.hand.visible=gun.userData.support.visible=false;
    bothHands(dt*3,POING);return true;
  }
  const climbPalmAxis=new T.Vector3(0,1,0),openGloveQ=new T.Quaternion(),rootQ=new T.Quaternion(),axisQ=new T.Quaternion();
  const climbSmooth=k=>{k=clamp(k);return k*k*(3-2*k);};
  function solveClimbHands(climb){
    const t=climb.progress;
    const contacts=climb.hands?.map(v=>new T.Vector3().fromArray(v));
    if(!contacts?.every(v=>v.toArray().every(Number.isFinite)))return [0,0];
    const weights=[climbSmooth((t-.1)/.15)*(1-climbSmooth((t-.64)/.2)),climbSmooth((t-.16)/.14)*(1-climbSmooth((t-.60)/.2))];
    root.updateMatrixWorld(true);
    // Fold the pelvis just enough that the shoulders can physically reach the lip.
    // NOX's original torso and leg articulation still supplies the silhouette.
    let drop=0;
    for(let i=0;i<2;i++){
      const a=arms[i],s=a.upper.getWorldPosition(new T.Vector3()),d=contacts[i].clone().sub(s);
      const reach=(a.fore.position.length()+a.hand.position.length())*root.getWorldScale(new T.Vector3()).y-.035;
      if(d.y<0)drop=Math.max(drop,(-d.y-Math.sqrt(Math.max(.02,reach*reach-d.x*d.x-d.z*d.z)))*weights[i]);
    }
    if(drop>.003){
      const hip=hips.getWorldPosition(new T.Vector3());hip.y-=Math.min(.31,drop);
      hips.position.copy(hips.parent.worldToLocal(hip));root.updateMatrixWorld(true);
    }
    for(let i=0;i<2;i++){
      if(weights[i]<.001)continue;
      const a=arms[i],goal=a.hand.getWorldPosition(new T.Vector3()).lerp(contacts[i],weights[i]);
      const pole=root.localToWorld(new T.Vector3(i===0?-.63:.63,.86,.06));
      solveChain(a.upper,a.fore,a.hand,goal,pole);
    }
    return weights;
  }
  // The retargeted free-motion RightHand bone has the opposite bind roll
  // from the native RLH glove. In rest/walk the old adapter points its thumb
  // backward and palm away from the thigh. Correct only its local longitudinal
  // Y axis (180°, no reflection), preserving the native wrist flexion,
  // position and attack trajectory. The anatomical left already faces inward.
  const rightFreeRoll=new T.Quaternion(0,1,0,0);
  const maxFreeWristFlex=65*Math.PI/180,freeWristCos=Math.cos(maxFreeWristFlex);
  const wristFingers=new T.Vector3(),wristFore=new T.Vector3(),wristElbow=new T.Vector3(),wristLimitQ=new T.Quaternion(),wristNeutralQ=new T.Quaternion(),wristRootInv=new T.Quaternion();
  function fitClimbGlove(g,hand,plant,correctRightRoll=false,limitFreeFlex=false){
    root.updateMatrixWorld(true);root.getWorldQuaternion(rootQ);
    openGloveQ.copy(rootQ).invert().multiply(hand.getWorldQuaternion(new T.Quaternion()));
    if(correctRightRoll)openGloveQ.multiply(rightFreeRoll);
    // A few of the inherited combo clips bend the detached wrist backwards
    // by more than 90° at impact. Keep the glove on its exact wrist point and
    // preserve its twist; limit only the angle of the finger axis relative
    // to the forearm, by the minimum rotation. Never touch the armed IK,
    // freefall/mantle palm planting or the native upper/lower arm trajectory.
    if(limitFreeFlex&&hand.parent){
      wristRootInv.copy(rootQ).invert();
      hand.getWorldPosition(wristFore);hand.parent.getWorldPosition(wristElbow);
      wristFore.sub(wristElbow).applyQuaternion(wristRootInv).normalize();
      wristFingers.set(0,1,0).applyQuaternion(openGloveQ);
      const dot=clamp(wristFingers.dot(wristFore),-1,1);
      if(dot<freeWristCos&&wristFore.lengthSq()>.9){
        const angle=Math.acos(dot);
        wristLimitQ.setFromUnitVectors(wristFingers,wristFore).slerp(wristNeutralQ,maxFreeWristFlex/angle);
        openGloveQ.premultiply(wristLimitQ);
      }
    }
    openGloveQ.multiply(g.userData.rlh.quaternion.clone().invert());
    // Turn the full open palm toward the platform, not the pose's raw wrist roll.
    const tip=climbPalmAxis.clone().applyQuaternion(g.userData.rlh.quaternion);
    axisQ.setFromUnitVectors(tip,new T.Vector3(0,0,-1));
    openGloveQ.slerp(axisQ,plant);
    g.userData.setBaseQuaternion(openGloveQ);
    const q=root.worldToLocal(hand.getWorldPosition(new T.Vector3())).sub(g.userData.rlh.position.clone().multiply(g.scale).applyQuaternion(openGloveQ));
    g.userData.setBasePosition(q.toArray());
  }
  let level=1,weapon=0,anchor=new T.Vector3(),carry=0,previewCarry=false,tpsWeight=0;
  // Canon à énergie du bras gauche (arc-logic.js) : la main gauche quitte l'arme, le fusil s'abaisse dans la main droite.
  let arcArm=false;
  // Coup de poing de la main libre : l'arme reste dans la main droite, le bras gauche quitte son appui et suit le mouvement libre (hero-melee-motion-data.js).
  let punching=false;
  const supported=()=>!arcArm&&!punching&&(!!WEAPON_FRAME[weapon].dual||!!WEAPON_FRAME[weapon].support&&!previewCarry);
  const soleSamples=[];
  for(const mesh of actor.parts){if(mesh.name!=='RLH rubber')continue;const p=mesh.geometry.attributes.position;
    for(const sign of [-1,1]){const candidates=[];for(let i=0;i<p.count;i++)if(p.getY(i)<.07&&p.getX(i)*sign>.05)candidates.push(i);
      const cells=new Map();for(const i of candidates){const key=Math.floor(p.getX(i)/.012)+','+Math.floor(p.getZ(i)/.012);const previous=cells.get(key);if(previous===undefined||p.getY(i)<p.getY(previous))cells.set(key,i);}for(const index of cells.values())soleSamples.push({mesh,index});
      for(const read of ['getX','getZ'])for(const direction of [-1,1]){let chosen,best=-Infinity;for(const i of candidates){const value=p[read](i)*direction;if(value>best){chosen=i;best=value;}}if(chosen!==undefined)soleSamples.push({mesh,index:chosen});}
    }
  }
  const soleMeshes=[...new Set(soleSamples.map(sample=>sample.mesh))];
  actor.gaitReference=heroGaitReference(data,soleSamples);
  const motionDriver=createHeroBodyMotion({root,actor,hips,spine,body,legs,knees,feet,arms:arms.map(a=>a.upper)},{
    prepareGround(){for(const mesh of soleMeshes)mesh.bindMatrixInverse.copy(root.matrixWorld).invert();}
  });
  const jetpackFX=createJetpackFX(root,body,{masculine:!!profile?.masculine});
  function updateThrusters(dt,flight,motion,equippedStage){
    // Permission and actual equipped stage are separate: stage >=4 keeps the
    // same reactor while its dorsal fit follows the equipped mesh.
    const cap=flight.jetpackStage;
    // Largage : le module de vol est sur le dos, même avec une tenue qui n'en a pas d'origine.
    jetpackFX.setStage(flight.fall?Math.max(3,equippedStage):cap==null?equippedStage:Math.min(equippedStage,cap>=3?equippedStage:cap));
    jetpackFX.update(dt,!!flight.jetpack,flight.jetpackFuel??1,{
      pulse:flight.pneumaticPulse,lateral:motion.lateral,forward:motion.forward,bodyPitch:api.jumpPose?.jetPitch||0
    });
  }
  // A one-handed weapon must not leave the free hand holding an invisible
  // rifle. Its counter-swing comes from the existing idle/walk/run takes.
  const freeArmNames=['LeftShoulder','LeftArm','LeftForeArm','LeftHand'],freeArmPose=new Map(freeArmNames.map(n=>[n,bone(n)?.quaternion.clone()])),freeArmTracks={};
  for(const name of ['idle','walk','run'])freeArmTracks[name]=data.clips.find(c=>c.name===name).animation.tracks.filter(t=>freeArmNames.some(n=>t.name==='mixamorig'+n+'.quaternion')).map(t=>({name:t.name.split('.')[0].replace('mixamorig',''),read:t.createInterpolant()}));
  function poseFreeArm(dt,cycle,flight){
    if(supported())return;
    const name=!cycle.moving||flight.airborne?'idle':cycle.motion.startsWith('run')?'run':'walk',time=actor.actions[name].time;
    for(const t of freeArmTracks[name]){const q=freeArmPose.get(t.name);q.slerp(new T.Quaternion().fromArray(t.read.evaluate(time)),1-Math.exp(-dt*14));bone(t.name).quaternion.copy(q);}
  }
  function wristTargets(){root.updateMatrixWorld(true);return [supported()?gun.userData.support.localToWorld(new T.Vector3(...GRIP.wrist)):rest.localToWorld(new T.Vector3(...GRIP.wrist)),gun.userData.hand.localToWorld(new T.Vector3(...GRIP.wrist))];}
  function fitMount(){
    for(let j=0;j<16;j++){
      root.updateMatrixWorld(true);const targets=wristTargets(),move=new T.Vector3(),s=root.getWorldScale(new T.Vector3()).y;let corrections=0;
      for(let i=0;i<2;i++){if(i===0&&!supported())continue;const a=arms[i],center=a.upper.getWorldPosition(new T.Vector3()),delta=center.clone().sub(targets[i]),distance=delta.length(),reach=(a.fore.position.length()+a.hand.position.length())*s-.006*s;if(distance>reach){move.add(delta.normalize().multiplyScalar((distance-reach)/s));corrections++;}}
      if(!corrections)break;move.applyQuaternion(root.getWorldQuaternion(new T.Quaternion()).invert());mount.position.addScaledVector(move,.8/corrections);
    }
  }
  // Orient the weapon first, then solve the existing shoulder/elbow/wrist
  // chains to its grips. Rotating the final mesh alone detaches the hands.
  const sightLocal=new T.Vector3(),tipLocal=new T.Vector3(),axis=new T.Vector3(),sightQ=new T.Quaternion(),flatForward=new T.Vector3(0,0,-1);
  function alignWorldWeapon(target,hand,weight){
    const tip=gun.userData.flashFor?.(hand)||gun.userData.flash;
    if(!tip?.parent||!target||weight<=.001)return;
    for(let i=0;i<2;i++){
      tip.getWorldPosition(tipLocal);mount.worldToLocal(tipLocal);
      sightLocal.copy(target);mount.worldToLocal(sightLocal);sightLocal.sub(tipLocal);
      if(sightLocal.lengthSq()<.0225)break;
      const yaw=clamp(Math.atan2(-sightLocal.x,-sightLocal.z),-.94,.94);
      const pitch=clamp(Math.atan2(sightLocal.y,Math.hypot(sightLocal.x,sightLocal.z)),-.85,1.23);
      axis.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
      sightQ.setFromUnitVectors(flatForward,axis);gun.quaternion.slerp(sightQ,weight);
    }
  }
  function attachFreeHand(){
    if(!rest.visible)return;
    fitFreeGlove(rest.userData.rlh);
    root.updateMatrixWorld(true);const hand=arms[0].hand;
    rest.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()).invert().multiply(hand.getWorldQuaternion(new T.Quaternion())).multiply(rest.userData.rlh.quaternion.clone().invert()));
    const position=root.worldToLocal(hand.getWorldPosition(new T.Vector3())).sub(new T.Vector3(...GRIP.wrist).multiply(rest.scale).applyQuaternion(rest.quaternion));rest.userData.setBasePosition(position.toArray());
  }
  function solveArms(){fitMount();const targets=wristTargets();for(let i=0;i<2;i++){const arm=arms[i];
    if(i!==0||supported()){const pole=root.localToWorld(new T.Vector3(i===0?-.55:.55,1.05,.15));solveChain(arm.upper,arm.fore,arm.hand,targets[i],pole);const glove=i===0?gun.userData.support:gun.userData.hand;arm.hand.quaternion.copy(arm.hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(glove.getWorldQuaternion(new T.Quaternion())).multiply(glove.userData.rlh.quaternion));arm.hand.updateWorldMatrix(false,true);}
    arm.elbow.copy(arm.shoulder.worldToLocal(arm.fore.getWorldPosition(new T.Vector3())));arm.wrist.copy(arm.shoulder.worldToLocal(arm.hand.getWorldPosition(new T.Vector3())));arm.upper.userData.length=arm.fore.position.length();arm.fore.userData.length=arm.hand.position.length();}}
  // Coups au corps à corps (crosse, pied, poing libre) : les os utiles prennent la pose du mouvement libre, par-dessus la locomotion ;
  // le poing libre quitte l'arme, le pied de frappe se lève (le pied d'appui reste posé), la crosse n'emprunte que la torsion du buste.
  const bq0=new T.Quaternion(),bq1=new T.Quaternion(),bRoot=new T.Quaternion(),bParent=new T.Quaternion();
  function applyBlow(blow){
    if(!blow||blow.w<.001)return;
    const clip=HERO_MELEE_MOTION.clips[blow.kind==='kick'?'kick':blow.clip];if(!clip)return;
    const f=Math.min(blow.frame,clip.frames-1),i=Math.floor(f),j=Math.min(clip.frames-1,i+1),k=f-i,butt=blow.kind==='butt';
    root.updateMatrixWorld(true);root.getWorldQuaternion(bRoot);
    for(const [name,track] of Object.entries(clip.bones)){
      const spineBone=name.startsWith('Spine');if(butt&&!spineBone)continue;if(blow.kind==='punch'&&!spineBone&&!punching)continue;
      const b=bone(name);if(!b)continue;
      // Le mouvement donne la rotation MONDE de l'os ; le parent a déjà bougé (locomotion, visée) : on en déduit la rotation locale.
      bq0.fromArray(track,i*4);bq1.fromArray(track,j*4);bq0.slerp(bq1,k).premultiply(bRoot);
      b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(bParent);
      bq0.premultiply(bParent.invert());
      b.quaternion.slerp(bq0,blow.w*(butt?.35:1));b.updateMatrixWorld(true);
    }
  }
  const api={root,hips,spine,body,rig:root,head,hair:new T.Group(),legs,knees,feet,gun,freeHand:rest,arms,pennants:[],actor,armor,jetpackFX,nativeSkeleton:actor.skeleton,targetHeight,heightScale:targetHeight/2,measuredUnscaledHeight:2,weapon:0,
    setFootSoles(points){motionDriver.setSoles(points);},
    jointPositions(){root.updateWorldMatrix(true,true);const at=o=>o.getWorldPosition(new T.Vector3()),out={pelvis:at(hips),chest:at(body),head:at(head)};for(let i=0;i<2;i++){const side=i===0?'left':'right',prefix=i===0?'Left':'Right';out[side+'Hip']=at(legs[i]);out[side+'Knee']=at(knees[i]);out[side+'Ankle']=at(feet[i]);out[side+'Toe']=at(bone(prefix+'ToeBase'));out[side+'Shoulder']=at(arms[i].upper);out[side+'Elbow']=at(arms[i].fore);out[side+'Wrist']=at(arms[i].hand);}return out;},
    setWeapon(index){weapon=index;this.weapon=index;gun.userData.setVariant(index);rest.visible=!WEAPON_FRAME[index].support;
      anchor.set(.19,1.29,-.32);root.updateMatrixWorld(true);
      for(let j=0;j<75;j++){mount.position.copy(anchor);root.updateMatrixWorld(true);const ws=wristTargets();let fits=true;for(let i=0;i<2;i++){if(i===0&&!WEAPON_FRAME[index].support)continue;const arm=arms[i],p=arm.upper.getWorldPosition(new T.Vector3()),reach=(arm.fore.position.length()+arm.hand.position.length())*root.getWorldScale(new T.Vector3()).y;if(p.distanceTo(ws[i])>reach-.012)fits=false;}if(fits)break;anchor.z+=.008;}
      mount.position.copy(anchor);attachFreeHand();solveArms();
    },
    setLevel(n){level=clamp(Math.floor(Number(n)||1),1,10);armor.setLevel(level);jetpackFX.setStage(level);gun.userData.setLevel(level);rest.userData.setLevel(level);},
    get equipmentLevel(){return level;},get visibleParts(){return armor.count;},get batchCount(){return armor.parts.length;},
    animate(time,moving,recoil=0,reload=0,trigger=0,dt=.016,flight={}){
      dt=clamp(dt,0,flight.campaignClock ? .125 : .08);if(dt===0){actor.skeleton.update();return;}
      mount.visible=!flight.mantle&&!flight.unarmed;
      if(rightClimb)rightClimb.visible=false;
      if(slung){slung=false;gun.userData.hand.visible=true;}
      if(!flight.fall&&freefall?.etat.w){freefall.etat.w=0;mount.quaternion.identity();}
      if(!flight.melee&&combo?.etat.actif){combo.poser(null);mount.quaternion.identity();}
      if(flight.mantle){
        if(this.jumpPose)this.jumpPose.jetPitch=0;
        root.rotation.y=flight.mantle.yaw;
        actor.animateNative(time,dt,'idle',1);
        climbPose(flight.mantle.progress);
        const plant=solveClimbHands(flight.mantle);
        bothHands(dt,{relax:.92},plant,false);
        actor.skeleton.update();updateThrusters(dt,flight,{speed:0},this.equipmentLevel);return;
      }
      rest.userData.setBaseQuaternion(null);
      arcArm=!!flight.arcArm&&!flight.unarmed&&!WEAPON_FRAME[weapon].melee;
      const aiming=trigger>.1||!!flight?.firing||!!flight?.aim;
      previewCarry=!!flight?.preview&&!moving&&!aiming&&!reload&&!WEAPON_FRAME[weapon].melee;
      const comboBlow=flight.melee&&!flight.airborne&&!flight.unarmed&&flight.melee.step!=null?flight.melee:null;
      const blow=flight.melee&&!comboBlow&&!flight.airborne?heroMeleeSample(flight.melee.kind,flight.melee.t,flight.melee.variant):null;
      punching=!!blow&&blow.kind==='punch'&&blow.w>.25;
      rest.visible=!supported();gun.userData.support.visible=supported()&&gun.userData.showSupport;
      const motionState=motionDriver.update.call(this,time,moving,recoil,dt,flight,
        {aiming,beforeJump:flight.unarmed?null:cycle=>poseFreeArm(dt,cycle,flight),freeLeft:!supported()});
      const {low,recoilBody}=motionDriver;
      // Civilian LYLU uses the motion before the weapon pulls both hands
      // towards the rifle. The hidden source rig is only a pose provider.
      const libre=flight.unarmed&&!flight.airborne&&flight.melee?.step!=null;api.comboWeight=0;
      if(flight.unarmed){
        if(libre){combo??=createHeroComboPose({root,actor,hips});api.comboWeight=combo.poser(flight.melee,dt);}else{combo?.poser(null);applyBlow(blow);}
        // The carried gun's hand meshes are hidden with the gun. Do not
        // leave these as the body's only hands on unarmed 3P; attach both
        // gloves to the native wrist bones after the final locomotion/pose.
        bothHands(dt,libre||blow?.kind==='punch'?POING:{relax:.65});
        actor.skeleton.update();updateThrusters(dt,flight,motionState,this.equipmentLevel);return;
      }
      flight.upperBodyPose?.(actor);
      applyBlow(blow);
      root.updateMatrixWorld(true);
      const chest=root.worldToLocal(body.getWorldPosition(new T.Vector3())),delta=chest.clone().sub(chestRest);
      mount.position.copy(anchor).add(delta);mount.position.y-=low*.06;mount.position.z+=recoil*.08;
      if(flight?.preview){mount.position.y-=.14;mount.position.z+=.10;}
      gun.rotation.x=clamp(reload)*Math.PI/2+recoil*.17+(flight.aimPitch||0);
      const lowerWeapon=arcArm||!aiming&&!reload&&!WEAPON_FRAME[weapon].melee&&!flight?.airborne&&!flight?.crouched;
      carry+=(Number(lowerWeapon)-carry)*(1-Math.exp(-dt*(arcArm?13:7)));
      if(carry>.001){
        gun.rotation.x-=carry*(moving?.48:previewCarry?1.12:.91);
        root.updateMatrixWorld(true);
        const wrist=mount.worldToLocal(gun.userData.hand.localToWorld(new T.Vector3(...GRIP.wrist)));
        const ready=new T.Vector3(previewCarry?.30:.24,moving?1.16:1.075,moving?-.21:-.10).sub(wrist).add(delta);
        mount.position.lerp(ready,carry);
      }
      if(WEAPON_FRAME[weapon].melee){const slash=flight?.saberSwing||{};gun.rotation.set((slash.x||0)-.12,slash.y||0,slash.z||0);}else{gun.rotation.y=gun.rotation.z=0;}
      const worldAim=flight.aimTarget&&!reload&&!arcArm&&!WEAPON_FRAME[weapon].melee;
      tpsWeight+=(Number(!!worldAim)-tpsWeight)*(1-Math.exp(-dt*17));
      if(worldAim)alignWorldWeapon(flight.aimTarget,flight.aimHand,trigger>.1?.95:tpsWeight*.9);
      gun.userData.animateHands(trigger,.18+recoilBody*.3,reload,dt);rest.userData.animate({relax:.65},dt);attachFreeHand();
      solveArms();if(flight.fall)poseFreefall(flight.fall,dt);else if(comboBlow&&!poseCombo(comboBlow,dt))mount.quaternion.identity();actor.skeleton.update();
      updateThrusters(dt,flight,motionState,this.equipmentLevel);
    },
    dispose(){jetpackFX.dispose();armor.dispose();actor.dispose();rest.userData.dispose();rightClimb?.userData.dispose();gun.userData.disposeDynamic?.();}
  };
  api.setWeapon(0);api.setLevel(1);api.animate(0,false);
  root.updateMatrixWorld(true);const standingBounds=new T.Box3().setFromObject(root,true);api.measuredUnscaledHeight=standingBounds.max.y-standingBounds.min.y-allonge;api.heightScale=targetHeight/api.measuredUnscaledHeight;return api;
}
