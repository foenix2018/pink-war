import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const asset=(compact)=>new URL(compact?'./assets/m06/models/kim-access-compact.glb.gz?v=116b':'./assets/m06/models/kim-access.glb.gz?v=116b',import.meta.url);
export async function loadM06KimAccess(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(asset(low),{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle du pont de Kim '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const segments=Array.from({length:3},()=>({batch:new Assembly(),triangles:0,blocks:0}));
 const disposable=new Set();
 const colours={antiSkid:0x848b90,kimDeck:0x8c9398,kimTread:0x92999d};
 const treads=Object.fromEntries(Object.entries(colours).map(([name,value])=>{
  const m=M.antiSkid.clone();m.color.setHex(value);m.roughness=.82;m.metalness=.28;
  return [name,m];
 }));
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const match=/^KimAccess([0-2])_(solid|detail)_/.exec(o.name);
  if(!match)throw Error('Pièce hors tronçon : '+o.name);
  const section=segments[Number(match[1])],g=o.geometry,source=o.material,m=treads[source.name]||M[source.name];
  if(!m)throw Error('Matériau du pont de Kim absent : '+source.name);
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  section.batch.add(g,m,o.matrixWorld,!low);section.blocks++;
  section.triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);
 });
 if(segments.some(v=>v.blocks<4))throw Error('Accès au pont incomplet');
 const group=new T.Group();group.name='M06 / rampe et palier du pont de Kim';
 const parts=segments.map(({batch,triangles,blocks},i)=>{
  const segment=new T.Group();segment.name='Accès au pont section '+(i+1);
  const meshes=batch.build(segment);for(const mesh of meshes)mesh.receiveShadow=true;
  for(const item of batch.items)item.geometry.dispose();batch.items.length=0;
  group.add(segment);return {triangles,sourceMeshes:blocks,meshes:meshes.length};
 });
 for(const obj of disposable)obj.dispose();
 root.add(group);
 return {loaded:true,profile:low?'compact':'standard',parts,meshes:parts.reduce((s,p)=>s+p.meshes,0),triangles:parts.reduce((s,p)=>s+p.triangles,0)};
}
