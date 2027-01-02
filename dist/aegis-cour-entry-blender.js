import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {DISTRICT_ENTRIES} from './hideout-district-layout.js?v=access-v3';
export const COUR_ENTRY_BYTES=142512;
const names=['cour-entry'],finishes=['Steel','Graphite','SlateEnamel','Copper','PorcelainLight','SealMetal','SealRubber'];
export function loadAegisCourEntryKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/cour-entry.glb.gz?v=joint-1',import.meta.url),size:COUR_ENTRY_BYTES,names,finishes},read);
}
export function mountAegisCourEntry(T,root,kit,materials,low){
 if(!kit)return null;
 const n=new T.Group();n.position.set(DISTRICT_ENTRIES.home.x,0,DISTRICT_ENTRIES.home.z);root.add(n);
 try{return kit.mount(T,root,[[names[0],n]],{...materials,SealMetal:materials.Steel,SealRubber:materials.Graphite},{low});}catch{return null;}
 finally{n.removeFromParent();}
}
