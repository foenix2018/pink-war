import {fetchPinkBinary} from './pink-binary-payload.js';

const url=new URL('./assets/aegis-blender/portes.glb.gz?v=joint-1',import.meta.url);
export const DOOR_GLB_BYTES=63324;
export const BLENDER_DOOR_PARTS=Object.freeze(['DoorPane','DoorFrame','DoorSeal','DoorLight','DoorGrip','DoorGripInlay','DoorEntryHeadSeal']);
export async function loadAegisDoorKit({read=fetchPinkBinary}={}){
 const [{GLTFLoader},bytes]=await Promise.all([
  import('./vendor/s19-gltf-loader.js'),
  read(url,{expectedBytes:DOOR_GLB_BYTES,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})
 ]);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
 const geometries=new Set(),materials=new Set();
 scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);materials.add(o.material);}});
 const dispose=()=>{for(const g of geometries)g.dispose();for(const m of materials)m.dispose();};
 const parts={};scene.updateMatrixWorld(true);
 for(const id of BLENDER_DOOR_PARTS){
  const node=scene.getObjectByName(id)?.children.find(o=>o.isMesh&&o.geometry?.attributes.uv);
  if(!node){dispose();for(const g of Object.values(parts))g.dispose();throw Error('Missing Blender door piece: '+id);}
  parts[id]=node.geometry.clone().applyMatrix4(node.matrixWorld);
 }
 dispose();return parts;
}
