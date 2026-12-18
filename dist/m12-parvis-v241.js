import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const isRelayTower241=([x,z,y,h])=>x===96&&z===-21&&y===12&&h===8;
export function mountM12Parvis241(T,parent,M,{compact,legacyTower,activateLight}){
 const root=new T.Group();root.name='N12 / Parvis du relais';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit241/'+name+'.glb.gz?v=241',import.meta.url),castShadow:()=>false});
 const key='parvis relais';let usedFallback=false,disposed=false;
 const ready=kit.set(key,{standard:'parvis-relais-v241',compact:'parvis-relais-v241-compact',limit:200_000},()=>{
  if(!disposed){usedFallback=true;legacyTower(root);}
 }).then(()=>{
  const handle=kit.handle(key);if(!handle?.root)return;
  activateLight?.();
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/verre/.test(m.name)){
    m.transparent=true;m.opacity=.33;m.depthWrite=false;m.forceSinglePass=true;m.side=T.DoubleSide;
   }else if(!/opaline/.test(m.name)){
    const src=/beton/.test(m.name)?M.concrete:M.steel;
    m.map=src.map;m.normalMap=src.normalMap;m.normalScale?.set(.43,.34);m.roughnessMap=src.roughnessMap;
    if(/beton/.test(m.name)){m.emissive.setHex(0x5b6161);m.emissiveIntensity=.20;}
    else{m.emissive.setHex(/zinc/.test(m.name)?0x616d77:0x354651);m.emissiveIntensity=/zinc/.test(m.name)?.22:.27;}
   }
   m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],legacyVisible:usedFallback}),dispose(){disposed=true;kit.dispose();}};
}
