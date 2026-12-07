import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {AEGIS_FREIGHT_BAY,REFUGE_STRUCTURE} from './aegis-refuge-layout.js?v=refuge-versant-v1';
export const LOGISTICS_BYTES=434428;
const names=['logistics-tug','logistics-charger','logistics-rack'],finishes=['Steel','Graphite','SlateCoat','Rubber','Amber','Charge'];
const bay=AEGIS_FREIGHT_BAY;
export const LOGISTICS_RACKS=Object.freeze(REFUGE_STRUCTURE.filter(a=>/^racks-[0-2]$/.test(a.id)));
export function loadAegisLogisticsKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/logistics.glb.gz',import.meta.url),size:LOGISTICS_BYTES,names,finishes},read);
}
export function mountAegisLogistics(T,root,kit,materials,low){
 if(!kit)return null;
 const poses=[[names[0],bay.x,bay.y,bay.z],[names[1],bay.chargerX,bay.y,bay.chargerZ],...LOGISTICS_RACKS.map(r=>[names[2],r.x,r.y,r.z])];
 const anchors=poses.map(([name,x,y,z])=>{const n=new T.Group();n.position.set(x,y,z);root.add(n);return [name,n];});
 try{return kit.mount(T,root,anchors,materials,{low});}catch{return null;}
 finally{for(const [,node] of anchors)node.removeFromParent();}
}
