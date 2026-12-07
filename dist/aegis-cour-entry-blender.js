import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {DISTRICT_ENTRIES} from './hideout-district-layout.js?v=access-v2';
export const COUR_ENTRY_BYTES=93076;
const names=['cour-entry'],finishes=['Steel','Graphite','SlateEnamel','Copper','PorcelainLight'];
export function loadAegisCourEntryKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/cour-entry.glb.gz',import.meta.url),size:COUR_ENTRY_BYTES,names,finishes},read);
}
export function mountAegisCourEntry(T,root,kit,materials,low){
 if(!kit)return null;
 const n=new T.Group();n.position.set(DISTRICT_ENTRIES.home.x,0,DISTRICT_ENTRIES.home.z);root.add(n);
 try{return kit.mount(T,root,[[names[0],n]],materials,{low});}catch{return null;}
 finally{n.removeFromParent();}
}
