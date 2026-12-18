import {mountDamStair201} from './m11-dam-stair-v201.js?v=201';
import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {DAM_STAIR_LIGHTS} from './m11-dam-stair-spec.js?v=201';
export function mountDamStair203(T,parent,M,{low,env,materialsReady,registerLight}){
 const group=new T.Group();group.name='M11 / Escalier du barrage';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit203/'+name+'.glb.gz?v=203',import.meta.url),
  castShadow:m=>false});
 const key='Escalier du barrage';
 let frame=null,disposed=false;
 const ready=Promise.all([kit.set(key,{standard:'montee-barrage-v203',compact:'montee-barrage-v203-compact',limit:1_300_000}),materialsReady]).then(async()=>{
  if(disposed)return;
  const handle=kit.handle(key);
  if(!handle){
   frame=mountDamStair201(T,group,M,{low,env,materialsReady,registerLight});
   await frame.ready;
   return;
  }
  handle.root.traverse(o=>{
   if(!o.isMesh)return;
   o.userData.noWorldShadow=true;
   const m=o.material;
   if(/acier/.test(m.name)){
    const scan=/^marches/.test(m.name)?M.rampSteel:M.steel;
    m.normalMap??=scan?.normalMap||M.steel?.normalMap;
    if(/^marches/.test(m.name))m.map??=scan?.map;
    m.normalScale.set(.66,.63);
    // Match the albedo of the handrails and treads to the time of day,
    // with grain from the existing scans rather than a second material pass.
    m.roughnessMap??=scan?.roughnessMap;
    m.needsUpdate=true;
   }
  });
  for(const s of DAM_STAIR_LIGHTS)registerLight(s);
 });
 return {ready,
  stats:()=>({...kit.stats()[key],fallback:frame?.stats()?.loaded?1:frame?.stats()?.fallback??0,frame:frame?.stats()??null}),
  update(camera){frame?.update(camera);},
  dispose(){disposed=true;frame?.dispose();kit.dispose();group.removeFromParent();}
 };
}
