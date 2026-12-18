import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Baies225(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Raccordement des baies du Noyau';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit225/'+name+'.glb.gz?v=225',import.meta.url),castShadow:()=>false});
 const key='raccordement noyau';
 const ready=kit.set(key,{standard:'baies-noyau-v225',compact:'baies-noyau-v225-compact',limit:135_000}).then(()=>{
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
