import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const WINCH={file:'ford-winch',revision:125,names:/^FordWinch0_(solid|detail)_/,label:'treuil du gué en acier patiné'};
export const MILL_VALVE={file:'mill-valve',revision:126,names:/^MillValve0_(solid|detail)_/,label:'vanne murale du moulin'};
const asset=(spec,low)=>new URL('./assets/m07/models/'+spec.file+(low?'-compact':'')+'.glb.gz?v='+spec.revision,import.meta.url);
export async function loadM07FordWinch(T,root,{low=false,fetchImpl=globalThis.fetch,spec=WINCH}={}){
 const response=await fetchImpl(asset(spec,low),{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error(spec.label+' '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const batch=new Assembly(),disposable=new Set(),textures=new Map(),materials=new Map(),loader=new T.TextureLoader();
 const designs={
  WinchSteel:[0x8e969c,.56,.63,'./assets/ligne9/l9-metal_plate_diff_512.jpg',.9],
  WinchCast:[0x626361,.82,.39,'./assets/cc0/rusty_painted_metal_diff_512.jpg',.82],
  WinchPaint:[0x8a8268,.79,.43,'./assets/cc0/rusty_painted_metal_diff_512.jpg',.98],
  WinchConcrete:[0x797d7c,.93,.01,'./assets/cc0/concrete_floor_diff_512.jpg',1.22],
  WinchCable:[0x3e403d,.77,.31,'./assets/ligne9/l9-metal_plate_diff_512.jpg',.41],
  WinchGrease:[0x242622,.49,.28,null,1],
  WinchOxide:[0x695e48,.88,.40,'./assets/cc0/rusty_painted_metal_diff_512.jpg',.74]
 };
 function material(name){
  if(materials.has(name))return materials.get(name);
  if(!Object.hasOwn(designs,name))throw Error('Matière du treuil inconnue : '+name);
  const [color,roughness,metalness,url,tile]=designs[name];
  let map=null;
  if(url){
   if(!textures.has(url)){
    const tex=loader.load(url);tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=low?2:6;textures.set(url,tex);
   }
   map=textures.get(url);
  }
  const m=new T.MeshStandardMaterial({color,roughness,metalness,map});m.userData.tile=tile;
  materials.set(name,m);return m;
 }
 let sourceMeshes=0,triangles=0;
 const group=new T.Group();group.name='M07 / '+spec.label;
 scene.updateMatrixWorld(true);
 try{
  scene.traverse(o=>{
   if(!o.isMesh)return;
   if(!spec.names.test(o.name))throw Error('Pièce hors treuil : '+o.name);
   const g=o.geometry,source=o.material;disposable.add(g);disposable.add(source);
   const m=material(source.name);
   if(m.map)boxUV(T,g,m.userData.tile);
   batch.add(g,m,o.matrixWorld,!low);
   triangles+=(g.index?.count||g.attributes.position.count)/3;sourceMeshes++;
  });
  if(sourceMeshes<4)throw Error(spec.label+' : modèle incomplet');
  const meshes=batch.build(group);for(const mesh of meshes)mesh.receiveShadow=true;
  root.add(group);
  return {stats:{loaded:true,profile:low?'compact':'standard',triangles,sourceMeshes,meshes:meshes.length},dispose(){
   group.removeFromParent();for(const mesh of meshes)mesh.geometry.dispose();
   for(const m of materials.values())m.dispose();for(const x of textures.values())x.dispose();
  }};
 }catch(error){
  group.removeFromParent();for(const m of materials.values())m.dispose();for(const x of textures.values())x.dispose();
  throw error;
 }finally{
  for(const item of batch.items)item.geometry.dispose();batch.items.length=0;
  for(const x of disposable)x.dispose();
 }
}
