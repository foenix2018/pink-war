import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Camp218(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Seuils du repos et de la réserve';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit218/'+name+'.glb.gz?v=218',import.meta.url),castShadow:()=>false});
 const key='seuils civils';
 const ready=kit.set(key,{standard:'seuils-camp-v218',compact:'seuils-camp-v218-compact',limit:120_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/ambre/.test(m.name))return;
   const stone=/beton/.test(m.name),src=stone?M.concrete:M.steel;
   m.normalMap??=src?.normalMap;m.normalScale?.set(.68,.58);
   m.roughnessMap??=src?.roughnessMap;
   if(stone)m.map??=src?.map;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}
