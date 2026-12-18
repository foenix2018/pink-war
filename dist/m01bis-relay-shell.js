// Authored Blender shell on the existing ORDRE-07 footprint. Masks refer
// to whole source components, preserving route, fence, lighting and old fallback.
import {fetchPinkBinary} from './pink-binary-payload.js';
const masks={"Viaduc07_Acier_brossé":[[42360,[[0,1055],[5136,5695],[13160,14119]]]],"Viaduc07_Acier_thermolaqué":[[15348,[[0,527],[3376,5115]]]],"Viaduc07_Patine_du_béton_fracassé_·_alliage_de_capotage":[[108,[[0,35]]]],"Viaduc07_Patine_du_béton_fracassé_·_ciment_de_joints":[[8940,[[2632,2667]]]],"Viaduc07_Patine_du_béton_fracassé_·_ciment_froid":[[1500,[[308,343]]]],"Viaduc07_Isolant_noir_·_câbles_et_consoles":[[24660,[[7660,8219]]],[20124,[[6148,6707]]]]};
const shellKeys=['Relais · pierre composite','Relais · émail graphite','Relais · acier usé'];

function prepare(T,parent){
 const targets=new Map(),finishes={};
 parent.traverse(node=>{
  const n=node.parent?.name;
  if(!node.isMesh||!masks[n])return;
  targets.set(n,node);
  if(n.endsWith('ciment_froid'))finishes.stone=node.material;
  if(n.endsWith('alliage_de_capotage'))finishes.metal=node.material;
 });
 if(targets.size!==Object.keys(masks).length)return null;
 const plan=[];
 for(const [name,node] of targets){
  const g=node.geometry,variant=masks[name].find(([n])=>g.index?.count===n);
  if(!variant||g.groups.length)return null;
  const [size,spans]=variant,raw=g.index.array;
  const remove=3*spans.reduce((sum,[a,b])=>sum+b-a+1,0);
  const clipped=new raw.constructor(size-remove);
  let index=0,dst=0;
  for(const [lo,hi] of spans){
   const section=raw.subarray(index,lo*3);clipped.set(section,dst);dst+=section.length;index=(hi+1)*3;
  }
  clipped.set(raw.subarray(index),dst);
  plan.push({node,g,remove,clipped});
 }
 return {finishes,apply(){
  for(const {node,g,clipped} of plan){
   if(!clipped.length)node.visible=false;else g.setIndex(new T.BufferAttribute(clipped,1));
  }
  return plan.reduce((a,{remove})=>a+remove/3,0);
 }};
}

export async function attachRelayShell(T,parent,{loader,fetchImpl=globalThis.fetch,low=false}={}){
 const bytes=await fetchPinkBinary(new URL('./assets/m01bis/viaduc-relais-habillage.glb.gz',import.meta.url),{
  fetchImpl:u=>fetchImpl(u,typeof globalThis.AbortSignal?.timeout==='function'?{signal:AbortSignal.timeout(6000)}:undefined),
  expectedBytes:333492,valid:b=>new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(0,true)===0x46546c67});
 const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const trim=prepare(T,parent);if(!trim)return null;
 const names=new Set(shellKeys);
 let added=0;
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,key=m.name;
  if(!names.delete(key)||!o.geometry.attributes.color)throw Error('Élément du relais invalide');
  const finish=key===shellKeys[0]?trim.finishes.stone:trim.finishes.metal;
  if(finish?.normalMap){m.normalMap=finish.normalMap;m.normalScale.setScalar(low?.23:.39);}
  if(finish?.roughnessMap)m.roughnessMap=finish.roughnessMap;
  m.envMapIntensity=key===shellKeys[0]?.16:.43;m.needsUpdate=true;
  o.receiveShadow=true;o.castShadow=false;o.userData.noWorldShadow=true;
  added+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
 });
 if(names.size)throw Error('Habillage du relais incomplet');
 scene.name='ORDRE-07 / blindage et tête optique Blender';
 parent.add(scene);const removed=trim.apply();
 return {root:scene,added,removed};
}
