import {gunzipSync} from './vendor/fflate.module.js';
import {attachM13Occupants} from './m13-occupant.js';

export const M13_HUMAN_CAST_URL=new URL('./assets/m13/human-cast.glb.gz',import.meta.url);
export const M13_HUMAN_NAMES=Object.freeze(['Occupant-A','Occupant-B','Occupant-C']);

export function attachM13HumanCast(T,subjects,{fetchImpl=globalThis.fetch}={}){
 let disposed=false,mode='loading',triangles=0,bytes=0,fallback=null;
 const geometries=new Set();
 const ready=(async()=>{
  try{
   const r=await fetchImpl(M13_HUMAN_CAST_URL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Modèles humains indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   if(packed.byteLength>180000)throw Error('Modèles humains hors budget');
   const raw=gunzipSync(packed),{GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
   const mats=new Set();
   gltf.scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of [].concat(o.material))mats.add(m);}});
   for(const m of mats)m.dispose();
   if(disposed){for(const g of geometries)g.dispose();return false;}
   const models=M13_HUMAN_NAMES.map(n=>gltf.scene.getObjectByName(n)?.geometry);
   if(geometries.size!==3||gltf.animations.length||models.some(g=>!g?.index||!g.attributes.color||g.index.count/3>4200))throw Error('Visages BIO-LAB incompatibles');
   models.forEach(g=>g.computeBoundingSphere());
   const cast=[0,1,2,1,2,0,1,2,0],angles=[-.08,.09,.16,-.05,-.10,.09,.14,-.12,.06];
   for(const [i,p] of subjects.entries()){
    const n=cast[i%cast.length];p.o.geometry=models[n];p.o.rotation.y=angles[i%angles.length];
    p.o.position.y-=p.id.startsWith('bio-')?.117:.264;
    p.o.scale.setScalar(1);
    p.o.material.roughness=.82;
    triangles+=models[n].index.count/3;
   }
   mode='blender-humains';bytes=packed.byteLength;return true;
  }catch{
   for(const g of geometries)g.dispose();geometries.clear();
   if(disposed)return false;
   fallback=attachM13Occupants(T,subjects,{fetchImpl});
   await fallback.ready;return false;
  }
 })();
 return {ready,stats:()=>fallback?.stats()??{mode,triangles,bytes},dispose(){
  disposed=true;fallback?.dispose();for(const g of geometries)g.dispose();geometries.clear();
 }};
}
