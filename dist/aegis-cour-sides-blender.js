import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {DISTRICT_ENTRIES} from './hideout-district-layout.js?v=access-v2';
export const COUR_SIDES_BYTES=231920;
export const COUR_SIDE_VENTS=Object.freeze([-23.5,-13.03,13.05,23.5]);
export const COUR_SIDE_PLACEMENTS=Object.freeze([
 ['cour-command',DISTRICT_ENTRIES.command.x,0,DISTRICT_ENTRIES.command.z],
 ['cour-clinic',DISTRICT_ENTRIES.clinic.x,0,DISTRICT_ENTRIES.clinic.z],
 ...COUR_SIDE_VENTS.map(x=>[x<0?'command-vent':'clinic-vent',x,2.638,11.685])
]);
const names=['cour-command','cour-clinic','command-vent','clinic-vent'];
const finishes=['Steel','Graphite','CommandEnamel','ClinicEnamel','SignalAmber','SignalBlue','PorcelainLight'];
export function loadAegisCourSidesKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/cour-sides.glb.gz',import.meta.url),size:COUR_SIDES_BYTES,names,finishes},read);
}
export function mountAegisCourSides(T,root,kit,materials,low){
 if(!kit)return null;
 const anchors=COUR_SIDE_PLACEMENTS.map(([name,x,y,z])=>{const n=new T.Group();n.position.set(x,y,z);root.add(n);return [name,n];});
 try{return kit.mount(T,root,anchors,materials,{low});}catch{return null;}
 finally{for(const [,node] of anchors)node.removeFromParent();}
}
