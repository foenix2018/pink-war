import {gunzipSync} from './vendor/fflate.module.js';

export const ANTONY_COMMAND=Object.freeze({
 id:'commander-antony',label:'Tony',title:'Chef du commandement',
 deskIndex:2,approach:Object.freeze({x:-17.53,z:-8.92,y:0}),
 near:10,hipsY:.551,
});
const required=['Hips','Spine','Spine1','Spine2','Neck','Head',
 'LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand',
 'LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase'];
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const source=new URL('./assets/hideout/Antony_V15_Commandement.glb.gz',import.meta.url);

// Les expressions ne bougent que le visage : la tenue, qui partage ses sommets, n'en garde pas une copie (8 Mo de mémoire graphique chacune).
export function visageSeul(geometry){
 const cibles=geometry.morphAttributes.position,ids=geometry.index?.array;if(!cibles?.length||!ids)return false;
 for(const c of cibles)for(let i=0;i<ids.length;i++){const k=ids[i];if(Math.abs(c.getX(k))+Math.abs(c.getY(k))+Math.abs(c.getZ(k))>1e-6)return false;}
 geometry.morphAttributes={};return true;
}
export function createCommanderAntony(T,{desk,host,fetcher=globalThis.fetch,readGltf}={}){
 const root=new T.Group();
 root.name='Tony · chef du commandement AEGIS';
 if(desk){
  root.position.set(desk.x,0,desk.seatZ);
  root.rotation.y=desk.seatZ>desk.z?Math.PI:0;
 }
 host.add(root);
 const scratch=new T.Vector3(),worldAim=new T.Vector3(),qModel=new T.Quaternion(),qParent=new T.Quaternion();
 const qHand=new T.Quaternion(),qTwist=new T.Quaternion(),dorsal=new T.Vector3(),axis=new T.Vector3(),projectedUp=new T.Vector3(),cross=new T.Vector3();
 const handAxis=new T.Vector3(0,-.96,.28).normalize();
 let avatar=null,bones={},rest=[],mixer=null,task=null,disposed=false,active=null,last=0,elapsed=0,look=0;
 let clips=new Map(),mode='assise',renderTriangles=0;
 const modelWorld=()=>{root.updateMatrixWorld(true);root.getWorldQuaternion(qModel);};
 const restore=()=>{
  for(const [bone,p,q,s] of rest){bone.position.copy(p);bone.quaternion.copy(q);bone.scale.copy(s);}
 };
 function direct(boneName,childName,x,y,z){
  const bone=bones[boneName],child=bones[childName];
  scratch.copy(child.position).normalize();
  bone.parent.updateWorldMatrix(true,false);bone.parent.getWorldQuaternion(qParent).invert();
  worldAim.set(x,y,z).normalize().applyQuaternion(qModel).applyQuaternion(qParent);
  bone.quaternion.setFromUnitVectors(scratch,worldAim);
  bone.updateWorldMatrix(false,false);
 }
 // Specify directions in avatar coordinates: +Z is the face, knees and toes.
 // This keeps seating and hands on the same anchors even if the whole desk rotates.
 function seat(t=0,attention=0){
  if(!avatar)return;
  restore();modelWorld();
  const hip=bones.Hips;
  hip.position.y=ANTONY_COMMAND.hipsY-hip.parent.position.y;
  bones.Spine.rotation.x=.045+.012*Math.sin(t*1.49);
  bones.Spine1.rotation.x=.037+.009*Math.sin(t*1.49);
  bones.Spine2.rotation.y=.042*attention;
  bones.Neck.rotation.y=.27*attention;
  bones.Head.rotation.x=.035+.018*Math.sin(t*1.49+.55);
  bones.Head.rotation.y=.11*attention;
  for(const [side,s] of [['Left',1],['Right',-1]]){
   direct(side+'UpLeg',side+'Leg',s*.115,-.22,1);
   direct(side+'Leg',side+'Foot',-.06*s,-1,.12);
   direct(side+'Foot',side+'ToeBase',.03*s,-.30,1);
   direct(side+'Arm',side+'ForeArm',s*.095,-1,.57);
   // Slow sober movement, one hand hovering over the keyboard.
   direct(side+'ForeArm',side+'Hand',s*.025,.12+(s===1?.025*Math.sin(t*1.85):0),1);
   const hand=bones[side+'Hand'];
   hand.rotation.x=(s===1?.16+.045*Math.sin(t*1.85):.13);
   hand.updateWorldMatrix(true,false);hand.getWorldQuaternion(qHand);
   axis.copy(handAxis).applyQuaternion(qHand);
   dorsal.set(s,0,0).applyQuaternion(qHand);
   projectedUp.set(0,1,0).addScaledVector(axis,-axis.y).normalize();
   const turn=Math.atan2(axis.dot(cross.crossVectors(dorsal,projectedUp)),dorsal.dot(projectedUp));
   hand.quaternion.multiply(qTwist.setFromAxisAngle(handAxis,turn*.84));
  }
  root.updateMatrixWorld(true);
 }
 async function fetchAvatar(){
  if(disposed)return false;
  if(task)return task;
  task=(async()=>{
   let model;
   try{
    if(readGltf)model=await readGltf();
    else{
     const [response,{GLTFLoader}]=await Promise.all([fetcher(source),import('./vendor/s19-gltf-loader.js')]);
     if(!response.ok)throw Error('Tony V15 '+response.status);
     let bytes=new Uint8Array(await response.arrayBuffer());
     if(bytes[0]===31&&bytes[1]===139)bytes=gunzipSync(bytes);
     model=await new GLTFLoader().parseAsync(bytes.buffer,'');
    }
    const byName=Object.fromEntries(required.map(n=>[n,model.scene.getObjectByName(n)]));
    if(required.some(n=>!byName[n])||model.animations.length!==39)throw Error('Rig Tony incomplet');
    if(disposed){free(model.scene);return false;}
    bones=byName;rest=Object.values(bones).map(b=>[b,b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
    avatar=model.scene;avatar.name='Tony / portrait V15';
    avatar.traverse(o=>{if(o.isMesh){
     o.castShadow=false; o.receiveShadow=false;
     // Original rig bounds describe the upright character, not the seated pose.
     o.frustumCulled=false;visageSeul(o.geometry);
     renderTriangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
    }});
    root.add(avatar);mixer=new T.AnimationMixer(avatar);clips=new Map(model.animations.map(c=>[c.name,c]));
    seat();return true;
   }catch(error){if(model?.scene&&!avatar)free(model.scene);if(!disposed)console.warn('Tony / Commandement',error);return false;}
  })();
  return task;
 }
 function free(model){
  const geos=new Set(),mats=new Set(),maps=new Set(),bitmaps=new Set();
  model.traverse(o=>{if(o.isMesh){geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);}if(o.isSkinnedMesh)o.skeleton?.dispose?.();});
  for(const g of geos)g.dispose();for(const m of mats){for(const k of ['map','normalMap','metalnessMap','roughnessMap'])if(m?.[k]){maps.add(m[k]);const i=m[k].source?.data;if(typeof i?.close==='function')bitmaps.add(i);}m?.dispose?.();}for(const t of maps)t.dispose();for(const i of bitmaps)i.close();model.removeFromParent();
 }
 function approach(player,now=(globalThis.performance?.now()??0)/1000){
  if(disposed)return;
  const delta=last?clamp(now-last,0,.083):0;last=now;
  const dx=(player?.x??Infinity)-root.position.x,dz=(player?.z??Infinity)-root.position.z;
  const distance=Math.hypot(dx,dz);const near=distance<=ANTONY_COMMAND.near&&Math.abs(player?.elevation??player?.y??99)<1.2;
  if(!avatar){if(near)void fetchAvatar();return;}
  // Un étage plus bas ou plus haut, il n'est pas dessiné à travers le plancher.
  if(distance>24||Math.abs(player?.elevation??player?.y??0)>3){root.visible=false;return;}
  root.visible=true;
  if(active){mixer.update(delta);return;}
  if(!near)return;
  elapsed+=delta;
  const target=distance<3.6?clamp(dx/(Math.abs(dz)+.5),-.7,.7):0;
  look+=(target-look)*Math.min(1,delta*3.1);
  // One update every 33 ms is plenty for a seated background actor.
  if(elapsed>=.033){clock+=elapsed;elapsed=0;seat(clock,look);}
 }
 let clock=0;
 function sit(){
  mixer?.stopAllAction();active=null;mode='assise';seat(clock,look);
 }
 function playMovement(name){
  const clip=clips.get(name);if(!clip||disposed||!avatar)return false;
  mixer.stopAllAction();restore();active=mixer.clipAction(clip);active.reset().play();mode=name;return true;
 }
 function snapshot(){
  return {id:ANTONY_COMMAND.id,name:ANTONY_COMMAND.label,title:ANTONY_COMMAND.title,ready:!!avatar,mode,
   at:{x:root.position.x,y:root.position.y,z:root.position.z},triangles:renderTriangles,
   motions:[...clips.keys()]};
 }
 const controller={root,load:fetchAvatar,update:approach,snapshot,sit,playMovement,
  dispose(){if(disposed)return;disposed=true;mixer?.stopAllAction();if(avatar){mixer?.uncacheRoot(avatar);free(avatar);}delete root.userData.commander;root.removeFromParent();}};
 // A scene script can request an original movement without making Tony a playable hero.
 root.userData.commander={playMovement,sit,snapshot};
 return controller;
}
