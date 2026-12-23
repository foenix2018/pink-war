import fs from 'node:fs';
const D=new URL('../../../',import.meta.url).pathname+'dist/';const im=f=>import(D+f);
const {extendAegisLayout}=await im('hideout-aegis.js'),{extendRefugeLayout}=await im('aegis-refuge-layout.js'),{normalizeDistrictPlan}=await im('hideout-district-layout.js'),{installGymFurniture}=await im('aegis-gym-art.js'),{installOutfitLockers}=await im('aegis-outfit-lockers.js'),{extendFitnessLayout}=await im('hideout-fitness.js'),{installApartmentV3}=await im('aegis-apartment-v3.js'),{createHideoutNavigation}=await im('hideout-navigation.js'),{planqueSolides}=await im('planque-solides.js'),{PLANQUE_ZONES}=await im('planque-decor.js');
for(const hero of ['ghju','lylu']){
 const l=JSON.parse(fs.readFileSync(D+'assets/hideout/layout.json'));extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);installApartmentV3(l,{hero});
 const a=createHideoutNavigation(l),avant=l.stations.filter(s=>a.path({x:l.spawn.x,z:l.spawn.z,elevation:l.spawn.elevation||0},{x:s.x,z:s.z,elevation:s.elevation??s.y??0})?.length).map(s=>s.id);
 l.colliders.push(...planqueSolides(PLANQUE_ZONES.map(z=>z.id)));const b=createHideoutNavigation(l),apres=l.stations.filter(s=>b.path({x:l.spawn.x,z:l.spawn.z,elevation:l.spawn.elevation||0},{x:s.x,z:s.z,elevation:s.elevation??s.y??0})?.length).map(s=>s.id);
 console.log(hero,l.stations.length,'postes ; avant',avant.length,'après',apres.length,'perdus:',avant.filter(i=>!apres.includes(i)).join(' ')||'aucun');
}
