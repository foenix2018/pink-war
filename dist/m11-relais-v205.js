import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
import {buildRelayHardware} from './m11-hardware.js?v=205';
export function mountRelayA205(T,parent,M,{low,env,materialsReady}){
 const group=new T.Group();group.name='M11 / Relais A, coque et raccord';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit205/'+name+'.glb.gz?v=205',import.meta.url)});
 const key='relais A';let fallback=null,disposed=false;
 const ready=Promise.all([kit.set(key,{standard:'relais-a-v205',compact:'relais-a-v205-compact',limit:1_300_000}),materialsReady]).then(()=>{
  if(disposed)return;const h=kit.handle(key);
  if(!h){
   fallback=createM11Construction(T,group,M,{low});fallback.sector('Relais A / repli');
   buildRelayHardware(T,group,fallback,-8,0,{low,live:false});fallback.finish();return;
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
