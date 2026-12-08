import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {COURTYARD_SHAFT} from './aegis-resistance-layout.js';
export const COUR_PLANTER_BYTES=131752;
const names=['cour-planter'],finishes=['Steel','Graphite','StoneArmor','Zinc','AgedCopper','GardenHose','Marking'];
export function loadAegisCourPlanterKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/cour-planter.glb.gz',import.meta.url),size:COUR_PLANTER_BYTES,names,finishes},read);
}
export function mountAegisCourPlanter(T,root,kit,materials,low){
 if(!kit)return null;
 const n=new T.Group();n.position.set(COURTYARD_SHAFT.x,COURTYARD_SHAFT.treeFloor,COURTYARD_SHAFT.z);root.add(n);
 try{return kit.mount(T,root,[[names[0],n]],materials,{low});}catch{return null;}
 finally{n.removeFromParent();}
}
