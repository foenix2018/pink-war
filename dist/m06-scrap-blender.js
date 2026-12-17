import {boxUV} from './blender-models.js';
import {Assembly} from './geo.js';
const url=new URL('./assets/m06/models/scrap-yard.glb.gz?v=exterieur-99',import.meta.url);

export async function loadScrapYard(T,{M,fenceMap,low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(url.href,{signal:typeof AbortSignal?.timeout==='function'?AbortSignal.timeout(15000):undefined});
 if(!response.ok||!response.body)throw Error('Parc Blender '+response.status);
 const decoded=new Response(response.body.pipeThrough(new DecompressionStream('gzip')));
 const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),decoded.arrayBuffer()]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const park=new T.Group();park.name='Blender / parc à ferraille';
 const names=o=>o.name.replace(/_/g,' ').toLowerCase();
 const screen=new T.MeshStandardMaterial({name:'Blender / grillage galvanisé',map:fenceMap,side:T.DoubleSide,alphaTest:.45,roughness:.72,metalness:.45});
 let key=scene.children.find(o=>names(o)==='key item');
 if(!key)throw Error('Clé du parc Blender absente');
 scene.updateMatrixWorld(true);
 const zones=[new Assembly(),new Assembly(),new Assembly()],discard=new Set(),oldMaterials=new Set();
 let sourceMeshes=0,triangles=0,keyCount=0;
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const old=o.material,role=old.name,m=role==='fenceMesh'?screen:M[role]||M.steel;
  if(role!=='fenceMesh')boxUV(T,o.geometry,m.userData?.tile||2);
  o.receiveShadow=true;o.castShadow=!low&&role!=='fenceMesh'&&!m.transparent&&!m.isMeshBasicMaterial;
  triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
  let section=o;while(section.parent&&section.parent!==scene)section=section.parent;
  oldMaterials.add(old);sourceMeshes++;
  if(section===key){o.material=m;keyCount++;return;}
  const label=names(section),index=label.includes('west')||label==='shelter'?1:label.includes('east')||label==='press'||label==='key stand'?2:0;
  zones[index].add(o.geometry,m,o.matrixWorld,o.castShadow);
  discard.add(o.geometry);
 });
 const meshes=zones.reduce((count,batch,i)=>{
  const chunk=new T.Group();chunk.name=['Sol et clôtures','Parc ouest','Parc est'][i];park.add(chunk);
  const merged=batch.build(chunk);for(const item of batch.items)item.geometry.dispose();batch.items.length=0;
  for(const instance of merged)instance.receiveShadow=true;
  return count+merged.length;
 },keyCount);
 park.attach(key);
 for(const geometry of discard)geometry.dispose();for(const material of oldMaterials)material.dispose();
 return {scene:park,key,meshes,sourceMeshes,triangles};
}
