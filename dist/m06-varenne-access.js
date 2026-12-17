import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const url=new URL('./assets/m06/models/varenne-access.glb.gz?v=111',import.meta.url);
export async function loadM06VarenneAccess(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const r=await fetchImpl(url,{signal:AbortSignal.timeout?.(10000)});
 if(!r.ok||!r.body)throw Error('Modèle cabine Varenne '+r.status);
 const [bytes,{GLTFLoader}]=await Promise.all([
  new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  import('./vendor/s19-gltf-loader.js')
 ]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const panels=new T.MeshPhysicalMaterial({color:0xa2c3c4,roughness:.17,metalness:.18,transparent:true,opacity:.27,side:T.DoubleSide,depthWrite:false,envMapIntensity:.85,clearcoat:.65,clearcoatRoughness:.14});
 const lens=new T.MeshBasicMaterial({color:0xe9d2a3,toneMapped:true});
 const group=new T.Group();group.name='M06 / rampe et cabine Varenne';
 const batch=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0,glazing=0,lights=0,tread=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,source=o.material,name=source.name,m=name==='varenneGlass'?panels:name==='varenneLamp'?lens:M[name];
  if(!m)throw Error('Matériau de cabine absent : '+name);
  if(name==='varenneGlass')glazing++;
  if(name==='varenneLamp')lights++;
  if(o.name.startsWith('Panneau'))tread++;
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batch.add(g,m,o.matrixWorld,!low&&name!=='varenneGlass'&&name!=='varenneLamp');triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(glazing!==5||lights!==1||tread!==36)throw Error('Quincaillerie de la cabine incomplète');
 const meshes=batch.build(group);
 for(const m of meshes)m.receiveShadow=m.material!==panels&&m.material!==lens;
 for(const i of batch.items)i.geometry.dispose();batch.items.length=0;
 for(const i of disposable)i.dispose();
 root.add(group);
 return {loaded:true,sourceMeshes,meshes:meshes.length,triangles,glazing,lights,tread};
}
