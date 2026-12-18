import * as T from './vendor/three.webgpu.min.js';
import {NOX_CLIMB} from './hero-climb-nox-data.js';

const flip=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
const smooth=(v)=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
export function createHeroMantlePose(actor){
 const skeleton=actor.data.bones,rest=[];
 function restAt(i){
  if(i<0)return new T.Quaternion();
  const b=skeleton[i];return rest[i]??=(restAt(b.parent).clone().multiply(new T.Quaternion().fromArray(b.q)));
 }
 const bindings=[];
 for(const [name,values] of Object.entries(NOX_CLIMB.tracks)){
  const bone=actor.bone(name),i=actor.bones.indexOf(bone);
  if(i<0)continue;
  const b=skeleton[i], inv=b.parent<0?new T.Quaternion():restAt(b.parent).clone().invert();
  bindings.push({bone,values,target:inv.multiply(flip),back:inv.clone().invert(),bind:new T.Quaternion().fromArray(b.q)});
 }
 const a=new T.Quaternion(),b=new T.Quaternion(),q=new T.Quaternion();
 return t=>{
  const mix=Math.min(smooth(t/.12),smooth((1-t)/.11));
  for(const d of bindings){
   const f=Math.max(0,Math.min(1,t))*(d.values.length/4-1),lo=Math.floor(f),hi=Math.min(lo+1,d.values.length/4-1);
   a.fromArray(d.values,lo*4).normalize();b.fromArray(d.values,hi*4).normalize();
   q.copy(d.target).multiply(a.slerp(b,f-lo)).multiply(d.back).multiply(d.bind).normalize();
   d.bone.quaternion.slerp(q,mix);
  }
  return mix;
 };
}
