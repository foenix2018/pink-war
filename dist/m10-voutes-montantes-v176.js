import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {upperStairMounts} from './m10-acces-couronne-v175.js?v=175';
const NAME='Voûte à berceau de la Couronne haute';
export function mountHelixRisingVaults(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / voûtes montantes vitrées';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit176/'+name+'.glb.gz?v=176',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&/acier bleui/i.test(m.name),
  configureMaterial:m=>{if(/verre feuillete/i.test(m.name)){
   // Readable sky reflection without a secondary render, including in compact mode.
   m.envMap=env;m.envMapIntensity=1.19;m.depthWrite=false;m.forceSinglePass=true;m.side=T.DoubleSide;
   m.roughness=.122;
  }}
 });
 const ready=kit.set(NAME,{standard:'voute-montante-helix-n10',compact:'voute-montante-helix-n10-compact',limit:425_000,placements:upperStairMounts(-22)});
 return {ready,
  surface(metal){kit.handle(NAME)?.root.traverse(o=>{
   const m=o.material;if(!m?.normalScale||!/acier|zinc/i.test(m.name)||!metal)return;
   m.normalMap??=metal.normalMap;m.roughnessMap??=metal.roughnessMap;m.normalScale.set(.27,.27);m.needsUpdate=true;
  });},
  stats:()=>kit.stats()[NAME]??{loaded:false},
  dispose(){kit.dispose();group.removeFromParent();}
 };
}
