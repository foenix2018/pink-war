import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
import {M11_RESCUE_BUILDINGS,civilBuildingParts,civilPartBox} from './rigid-civil-buildings.js';
import {isM11RescueAccessPart212} from './m11-secours-v212-spec.js?v=212';

export function mountM11RescueAccess212(T,parent,M,{low,env,materialsReady,materialMap}){
 const group=new T.Group();group.name='M11 / Venelles de secours et seuils';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit212/'+name+'.glb.gz?v=212',import.meta.url),castShadow:()=>false});
 let fallback=null,disposed=false;
 const key='accès AEGIS';
 const ready=Promise.all([kit.set(key,{standard:'acces-secours-v212',compact:'acces-secours-v212-compact',limit:1_300_000}),materialsReady]).then(()=>{
  if(disposed)return;const h=kit.handle(key);
  if(!h){
   fallback=createM11Construction(T,group,M,{low});
   for(const site of M11_RESCUE_BUILDINGS){
    fallback.sector('Accès de secours / repli '+site.id);
    for(const p of civilBuildingParts(site).parts.filter(p=>isM11RescueAccessPart212(p.id))){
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
   const stone=/beton/.test(m.name),src=stone?M.concrete:M.steel;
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
