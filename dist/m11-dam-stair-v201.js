import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
import {createM11BlenderClimb} from './m11-climb-blender.js';
import {buildM11Roads} from './m11-structures.js?v=201';
import {DAM_STAIR_LIGHTS} from './m11-dam-stair-spec.js?v=201';
export function mountDamStair201(T,parent,M,{low,env,materialsReady,registerLight}){
 const group=new T.Group();group.name='M11 / Escalier du barrage';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit201/'+name+'.glb.gz?v=201',import.meta.url),
  castShadow:m=>false});
 const key='Escalier du barrage';
 let legacy=null,frame=null,disposed=false;
 const ready=Promise.all([kit.set(key,{standard:'montee-barrage-v201',compact:'montee-barrage-v201-compact',limit:1_300_000}),materialsReady]).then(async()=>{
  if(disposed)return;
  const handle=kit.handle(key);
  if(!handle){
   legacy=createM11Construction(T,group,M,{low});
   buildM11Roads(legacy,{stairs:'only'});legacy.finish();
   frame=createM11BlenderClimb(T,group,M,{low});
   for(const s of frame.sources)registerLight(s);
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
  stats:()=>({...kit.stats()[key],fallback:legacy?.stats().batchCount??0,frame:frame?.stats()??null}),
  update(camera){legacy?.update(camera);frame?.update(camera);},
  dispose(){disposed=true;legacy?.dispose();frame?.dispose();kit.dispose();group.removeFromParent();}
 };
}
