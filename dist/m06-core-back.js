import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const asset=(low)=>new URL(low?'./assets/m06/models/core-back-compact.glb.gz?v=121':'./assets/m06/models/core-back.glb.gz?v=121',import.meta.url);
export async function loadM06CoreBack(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(asset(low),{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle de la façade du cœur '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const glass=new T.MeshPhysicalMaterial({color:0xb1cbd2,roughness:.22,metalness:.18,transparent:true,opacity:.27,depthWrite:false,envMapIntensity:.85,clearcoat:.6,side:T.DoubleSide});
 const sections=new Set();
 const batch=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  if(!/^CoreBack[01]_(solid|detail)_/.test(o.name))throw Error('Pièce hors seuil : '+o.name);
  sections.add(o.name[8]);
  const g=o.geometry,source=o.material,m=source.name==='coreGlass'?glass:M[source.name];
  if(!m)throw Error('Matériau absent : '+source.name);
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batch.add(g,m,o.matrixWorld,!low&&m!==glass&&!m.isMeshBasicMaterial);
  triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(sourceMeshes<9||sections.size!==2)throw Error('Façade incomplète');
 const group=new T.Group();group.name='M06 / paroi arrière et approche du quai';
 const parts=batch.build(group);for(const mesh of parts)mesh.receiveShadow=mesh.material!==glass&&!mesh.material.isMeshBasicMaterial;
 for(const i of batch.items)i.geometry.dispose();batch.items.length=0;for(const x of disposable)x.dispose();
 root.add(group);
 return {loaded:true,profile:low?'compact':'standard',triangles,sourceMeshes,meshes:parts.length};
}
