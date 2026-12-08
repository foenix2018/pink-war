import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {REFUGE_STRUCTURE} from './aegis-refuge-layout.js?v=refuge-versant-v1';

export const LOUNGE_BYTES=200900;
const names=['lounge-sofa','lounge-table'];
const finishes=['Walnut','DarkWalnut','Graphite','Steel','Mattress','Blanket','Linen','Binding'];
export const LOUNGE_POSES=Object.freeze(REFUGE_STRUCTURE.filter(a=>a.id==='salon-table'||a.id.startsWith('salon-canape-')).map(a=>Object.freeze({id:a.id,name:a.kind==='sofa'?names[0]:names[1],x:a.x,y:a.y,z:a.z})));
export function loadAegisLoungeKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/lounge.glb.gz',import.meta.url),size:LOUNGE_BYTES,names,finishes},read);
}
export function mountAegisLounge(T,root,kit,materials,low){
 if(!kit)return null;
 const anchors=LOUNGE_POSES.map(a=>{const n=new T.Group();n.position.set(a.x,a.y,a.z);root.add(n);return [a.name,n];});
 try{return kit.mount(T,root,anchors,materials,{low});}
 catch{return null;}
 finally{for(const [,node] of anchors)node.removeFromParent();}
}
