import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const isRelayDescent=id=>id===27||id===28;
export function mountM12Rampe240(T,parent,M,{compact,legacy}){
 const root=new T.Group();root.name='N12 / Rampe du relais';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit240/'+name+'.glb.gz?v=240',import.meta.url),castShadow:()=>false});
 const key='rampe relais';
 const ready=kit.set(key,{standard:'rampe-relais-v240',compact:'rampe-relais-v240-compact',limit:120_000}).then(()=>{
  const handle=kit.handle(key);if(!handle?.root)return;
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/opaline/.test(m.name))return;
   const src=M.steel;m.map=src.map;m.normalMap=src.normalMap;m.normalScale?.set(.30,.34);
   m.roughnessMap=src.roughnessMap;
   if(/anti derapant/.test(m.name)){
    m.color.multiplyScalar(.78);m.emissive.multiplyScalar(.41);m.emissiveMap=src.map;
    m.bumpMap=src.map;m.bumpScale=.014;
   }
   m.needsUpdate=true;
  });
  legacy.visible=false;
 });
 return {ready,stats:()=>({...kit.stats()[key],legacyVisible:legacy.visible}),dispose(){kit.dispose();root.removeFromParent();}};
}
