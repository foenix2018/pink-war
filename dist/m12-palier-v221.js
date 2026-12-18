import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Palier221(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Palier de la Brèche Est';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit221/'+name+'.glb.gz?v=221',import.meta.url),castShadow:()=>false});
 const key='palier brèche';
 const ready=kit.set(key,{standard:'palier-breche-v221',compact:'palier-breche-v221-compact',limit:120_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/ambre/.test(m.name))return;
   const src=/enrobe/.test(m.name)?M.deckRoad:M.steel;
   if(/enrobe/.test(m.name)){m.map=src.map;m.bumpMap=src.bumpMap;m.bumpScale=.041;}
   m.normalMap??=src?.normalMap;m.normalScale?.set(.68,.58);
   m.roughnessMap??=src?.roughnessMap;
   m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}
