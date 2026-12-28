import * as T from './vendor/three.webgpu.min.js';
import {decompressSync} from './vendor/fflate.module.js';
import {RECO1_GZIP} from './reco1-data.js';
let cached,motionCached,rawVisual;
// Native decoding when supported; the simple loop avoids the per-byte callback
// and intermediate iterator allocations on older Safari/WebGL devices.
const bytes=s=>{
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s);
 const raw=atob(s),out=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
 return out;
};
const array=(s,C)=>{const b=bytes(s);return new C(b.buffer);};
// The other chassis use the REC-01 motion library, NOT its render meshes or
// paint maps. Do not build those large buffers on the first humanoid arrival.
export function reco1MotionAssets(){
 if(motionCached)return motionCached;
 const {textures,materials,parts,...motion}=JSON.parse(new TextDecoder().decode(decompressSync(bytes(RECO1_GZIP))));
 motion.clips=Object.fromEntries(Object.entries(motion.motion.clips).map(([k,v])=>[k,T.AnimationClip.parse(v)]));
 rawVisual={textures,materials,parts};motionCached=motion;return motionCached;
}
// Only REC-01 exposes the full visuals. Both paths reuse the same native clips.
export function reco1Assets(){
 if(cached)return cached;
 const motion=reco1MotionAssets(),data={...motion,...rawVisual};
 data.textures=data.textures.map(d=>{
  const t=new T.DataTexture(array(d.data,Uint8Array),d.width,d.height,T.RGBAFormat);t.colorSpace=d.colorSpace;t.wrapS=d.wrapS;t.wrapT=d.wrapT;t.repeat.fromArray(d.repeat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
 });
 data.materials=data.materials.map(d=>{
  const cfg={color:new T.Color().fromArray(d.color),transparent:d.transparent,opacity:d.opacity,depthWrite:d.depthWrite,side:d.side,polygonOffset:d.polygonOffset,polygonOffsetFactor:d.polygonOffsetFactor};
  if(!d.basic)Object.assign(cfg,{emissive:new T.Color().fromArray(d.emissive||[0,0,0]),emissiveIntensity:d.emissiveIntensity??0,metalness:d.metalness,roughness:d.roughness,bumpScale:d.bumpScale});
  for(const key of ['map','roughnessMap','bumpMap','emissiveMap'])if(d[key]!==null&&d[key]!==undefined)cfg[key]=data.textures[d[key]];
  const m=d.basic?new T.MeshBasicMaterial(cfg):new T.MeshStandardMaterial(cfg);m.name='RECO1 '+d.key;m.userData.reco1Key=d.key;return m;
 });
 data.parts=data.parts.map(d=>{
  const g=new T.BufferGeometry();for(const [key,n] of [['position',3],['normal',3],['uv',2]])g.setAttribute(key,new T.BufferAttribute(array(d[key],Float32Array),n));
  const bones=array(d.bone,Uint16Array),skin=new Float32Array(bones.length*4),weight=new Float32Array(bones.length*4);for(let i=0;i<bones.length;i++){skin[i*4]=bones[i];weight[i*4]=1;}
  g.setAttribute('skinIndex',new T.Float32BufferAttribute(skin,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4));g.setIndex(new T.BufferAttribute(array(d.index,Uint32Array),1));g.computeBoundingBox();g.computeBoundingSphere();return {geometry:g,material:d.material};
 });
 rawVisual=null;cached=data;return data;
}
