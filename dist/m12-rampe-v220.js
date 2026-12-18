import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Rampe220(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Bords de la rampe Brèche Est';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit220/'+name+'.glb.gz?v=220',import.meta.url),castShadow:()=>false});
 const key='rampe brèche';
 const ready=kit.set(key,{standard:'breche-rampe-v220',compact:'breche-rampe-v220-compact',limit:120_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/ambre/.test(m.name))return;
   const src=M.steel;
   m.normalMap??=src?.normalMap;m.normalScale?.set(.68,.58);
   m.roughnessMap??=src?.roughnessMap;
   m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}
