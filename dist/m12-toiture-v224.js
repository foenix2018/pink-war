import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Toiture224(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Toiture du Noyau';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit224/'+name+'.glb.gz?v=224',import.meta.url),castShadow:()=>false});
 const key='toiture noyau';
 const ready=kit.set(key,{standard:'toiture-noyau-v224',compact:'toiture-noyau-v224-compact',limit:120_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   const zinc=/zinc/.test(m.name);const src=zinc?M.concrete:M.steel;
   m.normalMap??=src.normalMap;m.normalScale?.set(zinc?.36:.61,zinc?.32:.55);
   m.roughnessMap??=src.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}
