// Corrections for the surveyed N1-only GLBs. Ranges index full components of
// the exact compressed meshes, not a crop through walls, posts or walkable floors.
import {fetchPinkBinary} from './pink-binary-payload.js';
const faces={"Horizon06_Silhouette_aérienne_de_Vesper_0":[5016,[[880,1671]]],"Horizon06_Silhouette_aérienne_de_Vesper_1":[5280,[[968,1759]]],"Viaduc07_Acier_émaillé_·_bordeaux":[14028,[[544,1047]]],"Viaduc07_Isolant_noir_·_câbles_et_consoles":[24660,[[1920,3431]]],"Viaduc07_Marquage_urbain_·_ivoire_usé":[648,[[0,215]]]};
const west=Object.keys(faces).filter(k=>k.startsWith('Horizon06_'));
const pavement=Object.keys(faces).filter(k=>k.startsWith('Viaduc07_Marquage_'));
const near=Object.keys(faces).filter(k=>k.startsWith('Viaduc07_')&&!pavement.includes(k));

export function prepareViaductTrim(T,root,side){
 const names=side==='west'?west:side==='pavement'?pavement:near,pairs=new Map();
 root.traverse(o=>{if(o.isMesh&&names.includes(o.parent?.name))pairs.set(o.parent.name,o);});
 if(pairs.size!==names.length)return null;
 const plan=[];
 for(const n of names){
  const mesh=pairs.get(n),[required,spans]=faces[n],g=mesh.geometry;
  if(g.index?.count!==required||!g.index.array||g.groups.length)return null;
  const raw=g.index.array;
  const removed=spans.reduce((a,[lo,hi])=>a+hi-lo+1,0)*3;
  const indices=new raw.constructor(required-removed);
  let cursor=0,offset=0;
  for(const [lo,hi] of spans){
   const part=raw.subarray(cursor,lo*3);indices.set(part,offset);offset+=part.length;cursor=(hi+1)*3;
  }
  indices.set(raw.subarray(cursor),offset);
  plan.push({g,indices,removed});
 }
 return ()=>{
  for(const {g,indices} of plan)g.setIndex(new T.BufferAttribute(indices,1));
  return plan.reduce((a,{removed})=>a+removed/3,0);
 };
}

export async function attachViaductJunction(T,root,{loader,fetchImpl=globalThis.fetch}={}){
 const apply=prepareViaductTrim(T,root,'near');
 if(!apply)return null;
 const bytes=await fetchPinkBinary(new URL('./assets/m01bis/viaduc-raccords.glb.gz',import.meta.url),{
  fetchImpl:u=>fetchImpl(u,typeof globalThis.AbortSignal?.timeout==='function'?{signal:AbortSignal.timeout(6000)}:undefined),expectedBytes:62620,
  valid:d=>new DataView(d.buffer,d.byteOffset,d.byteLength).getUint32(0,true)===0x46546c67});
 const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const names=new Set(['Rive','Métal']),mats={};
 root.traverse(o=>{
  const n=o.material?.name??'';
  if(n.includes('ciment froid')&&o.material.normalMap)mats.Rive=o.material;
  if(n.includes('alliage de capotage')&&o.material.normalMap)mats.Métal=o.material;
 });
 let triangles=0;
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const key=o.material.name;
  if(!names.delete(key)||!o.geometry.attributes.color)throw Error('Lot Viaduc 07 invalide');
  if(mats[key]){
   o.material.normalMap=mats[key].normalMap;o.material.normalScale.setScalar(key==='Rive'?.39:.43);
   o.material.roughnessMap=mats[key].roughnessMap;o.material.needsUpdate=true;
  }
  o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;
  triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
 });
 if(names.size)throw Error('Lot Viaduc 07 incomplet');
 scene.name='Viaduc 07 / seuil et goulottes';
 root.add(scene);
 return {root:scene,added:triangles,removed:apply()};
}
