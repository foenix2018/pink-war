import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const url=new URL('./assets/m06/models/chain-parts.glb.gz?v=114',import.meta.url);
const compactURL=new URL('./assets/m06/models/chain-parts-compact.glb.gz?v=114',import.meta.url);
export const CHAIN_PARTS=Object.freeze([[48,34],[48,6],[88,42],[88,14]].map(Object.freeze));
export function m06ChainRackIndex(o){
 return o.kind==='parts'?CHAIN_PARTS.findIndex(([x,z])=>Math.abs(o.x-x)<.001&&Math.abs(o.z-z)<.001):-1;
}
// Move four existing ceiling sources to the physical inspection lamps. The
// previous east/west fixtures on the crossing (V113) are not touched.
export const CHAIN_RACK_LIGHTS=Object.freeze([
 [58,34,49.16,35.38],[46,10,49.16,7.38],[82,46,86.84,40.62],[82,10,86.84,12.62]
].map(Object.freeze));
const LOW_ALIAS=Object.freeze({steel:'plate',grid:'plate',graphite:'dark'});
export async function loadM06ChainParts(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(low?compactURL:url,{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle du stockage '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const racks=CHAIN_PARTS.map((_,i)=>({batch:new Assembly(),group:new T.Group(),triangles:0,trianglesFull:0,blocks:0}));
 const disposable=new Set();
 const lens=new T.MeshBasicMaterial({color:0xd9e6d9,toneMapped:true});
 let sourceMeshes=0,omittedDetails=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const match=/^Rack([0-3])_(solid|detail)_/.exec(o.name);
  if(!match)throw Error('Pièce sans travée : '+o.name);
  const rack=racks[Number(match[1])],g=o.geometry,source=o.material,count=(g.index?.count||g.attributes.position.count)/3;
  const fullName=source.name,m=fullName==='rackLens'?lens:M[low?(LOW_ALIAS[fullName]||fullName):fullName];
  if(!m)throw Error('Matériau de rack absent : '+fullName);
  rack.trianglesFull+=count;rack.blocks++;
  disposable.add(g);disposable.add(source);sourceMeshes++;
  if(low&&match[2]==='detail'){omittedDetails++;return;}
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  rack.batch.add(g,m,o.matrixWorld,!low&&m!==lens);rack.triangles+=count;
 });
 if(racks.some(v=>v.blocks<(low?4:6)))throw Error('Stockage de chaîne incomplet');
 const group=new T.Group();group.name='M06 / racks de la chaîne lourde';
 const parts=racks.map(({batch,group:part,triangles,trianglesFull},i)=>{
  part.name='M06 / travée '+(i+1);
  const meshes=batch.build(part);for(const mesh of meshes)mesh.receiveShadow=mesh.material!==lens;
  for(const item of batch.items)item.geometry.dispose();batch.items.length=0;
  group.add(part);return {triangles,trianglesFull,meshes:meshes.length};
 });
 for(const obj of disposable)obj.dispose();
 root.add(group);
 return {loaded:true,profile:low?"compact":"standard",sourceMeshes,omittedDetails,parts,meshes:parts.reduce((s,p)=>s+p.meshes,0),triangles:parts.reduce((s,p)=>s+p.triangles,0),trianglesFull:parts.reduce((s,p)=>s+p.trianglesFull,0)};
}
