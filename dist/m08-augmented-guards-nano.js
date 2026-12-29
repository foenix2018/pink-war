import {trackAnimatedArmor} from './armor-contact.js';
import {createCampaignDamageNano} from './campaign-damage-nano.js';
import {fitGuardRangers,guardRangerMaterial} from './m08-hero-rangers.js?v=1';
import {makeGuardWristBridge} from './m08-guard-wrists.js?v=2';
import {makeDefender} from './campaign-defenders.js?v=p9-v84';
import {janusDefensePlan,janusDefenderCanStep,findJanusShelter,guardShelterValid,guardShelterArea} from './m08-defender-posts.js';
import {guardAwareness} from './m08-guard-awareness.js';
import {JANUS_BACK_FALL} from './m08-guard-fall-clip.js';
import {fallMotion,settlingContacts,hitCaptureWeight} from './m08-guard-fall-motion.js?v=3';
import {PAIN_BACK} from './m08-guard-hit-clip.js';
import {GUARD_PARTS_LABEL,guardShot,guardFall,autoCollectGuardParts} from './m08-guard-neutralization.js?v=viseur214';
import {makeJanusEquipment} from './m08-guard-equipment.js?v=5';
import {createGlove,GRIP} from './hands.js';
import {solveChain} from './hero-posing.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createHumanActor,loadHumanBody,loadHumanClips,HUMAN_ORDRE} from './human-actor.js?v=melee-1';

export const GUARD_RIG_URL=new URL('./assets/m08/models/janus_augmented_guards.glb.gz?v=boots-9',import.meta.url);
export function janusGuardPosts(towers){
 return [
  {id:'controle-badges',x:12.06,y:.26,z:63.41,yaw:Math.PI-.13,role:'contrôle',duty:'radio',weapon:'NOD-2',phase:1.9},
  ...towers.map(({p,Y},i)=>({id:'vigie-'+(i+1),x:p.x+(i===0?.70:.79),y:Y,z:p.z+.58,yaw:Math.PI/2+(i===0?-.63:.51),role:'vigie',duty:i===0?'veille':'console',weapon:i===0?'VIGIE-8':'NOD-2',phase:i===0?3.7:7.1}))
 ];
}

