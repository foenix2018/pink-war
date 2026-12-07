import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {REFUGE_DOORS,REFUGE_STRUCTURE} from './aegis-refuge-layout.js?v=refuge-versant-v1';
export const SERVICE_SAS_BYTES=274208;
const names=['sas-reception','sas-console','sas-jamb-r','sas-jamb-l','sas-lintel'];
const finishes=['Steel','Graphite','SlateEnamel','Rubber','Copper','Walnut'];
export const SAS_DOOR_IDS=Object.freeze(['aegis-mission-access','aegis-mission']);
export const SAS_PROPS=Object.freeze(REFUGE_STRUCTURE.filter(a=>['range-checkin','sortie-pupitre'].includes(a.id)));
export function loadAegisSasKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/service-sas.glb.gz',import.meta.url),size:SERVICE_SAS_BYTES,names,finishes},read);
}
export function sasFramePlacements(d){
 return [[names[2],d.x+d.width*.5,d.y,d.z,1],[names[3],d.x-d.width*.5,d.y,d.z,1],[names[4],d.x,d.y,d.z,d.width+.35]];
}
export function mountAegisSas(T,root,kit,materials,low){
 if(!kit)return null;
 const poses=[...SAS_PROPS.map(a=>[a.id==='range-checkin'?names[0]:names[1],a.x,a.y,a.z,1]),...REFUGE_DOORS.filter(d=>SAS_DOOR_IDS.includes(d.id)).flatMap(sasFramePlacements)];
 const anchors=poses.map(([name,x,y,z,s])=>{const n=new T.Group();n.position.set(x,y,z);n.scale.x=s;root.add(n);return [name,n];});
 try{return kit.mount(T,root,anchors,materials,{low});}catch{return null;}
 finally{for(const [,node] of anchors)node.removeFromParent();}
}
