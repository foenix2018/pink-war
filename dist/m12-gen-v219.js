import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Gen219(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Liaison des générateurs';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit219/'+name+'.glb.gz?v=219',import.meta.url),castShadow:()=>false});
 const key='liaison générateurs';
 const ready=kit.set(key,{standard:'liaison-gen-v219',compact:'liaison-gen-v219-compact',limit:120_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/ambre/.test(m.name))return;
   const stone=/antiderapant/.test(m.name),src=stone?M.concrete:M.steel;
   m.normalMap??=src?.normalMap;m.normalScale?.set(.68,.58);
   m.roughnessMap??=src?.roughnessMap;
   m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}
