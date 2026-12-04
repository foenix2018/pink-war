import {readVesperPack} from './vesper-01-pack-reader.js';

const url=new URL('./assets/m01/vesper-01-art.pwv1',import.meta.url);
let pack=null,legacy=null;
if(url.protocol==='http:'||url.protocol==='https:'){
 try{
  const response=await fetch(url.href);
  if(!response.ok)throw Error('Vesper pack unavailable');
  pack=readVesperPack(await response.arrayBuffer());
 }catch{ /* Older caches and local files keep the original standalone bundles. */ }
}
if(!pack){
 const [mesh,texture]=await Promise.all([import('./levels/vesper-01-mesh.js'),import('./levels/vesper-01-textures.js')]);
 legacy={mesh,texture};
}
export const MESH_INFO=pack?.meshInfo??legacy.mesh.MESH_INFO;
export const SURFACE_INFO=pack?.surfaceInfo??legacy.texture.SURFACE_INFO;
export const VESPER_ART_SOURCE=pack?'binary':'legacy';
function bytes(text){
 if(!text)return null;
 const raw=atob(text),out=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
 return out;
}
export function* vesperMeshBlocks(){
 if(pack){yield* pack.meshBlocks;return;}
 const {MESH_DATA,MESH_INDEX_DATA}=legacy.mesh;
 for(const [name,value] of Object.entries(MESH_DATA))yield [name,bytes(value),bytes(MESH_INDEX_DATA[name])];
}
export function vesperSurface(name,kind){
 if(pack){
  const block=pack.surfaceBlocks.get(name)?.get(kind);
  if(!block)return null;
  const src=URL.createObjectURL(new Blob([block.bytes],{type:block.type}));
  return {url:src,release:()=>URL.revokeObjectURL(src)};
 }
 const src=legacy.texture.SURFACE_DATA[name]?.[kind];
 return src?{url:src,release:()=>{}}:null;
}
