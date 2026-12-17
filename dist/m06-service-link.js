import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const serviceUrl=new URL('./assets/m06/models/service-link.glb.gz?v=107',import.meta.url);

export async function loadM06ServiceLink(T,root,M,fetchImpl=globalThis.fetch){
 const r=await fetchImpl(serviceUrl,{signal:AbortSignal.timeout?.(10000)});
 if(!r.ok||!r.body)throw Error('Chemin Blender '+r.status);
 const decoded=new Response(r.body.pipeThrough(new DecompressionStream('gzip')));
 const [bytes,{GLTFLoader}]=await Promise.all([decoded.arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 if(scene.children.length!==2)throw Error('Chemin : deux raccords attendus');
 const lot=new Assembly(),temp=new Set(),mats=new Set();
 let sourceMeshes=0,triangles=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,mat=o.material,m=M[mat.name]||M.walkSlab;
  boxUV(T,g,m.userData?.tile||2);
  lot.add(g,m,o.matrixWorld,false);temp.add(g);mats.add(mat);sourceMeshes++;
  triangles+=(g.index?.count||g.attributes.position.count)/3;
 });
 const container=new T.Group();container.name='M06 / chemin du parc à la grille';
 const merged=lot.build(container);
 for(const n of merged)n.receiveShadow=true;
 for(const i of lot.items)i.geometry.dispose();lot.items.length=0;
 for(const g of temp)g.dispose();for(const m of mats)m.dispose();
 root.add(container);
 return {loaded:true,sourceMeshes,meshes:merged.length,triangles};
}