// Phases differ by station; a cutoff is acknowledged with a brief look at
// the console, not a despawn or a change to the original mission.
export function guardGesture(t,phase,role,offline){
 const s=t+phase,scan=role==='vigie'?.26:.18;
 return {headYaw:scan*(.69*Math.sin(s*.42)+.31*Math.sin(s*.83)),
  headPitch:.029*Math.sin(s*.89)+(offline?.14:0),
  breath:.013*Math.sin(s*1.72),
  arm:.045*Math.sin(s*.74)+(offline?.05:0),
  wrist:.066*Math.sin(s*.92)};
}
const ease=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
export function guardDuty(t,p,offline){
 const x=((t+p.phase)%11+11)%11;
 const action=ease(4.5,5.25,x)*(1-ease(7.7,8.35,x));
 const signal=ease(7.0,7.6,x)*(1-ease(9.2,9.85,x));
 return {radio:p.duty==='radio'?action:0,console:p.duty==='console'?Math.max(signal,offline?.78:0):0,
  sweep:.26*Math.sin((t+p.phase)*.43),shift:.075*Math.sin((t+p.phase)*.74),
  tap:.013*(.5+.5*Math.sin((t+p.phase)*10.4))};
}
export function janusBrace(t,p,offline){
 const s=t+p.phase;
 const tense=p.duty==='veille'? .66+.20*Math.sin(s*.64)+(offline?.14:0):.34+.16*Math.sin(s*.47);
 return {lower:.028+tense*.035,shift:.031*Math.sin(s*.55),lean:.08+tense*.13,ready:tense};
}
// The muzzle of the in-game VIGIE-8 mesh is +Z, as is the fitted avatar's
// facing. Idle movement is low-ready in that frame, never aimed sideways.
export function guardCarryOrientation(ready,sweep,cover){
 const yaw=Math.max(-.145,Math.min(.145,sweep*.24));
 return [.275-.11*ready+.14*cover,yaw,-.035,'YXZ'];
}
const supported=['LeftShoulder','RightShoulder','Spine','Neck','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','Head','Hips','Spine1','Spine2','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand'];
function rigBone(rig,key){
 let found;
 rig.traverse(o=>{if(o.isBone&&new RegExp('^mixamorig:?'+key+'(?:_?\\d+)?$').test(o.userData.name??o.name))found=o;});
 return found;
}
// Replace the imported forearms right up to the elbow, not merely the
// hand tips. In the fitted Rocketbox rigs some sleeve faces were driven by
// the upper arm/torso; they folded like a severed cuff during the support grip.
export function retireGuardHandShell(T,mesh,bones,sleeve=true){
 const g=mesh.geometry, pos=g.getAttribute('position'), js=g.getAttribute('skinIndex'), ws=g.getAttribute('skinWeight');
 if(!g.index||!pos||!js||!ws)return 0;
 const remove=new Uint8Array(pos.count),v=new T.Vector3(),delta=new T.Vector3();
 for(const side of ['Right','Left']){
  const wrist=bones[side+'Hand'].b,elbow=bones[side+'ForeArm'].b,shoulder=bones[side+'Arm'].b;
  const [hi,ei,si]=[wrist,elbow,shoulder].map(b=>mesh.skeleton.bones.indexOf(b));
  const origin=mesh.worldToLocal(elbow.getWorldPosition(new T.Vector3()));
  const top=mesh.worldToLocal(shoulder.getWorldPosition(new T.Vector3()));
  const distal=origin.clone().sub(top).normalize();
  const limit=origin.distanceTo(top)*.76;
  for(let i=0;i<pos.count;i++){
   let moving=0,full=0;
   for(let j=0;j<4;j++){
    const ji=js.getComponent(i,j),wi=ws.getComponent(i,j);
    if(ji===hi||ji===ei)moving+=wi;
    if(ji===si)full+=wi;
   }
   delta.copy(v.fromBufferAttribute(pos,i)).sub(origin);
   const along=delta.dot(distal),lateral=delta.lengthSq()-along*along;
   if(sleeve?
    ((along> -limit&&moving+full>.46&&(lateral<.10**2||(moving+full>.71&&lateral<.25**2)))||(along>-.022&&moving>.46&&lateral<.19**2)):
    (moving>.88&&along>-.035&&lateral<.12**2))remove[i]=1;
  }
 }
 const orig=g.index.array, next=new orig.constructor(orig.length);let length=0;
 const kept=new Uint8Array(pos.count);
 for(let i=0;i<orig.length;i+=3){
  const [a,b,c]=[orig[i],orig[i+1],orig[i+2]];
  if(remove[a]||remove[b]||remove[c])continue;
  next[length++]=a;next[length++]=b;next[length++]=c;kept[a]=kept[b]=kept[c]=1;
 }
 if(length===orig.length)return 0;
 g.setIndex(new T.BufferAttribute(next.subarray(0,length),1));
 mesh.userData.guardContactVertices=kept;
 return (orig.length-length)/3;
}
const GUARD_VARIANTS=3;
export const GUARD_LEVEL_LIMIT=6;
export const GUARD_ACTIVE_LIMIT=3;
export function guardVisibleLimit(low=false){return low?3:4;}
function duplicateGuardRig(T,source){
 const clone=source.clone(true),map=new Map();
 function pair(a,b){map.set(a,b);a.children.forEach((c,i)=>pair(c,b.children[i]));}
 pair(source,clone);
 for(const [a,b] of map){
  if(!a.isSkinnedMesh)continue;
  const joints=a.skeleton.bones.map(bone=>map.get(bone));
  if(joints.some(bone=>!bone))throw Error('Os ORDRE hors du modèle');
  // The sleeve and heel index buffers are edited per rig; never share them
  // with another guard. Immutable textures/materials remain shared.
  b.geometry=a.geometry.clone();
  b.bind(new T.Skeleton(joints,a.skeleton.boneInverses.map(m=>m.clone())),a.bindMatrix.clone());
 }
 return clone;
}
const rankGuards=(actors,e,limit,keep=0)=>[...actors].sort((a,b)=>{
 const score=o=>Math.hypot(o.p.x-e.x,(o.p.y-e.y)*1.6,o.p.z-e.z)-(o.rig.visible?keep:0)
      -(o.fall&&Math.hypot(o.p.x-e.x,o.p.z-e.z)<4?2:0);
 return score(a)-score(b);
}).slice(0,limit);
const GUARD_MELEE_HP=66;
export function attachJanusGuards(T,root,towers,{low=false,stations=null,policy=null}={}){
 const nano=createCampaignDamageNano(T,root,{low});
 const posts=(stations??janusGuardPosts(towers)).map((p,index)=>({...p,index,variant:index%GUARD_VARIANTS})),actors=[],materials=new Set(),textures=new Set(),geometries=new Set(),skeletons=new Set();
 if(posts.length>GUARD_LEVEL_LIMIT)throw new RangeError('Six postes ORDRE par niveau');
 const tmp=new T.Quaternion(),Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
 const bounded=(a,side,chain,target,pole,min,max)=>{
  const [u,v,w]=chain.map(k=>a.bones[side+k].b);
  const x=u.getWorldPosition(new T.Vector3()),y=v.getWorldPosition(new T.Vector3()),z=w.getWorldPosition(new T.Vector3());
  const first=x.distanceTo(y),second=y.distanceTo(z),step=target.clone().sub(x);
  const at=(angle)=>Math.sqrt(first*first+second*second+2*first*second*Math.cos(angle));
  if(step.lengthSq()<1e-8)step.copy(z).sub(x);
  step.setLength(Math.max(at(max),Math.min(at(min),step.length())));
  const safe=x.clone().add(step);
  return solveChain(u,v,w,safe,pole);
 };
 const boundedLeg=(a,s,t,p)=>bounded(a,s,['UpLeg','Leg','Foot'],t,p,.065,2.25);
 const boundedArm=(a,s,t,p)=>bounded(a,s,['Arm','ForeArm','Hand'],t,p,.105,2.30);
 const contactGeo=new T.PlaneGeometry(1,1);
 geometries.add(contactGeo);
 const cuffFabric=new T.MeshStandardMaterial({color:0x37353a,roughness:.91,metalness:.025,vertexColors:true});
 materials.add(cuffFabric);
 const data=new Uint8Array(32*32*4);
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const i=(y*32+x)*4,d=((x-15.5)/15.5)**2+((y-15.5)/15.5)**2;
  data[i+3]=Math.round(235*Math.max(0,1-d)**2);
 }
 const contactTex=new T.DataTexture(data,32,32);contactTex.needsUpdate=true;
 textures.add(contactTex);
 const contactMat=new T.MeshBasicMaterial({map:contactTex,transparent:true,opacity:.66,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 materials.add(contactMat);
 let mounted=null,disposed=false,offline=false,last=-Infinity,bytes=0,error=null,equipment=null,view=null,lastGuardPulse=-Infinity;
 const byId=new Map();let activeIds=new Set();
 const clean=()=>{
  mounted?.removeFromParent();for(const a of actors){a.rig.removeFromParent();if(a.human){a.human.root.removeFromParent();a.human.dispose();a.human=null;}}humansOn=false;for(const a of actors)for(const g of a.gloves??[])g.userData.dispose();equipment?.dispose();equipment=null;
  for(const s of skeletons)s.dispose();
  for(const m of materials)m.dispose();
  for(const g of geometries)g.dispose();
  for(const m of textures){m.dispose();m.image?.close?.();}
  for(const set of [skeletons,materials,geometries,textures])set.clear();
 };
 const ready=(async()=>{
  try{
   const r=await fetch(GUARD_RIG_URL,{signal:globalThis.AbortSignal?.timeout?.(12000)});
   if(!r.ok)throw Error('Modèle des vigies introuvable');
   const packed=new Uint8Array(await r.arrayBuffer());
   if(disposed)return false;
   if(packed.length>1100000)throw Error('Budget des vigies dépassé');
   const raw=gunzipSync(packed),{GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
   mounted=gltf.scene;mounted.name=stations?'ORDRE · humains augmentés':'JANUS · humains augmentés';
   const originals=Array.from({length:GUARD_VARIANTS},(_,i)=>mounted.getObjectByName('NOX-Rig-'+(i+1)));
   if(originals.some(x=>!x))throw Error('Rig NOX manquant');
   const rigs=posts.map((p,i)=>{
    const source=originals[p.variant],rig=i<GUARD_VARIANTS?source:duplicateGuardRig(T,source);
    if(i>=GUARD_VARIANTS){rig.name='NOX-Rig-'+(i+1);mounted.add(rig);}
    return rig;
   });
   for(const rig of originals)rig.visible=false;
   mounted.traverse(o=>{if(o.isMesh){
    geometries.add(o.geometry);
    if(o.skeleton)skeletons.add(o.skeleton);
    // Intrinsic vertex poses change too little to require an updated culling envelope.
    o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;
    for(const m of [].concat(o.material)){
     materials.add(m);if(m.map){textures.add(m.map);m.transparent=false;m.alphaTest=.36;m.depthWrite=true;m.needsUpdate=true;}
    }
   }});
   if(disposed){clean();return false;}
   equipment=makeJanusEquipment(T);
   const rangerMaterial=guardRangerMaterial(T);
   for(const [i,p] of posts.entries()){
    const rig=rigs[i];rig.visible=false;
    const bones=Object.fromEntries(supported.map(k=>{
     const b=rigBone(rig,k);if(!b)throw Error('Os NOX absent : '+k);
     const inv=b.getWorldQuaternion(new T.Quaternion()).invert();
     return [k,{b,base:b.quaternion.clone(),origin:b.position.clone(),rotation:b.getWorldQuaternion(new T.Quaternion()),yaw:Y.clone().applyQuaternion(inv),pitch:X.clone().applyQuaternion(inv)}];
    }));
    const rangers=fitGuardRangers(T,rig,bones,p.variant,{geometries,materials,skeletons},rangerMaterial);
    const holster=p.weapon==='NOD-2'?equipment.holster():null;
    const rifle=p.weapon==='VIGIE-8'?equipment.carbine():null;
    const radio=p.duty==='radio'?equipment.radio():null;
    const module=equipment.salvageModule();module.position.set(.079,[1.159,1.248,1.214][p.variant],[.163,.200,.184][p.variant]);
    module.rotation.x=Math.PI/2;rig.add(module);bones.Spine2.b.attach(module);
    if(holster){holster.position.set(.170,.825,.081);holster.rotation.set(.19,.28,-.45);rig.add(holster);bones.Hips.b.attach(holster);}
    if(radio){
     radio.position.set(-.095,1.321,.165);radio.rotation.z=-.12;rig.add(radio);
     // Keep the clip attached to the chest as the character breathes.
     bones.Spine2.b.attach(radio);
    }
    if(rifle)rig.add(rifle);
    rig.traverse(m=>{
     if(!m.isSkinnedMesh||!m.visible||m===rangers)return;
     // Preserve shoulder insignia, radios and chest hardware; only the old
     // elbow-weighted prosthesis is removed from the equipment meshes.
     retireGuardHandShell(T,m,bones,m.name.startsWith('Visage'));
    });
    const gloves=['Right','Left'].map((side,i)=>{
     const g=createGlove(equipment.gloveMaterials,{mirror:i===1,sleeve:false});
     g.name='ORDRE – gant '+(i===0?'droit':'gauche');
     g.userData.setLevel(1);
     const size=[.91,.99,.96][p.variant];
     const joint=bones[side+'Hand'].b, fore=bones[side+'ForeArm'].b;
     g.scale.multiplyScalar(size);
     if(rifle){
      g.userData.setBasePosition(i===0?[0,-.004,-.071]:[0,-.047,.139]);
      g.userData.setBaseQuaternion(new T.Quaternion().setFromEuler(new T.Euler(i===0?0:-.43,Math.PI,i===0?-.08:-.15)));
      rifle.add(g);
      g.userData.janusSocket={position:g.position.clone(),quaternion:g.quaternion.clone(),scale:g.scale.clone()};
     }else{
      // Match the native cuff to the forearm with the thumb on the inner side.
      const distal=rig.worldToLocal(joint.getWorldPosition(new T.Vector3())).sub(rig.worldToLocal(fore.getWorldPosition(new T.Vector3()))).normalize();
      const back=new T.Vector3(i===0?-1:1,0,0).addScaledVector(distal,-distal.x*(i===0?-1:1)).normalize();
      const across=distal.clone().cross(back).normalize();
      const gloveBasis=new T.Matrix4().makeBasis(across,distal,back);
      const native=g.userData.rlh;
      const bind=new T.Quaternion().setFromRotationMatrix(gloveBasis).multiply(native.quaternion.clone().invert());
      const q=joint.getWorldQuaternion(new T.Quaternion()).invert().multiply(rig.getWorldQuaternion(new T.Quaternion())).multiply(bind);
      g.userData.setBaseQuaternion(q);
      g.userData.setBasePosition(new T.Vector3(...GRIP.wrist).multiply(g.scale).applyQuaternion(q).negate().toArray());
      joint.add(g);
     }
     for(let f=0;f<10;f++)g.userData.animate(rifle?{grip:1,wrap:i===1}:{relax:.73},.06);
     const bridge=makeGuardWristBridge(T,rig,fore,joint,g,cuffFabric,size,bones[side+'Arm'].b);
     g.userData.guardWristBridge=bridge;
     geometries.add(bridge.mesh.geometry);
     bridge.update();
     return g;
    });
    const feet={},contacts={};
    for(const side of ['Left','Right']){
     const f=bones[side+'Foot'].b;
     feet[side]=rig.worldToLocal(f.getWorldPosition(new T.Vector3()));
     const pad=new T.Mesh(contactGeo,contactMat);
     pad.name='Occlusion au contact de la semelle';pad.rotation.x=-Math.PI/2;pad.scale.set(.28,.44,1);
     pad.position.y=.008;rig.add(pad);contacts[side]=pad;
    }
    rig.position.set(p.x,p.y,p.z);rig.rotation.y=p.yaw;
    const anchor=(side)=>rig.worldToLocal(bones[side+'Hand'].b.getWorldPosition(new T.Vector3()));
    const bodyShade=new T.Mesh(contactGeo,contactMat);
    bodyShade.name='Occlusion au sol du garde neutralisé';bodyShade.rotation.order='YXZ';
    bodyShade.rotation.x=-Math.PI/2;bodyShade.scale.set(.82,2.13,1);bodyShade.visible=false;mounted.add(bodyShade);
    const a={rig,p,bones,rifle,radio,module,gloves,rangers,feet,contacts,bodyShade,neutral:{Left:anchor('Left'),Right:anchor('Right')},pose:'veille',fall:null,loot:false,attention:{yaw:0,pitch:0,mix:0,stamp:-Infinity}};
    a.home={...p};a.defensePlan=policy?.plan(a.home)??janusDefensePlan(a.home);a.defender=policy?.defender?.(a.defensePlan,a.home)??makeDefender(a.defensePlan,policy?.profile);
    actors.push(a);byId.set(p.id,a);

   }
   root.add(mounted);bytes=packed.length;startHumans();return true;
  }catch(e){error=e.message;clean();actors.length=0;return false;}
 })();
 // Gardes réalistes (corps Rocketbox gris foncé, mouvements Mixamo) : couche purement visuelle posée sur la logique existante
 // (postes, ronde, alerte, couvert, chute). L'ancien rig reste calculé mais n'est plus dessiné ; si le chargement échoue, il reste visible.
 let humansOn=false,lastHumanT=null;const HIDE_LAYER=7;
 function startHumans(){
  const bodies=posts.map((p,i)=>HUMAN_ORDRE[(i+p.variant)%HUMAN_ORDRE.length]);
  Promise.all([loadHumanClips(),...bodies.map(loadHumanBody)]).then(([clips,...gltfs])=>{
   if(disposed||!mounted)return;
   actors.forEach((a,i)=>{
    const h=createHumanActor(bodies[i],gltfs[i],clips,{seed:401+i});
    if(a.p.weapon==='VIGIE-8'){h.fitWeapon(equipment.carbine());h.setIntent({armed:true});}else h.setIntent({armed:false});
    h.root.visible=false;h.root.name='ORDRE / '+a.p.id+' / humain';mounted.parent.add(h.root);a.human=h;a.humanPrev=null;a.humanFall=false;
   });
   mounted.traverse(o=>o.layers.set(HIDE_LAYER));humansOn=true;
  }).catch(error=>console.warn('ORDRE / gardes réalistes indisponibles (repli sur l\'ancien rig)',error?.message||error));
 }
 function syncHuman(a,t,dt){
  const h=a.human;if(!h)return;
  const {rig,p}=a;h.root.visible=rig.visible;h.setActive(rig.visible);
  if(!rig.visible)return;
  if(a.fall){
   // L'ancien squelette bascule tout entier pour tomber ; le corps humain, lui, joue sa propre chute : il reste sur ses appuis, au sol,
   // et se tourne pour tomber dans la direction libre calculée par guardFall.
   if(!a.humanFall){a.humanFall=true;h.root.position.set(p.x,p.y,p.z);h.die(a.fall.struck?3:a.p.index%3);}
   const d=Math.atan2(a.fall.dx,a.fall.dz)-h.root.rotation.y;h.root.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*14));
   h.setIntent({vx:0,vz:0,aiming:false});h.update(dt);return;
  }
  h.root.position.copy(rig.position);h.root.rotation.y=rig.rotation.y+Math.PI;
  if(!a.fall&&a.humanFall){a.humanFall=false;h.revive();}
  const prev=a.humanPrev||(a.humanPrev={x:rig.position.x,z:rig.position.z}),d=Math.max(.001,dt);
  const vx=(rig.position.x-prev.x)/d,vz=(rig.position.z-prev.z)/d;prev.x=rig.position.x;prev.z=rig.position.z;
  const sp=Math.hypot(vx,vz),k=sp>4?4/sp:1,alert=a.ai?.aiming??(a.ai?.phase==='alerte'||a.attention?.mix>.5);
  const at=a.ai?.aiming&&a.target,pitch=at?Math.max(-.7,Math.min(.7,Math.atan2(at.y-p.y-1.42+.46*(p.crouchBlend||0),Math.hypot(at.x-p.x,at.z-p.z)))):0;
  h.setIntent({vx:vx*k,vz:vz*k,crouch:(p.crouchBlend||0)>.5,aiming:alert&&p.weapon==='VIGIE-8',aimPitch:pitch});
  h.update(dt);
 }
 function set(b,axis,x){b.b.quaternion.copy(b.base).multiply(tmp.setFromAxisAngle(b[axis],x));}
 const armPose=(actor,side,target,roll)=>{
  const {rig,bones:b}=actor,sign=side==='Left'?1:-1;
  for(const k of ['Arm','ForeArm','Hand'])b[side+k].b.quaternion.copy(b[side+k].base);
  const hand=b[side+'Hand'],pole=rig.localToWorld(new T.Vector3(sign*.50,.97,.01));
  solveChain(b[side+'Arm'].b,b[side+'ForeArm'].b,hand.b,target,pole);
  const aim=rig.getWorldQuaternion(new T.Quaternion()).multiply(
   new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),roll)).multiply(hand.rotation);
  hand.b.quaternion.copy(hand.b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(aim));
 };
 const legs=(actor,d)=>{
  const {rig,p,bones:b,feet,contacts}=actor;
  // Keep the neutral hips at the height of the fitted human rig. The old
  // 4–7 cm drop forced both knees to flex even at rest, making the shins
  // look folded. A deep bend belongs to the cover pose only.
  const hip=b.Hips;if(!hip.down){
   const relative=hip.b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(rig.getWorldQuaternion(new T.Quaternion()));
   hip.down=new T.Vector3(0,1,0).applyQuaternion(relative);
   hip.side=new T.Vector3(1,0,0).applyQuaternion(relative);
   hip.forward=new T.Vector3(0,0,1).applyQuaternion(relative);
  }
  const cover=p.crouchBlend||0,walk=actor.locomotion?.blend??0;
  const drop=.009+.12*Math.max(0,d.lower-.04-.46*cover)+.022*walk+.44*cover;
  hip.b.position.copy(hip.origin).addScaledVector(hip.down,-drop)
   .addScaledVector(hip.side,d.shift*(1-.6*walk)).addScaledVector(hip.forward,-.135*cover);
  set(hip,'yaw',d.shift*1.65);
  for(const side of ['Left','Right']){
   const sign=side==='Left'?1:-1;
   for(const k of ['UpLeg','Leg','Foot'])b[side+k].b.quaternion.copy(b[side+k].base);
   const target=feet[side].clone();
   target.x+=sign*(p.duty==='veille'?.028:.014);
   target.z+=sign*(p.duty==='veille'?.072:.031)*(1-walk)+.025*cover;
   let lift=0;
   if(walk>.001){
    const cycle=actor.locomotion.feet*10.4+(sign<0?Math.PI:0);
    target.z+=Math.cos(cycle)*.132*walk*(1-.45*cover);
    // +Z is toward the toes; lift only during the forward swing.
    lift=Math.max(0,-Math.sin(cycle))*.062*walk*(1-.4*cover);
    target.y+=lift;
   }
   const f=b[side+'Foot'];
   const footYaw=sign*(.09+.05*cover);
   const forward=new T.Vector3(Math.sin(footYaw),0,Math.cos(footYaw));
   const pole=target.clone().addScaledVector(forward,.48);pole.y+=.36;
   const solved=boundedLeg(actor,side,rig.localToWorld(target),rig.localToWorld(pole));
   const ankle=rig.worldToLocal(solved.wrist);
   contacts[side].position.set(ankle.x+forward.x*.040,.008,ankle.z+forward.z*.040);
   contacts[side].visible=lift<.024;
   const flat=rig.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromAxisAngle(Y,footYaw)).multiply(f.rotation);
   f.b.quaternion.copy(f.b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(flat));
  }
 };
 const poseActor=(actor,t)=>{
  const {rig,p,bones:b,rifle,radio,neutral}=actor;
  const a=guardGesture(t,p.phase,p.role,offline),d=guardDuty(t,p,offline),br=janusBrace(t,p,offline);
  const att=actor.attention;
  if(t>=att.stamp+.13){
   att.target=guardAwareness(p,view?.player,view?.wall,view?.climbing);
   att.stamp=t;
  }
  const cue=att.target;
  att.mix+=(Number(!!cue)-att.mix)*.30;
  att.yaw+=((cue?.yaw??0)-att.yaw)*.29;
  att.pitch+=((cue?.pitch??0)-att.pitch)*.28;
  br.lower+=att.mix*(cue?.role==='surveille l’échelle'?.019:.008);
  br.lean+=att.mix*.056;
  d.sweep=d.sweep*(1-att.mix)+att.yaw*.45*att.mix;
  d.console*=1-att.mix;
  if(p.duty==='radio')d.radio=Math.max(d.radio,att.mix*.81);
  const lowCover=p.crouchBlend||0;
  if(lowCover>.005){br.lower+=.46*lowCover;br.lean+=.14*lowCover;d.console*=1-lowCover;d.radio*=1-lowCover;}
  if(actor.ai?.phase==='repli'||actor.ai?.phase==='couvert')d.sweep*=1-lowCover;
  if(actor.ai?.phase==='ronde'){br.lower+=.013*Math.sin(actor.ai.feet*19);d.radio=0;d.console=0;}
  legs(actor,br);
  set(b.Spine1,'yaw',p.duty==='veille'?d.sweep*.33:0);
  set(b.Spine2,'pitch',br.lean+a.breath+d.console*.14);
  set(b.Head,'yaw',a.headYaw*(1-att.mix)*(1-d.console*.70)+att.yaw*.82+d.radio*.13);
  b.Head.b.quaternion.multiply(tmp.setFromAxisAngle(b.Head.pitch,a.headPitch+d.console*.25-d.radio*.08-br.lean*.58+att.pitch*.77));
  for(const side of ['Left','Right']){
   for(const k of ['Arm','ForeArm','Hand'])b[side+k].b.quaternion.copy(b[side+k].base);
   set(b[side+'ForeArm'],'pitch',side==='Left'?a.arm:-a.arm*.66);
  }
  rig.updateWorldMatrix(true,true);
  actor.pose='veille';
  if(rifle){
   rifle.position.set(-.043,1.119+br.ready*.093+d.shift*.20-.38*lowCover,.244+d.shift*.06);
   rifle.rotation.set(...guardCarryOrientation(br.ready,d.sweep,lowCover));
   if(actor.target&&actor.ai?.phase==='alerte'){
    rifle.position.set(.03,1.25-d.shift*.09,.275);
    const target=rig.worldToLocal(new T.Vector3(actor.target.x,actor.target.y,actor.target.z)).sub(rifle.position).normalize();
    rifle.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),target);
   }
   const cueLight=rifle.userData.chargeCue;
   if(cueLight){ cueLight.visible=actor.ai?.phase==='alerte'&&actor.ai.charge>.26;
    if(cueLight.visible)cueLight.scale.set(.017+actor.ai.charge*.016,.017+actor.ai.charge*.016,.007);}
   rifle.updateWorldMatrix(true,false);
   const sides=['Right','Left'];
   // Fit the whole prop to the shorter reach before posing either arm.
   // The glove sockets stay immutable in weapon space.
   for(let pass=0;pass<4;pass++)for(const [i,side] of sides.entries()){
    const g=actor.gloves[i],w=g.localToWorld(new T.Vector3(...GRIP.wrist));
    const u=b[side+'Arm'].b.getWorldPosition(new T.Vector3()),l=b[side+'ForeArm'].b.getWorldPosition(new T.Vector3()),e=b[side+'Hand'].b.getWorldPosition(new T.Vector3());
    const reach=u.distanceTo(l)+l.distanceTo(e)-.006,z=w.distanceTo(u);
    if(z>reach){
     const n=rig.worldToLocal(u.lerp(w,reach/z)).sub(rig.worldToLocal(w));
     rifle.position.add(n);rifle.updateWorldMatrix(true,false);
    }
   }
   for(const [i,side] of sides.entries()){
    const g=actor.gloves[i],w=g.localToWorld(new T.Vector3(...GRIP.wrist));
    armPose(actor,side,w,i===0?-.5:-.8);
   }
   actor.pose='arme tenue';
  } else if(d.radio>.001){
   const push=rig.worldToLocal(radio.getWorldPosition(new T.Vector3())).add(new T.Vector3(.005,-.096,.026));
   armPose(actor,'Right',rig.localToWorld(neutral.Right.clone().lerp(push,d.radio)),-1.36*d.radio);
   actor.pose='radio';
  } else if(d.console>.001){
   const touch=new T.Vector3(p.x+.476,p.y+.895+d.tap,p.z+.018);
   const from=rig.localToWorld(neutral.Right.clone());
   armPose(actor,'Right',from.lerp(touch,d.console),-1.35*d.console);
   actor.pose='console';
  }
  if(!rifle){
   actor.gloves[0].userData.animate({relax:.72-.27*d.radio+.19*d.console},.052);
   actor.gloves[1].userData.animate({relax:.73},.052);
  }
  for(const g of actor.gloves)g.userData.guardWristBridge.update();
  if(cue&&att.mix>.42)actor.pose=cue.role;
 };
 // Sample the original NOX motion relative to the first animation frame
 // and rotate that delta into this human's fitted joint frame. Do not copy
 // the source robot's absolute pose, joint positions or proportions.
 const hitA=new T.Quaternion(),hitB=new T.Quaternion();
 function applyImpactCapture(bones,age,weight){
  if(weight<=0)return;
  for(const [k,keys] of Object.entries(PAIN_BACK)){
   const joint=bones[k];if(!joint)continue;
   let j=0;while(j<keys.length-2&&keys[j+1][0]<age)j++;
   const a=keys[j],b=keys[j+1],u=Math.max(0,Math.min(1,(age-a[0])/(b[0]-a[0])));
   hitA.fromArray(a,1).slerp(hitB.fromArray(b,1),u);
   // Apply a relative swing around the new bind axes, preserving live arm pose.
   tmp.copy(joint.rotation).invert().multiply(hitA).multiply(joint.rotation);
   const factor=k.endsWith('Hand')?.24:k.includes('ForeArm')?.47:k.endsWith('Arm')?.44:k.endsWith('Shoulder')?.67:1;
   hitA.identity().slerp(tmp,weight*factor);
   joint.b.quaternion.multiply(hitA);
  }
 }
 const up=new T.Vector3(0,1,0),qFall=new T.Quaternion(),flat=new T.Quaternion(),look=new T.Vector3(),twist=new T.Quaternion();
 function groundSupport(a,full){
  const pos=new T.Vector3(),v=new T.Vector3();
  const low={all:Infinity,body:Infinity};
  a.rig.updateWorldMatrix(true,true);
  a.rig.traverse(m=>{
   if(!m.isSkinnedMesh||!m.visible)return;
   // updateWorldMatrix() visits children but does not call SkinnedMesh's
   // updateMatrixWorld() override. Refresh the attached inverse before
   // sampling CPU skinning, especially on the second contact pass.
   if(m.bindMode==='attached')m.bindMatrixInverse.copy(m.matrixWorld).invert();
   const body=m.name.startsWith('Visage'),height=[1.68,1.81,1.75][a.p.variant];
   const vertices=m.geometry.attributes.position;
   const retained=m.userData.guardContactVertices;
   for(let i=0;i<vertices.count;i+=full?1:11){
    if(retained&&!retained[i])continue;
    m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
    if(!Number.isFinite(v.y))continue;
    low.all=Math.min(low.all,v.y);
    pos.fromBufferAttribute(vertices,i);
    if(body&&Math.abs(pos.x)<.127&&pos.y>height*.41&&pos.y<height*.79)low.body=Math.min(low.body,v.y);
   }
  });
  const from=k=>Number.isFinite(low[k])?a.p.y+.007-low[k]:0;
  return {all:from('all'),body:from('body')};
 }
 function settleWeapon(a,d){
  const release=d.release??0;
  for(const [i,g] of a.gloves.entries())g.userData.animate(a.rifle?{grip:1-release,relax:.68*release,wrap:i===1}:{relax:.83},.052);
  if(!a.rifle||!a.fall.weapon)return;
  const {rifle,fall:f,p}=a,w=f.weapon;
  const y=p.y+.065+(1-d.release)**2*(w.from.y-p.y-.065);
  rifle.position.set(w.from.x+(w.to.x-w.from.x)*d.release,y,w.from.z+(w.to.z-w.from.z)*d.release);
  rifle.quaternion.copy(w.q).slerp(w.end,d.release);

 }
 const clipA=new T.Quaternion(),clipB=new T.Quaternion();
 function capturedBackFall(a,age,u){
  const {rig,bones:b,fall:f,p}=a,clip=JANUS_BACK_FALL[p.variant];
  // Keep the source's loss of balance, contact and final settling, but
  // shorten its long stationary hold to match an immediate game hit.
  const phase=u<.22?.46*(u/.22):.46+.54*((u-.22)/.78);
  const j=Math.min(clip.frames.length-2,Math.floor(phase*(clip.frames.length-1)));
  const w=phase*(clip.frames.length-1)-j,A=clip.frames[j],B=clip.frames[j+1];
  const lerp=(x,y,v)=>x+(y-x)*v;
  const fade=ease(.018,.29,u),turn=ease(.015,.48,u),advance=ease(.23,.85,u);
  const face=Math.atan2(-f.dx,-f.dz);
  flat.setFromAxisAngle(up,face);
  rig.quaternion.copy(qFall.setFromAxisAngle(up,p.yaw)).slerp(flat,turn);
  rig.position.set(lerp(p.x,f.x,advance),p.y,lerp(p.z,f.z,advance));
  for(let i=0;i<clip.joints.length;i++){
   const k=clip.joints[i],joint=b[k];if(!joint)continue;
   const n=3+i*4;
   joint.b.quaternion.copy(f.boneMap[k]??joint.base).slerp(clipA.fromArray(A,n).slerp(clipB.fromArray(B,n),w),fade);
  }
  // Preserve the original hip trajectory, in the cabin's fitted fall direction.
  const hip=b.Hips,offset=new T.Vector3(
   lerp(A[0],B[0],w)*.72,lerp(A[1],B[1],w),lerp(A[2],B[2],w)*.96);
  hip.b.position.copy(hip.origin).lerp(f.hip,1-fade);
  const hipParent=hip.b.parent.getWorldQuaternion(clipA).invert().multiply(rig.getWorldQuaternion(clipB));
  hip.b.position.addScaledVector(offset.applyQuaternion(hipParent),fade);
  applyImpactCapture(b,Math.min(.41667,age),hitCaptureWeight(age,f.zone)*(1-ease(.18,.36,u)));
  const support=groundSupport(a,u>=1);
  // Contact with the actual mesh, not the raw mocap skeleton floor.
  const floorWeight=ease(.39,.76,u);
  if(u>=1)rig.position.y+=support.all;
  else rig.position.y+=Math.max(-.075*floorWeight,Math.min(.80,support.all));
 }
 const downPose=(a,time)=>{
  const {rig,p,fall:f,bodyShade,bones:b}=a;
  const age=Math.max(0,time-f.start),u=Math.min(1,age/f.duration),d=fallMotion(f,p,u);
  if(!f.settled&&f.captured){
   capturedBackFall(a,age,u);
   if(u>=1){f.settled=true;f.restSpine=b.Spine2.b.quaternion.clone();a.pose='neutralisé';}
   else a.pose='chute';
  }else if(!f.settled){
   for(const [k,q] of f.bones)b[k].b.quaternion.copy(q);
   const hip=b.Hips;
   hip.b.position.copy(f.hip);
   if(hip.down)hip.b.position.addScaledVector(hip.down,-.12*d.fold*(1-d.land));
   flat.setFromAxisAngle(up,d.face);
   qFall.setFromAxisAngle(look.set(f.dz,0,-f.dx),d.roll).multiply(flat);
   rig.quaternion.copy(qFall).premultiply(twist.setFromAxisAngle(look.set(f.dx,0,f.dz),d.twist));
   rig.position.set(d.x,d.y,d.z);
   const point=(v)=>new T.Vector3(f.x+f.dx*v[0]+f.dz*v[1],p.y+v[2],f.z+f.dz*v[0]-f.dx*v[1]);
   const lean=(k,v)=>b[k].b.quaternion.multiply(tmp.setFromAxisAngle(b[k].pitch,v));
   lean('Spine1',.26*d.fold*(1-d.land)-.055*d.settle);
   lean('Spine2',.22*d.fold*(1-d.land)+.065*d.settle);
   lean('Head',.26*d.fold*(1-d.land)-.13*d.settle);
   b.Head.b.quaternion.multiply(tmp.setFromAxisAngle(b.Head.yaw,d.headTurn));
   applyImpactCapture(b,Math.min(.41667,age),hitCaptureWeight(age,f.zone));
   const placeLimbs=(referenceLift=0)=>{
    if(d.small)return;
    for(const [i,side] of ['Left','Right'].entries()){
     const k=settlingContacts(f,p,i),foot=b[side+'Foot'],hand=b[side+'Hand'];
     const footTarget=f.feet[i].clone().lerp(point(k.foot),d.feet[i]);
     const handTarget=f.hands[i].clone().lerp(point(k.hand),d.hands[i]);
     // If the pelvis settles lower, the ankle and palms remain on the deck,
     // with adequate clearance for boots and for the palm thickness.
     footTarget.y+=referenceLift*.28;
     handTarget.y+=referenceLift*.20;
     const arc=Math.sin(d.hands[i]*Math.PI);
     handTarget.y+=arc*(i===0?.10:.056);
     const kneePole=point(k.knee);
     kneePole.y+=.45*(1-d.land);
     if(d.feet[i]>0)boundedLeg(a,side,footTarget,kneePole);
     if(d.hands[i]<=0)continue;
     boundedArm(a,side,handTarget,
      f.elbows[i].clone().lerp(point(k.elbow),d.hands[i]));
     const toeLift=f.kind==='bascule'?(i===0?.73:.45):(i===0?.38:.23);
     const facing=new T.Quaternion().setFromEuler(new T.Euler(-toeLift*d.land,d.face+(i===0?.17:-.24),d.twist*.46,'YXZ'));
     foot.b.quaternion.copy(foot.b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(f.footQ[i].clone().slerp(facing.multiply(foot.rotation),d.feet[i])));
     // The wrist follows its forearm and opens a little as it settles.
     lean(side+'Hand',.12*d.land*(i===0?-1:1));
    }
   };
   placeLimbs();
   if(u>0){
    const support=groundSupport(a,u>=1);
    if(u>=1&&!d.small){
     // Pelvis/shoulders are the support, not a rotated toe or an outstretched fingertip.
     const drop=Math.max(-.27,Math.min(.25,support.body));
     rig.position.y+=drop;
     const read=groundSupport(a,true);
     placeLimbs(Math.max(0,Math.min(.28,read.all))+.065);
     const final=groundSupport(a,true);
     rig.position.y+=Math.max(0,Math.min(.07,final.all));
    }else{
     // Progressive contact is allowed to lower the body late, not hover
     // at the height of the earliest boot contact for the final quarter.
     const lo=d.land>.77?-.14*ease(.77,1,d.land):0;
     rig.position.y+=Math.max(lo,Math.min(.80,support.all));
    }
   }
   if(u>=1){f.settled=true;f.restSpine=b.Spine2.b.quaternion.clone();a.pose='neutralisé';}
   else a.pose='chute';
  }
  for(const c of Object.values(a.contacts))c.visible=u<.20;
  bodyShade.visible=rig.visible&&u>.55&&f.span>0;
  if(bodyShade.visible){
   bodyShade.position.set(f.x+f.dx*.79,p.y+.012,f.z+f.dz*.79);
   bodyShade.rotation.y=Math.atan2(f.dx,f.dz);
  }
  if(!f.settled||!f.weaponDone){
   settleWeapon(a,d);for(const g of a.gloves)g.userData.guardWristBridge.update();
   if(f.settled)f.weaponDone=true;
  }
  if(f.settled){
   b.Spine2.b.quaternion.copy(f.restSpine).multiply(tmp.setFromAxisAngle(b.Spine2.pitch,.005*Math.sin(age*2.7)));
  }
 };
 function stepDefense(dt,t,ctx){
  activeIds=new Set();
  if(!ctx?.player||!ctx?.active)return;
  if(ctx.game)policy?.bind?.(ctx.game,ctx.obstacles);
  // Select only the nearby squad; other posts exist but cannot patrol or fire.
  const source=ctx.player,eye={x:source.x,y:(source.elevation||0)+1.4,z:source.z};
  const nearby=actors.filter(({p,fall,rig})=>!fall&&(actors.length<=GUARD_ACTIVE_LIMIT||rig.visible)&&
    Math.hypot(p.x-source.x,p.z-source.z)<=(policy?.range??(policy?.pursuit?32:19))&&(!policy?.active||policy.active(p,ctx)));
  const squad=rankGuards(nearby,eye,GUARD_ACTIVE_LIMIT);
  activeIds=new Set(squad.map(a=>a.p.id));
  for(const a of actors)if(!activeIds.has(a.p.id)){a.target=null;if(!a.fall)a.defender.rest?.();}
  for(const a of squad){
   const {p,rig,defensePlan:plan}=a;
   const player=ctx.player,eye={x:p.x,y:p.y+1.49-.46*(p.crouchBlend||0),z:p.z};
   const landing=p.index>0?towers[p.index-1]?.ladder:null;
   const atLanding=!!landing&&Math.abs((player.elevation||0)-landing.top)<.24&&Math.hypot(player.x-landing.x,player.z-landing.step)<.87;
   const cue=policy?.sight?.(p,player,ctx,a.defender)??guardAwareness(p,player,ctx.wall,ctx.climbing||atLanding);
   // A notified observer can keep watching a visible avatar near the station
   // even after turning; denied line-of-sight always cancels a firing cue.
   const seen=!!cue&&!(offline&&plan.kind==='poste'&&Math.abs((player.elevation||0)-p.y)>.75);
   const target={x:player.x,y:(player.elevation||0)+(player.crouched?1.00:1.26),z:player.z};
   a.target=seen?target:null;
   a.ai=a.defender.step(dt,{
    active:true,visible:seen,player,controlsLocked:ctx.climbing,pursuit:policy?.pursuit,worldTime:t,
    walkable:(v,_from,_home,coverRoute)=>policy?.walkable?policy.walkable(plan,v,ctx,coverRoute):janusDefenderCanStep(coverRoute?guardShelterArea(plan):plan,v,towers,ctx.obstacles,player),
    takingCover:seen&&ctx.playerThreatened,
    findShelter:()=>policy?.walkable&&!p.nativeJanus?findJanusShelter(p,plan,towers,ctx,target,{walkable:v=>policy.walkable(plan,v,ctx,true),area:plan}):findJanusShelter(p,plan,towers,ctx,target),
    shelterValid:cover=>guardShelterValid(p,cover,target),
    clearToPulse:plan.kind==='impulsion'&&seen&&!ctx.wall(eye,target),
    allowPulse:()=>t-lastGuardPulse>1.18
   });
   const {x,y,z,yaw,feet,moving,pulse,discovery}=a.ai;
   const blend=a.locomotion?.blend??0;
   a.locomotion={feet,blend:Math.max(0,Math.min(1,blend+(moving?1:-1)*dt*6.8))};
   p.x=x;p.z=z;p.y=y;p.yaw=yaw;
   const duck=a.ai.crouch??+(a.ai.phase==='couvert'||a.ai.phase==='repli');
   p.crouchBlend=(p.crouchBlend||0)+(duck-(p.crouchBlend||0))*(1-Math.exp(-11*dt));
   rig.position.set(x,y,z);rig.rotation.y=yaw;
   if(discovery)ctx.onNotice?.(plan);
   if(a.ai.aimAt)a.target=a.ai.aimAt;else if(a.ai.aiming===false)a.target=null;
   if(pulse&&a.rifle&&a.target){
    const goal=a.target;
    // Solve the pose first; emit the orb from the visible muzzle rather
    // than from the avatar rig's origin.
    poseActor(a,t);
    const muzzle=a.rifle.localToWorld(new T.Vector3(0,.026,.325));
    const shot=!ctx.wall(eye,muzzle)&&!ctx.wall(muzzle,goal)&&(!a.defender.clearLane||a.defender.clearLane(muzzle,goal))&&ctx.fire(muzzle,goal,a.ai);
    if(shot){lastGuardPulse=t;a.human?.fire?.();}
    a.defender.fired?.(!!shot);
    if(shot&&a.defender.snapshot().reloading)a.human?.reload?.();
   }
  }
 }
 function hitbox(start,end,max,active){
  let best=null,near=max;
  for(const a of actors){
   const {p}=a;
   if(a.fall||(actors.length>GUARD_ACTIVE_LIMIT&&view?.player&&!a.rig.visible)||p.x<Math.min(start.x,end.x)-.56||p.x>Math.max(start.x,end.x)+.56||
      p.z<Math.min(start.z,end.z)-.56||p.z>Math.max(start.z,end.z)+.56||
      p.y>Math.max(start.y,end.y)||p.y+1.90<Math.min(start.y,end.y)||active&&!active(p))continue;
   const hit=guardShot(p,start,end,near);
   if(hit){
    near=hit.t;
    const model=a.human?.root??a.rig;
    hit.visualTargetId=model.uuid;
    trackAnimatedArmor({id:hit.visualTargetId},model);
    best=hit;
   }
  }
  return best;
 }
 // Corps à portée de poing (armor-combat.js) : les gardes ne sont pas dans game.enemies, le corps à corps les trouve ici.
 function bodies(){
  const list=[];
  for(const a of actors){
   if(a.fall||!a.rig.visible)continue;
   list.push(a.body??={guard:true,id:'human-janus:'+a.p.id,guardId:a.p.id,radius:.3,aimHeight:1.32,get x(){return a.p.x;},get z(){return a.p.z;},get elevation(){return a.p.y;},get yaw(){return a.p.yaw+Math.PI;},
    get maxHp(){return a.defender.entity?.maxHp??GUARD_MELEE_HP;},get hp(){return a.fall?0:a.defender.entity?.hp??a.meleeHp??GUARD_MELEE_HP;},
    get stunnedUntil(){return a.defender.entity?.stunnedUntil??0;},set stunnedUntil(v){if(a.defender.entity)a.defender.entity.stunnedUntil=v;},
    shove:(x,z)=>a.defender.shove?.(x,z)});
  }
  return list;
 }
 function impact(target,bullet,clock,random){
  const a=byId.get(target.guardId);if(!a||a.fall)return null;
  // Soldat en gilet : une balle au corps le blesse et le fait décrocher, la tête le neutralise.
  if(a.defender.wound?.(target.zone,bullet,view?.player)){if(bullet.struck)a.human?.struck?.(bullet.struck);else a.human?.hit?.(target.zone==='haut');return {wounded:true,hp:a.defender.snapshot().hp};}
  // Garnison sans points de vie (chapitre 8) : une balle suffit toujours, mais il faut plusieurs coups à mains nues.
  if(bullet.struck&&!a.defender.wound){a.meleeHp=(a.meleeHp??GUARD_MELEE_HP)-(bullet.damage||0);if(a.meleeHp>0){a.human?.struck?.(bullet.struck);return {wounded:true,hp:a.meleeHp};}}
  a.defender.fall?.();
  const fall=guardFall(a.p,target,bullet,random),{p,bones,rifle,gloves}=a;
  const world=(k)=>bones[k].b.getWorldPosition(new T.Vector3());
  const f=a.fall={...fall,start:clock,struck:bullet.struck,hip:bones.Hips.b.position.clone(),
   zone:target.zone,bones:Object.entries(bones).map(([k,b])=>[k,b.b.quaternion.clone()]),
   hands:['LeftHand','RightHand'].map(world),feet:['LeftFoot','RightFoot'].map(world),
   footQ:['LeftFoot','RightFoot'].map(k=>bones[k].b.getWorldQuaternion(new T.Quaternion())),
   elbows:['LeftForeArm','RightForeArm'].map(world)};
  f.boneMap=Object.fromEntries(f.bones);
  // Complete mocap only on the wide axis of the badge booth. In the
  // towers, its lateral sweep can't fit between the furniture and hatch.
  f.captured=(p.id==='controle-badges'||p.wideFall)&&fall.kind==='bascule'&&Math.abs(fall.dx)>.76;
  if(f.captured)f.duration=1.68;

  if(rifle){
   if(a.rig.visible)nano.gearHit(rifle);
   if(rifle.userData.chargeCue)rifle.userData.chargeCue.visible=false;
   for(const [i,g] of gloves.entries()){
    bones[i===0?'RightHand':'LeftHand'].b.attach(g);
    g.userData.setBaseQuaternion(g.quaternion);
    g.userData.setBasePosition(g.position.toArray());
   }
   mounted.attach(rifle);
   const drop={x:f.x+f.dx*.48-f.dz*.27,z:f.z+f.dz*.48+f.dx*.27};
   if(p.fallWalkable&&!p.fallWalkable(drop.x,drop.z,.23))Object.assign(drop,{x:f.x,z:f.z});
   f.weapon={from:rifle.position.clone(),q:rifle.quaternion.clone(),to:drop,
    end:new T.Quaternion().setFromEuler(new T.Euler(0,Math.atan2(f.dx,f.dz)-.18,Math.PI/2.5))};
  }
  a.pose='chute';return fall;
 }
 function near(player,blocked,parts){
  const y=player.elevation||0;
  let best=null,dist=2.1;
  for(const a of actors){
   if(a.pose!=='neutralisé'||(actors.length>GUARD_ACTIVE_LIMIT&&view?.player&&!a.rig.visible)||a.loot||parts?.has(a.p.id)||Math.abs(y-a.p.y)>.56)continue;
   const f=a.fall,target={x:f.x+f.dx*.79,y:a.p.y+.30,z:f.z+f.dz*.79};
   const d=Math.hypot(player.x-target.x,player.z-target.z);
   if(d<dist&&!blocked?.({x:player.x,y:y+1.00,z:player.z},target)){
    dist=d;best={id:a.p.id,label:GUARD_PARTS_LABEL};
   }
  }
  return best;
 }
 return {ready,stepDefense,hitbox,bodies,impact,near,collectNeutralized(parts){return autoCollectGuardParts(actors,parts);},collect(id,parts){
  const a=byId.get(id);
  if(!a||a.pose!=='neutralisé'||a.loot||!parts.collect(id))return false;
  a.loot=true;a.module.visible=false;return true;
 },reset(filter=null){
  nano.reset();
  last=-Infinity;lastGuardPulse=-Infinity;activeIds.clear();
  for(const a of actors){
   if(filter&&!filter(a.p))continue;
   a.meleeHp=undefined;
   if(a.rifle&&a.fall){
    a.rig.add(a.rifle);a.rifle.visible=true;
    for(const g of a.gloves){
     a.rifle.add(g);const socket=g.userData.janusSocket;
     g.userData.setBasePosition(socket.position.toArray());g.userData.setBaseQuaternion(socket.quaternion);g.scale.copy(socket.scale);
     for(let i=0;i<8;i++)g.userData.animate({grip:1,wrap:g===a.gloves[1]},.06);
    }
   }
   a.fall=null;a.loot=false;a.pose='veille';a.attention={yaw:0,pitch:0,mix:0,stamp:-Infinity};a.module.visible=true;a.bodyShade.visible=false;
   const {rig,p}=a;Object.assign(p,a.home,{crouchBlend:0});a.defender.reset();a.ai=null;a.locomotion=null;a.target=null;rig.position.set(p.x,p.y,p.z);rig.rotation.set(0,p.yaw,0);
   for(const c of Object.values(a.contacts))c.visible=true;
  }
 },setView(v){view=v;},setOffline(v){offline=!!v;},update(t,e){
  if(!e||!actors.length)return;
  const tick=t<last||t-last>=1/(low?12:20);
  if(tick)last=t;
  const near=actors.filter(({p})=>Math.hypot(p.x-e.x,p.y-e.y,p.z-e.z)<(low?27:40)&&(!policy?.visible||policy.visible(p,view)));
  const screen=new Set(rankGuards(near,e,guardVisibleLimit(low),2.7));
  for(const actor of actors){
   const {rig,p}=actor,enter=!rig.visible&&screen.has(actor);
   rig.visible=screen.has(actor);
   if(actor.fall&&actor.rifle)actor.rifle.visible=rig.visible;
   if(!rig.visible)actor.bodyShade.visible=false;
   else if(tick||enter)actor.rangers.userData.setNearDetail(Math.hypot(p.x-e.x,p.y-e.y,p.z-e.z)<(low?7:13));
   // The capped squad is animated; a pending off-screen fall can still
   // settle at its normal clock time so progress and loot do not change.
   if(actor.fall&&actor.pose==='chute'&&(rig.visible||t>=actor.fall.start+actor.fall.duration))downPose(actor,t);
   else if((tick||enter)&&rig.visible)actor.fall?downPose(actor,t):poseActor(actor,t);
   if(!rig.visible)actor.bodyShade.visible=false;
  }
  const dtH=lastHumanT===null||t===lastHumanT?0.016:Math.min(.1,Math.max(.001,t-lastHumanT));lastHumanT=t;nano.update(dtH);
  if(humansOn)for(const actor of actors)syncHuman(actor,t,dtH);
 },stats(){return {rig:'NOX-1',bytes,error,offline,nano:nano.stats(),budget:{decision:GUARD_ACTIVE_LIMIT,render:guardVisibleLimit(low),active:activeIds.size},posts:actors.map(({rig,p,pose,fall,loot,ai})=>({id:p.id,weapon:p.weapon,pose,visible:rig.visible,fall:fall?.kind??null,motion:fall?(fall.captured?'Mixamo · chute':'Mixamo · impact') : null,defense:fall?'neutralisé':ai?.phase??'poste',pulses:ai?.pulses??0,loot,position:{x:rig.position.x,y:rig.position.y,z:rig.position.z}}))};},dispose(){disposed=true;nano.dispose();clean();actors.length=0;byId.clear();}};
}
