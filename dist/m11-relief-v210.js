import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
export function mountM11Relief210(T,parent,M,{low,env,materialsReady,bindRock,buildLegacy}){
 const group=new T.Group();group.name='M11 / Relief sculpté du bassin';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit210/'+name+'.glb.gz?v=210',import.meta.url),castShadow:()=>false});
 let fallback=null,disposed=false;
 const key='relief du bassin';
 const ready=Promise.all([kit.set(key,{standard:'relief-barrage-v210',compact:'relief-barrage-v210-compact',limit:1_300_000}),materialsReady]).then(()=>{
  if(disposed)return;const h=kit.handle(key);
  if(!h){
   fallback=createM11Construction(T,group,M,{low});buildLegacy(fallback);fallback.finish();return;
  }
  h.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   const m=o.material;
   // The sculpt carries color. A shared small relief/roughness scan provides close grain.
   if(!m.name.includes('lointain')){
     bindRock?.(m,{wet:m.name.includes('humide'),strength:.83});
     m.color.setHex(0xa6a7ab);
   }else{
     bindRock?.(m,{strength:.48});m.color.setHex(0xa5abb6);
   }
   m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:fallback?.stats().batchCount??0}),
  update(camera){fallback?.update(camera);},
  dispose(){disposed=true;fallback?.dispose();kit.dispose();group.removeFromParent();}
 };
}
