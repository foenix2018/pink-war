import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
import {attachM11ControlTowers} from './m11-control-towers.js?v=202';
import {drawM11OpenRail} from './m11-open-rails.js';
import {CREST_APPROACH_RAILS} from './m11-crest-v202-spec.js';
export function mountCrest202(T,parent,M,{low,env,materialsReady}){
 const group=new T.Group();group.name='M11 / Rive ouest du barrage';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit202/'+name+'.glb.gz?v=202',import.meta.url),
  configureMaterial:m=>{if(m.name==='verriere claire'){m.envMap=env;m.envMapIntensity=.77;m.depthWrite=false;m.side=T.DoubleSide;}}});
 const key='Rive ouest du barrage';let fallback=null,disposed=false;
 const ready=Promise.all([kit.set(key,{standard:'rive-barrage-v202',compact:'rive-barrage-v202-compact',limit:1_300_000}),materialsReady]).then(()=>{
  if(disposed)return;const handle=kit.handle(key);
  if(!handle){
   fallback=createM11Construction(T,group,M,{low});
   fallback.sector('Rive ouest / garde-corps');
   for(const [a,b] of CREST_APPROACH_RAILS)drawM11OpenRail(fallback,a,b,'crest');
   attachM11ControlTowers(fallback,{low,only:0});fallback.finish();return;
  }
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   const m=o.material;
   if(m.transparent||/opalin/.test(m.name))return;
   const scan=/beton/.test(m.name)?M.concrete:M.steel;
   m.normalMap??=scan?.normalMap;m.normalScale.set(.7,.66);
   if(/beton/.test(m.name))m.map??=scan?.map;
   m.roughnessMap??=scan?.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:fallback?.stats().batchCount??0}),
  update(camera){fallback?.update(camera);},
  dispose(){disposed=true;fallback?.dispose();kit.dispose();group.removeFromParent();}
 };
}
