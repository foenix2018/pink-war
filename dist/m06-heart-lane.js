import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const asset=(low)=>new URL(low?'./assets/m06/models/heart-lane-compact.glb.gz?v=119':'./assets/m06/models/heart-lane.glb.gz?v=119',import.meta.url);
export async function loadM06HeartLane(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(asset(low),{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle de la première travée '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const sections=new Set();
 const batch=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  if(!/^HeartLane[0-3]_(solid|detail)_/.test(o.name))throw Error('Pièce hors seuil : '+o.name);
  sections.add(o.name[9]);
  const g=o.geometry,source=o.material,m=M[source.name];
  if(!m)throw Error('Matériau absent : '+source.name);
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batch.add(g,m,o.matrixWorld,!low&&!m.isMeshBasicMaterial);
  triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(sourceMeshes<16||sections.size!==4)throw Error('Travée incomplète');
 const group=new T.Group();group.name='M06 / première travée du cœur N-08';
 const parts=batch.build(group);for(const mesh of parts)mesh.receiveShadow=!mesh.material.isMeshBasicMaterial;
 for(const i of batch.items)i.geometry.dispose();batch.items.length=0;for(const x of disposable)x.dispose();
 root.add(group);
 return {loaded:true,profile:low?'compact':'standard',triangles,sourceMeshes,meshes:parts.length};
}
