import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {REFUGE_STRUCTURE} from './aegis-refuge-layout.js?v=refuge-versant-v1';
export const ARCHIVE_BYTES=245872;
const names=['archive-stack','archive-reading','archive-index'],finishes=['Walnut','DarkWalnut','Graphite','Steel'];
export const ARCHIVE_POSES=Object.freeze(REFUGE_STRUCTURE.flatMap(a=>{
 const name=a.kind==='bookcase'?names[0]:a.id==='archives-lecture'?names[1]:a.id==='archives-index'?names[2]:null;
 return name?[Object.freeze({id:a.id,name,x:a.x,y:a.y,z:a.z})]:[];
}));
export function loadAegisArchiveKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/archive.glb.gz',import.meta.url),size:ARCHIVE_BYTES,names,finishes},read);
}
export function mountAegisArchive(T,root,kit,materials,low){
 if(!kit)return null;
 const anchors=ARCHIVE_POSES.map(a=>{const n=new T.Group();n.position.set(a.x,a.y,a.z);root.add(n);return [a.name,n];});
 try{return kit.mount(T,root,anchors,materials,{low});}
 catch{return null;}
 finally{for(const [,node] of anchors)node.removeFromParent();}
}
