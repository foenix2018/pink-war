import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM11Construction} from './m11-construction.js';
import {attachM11ControlTowers} from './m11-control-towers.js?v=204';
import {buildM11RiverRocks} from './m11-gorge-structure.js?v=clearance-2';

export const EAST_TOWER_AXIS=Object.freeze([94,-29.62]);
export const M11_TAILRACE_WAKE_PLAN=Object.freeze([
 [-28,-10.9,6.2,12.9],[-17,-23.9,4.7,11.3],[1,-10,4.75,10.1],[29,-24,3.8,13.4],
 [66,-22,4.9,12.2],[91,-14,6.2,16.9],[114,-30.9,7.3,17.1],[120,-8,4.4,10.9],
]);
export function m11TailraceGrid(low){return {across:low?16:32,along:low?5:12};}
export function mountEastDam204(T,parent,M,{low,env,materialsReady,bindRock,relief210=false}){
 const group=new T.Group();group.name='M11 / Tour est et roches d’aval';parent.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL((name.includes('v210')?'./assets/m11/refit210/':'./assets/m11/refit204/')+name+'.glb.gz',import.meta.url),
  configureMaterial:m=>{if(m.name==='verriere claire'){m.envMap=env;m.envMapIntensity=.77;m.depthWrite=false;m.side=T.DoubleSide;}}});
 const tower='tour est',rock='rochers aval';
 let fallback=null,disposed=false;
 const ready=Promise.all([
  kit.set(tower,{standard:'tour-est-v204',compact:'tour-est-v204-compact',limit:1_300_000}),
  kit.set(rock,{standard:relief210?'roches-aval-v210':'roches-aval-v204',compact:relief210?'roches-aval-v210-compact':'roches-aval-v204-compact',limit:1_300_000}),materialsReady
 ]).then(()=>{
  if(disposed)return;
  const t=kit.handle(tower),r=kit.handle(rock);
  if(!t||!r){
   fallback=createM11Construction(T,group,M,{low});
   if(!t)attachM11ControlTowers(fallback,{low,only:1});
   if(!r)buildM11RiverRocks(fallback);
   fallback.finish();
  }
  for(const key of [t,r])key?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   const m=o.material;
   if(m.transparent||/opalin/.test(m.name))return;
   if(relief210&&key===r&&bindRock){bindRock(m,{wet:m.name.includes('humide'),strength:.78});m.color.setHex(0xaeb1b1);return;}
   const scan=/beton|schiste|mineral|gneiss/.test(m.name)?M.concrete:M.steel;
   m.normalMap??=scan?.normalMap;m.normalScale.set(.66,.62);
   if(/beton|schiste|joint mineral/.test(m.name))m.map??=scan?.map;
   m.roughnessMap??=scan?.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,
  stats:()=>({...kit.stats()[tower],rock:kit.stats()[rock],fallback:fallback?.stats().batchCount??0}),
  update(camera){fallback?.update(camera);},
  dispose(){disposed=true;fallback?.dispose();kit.dispose();group.removeFromParent();}
 };
}
