// Existing Tevy CC0 1.0 GLB (Vesper patina from M01bis). No new mesh duplicate.
import {mountLicensedVehicle} from './m01bis-rescue-vehicles.js';
export const CARREFOUR_WRECK=Object.freeze({
 asset:'wrecked-sedan', license:'CC0-1.0',
 footprint:Object.freeze([93.5,-103.9,2.16,1.145]),yaw:-Math.PI/2+.24,y:.052
});
const BACKUP=new Set(['Carrosserie brûlée','Rouille','Roues de secours Vesper']);

// Fuse static parts by source material. Attribute getters respect GLB quantization.
function bakeVehicle(T,model){
 const batches=new Map(),geometries=new Set(),originalMats=new Set(),textures=new Set();
 const normalMatrix=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3(),m=new T.Matrix4();
 let triangles=0;
 model.updateMatrixWorld(true);
 model.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,src=o.material,key=src.name;
  geometries.add(g);originalMats.add(src);
  const a=g.getAttribute('position'),b=g.getAttribute('normal'),uv=g.getAttribute('uv');
  if(!a||!b)return;
  if(!batches.has(key))batches.set(key,{src,p:[],n:[],uv:[],i:[]});
  const out=batches.get(key),off=out.p.length/3,ix=g.index;
  m.fromArray(o.matrixWorld.elements);normalMatrix.getNormalMatrix(m);
  for(let i=0;i<a.count;i++){
   p.set(a.getX(i),a.getY(i),a.getZ(i)).applyMatrix4(m);
   n.set(b.getX(i),b.getY(i),b.getZ(i)).applyNormalMatrix(normalMatrix);
   out.p.push(p.x,p.y,p.z);out.n.push(n.x,n.y,n.z);
   out.uv.push(uv?.getX(i)??0,uv?.getY(i)??0);
  }
  for(let i=0;i<(ix?.count??a.count);i++)out.i.push(off+(ix?.getX(i)??i));
  triangles+=(ix?.count??a.count)/3;
  for(const name of ['map','normalMap','metalnessMap','roughnessMap'])if(src[name])textures.add(src[name]);
 });
 for(const g of geometries)g.dispose();
 for(const mat of originalMats)mat.dispose();
 return {batches,textures,triangles};
}
export async function installCarrefourWreck(T,group){
 const [{GLTFLoader},{MeshoptDecoder}]=await Promise.all([
  import('./vendor/s19-gltf-loader.js'),import('./vendor/addons/libs/meshopt_decoder.module.js')
 ]);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const model=await mountLicensedVehicle(T,loader,CARREFOUR_WRECK);
 const {batches,textures,triangles}=bakeVehicle(T,model),mats=[];
 if(!triangles||triangles>5200||batches.size>2){for(const t of textures)t.dispose();return false;}
 group.userData.disposeCarrefourWreck=()=>{
  group.userData.disposeCarrefourWreck=null;
  for(const m of mats)m.dispose();
  for(const t of textures)t.dispose();
 };
 for(const o of group.children)if(BACKUP.has(o.material?.name))o.visible=false;
 for(const {src,p,n,uv,i} of batches.values()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(i);g.computeBoundingBox();g.computeBoundingSphere();
  const material=new T.MeshStandardMaterial({
   name:src.name,map:src.map,roughnessMap:src.roughnessMap,metalnessMap:src.metalnessMap,
   roughness:src.roughness??.82,metalness:src.metalness??0,side:T.DoubleSide});
  material.color.copy(src.color);mats.push(material);
  const part=new T.Mesh(g,material);part.name='M17 / épave Tevy CC0 · '+src.name;
  part.receiveShadow=true;part.castShadow=false;group.add(part);
 }
 group.userData.carrefourWreck={triangles,materials:mats.length,license:CARREFOUR_WRECK.license};
 return true;
}
