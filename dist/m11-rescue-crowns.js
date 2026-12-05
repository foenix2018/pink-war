import {M11_RESCUE_BUILDINGS,civilBuildingParts,civilLocalToWorld} from './rigid-civil-buildings.js';

// Fit these shells over the three existing roofs. Keep the slabs, structural
// wall/coping colliders, apertures, signs, furniture and the two-door shortcut.
const SECTIONS=Object.freeze({
 triage:{z:[-.49,.47],skin:'steel',wall:'yardConcrete',
  points:[[-.98,.039],[-.87,.11],[-.64,.53],[-.31,.84],[.06,.91],[.41,.84],[.71,.59],[.90,.21],[.98,.039]]},
 accueil:{z:[-.48,.47],skin:'civicRoofGrey',wall:'brick',
  points:[[-.98,.039],[-.84,.13],[-.54,.56],[-.23,.86],[.15,.88],[.40,.48],[.66,.35],[.98,.039]]},
 'poste-c':{z:[-.48,.48],skin:'steel',wall:'dark',
  points:[[-.98,.039],[-.78,.30],[-.19,.47],[.04,.60],[.41,.51],[.75,.26],[.98,.039]]}
});

export function m11RescueCrownPlan(sites=M11_RESCUE_BUILDINGS){
 return sites.map(site=>{
  const c=SECTIONS[site.id],{ceiling}=civilBuildingParts(site);
  const base=ceiling+.181,z1=site.d*c.z[0],z2=site.d*c.z[1];
  const section=c.points.map(([f,h])=>[site.w*.5*f,base+h]);
  return {site,base,z1,z2,section,skin:c.skin,wall:c.wall};
 });
}

// The roof patches share the material batches of the architecture kit.
export function addM11RescueCrowns(kit,{low=false}={}){
 let pieces=0;
 for(const {site,base,z1,z2,section,skin,wall} of m11RescueCrownPlan()){
  kit.sector('AEGIS / Profil du toit '+site.id);
  const world=(u,y,v)=>civilLocalToWorld(site,u,y,v);
  for(let i=1;i<section.length;i++){
   const [u,y]=section[i-1],[x,h]=section[i];
   kit.quad(world(u,y,z1),world(u,y,z2),world(x,h,z2),world(x,h,z1),skin);
   kit.quad(world(u,base,z2),world(x,base,z2),world(x,h,z2),world(u,y,z2),wall);
   kit.quad(world(x,base,z1),world(u,base,z1),world(u,y,z1),world(x,h,z1),wall);
   if(!low||i%2===0)kit.rod(world(x,h+.025,z1+.07),world(x,h+.025,z2-.07),.022,'edge');
   pieces++;
  }
 }
 return pieces;
}
