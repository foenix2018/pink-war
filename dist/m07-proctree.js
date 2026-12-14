import {inflateSync} from './vendor/fflate.module.js';
import {M07_PROC_MESHES} from './m07-proctree-data.js';

const decode=(base64,Type)=>{
 const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
 return new Type(inflateSync(bytes).buffer);
};
export function createM07ProcGeometry(T,species,lod){
 const data=M07_PROC_MESHES[species][lod],g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(decode(data.position,Int16Array),n=>n/2048),3));
 g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(decode(data.normal,Int8Array),n=>n/127),3));
 g.setAttribute('color',new T.BufferAttribute(Float32Array.from(decode(data.color,Uint8Array),n=>n/255),3));
 g.setAttribute('uv',new T.BufferAttribute(decode(data.uv,Float32Array),2));
 g.setIndex(new T.BufferAttribute(decode(data.index,Uint16Array),1));
 for(const group of data.groups)g.addGroup(...group);
 g.computeBoundingSphere();g.computeBoundingBox();g.name='ProcThreeTree / '+species+' / '+lod;
 return g;
}

export {createM07ProcMaterials,thinM07Trees} from './m07-tree-materials.js';
