import {fetchPinkBinary} from './pink-binary-payload.js';

const url=new URL('./assets/aegis-blender/suites.glb.gz',import.meta.url);
export const SUITE_GLB_BYTES=684868;
export const SUITE_BLENDER_SIZES=Object.freeze({
 bed:[1.65,2.14],night:[.44,.49],shower:[.98,1.28],vanity:[1.03,.47],wc:[.64,.84],
 'wardrobe-long':[.59,1.88],'wardrobe-short':[.80,.42],
});
export function suiteModelId(f){return f.kind==='wardrobe'?(f.d>f.w?'wardrobe-long':'wardrobe-short'):f.kind;}
export async function loadAegisSuiteKit({read=fetchPinkBinary}={}){
 const [{GLTFLoader},bytes]=await Promise.all([
  import('./vendor/s19-gltf-loader.js'),
  read(url,{expectedBytes:SUITE_GLB_BYTES,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})
 ]);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
 const geometries=new Set(),materials=new Set();
 scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);materials.add(o.material);}});
 const dispose=()=>{for(const g of geometries)g.dispose();for(const m of materials)m.dispose();};
 const kits=new Map();scene.updateMatrixWorld(true);
 for(const id of Object.keys(SUITE_BLENDER_SIZES)){
  const group=scene.getObjectByName(id),parts=[];
  group?.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.uv&&o.geometry?.attributes.normal&&!Array.isArray(o.material))parts.push(o);});
  if(!parts.length){dispose();throw Error('Missing Blender assembly: '+id);}
  kits.set(id,parts);
 }
 return {dispose,
  // Bake only the space needed for each existing fixture; its collision and transform
  // remain authored in aegis-apartment-v3, not derived from this asset.
  append(f,materialFor,put){
   const id=suiteModelId(f),parts=kits.get(id);
   if(!parts?.length)return false;
   const mats=parts.map(node=>materialFor(node.material.name));
   if(mats.some(m=>!m))return false;
   const [w,d]=SUITE_BLENDER_SIZES[id];
   for(let i=0;i<parts.length;i++){
    const o=parts[i],g=o.geometry.clone().applyMatrix4(o.matrixWorld);
    g.scale(f.w/w,1,f.d/d);
    put(mats[i],g);
   }
   return true;
  }};
}
