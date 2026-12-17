import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const modelURL=new URL('./assets/m06/models/casting-entry.glb.gz?v=110',import.meta.url);
export const CASTING_ENTRY_LIGHTS=Object.freeze([-4.29,4.29].map(x=>Object.freeze({x,y:4.75,z:65.085,range:8.6,intensity:14,color:0xbce0d9})));

export async function loadM06CastingEntry(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(modelURL,{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle de l’entrée '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([
  new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  import('./vendor/s19-gltf-loader.js')
 ]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const entryLight=new T.MeshBasicMaterial({color:0xb6d5d1,toneMapped:true});
 const group=new T.Group();group.name='M06 / entrée intérieure de la coulée';
 const batches=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0,moulds=0,emitters=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,source=o.material,name=source.name,m=name==='entryLight'?entryLight:M[name];
  if(!m)throw Error('Matériau d’entrée inconnu : '+name);
  if(name==='entryLight')emitters++;
  if(o.name.startsWith('Moule')){
   g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   if(b.max.y>1.2||b.min.z<48.8||b.max.z>51.2)throw Error('Moule hors de son emplacement');
   moulds++;
  }
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batches.add(g,m,o.matrixWorld,!low&&name!=='entryLight');triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(moulds!==6||emitters!==2||sourceMeshes<120)throw Error('Entrée de coulée incomplète');
 const meshes=batches.build(group);
 for(const m of meshes)m.receiveShadow=!m.material.isMeshBasicMaterial;
 for(const i of batches.items)i.geometry.dispose();batches.items.length=0;
 for(const i of disposable)i.dispose();
 root.add(group);
 return {loaded:true,sourceMeshes,meshes:meshes.length,triangles,moulds,emitters};
}
