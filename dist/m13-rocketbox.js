import {gunzipSync} from './vendor/fflate.module.js';
import {attachM13HumanCast} from './m13-human-cast.js';

export const ROCKETBOX_URL=new URL('./assets/m13/rocketbox-cast.glb.gz',import.meta.url);
export const ROCKETBOX_NAMES=Object.freeze(['Rocketbox-A','Rocketbox-B','Rocketbox-C']);

export function attachM13Rocketbox(T,subjects,{fetchImpl=globalThis.fetch}={}){
 let disposed=false,mode='loading',triangles=0,bytes=0,fallback=null,atlases=[];
 const geometries=new Set(),mats=new Set(),textures=new Set();
 const cleanup=()=>{
  for(const g of geometries)g.dispose();for(const m of mats)m.dispose();
  for(const t of textures){t.dispose();t.image?.close?.();}
  geometries.clear();mats.clear();textures.clear();
 };
 const ready=(async()=>{
  try{
   const r=await fetchImpl(ROCKETBOX_URL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Modèles Rocketbox indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   if(packed.byteLength>700000)throw Error('Modèles Rocketbox hors budget');
   const raw=gunzipSync(packed),{GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
   gltf.scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of [].concat(o.material)){mats.add(m);if(m.map)textures.add(m.map);}}});
   if(disposed){cleanup();return false;}
   const models=ROCKETBOX_NAMES.map(n=>gltf.scene.getObjectByName(n));
   if(geometries.size!==3||textures.size!==3||gltf.animations.length||
    models.some(o=>!o?.geometry?.index||!o.material.map||o.geometry.index.count/3>5200))throw Error('Avatars Rocketbox incompatibles');
   atlases=models.map(o=>o.material.map);models.forEach(o=>{o.geometry.computeBoundingSphere();o.material.alphaTest=.36;o.material.transparent=false;o.material.depthWrite=true;});
   const cast=[0,1,2,1,2,0,1,2,0],angles=[-.08,.09,.16,-.05,-.10,.09,.14,-.12,.06];
   for(const [i,p] of subjects.entries()){
    const slot=p.castIndex??i,n=cast[slot%cast.length],o=models[n];p.o.geometry=o.geometry;p.o.material=o.material;p.o.rotation.y=angles[slot%angles.length];
    p.o.position.y-=p.id.startsWith('bio-')?.117:.264;p.o.scale.setScalar(1);
    triangles+=o.geometry.index.count/3;
   }
   mode='rocketbox';bytes=packed.byteLength;return true;
  }catch{
   cleanup();if(disposed)return false;
   fallback=attachM13HumanCast(T,subjects,{fetchImpl});await fallback.ready;return false;
  }
 })();
 return {ready,atlases:()=>atlases,stats:()=>fallback?.stats()??{mode,triangles,bytes},dispose(){disposed=true;fallback?.dispose();cleanup();}};
}
