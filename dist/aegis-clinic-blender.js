import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {finishMaterial} from './aegis-material-finishes.js';

export const CLINIC_BYTES=453232;
export const CLINIC_MODELS=Object.freeze(['clinic-bed','clinic-cabinet','clinic-curtain','clinic-sink']);
export function loadAegisClinicKit(read){
 return loadAegisAssemblyKit({
  url:new URL('./assets/aegis-blender/clinique.glb.gz',import.meta.url),
  size:CLINIC_BYTES,names:CLINIC_MODELS,finishes:['Graphite','Steel','Blanket','Mattress','Linen','Enamel']
 },read);
}
export function attachAegisClinic(T,root,kit,materials,{low=false,finishes,partitions=[]}={}){
 const mounted=new T.Group();mounted.name='Clinique AEGIS / mobilier Blender';root.add(mounted);
 const owns=[];
 function mat(color,roughness,metalness=0,more={}){
  const m=new T.MeshStandardMaterial({color,roughness,metalness,...more});owns.push(m);return m;
 }
 const curtain=mat(0x57867e,.92,0,{side:T.DoubleSide});
 curtain.map=materials.get('Tissu neutre')?.map??null;
 const porcelain=finishMaterial(mat(0xb9c9c4,.44,.12),finishes,'enamel');
 const satin=finishMaterial(mat(0xd0d8c8,.35,.19),finishes,'enamel');
 const memory=materials.get('Tissu neutre')||mat(0xb3b6aa,.95);
 const dark=materials.get('Cadres anthracite')||mat(0x2d3b3d,.6,.16);
 const steel=materials.get('Métal brossé')||mat(0x68797b,.48,.54);
 const point=(name,x,z,yaw=0)=>{const a=new T.Group();a.position.set(x,0,z);a.rotation.y=yaw;mounted.add(a);return [name,a];};
 const placements=[
  ...[14.2,18.5,22.8].map(x=>point('clinic-bed',x,-8.8)),
  point('clinic-cabinet',25.7,-7.6,-Math.PI/2),
  ...partitions.slice(0,2).map(p=>point('clinic-curtain',p.x,p.z)),
  point('clinic-sink',partitions[2].x,partitions[2].z)
 ];
 try{
  const result=kit.mount(T,mounted,placements,{Graphite:dark,Steel:steel,Blanket:curtain,Mattress:memory,Linen:satin,Enamel:porcelain},{low});
  return {stats:()=>({assemblies:result.assemblies,batches:result.batches,triangles:result.triangles}),dispose(){mounted.removeFromParent();for(const g of result.geometries)g.dispose();for(const m of owns)m.dispose();}};
 }catch(error){mounted.removeFromParent();for(const m of owns)m.dispose();throw error;}
 finally{for(const [,anchor] of placements)anchor.removeFromParent();}
}
