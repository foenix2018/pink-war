import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
import {buildM11Roads} from './m11-structures.js?v=207';
export function mountM11Extraction207(T,parent,M,{low,env,materialsReady}){
 const group=new T.Group();group.name='M11 / Passerelles et escalier AEGIS';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit207/'+name+'.glb.gz?v=207',import.meta.url),castShadow:()=>false});
 const key='Jonction AEGIS';let fallback=null,disposed=false;
 const ready=Promise.all([kit.set(key,{standard:'jonction-aegis-v207',compact:'jonction-aegis-v207-compact',limit:1_300_000}),materialsReady]).then(()=>{
  if(disposed)return;const h=kit.handle(key);
  if(!h){
   fallback=createM11Construction(T,group,M,{low});
   buildM11Roads(fallback,{extraction:'only'});fallback.finish();return;
  }
  h.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   const m=o.material;if(!/acier/.test(m.name))return;
   const deck=/^marches/.test(m.name),src=deck?M.rampSteel:M.steel;
   if(deck)m.map??=src?.map;
   m.normalMap??=src?.normalMap||M.steel?.normalMap;
   m.normalScale.set(.66,.62);m.roughnessMap??=src?.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:fallback?.stats().batchCount??0}),
  update(camera){fallback?.update(camera);},
  dispose(){disposed=true;fallback?.dispose();kit.dispose();group.removeFromParent();}
 };
}
