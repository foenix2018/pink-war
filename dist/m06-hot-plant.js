import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const asset=(low)=>new URL(low?'./assets/m06/models/hot-plant-compact.glb.gz?v=122':'./assets/m06/models/hot-plant.glb.gz?v=122',import.meta.url);
export async function loadM06HotPlant(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(asset(low),{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèles de fonderie '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const sections=Array.from({length:4},()=>({batch:new Assembly(),tris:0,blocks:0}));
 const clean=new Set();
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const hit=/^HotPlant([0-3])_(solid|detail)_/.exec(o.name);
  if(!hit)throw Error('Pièce hors fonderie : '+o.name);
  const sec=sections[Number(hit[1])],g=o.geometry,source=o.material,m=M[source.name];
  if(!m)throw Error('Matériau de fonderie absent : '+source.name);
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  sec.batch.add(g,m,o.matrixWorld,hit[1]==='0'&&!low&&!m.isMeshBasicMaterial);
  sec.tris+=(g.index?.count||g.attributes.position.count)/3;sec.blocks++;
  clean.add(g);clean.add(source);
 });
 if(sections.some(s=>s.blocks<4))throw Error('Fonderie incomplète');
 const groups=sections.map(({batch},i)=>{
  const g=new T.Group();g.name=i===0?'M06 / poches de coulée Blender':'M06 / robot de convoyeur – poste '+i;
  const meshes=batch.build(g);for(const mesh of meshes)mesh.receiveShadow=!mesh.material.isMeshBasicMaterial;
  for(const item of batch.items)item.geometry.dispose();batch.items.length=0;
  return {g,meshes:meshes.length};
 });
 for(const o of clean)o.dispose();root.add(groups[0].g);
 return {attachChassis(parent,stage){parent.add(groups[stage+1].g.clone(true));},stats:{loaded:true,profile:low?'compact':'standard',sections:sections.map((s,i)=>({triangles:s.tris,meshes:groups[i].meshes})),clones:0}};
}
