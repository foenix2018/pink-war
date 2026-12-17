import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const asset=(compact)=>new URL(compact?'./assets/m06/models/chain-conveyor-compact.glb.gz?v=115':'./assets/m06/models/chain-conveyor.glb.gz?v=115',import.meta.url);
export async function loadM06ChainConveyor(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(asset(low),{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle du convoyeur '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const segments=Array.from({length:3},()=>({batch:new Assembly(),triangles:0,blocks:0}));
 const disposable=new Set();
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const match=/^Conveyor([0-2])_(solid|detail)_/.exec(o.name);
  if(!match)throw Error('Pièce hors tronçon : '+o.name);
  const section=segments[Number(match[1])],g=o.geometry,source=o.material,m=M[source.name];
  if(!m)throw Error('Matériau du convoyeur absent : '+source.name);
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  section.batch.add(g,m,o.matrixWorld,!low);section.blocks++;
  section.triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);
 });
 if(segments.some(v=>v.blocks<5))throw Error('Convoyeur incomplet');
 const group=new T.Group();group.name='M06 / convoyeur fixe';
 const parts=segments.map(({batch,triangles,blocks},i)=>{
  const segment=new T.Group();segment.name='Tronçon du convoyeur '+(i+1);
  const meshes=batch.build(segment);for(const mesh of meshes)mesh.receiveShadow=true;
  for(const item of batch.items)item.geometry.dispose();batch.items.length=0;
  group.add(segment);return {triangles,sourceMeshes:blocks,meshes:meshes.length};
 });
 for(const obj of disposable)obj.dispose();
 root.add(group);
 return {loaded:true,profile:low?'compact':'standard',parts,meshes:parts.reduce((s,p)=>s+p.meshes,0),triangles:parts.reduce((s,p)=>s+p.triangles,0)};
}
