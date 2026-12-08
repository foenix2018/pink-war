import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {REFUGE_STRUCTURE} from './aegis-refuge-layout.js?v=refuge-versant-v1';
export const VESTIAIRE_BYTES=309192;
const names=['service-locker','service-counter'];
const finishes=['Steel','Graphite','Blanket','Linen','SageEnamel','SlateEnamel','Rubber','Aluminium'];
export const VESTIAIRE_POSES=Object.freeze(REFUGE_STRUCTURE.filter(a=>/^tenues-(?:comptoir|casier-[0-2])$/.test(a.id)));
export function loadAegisVestiaireKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/service-vestiaire.glb.gz',import.meta.url),size:VESTIAIRE_BYTES,names,finishes},read);
}
export function mountAegisVestiaire(T,root,kit,materials,low){
 if(!kit)return null;
 const anchors=VESTIAIRE_POSES.map(a=>{const n=new T.Group();n.position.set(a.x,a.y,a.z);root.add(n);return [a.kind==='locker'?names[0]:names[1],n];});
 try{return kit.mount(T,root,anchors,materials,{low});}catch{return null;}
 finally{for(const [,node] of anchors)node.removeFromParent();}
}
