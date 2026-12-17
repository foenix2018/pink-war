import * as T from './vendor/three.webgpu.min.js';
import {SP09} from './sp09-profile.js';

const assets=new Map();
const modelURL=lite=>new URL(lite?'./assets/enemies/SP09_Spectre_Lite.glb':'./assets/enemies/SP09_Spectre.glb',import.meta.url).href;
function load(lite){
 const url=modelURL(lite);
 if(!assets.has(url)){
  const request=import('./vendor/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(url))
   .catch(error=>{assets.delete(url);throw error;});
  assets.set(url,request);
 }
 return assets.get(url);
}

// The GLB has three skinned groups bound to the same 52 bones. Keep geometry
// and texture storage shared, but never share animated bones between actors.
function instantiate(source){
 const copy=source.clone(true),map=new Map(),skeletons=new Map();
 function pair(a,b){map.set(a,b);a.children.forEach((c,i)=>pair(c,b.children[i]));}
 pair(source,copy);
 for(const [a,b] of map){
  if(!a.isSkinnedMesh)continue;
  if(!skeletons.has(a.skeleton)){
   const bones=a.skeleton.bones.map(bone=>map.get(bone));
   skeletons.set(a.skeleton,new T.Skeleton(bones,a.skeleton.boneInverses));
  }
  b.bind(skeletons.get(a.skeleton),a.bindMatrix);
  b.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.85);
  b.castShadow=b.receiveShadow=true;
 }
 return {copy,skeletons};
}

const V=T.Vector3,Q=T.Quaternion,clamp=T.MathUtils.clamp;
const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
// Authored stock axis and muzzle frame, in Blender's exported +Z space.
const bore=new V(.512,-.535,.67).normalize(),side=new V(.67,0,-.512).normalize();
const restFrame=new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(side,bore.clone().cross(side),bore)).invert();
const grip=new V(-.04,1.318,.33);
let glowTexture;
function glint(){
 if(!glowTexture){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(.26,'rgba(255,255,255,.52)');g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);glowTexture=new T.CanvasTexture(canvas);
 }
 const m=new T.SpriteMaterial({map:glowTexture,color:0xff1373,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const sprite=new T.Sprite(m);sprite.name='SP-09 • verrouillage';return sprite;
}
function controller(model,skeleton,clip){
 const byName=Object.fromEntries(skeleton.bones.map(b=>[b.name.replaceAll('.',''),b]));
 const mixer=new T.AnimationMixer(model);
 const joints=skeleton.bones.filter(b=>/^(Upper|Lower|Hand|Foot)/.test(b.name)).map(b=>[b,b.quaternion.clone()]);
 mixer.clipAction(clip).play();
 const headRest=new Q(),point=new V(),dir=new V(),elbow=new V(),pole=new V(),delta=new Q(),parentQ=new Q();
 // Local transforms up to the GLB root. Gallery framing and battlefield yaw
 // are outside this space and must never leak into the inverse kinematics.
 function pose(b,p,q){
  p.copy(b.position);q.copy(b.quaternion);
  for(let n=b.parent;n&&n!==model;n=n.parent){p.applyQuaternion(n.quaternion).add(n.position);q.premultiply(n.quaternion);}
 }
 function orient(b,goal){
  pose(b.parent,point,parentQ);
  b.quaternion.copy(parentQ.invert()).multiply(goal);
 }
 const limbs=[];
 for(const suffix of ['L','R'])for(const kind of ['Arm','Leg']){
  const upper=byName['Upper'+kind+suffix],lower=byName['Lower'+kind+suffix],end=byName[(kind==='Arm'?'Hand':'Foot')+suffix];
  const rest=[upper,lower,end].map(b=>{const p=new V(),q=new Q();pose(b,p,q);return {p,q};});
  const [a,b,c]=rest,ab=b.p.clone().sub(a.p),bc=c.p.clone().sub(b.p);
  limbs.push({arm:kind==='Arm',sign:suffix==='R'?-1:1,upper,lower,end,rest,ab:ab.normalize(),bc:bc.normalize(),
   lenA:a.p.distanceTo(b.p),lenB:b.p.distanceTo(c.p),start:new V(),target:new V(),goal:new Q()});
 }
 function solve(l){
  const {start,target,upper,lower,end,rest,sign,arm,lenA,lenB}=l;
  pose(upper,start,delta);
  dir.subVectors(target,start);
  const d=clamp(dir.length(),Math.abs(lenA-lenB)+.0001,lenA+lenB-.0001);
  dir.normalize();
  const along=(d*d+lenA*lenA-lenB*lenB)/(2*d);
  pole.set(arm?sign*.65:sign*.18,arm?-1:0,arm?-.1:1);
  pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  elbow.copy(start).addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(Math.max(0,lenA*lenA-along*along)));
  delta.setFromUnitVectors(l.ab,point.subVectors(elbow,start).normalize()).multiply(rest[0].q);
  orient(upper,delta);
  delta.setFromUnitVectors(l.bc,point.subVectors(target,elbow).normalize()).multiply(rest[1].q);
  orient(lower,delta);orient(end,l.goal);
 }
 let stride=0,previous=null,raise=0;
 const rotation=new Q(),aim=new V(),current=new V(),full=new V(),currentQ=new Q(),baseQ=new Q();
 const hips=byName.Hips,head=byName.Head,restHip=hips.position.clone();
 const hipOffset=new V(),rootQ=new Q();pose(hips.parent,point,rootQ);rootQ.invert();
 function animate(time,phase=0,healthy=true,e={},clock=time){
  const dt=previous===null?0:clamp(clock-previous,0,.1);previous=clock;
  // Reset the previous IK pass even when a constant animation track is skipped.
  for(const [bone,rest] of joints)bone.quaternion.copy(rest);
  mixer.setTime((clock+phase)%clip.duration);
  const vx=e.motionX||0,vz=e.motionZ||0,speed=Math.hypot(vx,vz),walk=Math.min(1,speed/1.3);
  const yaw=e.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw),drop=.52*(e.coverCrouch||0);
  stride+=speed*dt*4.9;
  const engaged=e.awareness==='engaged',charge=e.chargeProgress||0;
  const kick=Math.max(0,1-(clock-(e.firedAt??-10))/.21);
  const target=engaged?1:e.awareness==='search'?.36:0;
  raise=T.MathUtils.lerp(raise,target,1-Math.exp(-dt*12));
  if(Math.abs(raise-target)<.002||e.shotIntent||kick)raise=target;
  hips.position.copy(restHip).add(hipOffset.set(0,-drop-walk*(.035+.026*Math.abs(Math.sin(stride))),0).applyQuaternion(rootQ));
  if(raise){
   rotation.setFromAxisAngle(Y,e.aimYaw||0).multiply(delta.setFromAxisAngle(X,-(e.aimPitch||0)-kick*.04));
   aim.set(-SP09.gripX,SP09.gripY-drop, -SP09.gripZ-kick*.038);
   rotation.multiply(restFrame);
   pose(head,current,currentQ);
   baseQ.setFromAxisAngle(Y,(e.aimYaw||0)*.62-.235).multiply(delta.setFromAxisAngle(X,-(e.aimPitch||0)*.42));
   orient(head,currentQ.slerp(baseQ.multiply(headRest.copy(currentQ)),raise));
  }
  for(const l of limbs){
   const end=l.rest[2];
   if(l.arm){
    if(!raise)continue;
    pose(l.end,current,currentQ);
    full.copy(end.p).sub(grip).applyQuaternion(rotation).add(aim);
    l.target.copy(current).lerp(full,raise);
    l.goal.copy(currentQ).slerp(delta.copy(rotation).multiply(end.q),raise);
   }else{
    if(!walk&&!drop)continue;
    const step=l.sign*Math.sin(stride)*.244*walk/Math.max(.001,speed);
    l.target.copy(end.p);
    l.target.x-=(vx*c-vz*s)*step;l.target.z-=(vx*s+vz*c)*step;
    l.target.y+=Math.max(0,l.sign*Math.cos(stride))*.103*walk;
    l.goal.copy(end.q);
   }
   solve(l);
  }
  return charge;
 }
 return {animate,dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);}};
}

