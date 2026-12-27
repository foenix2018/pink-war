import {authoredEye,tickOptic,optic} from './enemy-optical-vfx.js';
import * as T from './vendor/three.webgpu.min.js';

const assets=new Map();
let haloMap;
function halo(){
 if(haloMap)return haloMap;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'white');g.addColorStop(.55,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);haloMap=new T.CanvasTexture(canvas);return haloMap;
}
const modelURL=lite=>new URL(lite?'./assets/enemies/BR11_Brute_Lite.glb':'./assets/enemies/BR11_Brute.glb',import.meta.url).href;
function load(lite){
 const url=modelURL(lite);
 if(!assets.has(url)){
  const request=import('./vendor/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(url))
   .then(asset=>{
    asset.scene.traverse(o=>{
     const m=o.material;
     if(!m)return;
     // Keep a red perimeter around the hot filaments even with ACES tone mapping.
     if(m.name.startsWith('09')){m.emissive.setHex(0xf00009);m.emissiveIntensity=1.5;m.toneMapped=false;}
     if(m.name.startsWith('10')){m.emissive.setHex(0xff2430);m.emissiveIntensity=4;m.toneMapped=false;}
    });
    return asset;
   })
   .catch(error=>{assets.delete(url);throw error;});
  assets.set(url,request);
 }
 return assets.get(url);
}

// The first siege unit joins the fortress in wave two.
export function preloadBR11(low=false){
 return load(low).then(()=>true,()=>false);
}

// The GLB has 12 material groups bound to the same 15 bones. Keep geometry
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
  b.boundingSphere=new T.Sphere(new T.Vector3(0,1.35,0),2.85);
  b.castShadow=b.receiveShadow=true;
 }
 return {copy,skeletons};
}

