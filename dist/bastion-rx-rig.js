import {authoredEye,tickOptic,optic} from './enemy-optical-vfx.js';
// The two Blender exports have the same rigid, upright joints. +Z faces the viewer in glTF.
const assets=new Map();
const urlFor=low=>new URL(low?'./assets/enemies/BASTION_RX_Lite.glb':'./assets/enemies/BASTION_RX.glb',import.meta.url).href;
function load(low){
 const url=urlFor(low);
 if(!assets.has(url)){
  const request=import('./vendor/addons/loaders/GLTFLoader.js')
   .then(({GLTFLoader})=>new GLTFLoader().loadAsync(url))
   .then(({scene})=>scene).catch(err=>{assets.delete(url);throw err;});
  assets.set(url,request);
 }
 return assets.get(url);
}
export function preloadBastion(low){
 return load(low).then(()=>true,()=>false);
}
function instance(T,source){
 const copy=source.clone(true),map=new Map(),skeletons=new Map(),bones={};
 function pair(a,b){
  map.set(a,b);
  if(b.isBone)bones[b.name]=b;
  a.children.forEach((c,i)=>pair(c,b.children[i]));
 }
 pair(source,copy);
 let heat;
 for(const [a,b] of map){
  if(!a.isSkinnedMesh)continue;
  if(!skeletons.has(a.skeleton)){
   const joints=a.skeleton.bones.map(bone=>map.get(bone));
   skeletons.set(a.skeleton,new T.Skeleton(joints,a.skeleton.boneInverses));
  }
  b.bind(skeletons.get(a.skeleton),a.bindMatrix);
  b.boundingSphere=new T.Sphere(new T.Vector3(0,1.55,0),3.7);
  b.receiveShadow=true;
  if(a.material.name.startsWith('20 |'))heat=b.material=a.material.clone();
 }
 copy.rotation.y=Math.PI;
 return {copy,drive:createBastionPose(T,bones,heat),release(){
  for(const s of skeletons.values())s.dispose();
  heat?.dispose();
 }};
}
export function createBastionPose(T,b,heat){
 const {Hull,Head,Periscope,UpperR,UpperL,ForeR,ForeL,Hammer,Reactor,ShutterR,ShutterL,Shield,Rack}=b;
 const rest=new Map(Object.values(b).map(j=>[j,j.position.clone()]));
 const shieldRest=rest.get(Shield);
 const smooth=x=>T.MathUtils.smoothstep(x,0,1);
 return (e,time)=>{
  const rx=e.rx,open=Boolean(rx.reactorOpen),drop=open ? .27:0;
  const wind=rx.windup,t=wind?T.MathUtils.clamp((time-wind.began)/Math.max(.01,wind.until-wind.began),0,1):0;
  const strike=wind&&wind.kind!=='burst'?smooth(t/.64)*(1-smooth((t-.69)/.31)):0;
  const travel=open||wind?0:Math.min(1,Math.hypot(e.motionX||0,e.motionZ||0)/1.8);
  const step=Math.sin(time*(rx.phase===3?9:5.7))*travel;
  for(const side of ['L','R']){
   const leg=b['Thigh'+side],shin=b['Shin'+side],foot=b['Foot'+side];
   const phase=side==='L'?step:-step;
   leg.rotation.x=.15*phase;
   shin.rotation.x=-.13*Math.max(0,phase);
   foot.rotation.x=-leg.rotation.x-shin.rotation.x;
   leg.position.y=rest.get(leg).y+.054*Math.max(0,phase)+.025*Math.abs(step);
  }
  Hull.position.y=rest.get(Hull).y-drop+.004*(1+Math.sin(time*2.15));
  Head.rotation.y=wind?0:.14*Math.sin(time*.91);
  Head.rotation.x=.04+.03*Math.cos(time*1.41);
  Periscope.rotation.y=.3*Math.sin(time*1.9);
  Rack.rotation.x=wind ? .09*Math.sin(t*Math.PI):0;
  UpperR.rotation.x=-.96*strike-.24*Number(open)-.09*travel;
  ForeR.rotation.x=-.55*strike-.24*Number(open)-.08*travel;
  Hammer.rotation.x=-.42*strike;
  UpperL.rotation.y=open?1.39:0;
  UpperL.rotation.z=open ? .14:0;
  ForeL.rotation.x=open?-.13:0;
  ShutterR.position.x=rest.get(ShutterR).x-(open ? .34:0);
  ShutterL.position.x=rest.get(ShutterL).x+(open ? .34:0);
  Reactor.scale.setScalar(open?1:.0001);
  if(heat)heat.emissiveIntensity=rx.phase===1?4+.5*Math.sin(time*6):0;
  const fall=rx.phase===3?T.MathUtils.clamp((time-rx.changedAt)/.75,0,1):0;
  Shield.position.copy(shieldRest);
  Shield.position.x+=(open ? .60:0)+fall*1.55;
  Shield.position.y-=(open ? .10:0)+.45*fall*fall;
  Shield.position.z-=(open ? .90:0)+.31*fall;
  Shield.rotation.z=-fall*1.43;
  Shield.scale.setScalar(1-.9999*smooth((fall-.6)/.4));
 };
}
export function mountBastion(T,root,parts,waveMaterial,low){
 let rig,disposed=false,last;
 function dispose(){
  if(disposed)return;
  disposed=true;
  rig?.release();
  waveMaterial.dispose();
 }
 root.addEventListener('removed',dispose);
 root.userData.dispose=dispose;
 if(typeof window==='undefined')return;
 root.userData.ready=load(low).then(source=>{
  if(disposed)return false;
  rig=instance(T,source);
  if(last){rig.drive(last.e,last.time);last=null;}
  else rig.drive({rx:{phase:1}},0);
  for(const part of Object.values(parts))root.remove(part);
  root.add(rig.copy);authoredEye(root,rig.copy,"bastion");
  root.userData.asset=urlFor(low);
  return true;
 }).catch(error=>{console.warn('BASTION-RX · châssis de secours',error);return false;});
 return (e,time)=>{
  if(rig){rig.drive(e,time);tickOptic(root,time,(e.hp??1)<=0||e.rx?.phase===3);}
  else last={e,time};
  return !!rig;
 };
}
