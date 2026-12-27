import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const asset=(low)=>new URL(low?'./assets/m06/models/crane-trolley-compact.glb.gz?v=124':'./assets/m06/models/crane-trolley.glb.gz?v=124',import.meta.url);
export async function loadM06CraneTrolley(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(asset(low),{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle du palan aérien '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const sections=new Set();
 const batch=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  if(!/^CraneTrolley0_(solid|detail)_/.test(o.name))throw Error('Pièce hors seuil : '+o.name);
  sections.add(o.name[12]);
  const g=o.geometry,source=o.material,m=M[source.name];
  if(!m)throw Error('Matériau absent : '+source.name);
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batch.add(g,m,o.matrixWorld,!low&&!m.isMeshBasicMaterial);
  triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(sourceMeshes<7||sections.size!==1)throw Error('Chariot du palan incomplet');
 const group=new T.Group();group.name='M06 / chariot du palan aérien';
 const parts=batch.build(group);for(const mesh of parts)mesh.receiveShadow=!mesh.material.isMeshBasicMaterial;
 for(const i of batch.items)i.geometry.dispose();batch.items.length=0;for(const x of disposable)x.dispose();
 root.add(group);
 return {group,loaded:true,profile:low?'compact':'standard',triangles,sourceMeshes,meshes:parts.length};
}
