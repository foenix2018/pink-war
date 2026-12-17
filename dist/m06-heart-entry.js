import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const asset=(low)=>new URL(low?'./assets/m06/models/heart-entry-compact.glb.gz?v=118':'./assets/m06/models/heart-entry.glb.gz?v=118',import.meta.url);
export async function loadM06HeartEntry(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(asset(low),{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle du seuil du cœur '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const batch=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  if(!/^HeartEntry0_(solid|detail)_/.test(o.name))throw Error('Pièce hors seuil : '+o.name);
  const g=o.geometry,source=o.material,m=M[source.name];
  if(!m)throw Error('Matériau absent : '+source.name);
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batch.add(g,m,o.matrixWorld,!low&&!m.isMeshBasicMaterial);
  triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(sourceMeshes<6)throw Error('Entrée du cœur incomplète');
 const group=new T.Group();group.name='M06 / entrée du cœur N-08';
 const parts=batch.build(group);for(const mesh of parts)mesh.receiveShadow=!mesh.material.isMeshBasicMaterial;
 for(const i of batch.items)i.geometry.dispose();batch.items.length=0;for(const x of disposable)x.dispose();
 root.add(group);
 return {loaded:true,profile:low?'compact':'standard',triangles,sourceMeshes,meshes:parts.length};
}
