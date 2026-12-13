import {createVeilleSilver} from './m20-brushed-silver.js?v=argent-poli';

// Explicit opt-in for clean machined parts only. A shared probe per grade
// means a chapter with several terminals doesn't allocate several HDR maps.
const byRendererLibrary=new WeakMap();
export const POLISHED_TRIM=Object.freeze({
 instrument:{roughness:.20,intensity:.91},
 hygienic:{roughness:.25,intensity:.87},
 machined:{roughness:.24,intensity:.90},
});
export function campaignPolishedTrim(T,role,{compact=false}={}){
 const grade=POLISHED_TRIM[role];
 if(!grade)throw new RangeError('Finition polie non admise : '+role);
 let entries=byRendererLibrary.get(T);
 if(!entries){entries=new Map();byRendererLibrary.set(T,entries);}
 const id=role+':'+Number(compact);
 if(!entries.has(id)){
  const {material}=createVeilleSilver(T,{compact});
  material.name='Argent poli / '+role;material.userData.pwPolishRole=role;
  material.roughness=grade.roughness+(compact?.018:0);
  material.envMapIntensity=grade.intensity;
  entries.set(id,material);
 }
 return entries.get(id);
}
