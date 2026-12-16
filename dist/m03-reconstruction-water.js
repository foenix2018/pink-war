import {createNeriticSurface} from './neritic-surface.js?v=pw-water-3';
const isAuthoredWater=m=>/poches?\s+d[’' ]eau|^Poste \/ eau au sol$|^Échangeur \/ eau de ruissellement$/i.test(m?.name||'');
export function attachM03ReconstructionWater(T,roots,{webgpu=false,compact=false}={}){
 const surface=createNeriticSurface(T,{webgpu,low:compact,profile:'runoff',puddle:true,edgeMask:false,
  flow:.23,opacity:.65,color:0x263645,skyColor:0x8e9cae,refraction:false,exposure:.45,side:T.DoubleSide});
 surface.material.name='N03 / poches d’eau animées';
 surface.material.polygonOffset=true;surface.material.polygonOffsetFactor=-1;
 const replacements=[];
 for(const root of roots)root?.traverse(o=>{
  if(!o.isMesh)return;
  if(Array.isArray(o.material)?o.material.some(isAuthoredWater):isAuthoredWater(o.material)){
   replacements.push({object:o,material:o.material,noWorldShadow:o.userData.noWorldShadow});
   if(Array.isArray(o.material))o.material=o.material.map(m=>isAuthoredWater(m)?surface.material:m);
   else{o.material=surface.material;o.userData.noWorldShadow=true;}
  }
 });
 return {update:surface.update,stats:()=>({patchMeshes:replacements.length}),dispose(){
  for(const p of replacements){p.object.material=p.material;p.object.userData.noWorldShadow=p.noWorldShadow;}
  surface.dispose();replacements.length=0;
 }};
}
