import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Poste232(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Poste de défense';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit232/'+name+'.glb.gz?v=232',import.meta.url),castShadow:()=>false});
 const key='poste defense';
 const ready=kit.set(key,{standard:'poste-defense-v232',compact:'poste-defense-v232-compact',limit:120_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/ambre/.test(m.name))return;
   const road=/enrobe/.test(m.name);const src=road?M.deckRoad:M.steel;
   if(road){m.map=src.map;m.bumpMap=src.bumpMap;m.bumpScale=.035;}
   m.normalMap??=src.normalMap;m.normalScale?.set(.61,.55);
   m.roughnessMap??=src.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}