export function preloadSP09(low=false){
 return load(low).then(()=>true,()=>false);
}

export function createSP09({detail='high',fallback,profile}={}){
 const root=new T.Group(),u=root.userData;
 const lite=detail==='low'||(typeof navigator!=='undefined'&&/iPhone|iPad|Android|Oculus|Mobile/i.test(navigator.userAgent));
 root.name='SP-09 · Spectre';u.form='sp09';u.profile=profile;u.designRevision='SP09-Blender-1';
 let proxy=fallback?.(),active=null,retired=false;
 if(proxy)root.add(proxy);
 u.animate=(...args)=>{if(!retired)(active||proxy?.userData)?.animate?.(...args);};
 u.dispose=()=>{
  if(retired)return;
  retired=true;active?.dispose();proxy?.removeFromParent();root.removeFromParent();
 };
 root.addEventListener('removed',u.dispose);
 async function mount(){
  let low=lite,gltf;
  try{gltf=await load(low);}catch(error){if(low)throw error;low=true;gltf=await load(true);}
  if(retired)return false;
  const {copy,skeletons}=instantiate(gltf.scene),skeleton=skeletons.values().next().value;
  const rig=controller(copy,skeleton,gltf.animations[0]),optics=[];
  copy.traverse(mesh=>{
   if(!mesh.isMesh||!mesh.material.emissiveIntensity||!mesh.material.name.includes('Optique'))return;
   const mat=mesh.material=mesh.material.clone();optics.push([mat,mat.emissiveIntensity]);
  });
  copy.rotation.y=Math.PI;
  const flash=glint(),head=skeleton.bones.find(b=>b.name==='Head');
  copy.updateMatrixWorld(true);
  head.add(flash);
  flash.position.copy(head.worldToLocal(new V(-.038,1.846,-.164)));
  u.skeleton=skeleton;u.asset=modelURL(low);u.quality=low?'low':'high';
  active={animate(...args){const charge=rig.animate(...args);
   for(const [m,strength] of optics)m.emissiveIntensity=strength*(1+3*charge);
   flash.scale.set(.23+charge*.17,.08+charge*.11,1);flash.material.opacity=.54+charge*.45;
  },dispose(){flash.material.dispose();rig.dispose();for(const s of skeletons.values())s.dispose();for(const [m] of optics)m.dispose();}};
  active.animate(0);proxy?.removeFromParent();proxy=null;root.add(copy);root.updateMatrixWorld(true);
  return true;
 }
 u.ready=mount().catch(err=>{if(!retired)console.warn('SP-09 · chargement du modèle impossible',err);return false;});
 return root;
}
