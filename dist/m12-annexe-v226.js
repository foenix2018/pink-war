import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Annexe226(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Annexe du Noyau';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit226/'+name+'.glb.gz?v=226',import.meta.url),castShadow:()=>false});
 const key='annexe noyau';
 const ready=kit.set(key,{standard:'annexe-noyau-v226',compact:'annexe-noyau-v226-compact',limit:90_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/ambre|EPDM/.test(m.name))return;
   const src=M.steel;
   m.normalMap??=src.normalMap;m.normalScale?.set(.61,.55);
   m.roughnessMap??=src.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}
