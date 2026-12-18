import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {bindBridgeSteel243} from './m12-bridge-light-v243.js?v=243';
export const isEvacSpan242=id=>id===31||id===32||id===33;
export function mountM12Bridge242(T,parent,M,{compact,legacy,steelReady=Promise.resolve({})}){
 const root=new T.Group();root.name='N12 / Passerelle d’embarquement';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit242/'+name+'.glb.gz?v=242',import.meta.url),castShadow:()=>false});
 const key='passerelle civile';
 const ready=Promise.all([kit.set(key,{standard:'passerelle-evac-v242',compact:'passerelle-evac-v242-compact',limit:120_000}),steelReady]).then(([,steel])=>{
  const handle=kit.handle(key);if(!handle?.root)return;
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/opaline/.test(m.name))return;
   const src=M.steel;m.map=src.map;m.normalMap=src.normalMap;m.normalScale?.set(.30,.34);
   m.roughnessMap=src.roughnessMap;
   if(/antiderapant/.test(m.name)){
    m.color.multiplyScalar(.78);m.emissive.multiplyScalar(.77);m.emissiveMap=src.map;
    m.bumpMap=src.map;m.bumpScale=.014;
   }
   bindBridgeSteel243(m,steel);
  });
  legacy.visible=false;
 });
 return {ready,stats:()=>({...kit.stats()[key],legacyVisible:legacy.visible}),dispose(){kit.dispose();root.removeFromParent();}};
}
