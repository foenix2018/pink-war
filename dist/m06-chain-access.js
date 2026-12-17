import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const url=new URL('./assets/m06/models/chain-access.glb.gz?v=113',import.meta.url);
export const CHAIN_APRON=Object.freeze({x1:33.42,x2:46.62,z1:27.18,z2:32.82,metalFrom:39.18,metalTo:41.07});
export async function loadM06ChainAccess(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const r=await fetchImpl(url,{signal:AbortSignal.timeout?.(10000)});
 if(!r.ok||!r.body)throw Error('Modèle du passage '+r.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const lamps=new T.MeshBasicMaterial({color:0xf0d594,toneMapped:true});
 const group=new T.Group();group.name='M06 / jonction coulée-chaîne';
 const batch=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0,lights=0,dalles=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,source=o.material,name=source.name,m=name==='chainLens'?lamps:M[name];
  if(!m)throw Error('Matériau du passage absent : '+name);
  if(name==='chainLens')lights++;
  if(o.name.startsWith('Dalle'))dalles++;
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batch.add(g,m,o.matrixWorld,!low&&name!=='chainLens');triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(dalles!==24||lights!==2)throw Error('Passage incomplet');
 const meshes=batch.build(group);for(const m of meshes)m.receiveShadow=m.material!==lamps;
 for(const i of batch.items)i.geometry.dispose();batch.items.length=0;
 for(const i of disposable)i.dispose();
 root.add(group);
 return {loaded:true,sourceMeshes,meshes:meshes.length,triangles,lights,dalles};
}
