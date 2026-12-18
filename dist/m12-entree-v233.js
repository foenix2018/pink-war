import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Entree233(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Entrée du poste de défense';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit233/'+name+'.glb.gz?v=233',import.meta.url),castShadow:()=>false});
 const key='entree defense';
 const ready=kit.set(key,{standard:'entree-defense-v233',compact:'entree-defense-v233-compact',limit:120_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/ivoire/.test(m.name))return;
   const src=/beton/.test(m.name)?M.concrete:M.steel;
   m.map=src.map;m.normalMap=src.normalMap;m.normalScale?.set(.49,.42);
   m.roughnessMap=src.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}
