import {createImpactMotion} from './enemy-body-response.js';
import * as T from './vendor/three.webgpu.min.js';
import {reco1MotionAssets} from './reco1-assets.js';
import {createReco1Pose} from './reco1-pose.js';
import {enemyScale} from './enemy-combat.js';
import {enemyAlertState,ENEMY_OPTICS} from './enemy-alert.js';
import {rempartSurfaces} from './rempart-surfaces.js';
import {rempartGeometry} from './enemy-rempart-model.js';
import {REMPART,setRempartWeaponMotion,clearRempartWeaponMotion} from './rempart-profile.js';
import {createRempartLegRetarget} from './rempart-locomotion.js';
const geometryCache=new Map(),materialCache=new WeakMap();const supportCache=new Map();
function footSupportPoints(detail,chassisFinish){
 const key=detail+(chassisFinish==='m12'?':m12':'');if(supportCache.has(key))return supportCache.get(key);
 const low=rempartGeometry(detail,chassisFinish),supports=new Map();
 for(const side of ['Right','Left']){
  const slot=low.names.indexOf(side+'Foot'),vertices=[];
  for(const part of low.parts){if(!['plate','dark','metal'].includes(part.key))continue;const p=part.geometry.attributes.position,ids=part.geometry.attributes.skinIndex;for(let i=0;i<p.count;i++)if(ids.getX(i)===slot)vertices.push(new T.Vector3().fromBufferAttribute(p,i));}
  const selected=new Set();for(const x of [-8,-4,-2,-1,-.5,-.2,-.12,-.08,-.05,-.025,0,.025,.05,.08,.12,.2,.5,1,2,4,8])for(const z of [-8,-4,-2,-1,-.5,-.2,-.12,-.08,-.05,-.025,0,.025,.05,.08,.12,.2,.5,1,2,4,8]){let best=null,min=Infinity;for(const v of vertices){const d=x*v.x+v.y+z*v.z;if(d<min){min=d;best=v;}}selected.add(best);}
  const unique=new Map();for(const p of selected)unique.set(p.toArray().map(v=>v.toFixed(5)).join(','),p);supports.set(side,[...unique.values()]);
 }
 supportCache.set(key,supports);return supports;
}
export function createRempart({elite=false,environment=null,detail='high',chassisFinish=null}={}){
 const asset=reco1MotionAssets(),states={motion:'idle',aim:false,mode:'patrol'},root=new T.Group(),visual=new T.Group();
 const armRest=new Map(),aimQ=new T.Quaternion(),parentQ=new T.Quaternion(),point=new T.Vector3(),shoulderPoint=new T.Vector3(),direction=new T.Vector3(),delta=new T.Quaternion();
 const isM12=chassisFinish==='m12';
 let bodyBind=null,lastEnemy=null;const bodyMotion=new T.Matrix4(),weaponOffset={x:0,y:0,z:0};
 // Elbows follow a point on the moving thorax; aiming stabilises orientation,
 // rather than pinning the weapon in the character's stationary root frame.
 const rempartRig={proportions:REMPART.proportions,limitRunHover:!isM12,afterPose:({actor,bones,pose:p})=>{
  const thorax=bones.get('mixamorigSpine2');
  if(!bodyBind)bodyBind=thorax.matrixWorld.clone().invert();
  bodyMotion.multiplyMatrices(thorax.matrixWorld,bodyBind);
  for(const side of ['Right','Left']){
   const upper=bones.get('mixamorig'+side+'Arm'),fore=bones.get('mixamorig'+side+'ForeArm');
   upper.getWorldPosition(shoulderPoint);
   if(!armRest.has(side))armRest.set(side,{upper:upper.getWorldQuaternion(new T.Quaternion()),fore:fore.getWorldQuaternion(new T.Quaternion()),direction:fore.getWorldPosition(new T.Vector3()).sub(shoulderPoint).normalize()});
   const rest=armRest.get(side),right=side==='Right';
   point.set(right?-.52:.52,1.20+(right?0:(p.guard||0)*.06),.025).applyMatrix4(bodyMotion);
   if(!right&&!isM12){point.z+=.13*(p.guard||0);point.x-=.145*(p.guard||0);}
   if(!right)point.y=Math.max(isM12?1.02:1.15,point.y); // Keep the long shield clear of the floor when ducking.
   if(right){weaponOffset.x=-(point.x+.52);weaponOffset.y=point.y-1.20+REMPART.crouchDrop*(p.coverCrouch||0);weaponOffset.z=-(point.z-.025);}
   direction.copy(point).sub(shoulderPoint).normalize();delta.setFromUnitVectors(rest.direction,direction);
   aimQ.copy(delta).multiply(rest.upper);upper.quaternion.copy(upper.parent.getWorldQuaternion(parentQ).invert().multiply(aimQ));actor.updateMatrixWorld(true);
   fore.position.copy(fore.parent.worldToLocal(point));
   aimQ.setFromEuler(new T.Euler(right?-(p.aimPitch||0):-(p.guard||0)*.10,right?p.aimYaw||0:isM12?0:-.51*(p.guard||0),0,'YXZ')).multiply(rest.fore);
   fore.quaternion.copy(fore.parent.getWorldQuaternion(parentQ).invert().multiply(aimQ));actor.updateMatrixWorld(true);
  }
 }};
 const pose=createReco1Pose(asset,states,rempartRig);
 pose.gun.visible=false;pose.setPose({aimPitch:0,aimYaw:0});pose.update(0,0,0);
 root.add(visual);visual.rotation.y=Math.PI;root.scale.setScalar(enemyScale('bulwark',elite));
 const wear=rempartSurfaces(T,!isM12);
 const materialKey=environment||asset;
 let entries=materialCache.get(materialKey);if(!entries){entries=new Map();materialCache.set(materialKey,entries);}
 let base=entries.get(isM12);
 if(!base){base={
  plate:new T.MeshStandardMaterial({color:0x656163,map:wear.paint,roughnessMap:wear.rough,bumpMap:wear.height,bumpScale:.002,roughness:.60,metalness:.76,envMap:environment,envMapIntensity:.55}),
  dark:new T.MeshStandardMaterial({color:0x171a1c,roughness:.68,metalness:.7,envMap:environment,envMapIntensity:.5}),
  metal:new T.MeshStandardMaterial({color:0x555053,roughness:.40,metalness:.85,envMap:environment,envMapIntensity:.7}),
  red:new T.MeshBasicMaterial({color:0xff0a21,map:wear.signal,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),
  eye:new T.MeshBasicMaterial({color:ENEMY_OPTICS.idle,map:wear.signal,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),
  mark:new T.MeshStandardMaterial({color:0xa6a198,map:wear.paint,roughness:.86,metalness:.25,polygonOffset:true,polygonOffsetFactor:-1}),
  decal:new T.MeshStandardMaterial({color:0xffffff,map:wear.stencil,transparent:true,alphaTest:.3,roughness:.95,metalness:.05,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 };entries.set(isM12,base);}
 const materials={...base,eye:base.eye.clone()};
 if(isM12){materials.plate=base.plate.clone();materials.plate.color.setHex(0x505357);materials.plate.roughness=.84;materials.plate.metalness=.62;materials.plate.bumpScale=.0012;}
 const variant=detail+(chassisFinish==='m12'?':m12':''),data=rempartGeometry(detail,chassisFinish),nativeBones=[...pose.bones.values()];
 // All eight tubes share a separately rotating skin group.
 // The simulation's phase selects a physical tube for each real shot.
 let rotor=null,rotorRest=null;
 if(!isM12){
  const fore=pose.bones.get('mixamorigRightForeArm'),axis=new T.Matrix4().makeTranslation(-.52,1.12,.025);
  rotor=new T.Bone();rotor.name='CannonRotor';fore.add(rotor);
  const local=fore.matrixWorld.clone().invert().multiply(axis);local.decompose(rotor.position,rotor.quaternion,rotor.scale);
  rotorRest=rotor.quaternion.clone();pose.actor.updateMatrixWorld(true);nativeBones.push(rotor);
 }
 if(!geometryCache.has(variant)){
  const mapping=data.names.map(n=>nativeBones.findIndex(b=>b.name===(n==='CannonRotor'?n:'mixamorig'+n)));
  geometryCache.set(variant,data.parts.map(part=>{const geometry=part.geometry.clone(),indices=geometry.attributes.skinIndex;for(let i=0;i<indices.count;i++)indices.setX(i,mapping[indices.getX(i)]);return {geometry,key:part.key};}));
 }
 // These are the actual 41 native bones, not an independent animation approximation.
 if(!isM12){rempartRig.retargetLegs=createRempartLegRetarget(pose,true);pose.update(0,0,0);}
 // Grounding may translate the neutral thorax after the leg retarget.
 const bindDelta=weaponOffset.y;
 // Rebind after grounding: the rotor pivot must coincide with the geometric bore axis.
 if(rotor){const axis=new T.Matrix4().makeTranslation(-.52,1.12,.025),local=rotor.parent.matrixWorld.clone().invert().multiply(axis);local.decompose(rotor.position,rotor.quaternion,rotor.scale);rotorRest.copy(rotor.quaternion);pose.actor.updateMatrixWorld(true);}
 const skeleton=new T.Skeleton(nativeBones,nativeBones.map(b=>b.matrixWorld.clone().invert()));
 if(isM12)rempartRig.retargetLegs=createRempartLegRetarget(pose);
 // Contact points come from the actual sole hull, not empty bounding-box corners.
 const soleSamples=[];
 for(const side of ['Right','Left']){
  const bone=pose.bones.get('mixamorig'+side+'Foot'),inverse=bone.matrixWorld.clone().invert();
  for(const p of footSupportPoints(detail,chassisFinish).get(side))soleSamples.push({bone,p:p.clone().applyMatrix4(inverse)});
 }
 const contactPoint=new T.Vector3();rempartRig.soleY=()=>{let min=Infinity;for(const sample of soleSamples)min=Math.min(min,contactPoint.copy(sample.p).applyMatrix4(sample.bone.matrixWorld).y);return min;};
 for(const part of geometryCache.get(variant)){
  const mesh=new T.SkinnedMesh(part.geometry,materials[part.key]);mesh.name='B-11 / '+part.key;mesh.bindMode=T.DetachedBindMode;mesh.bind(skeleton,new T.Matrix4());mesh.castShadow=!['red','eye','decal'].includes(part.key);mesh.receiveShadow=mesh.castShadow;mesh.boundingSphere=part.geometry.boundingSphere?.clone()||new T.Sphere(new T.Vector3(0,1,0),2);mesh.boundingSphere.radius+=.6;visual.add(mesh);
 }
 Object.assign(root.userData,{form:'bulwark',designRevision:isM12?'B-11 / reference chassis / native RECO1 rig':'B-11 REMPART V3 / siege shield / native RECO1 rig',nativeSkeleton:pose.skeleton,skeleton,humanoidReference:{source:asset.source,sourceBoneCount:41},optics:materials.eye,reco1Pose:pose,profile:{name:'Rempart B-11'},sensorAnchor:[0,REMPART.sensorY],supportHeight:0});
 const cannonBind=pose.bones.get('mixamorigRightForeArm').matrixWorld.clone().invert(),borePoint=new T.Vector3(...REMPART.cannonMuzzle).applyMatrix4(cannonBind),boreEnd=new T.Vector3(...REMPART.cannonMuzzle).add(new T.Vector3(0,0,1)).applyMatrix4(cannonBind);
 root.userData.muzzle=(barrel=null)=>{root.updateMatrixWorld(true);let origin,end;
  if(rotor&&Number.isInteger(barrel)){const a=barrel*Math.PI*2/REMPART.barrelCount,bx=REMPART.barrelRadius*Math.cos(a),by=REMPART.barrelRadius*Math.sin(a);const inverse=skeleton.boneInverses[nativeBones.indexOf(rotor)];origin=new T.Vector3(-.52+bx,1.12+by,.82).applyMatrix4(inverse).applyMatrix4(rotor.matrixWorld);end=new T.Vector3(-.52+bx,1.12+by,1.82).applyMatrix4(inverse).applyMatrix4(rotor.matrixWorld);}
  else{const m=pose.bones.get('mixamorigRightForeArm').matrixWorld;origin=borePoint.clone().applyMatrix4(m);end=boreEnd.clone().applyMatrix4(m);}
  visual.localToWorld(origin);visual.localToWorld(end);return {origin,direction:end.sub(origin).normalize()};};
 let previous=null,px=0,pz=0,speed=0,guard=0;const rotorQ=new T.Quaternion(),axisZ=new T.Vector3(0,0,1);
 const impactMotion=createImpactMotion();
 root.userData.animate=(time,phase=0,moving=true,enemy={},simulationTime=time)=>{
  const elapsed=previous===null?0:Math.max(0,time-previous),dt=Math.min(.1,elapsed),x=enemy.x??root.position.x,z=enemy.z??root.position.z,dist=Math.hypot(x-px,z-pz);
  const measured=moving&&elapsed>0&&dist<2&&(enemy.stunnedUntil||0)<=simulationTime?Math.min(5,dist/elapsed):0;speed+=(measured-speed)*(1-Math.exp(-dt*18));if(measured<.01&&speed<.03)speed=0;previous=time;px=x;pz=z;
  const impact=impactMotion.update(dt,simulationTime,enemy.hitImpulse);
  const alert=enemyAlertState(enemy,simulationTime);states.motion=speed>2.9?'run':speed>.06?'walk':'idle';states.aim=alert!=='idle';states.mode=alert==='engaged'?'attack':alert==='alert'?'search':'patrol';
  guard+=(((enemy.combatPose||enemy.tactics?.state)==='guard'?1:0)-guard)*(1-Math.exp(-dt*8));
  pose.setPose({speed,grounded:true,guard,coverCrouch:enemy.coverCrouch||0,aimPitch:T.MathUtils.clamp(enemy.aimPitch||0,REMPART.minPitch,REMPART.maxPitch),aimYaw:enemy.aimYaw||0,impact:enemy.hitImpulse?impact:null,hitPulse:enemy.hitImpulse?0:Math.max(0,1-(simulationTime-(enemy.hitAt??-99))/.22)});pose.update(dt,time,0);
  if(rotor){
   const state=enemy.rempartRotor;
   rotor.quaternion.copy(rotorRest).multiply(rotorQ.setFromAxisAngle(axisZ,state?.phase||0));pose.actor.updateMatrixWorld(true);
   root.userData.rotorSpeed=state?.speed||0;
  }
  if(lastEnemy&&lastEnemy!==enemy)clearRempartWeaponMotion(lastEnemy,weaponOffset);
  weaponOffset.y-=bindDelta;lastEnemy=enemy;setRempartWeaponMotion(enemy,weaponOffset);
  materials.eye.color.setHex(!isM12&&alert==='idle'?0xff2634:ENEMY_OPTICS[alert]);root.userData.alertState=alert;root.userData.motionSpeed=speed;root.userData.nativeMotion=states.motion;
 };
 if(chassisFinish==='m12')root.userData.chassisFinish='AEGIS / collier et axes du Rempart';
 root.userData.animate(0,0,false,{},0);
 root.userData.modelStats={nativeBones:41,mechanicalBones:rotor?1:0,batches:geometryCache.get(variant).length,triangles:geometryCache.get(variant).reduce((n,p)=>n+p.geometry.attributes.position.count/3,0)};
 let disposed=false;const dispose=()=>{if(disposed)return;disposed=true;if(lastEnemy)clearRempartWeaponMotion(lastEnemy,weaponOffset);pose.dispose();skeleton.dispose();materials.eye.dispose();if(isM12)materials.plate.dispose();};root.addEventListener('removed',dispose);root.userData.dispose=dispose;return root;
}
