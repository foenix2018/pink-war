import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Facade222(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Façade de la Brèche Est';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit222/'+name+'.glb.gz?v=222',import.meta.url),castShadow:()=>false});
 const key='facade brèche';
 const ready=kit.set(key,{standard:'facade-breche-v222',compact:'facade-breche-v222-compact',limit:120_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/ambre/.test(m.name))return;
   const src=M.steel;
   m.normalMap??=src.normalMap;m.normalScale?.set(.61,.55);
   m.roughnessMap??=src.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}
