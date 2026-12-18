import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
import {buildRelayHardware,buildDamValveShell} from './m11-hardware-v209.js?v=209';
export function mountM11Hydro209(T,parent,M,{low,env,materialsReady}){
 const group=new T.Group();group.name='M11 / Relais C et vannes, coque et raccord';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit209/'+name+'.glb.gz?v=209',import.meta.url)});
 const key='hydraulique C';let fallback=null,disposed=false;
 const ready=Promise.all([kit.set(key,{standard:'hydraulique-c-v209',compact:'hydraulique-c-v209-compact',limit:1_300_000}),materialsReady]).then(()=>{
  if(disposed)return;const h=kit.handle(key);
  if(!h){
   fallback=createM11Construction(T,group,M,{low});fallback.sector('Relais C et vannes / repli');
   buildRelayHardware(T,group,fallback,30,2,{low,live:false});fallback.sector("Vannes / repli");buildDamValveShell(fallback,{low});fallback.finish();return;
  }
  h.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   const m=o.material,concrete=/beton/.test(m.name),metal=/acier/.test(m.name);
   if(!concrete&&!metal)return;
   const scan=concrete?M.concrete:M.steel;
   m.normalMap??=scan?.normalMap;m.normalScale.set(.66,.62);
   if(concrete)m.map??=scan?.map;
   m.roughnessMap??=scan?.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:fallback?.stats().batchCount??0}),
  update(camera){fallback?.update(camera);},
  dispose(){disposed=true;fallback?.dispose();kit.dispose();group.removeFromParent();}
 };
}