// Both armatures use upright bones. Convert local rotations from game -Z to Blender +Z.
function follow(target,source,amount=1){
 const q=source.quaternion;
 target.quaternion.set(-q.x,q.y,-q.z,q.w);
 if(amount!==1)target.quaternion.slerp(identity,1-amount);
}
const hammerCorners=[
 [-.112,-1.143,.348],[-.153,-1.126,.332],[-.221,-1.027,.403],
 [.556,-1.022,.215],[.578,-.988,.193],[-.09,-.95,.725],[.596,-.862,.562]
];
const identity=new T.Quaternion(),smooth=T.MathUtils.smoothstep;
function rigBrute(model,{pelvis,thorax,head,legs}){
 const joints={};
 model.traverse(o=>{if(o.isBone)joints[o.name]=o;});
 const {Hips,Spine,Head,UpperR,LowerR,HandR,UpperL,LowerL}=joints;
 const signal=new T.SpriteMaterial({map:halo(),color:0xff0813,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const pulse=new T.Sprite(signal);
 pulse.name='Réacteur BR-11';pulse.position.set(0,.52,.45);pulse.scale.set(.64,.66,1);
 Spine.add(pulse);model.userData.releaseSignal=()=>signal.dispose();
 const chains=legs.map(leg=>{
  const side=leg.side>0?'R':'L';
  return {leg,a:joints['Thigh'+side],b:joints['Shin'+side],foot:joints['Foot'+side]};
 });
 const ankle=new T.Vector3(),load=new T.Vector3(),q=new T.Quaternion();
 // Compute sole contact in rig coordinates. Only two pivots are sampled, never the skinned vertices.
 function placeFeet(){
  let lowest=Infinity;
  for(const {leg,a,b,foot} of chains){
   follow(a,leg.upper);follow(b,leg.lower);
   q.copy(Hips.quaternion).multiply(a.quaternion).multiply(b.quaternion);
   foot.quaternion.copy(q).invert();
   ankle.copy(foot.position).applyQuaternion(b.quaternion).add(b.position)
    .applyQuaternion(a.quaternion).add(a.position).applyQuaternion(Hips.quaternion);
   lowest=Math.min(lowest,ankle.y-.22);
  }
  Hips.position.y=-lowest;
 }
 function hammerFloor(){
  // Lowest outside corners of the hydraulic head, expressed relative to HandR.
  let low=Infinity;
  for(const corner of hammerCorners){
   load.fromArray(corner).applyQuaternion(HandR.quaternion).add(HandR.position)
    .applyQuaternion(LowerR.quaternion).add(LowerR.position)
    .applyQuaternion(UpperR.quaternion).add(UpperR.position)
    .applyQuaternion(Spine.quaternion).add(Spine.position).applyQuaternion(Hips.quaternion);
   low=Math.min(low,load.y+Hips.position.y);
  }
  return low;
 }
 let clock=0,previous;
 return (t,phase=0,moving=false,e={},now=t)=>{
  const dt=Math.max(0,Math.min(.1,t-(previous??t)));previous=t;
  const pace=moving?Math.min(1,Math.hypot(e.motionX||0,e.motionZ||0)/2.4):0;
  clock+=dt*(2.9+pace*1.6);
  const step=Math.sin(clock+phase)*pace;
  const elapsed=now-(e.lastMeleeAt??-10);
  const wind=e.combatPose==='melee-windup'?e.chargeProgress||0:0;
  // The existing 580 ms warning includes the downswing. Contact occurs at lastMeleeAt.
  signal.opacity=.38+.06*Math.sin(t*3.1)+wind*.48;
  const up=smooth(wind,0,.68)*(1-smooth(wind,.68,1));
  const slam=elapsed>=0&&elapsed<.56?1-smooth(elapsed,.08,.56):smooth(wind,.68,1);
  follow(Hips,pelvis,.75);placeFeet();
  follow(Spine,thorax,.48);follow(Head,head,.8);
  Spine.rotation.x+=.014*Math.sin(1.7*t)+.21*slam-.13*up;
  Spine.rotation.y+=.23*slam-.26*up;
  UpperR.rotation.set(-.065-step*.055-1.36*up-.71*slam,.16*up-.09*slam,.18*slam-.12*up);
  LowerR.rotation.set(-.05-.56*up+.15*slam,0,.1*slam);
  HandR.rotation.set(.16*slam,0,.05*up);
  UpperL.rotation.set(.22*step-.34*up+.38*slam,0,.045+.26*up+.23*slam);
  LowerL.rotation.x=-.055-.17*pace-.36*up;
  // The siege rig drives its own arm pivots. Add the contact after restoring
  // the base pose so that the kick cannot accumulate between frames.
  const impact=e.hitImpulse,age=now-(impact?.time??-10);
  if(impact?.laserZone && age>=0 && age<.72){
   const t=age*10,kick=t*Math.exp(1-t);
   if(impact.laserZone==='limb'){
    const arm=impact.side<0?UpperL:UpperR;
    arm.rotation.x-=.36*kick;
    arm.rotation.z-=impact.side*.18*kick;
   }else if(impact.laserZone==='head')Head.rotation.x-=.17*kick;
   Spine.rotation.x-=impact.pitch*.55*kick;
   Spine.rotation.y+=impact.yaw*.82*kick;
   Spine.rotation.z-=impact.roll*.56*kick;
  }
  // Lift the forearm on uneven steps and crouches to keep the tool above the floor.
  for(let i=0;i<7;i++){
   const correction=.018-hammerFloor();
   if(correction<=0)break;
   LowerR.rotation.x-=Math.min(.24,correction*1.45);
  }
 };
}

// Retain the native chassis for loading, low-connectivity sessions and the combat driver.
export function installBR11(root,rig,detail){
 const data=root.userData,old=root.children.filter(o=>o.isSkinnedMesh),animate=data.animate;
 let disposed=false,actor=null,drive=null;
 function dispose(){
  if(disposed)return;disposed=true;
  if(actor){actor.copy.userData.releaseSignal?.();actor.copy.removeFromParent();for(const sk of actor.skeletons.values())sk.dispose();}
  actor=null;drive=null;delete data.bruteModel;
 }
 root.addEventListener('removed',dispose);
 data.disposeBR11=dispose;
 data.animate=(...args)=>{animate.apply(data,args);drive?.(...args);tickOptic(root,args[0],(args[3]?.hp??1)<=0||args[3]?.iemUntil>args[0]);};
 const lite=detail==='low';
 data.ready=load(lite).catch(err=>{if(lite)throw err;return load(true);}).then(asset=>{
  if(disposed)return false;
  actor=instantiate(asset.scene);
  actor.copy.rotation.y=Math.PI;
  drive=rigBrute(actor.copy,rig);
  drive(0);root.add(actor.copy);authoredEye(root,actor.copy,"brute");
  for(const part of old)part.visible=false;
  data.bruteRevision='BR11-SIEGE-V4';
  data.bruteModel=actor.copy;
  return true;
 }).catch(error=>{console.warn('BR-11 • utilisation du châssis V3',error);return false;});
}
