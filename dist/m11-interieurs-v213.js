import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
import {M11_RESCUE_BUILDINGS,civilBuildingParts,civilPartBox} from './rigid-civil-buildings.js';
import {isM11RescueInteriorPart213} from './m11-interieurs-v213-spec.js?v=213';

export function mountM11RescueInterior213(T,parent,M,{low,env,materialsReady,materialMap}){
 const group=new T.Group();group.name='M11 / Intérieurs des postes civils';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit213/'+name+'.glb.gz?v=213',import.meta.url),castShadow:()=>false});
 let fallback=null,disposed=false;
 const key='intérieurs AEGIS';
 const ready=Promise.all([kit.set(key,{standard:'interieurs-secours-v213',compact:'interieurs-secours-v213-compact',limit:1_300_000}),materialsReady]).then(()=>{
  if(disposed)return;const h=kit.handle(key);
  if(!h){
   fallback=createM11Construction(T,group,M,{low});
   for(const site of M11_RESCUE_BUILDINGS){
    fallback.sector('Intérieurs de secours / repli '+site.id);
    for(const p of civilBuildingParts(site).parts.filter(p=>isM11RescueInteriorPart213(p.id))){
     const b=civilPartBox(site,p);
     fallback.box([b.x,b.y,b.z],[b.w,b.h,b.d],materialMap[p.m]);
    }
   }
   fallback.finish();return;
  }
  h.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   const m=o.material;
   if(/opalin/.test(m.name))return;
   if(m.name==='textile tisse naturel'&&o.geometry?.attributes.uv){
    const src=M.cloth;
    if(src?.map){m.map=src.map;m.color.multiplyScalar(1/(src.userData.hfLinenMean??.725));}
    m.normalMap=src?.normalMap??null;m.roughnessMap=null;m.metalnessMap=null;m.bumpMap=null;
    m.normalScale.set(.65,.65);m.roughness=.92;m.metalness=.01;m.needsUpdate=true;
    return;
   }
   const stone=/beton/.test(m.name),src=stone?(M.yardConcrete??M.concrete):M.steel;
   m.normalMap??=src?.normalMap;m.normalScale.set(.66,.62);
   if(stone)m.map??=src?.map;
   m.roughnessMap??=src?.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:fallback?.stats().batchCount??0}),
  update(camera){fallback?.update(camera);},
  dispose(){disposed=true;fallback?.dispose();kit.dispose();group.removeFromParent();}
 };
}
