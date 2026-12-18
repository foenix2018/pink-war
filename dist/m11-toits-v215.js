import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
import {addM11RescueCrowns} from './m11-rescue-crowns.js';
import {M11_RESCUE_BUILDINGS,civilBuildingParts,civilPartBox} from './rigid-civil-buildings.js';

export const isM11RescueRoofPart215=id=>id==='service-roof-bay'||id==='service-roof-cap';
export function mountM11RescueRoofs215(T,parent,M,{low,env,materialsReady}){
 const group=new T.Group();group.name='M11 / Toits de secours';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit215/'+name+'.glb.gz?v=215',import.meta.url),castShadow:()=>false});
 let fallback=null,disposed=false,fallbackPanels=0;
 const key='toits AEGIS';
 const ready=Promise.all([kit.set(key,{standard:'toitures-secours-v215',compact:'toitures-secours-v215-compact',limit:225_000}),materialsReady]).then(()=>{
  if(disposed)return;const h=kit.handle(key);
  if(!h){
   fallback=createM11Construction(T,group,M,{low});
   fallbackPanels=addM11RescueCrowns(fallback,{low});
   for(const site of M11_RESCUE_BUILDINGS){
    fallback.sector('Toit de secours / repli '+site.id);
    for(const p of civilBuildingParts(site).parts.filter(p=>isM11RescueRoofPart215(p.id))){
     const b=civilPartBox(site,p);
     fallback.box([b.x,b.y,b.z],[b.w,b.h,b.d],p.m==='roof'?'steel':'paint');
    }
   }
   fallback.finish();return;
  }
  h.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   const m=o.material,src=M.steel;
   if(/zinc|acier/.test(m.name)){
    m.normalMap??=src?.normalMap;m.normalScale?.set(.67,.54);
    m.roughnessMap??=src?.roughnessMap;
    if(/zinc/.test(m.name))m.map??=src?.map;
    m.needsUpdate=true;
   }
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallbackPanels,fallback:fallback?.stats().batchCount??0}),
  update(camera){fallback?.update(camera);},
  dispose(){disposed=true;fallback?.dispose();kit.dispose();group.removeFromParent();}
 };
}
