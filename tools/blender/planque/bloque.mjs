import fs from 'node:fs';
const D=new URL('../../../',import.meta.url).pathname+'dist/';const im=f=>import(D+f);
const {extendAegisLayout}=await im('hideout-aegis.js'),{extendRefugeLayout}=await im('aegis-refuge-layout.js'),{normalizeDistrictPlan}=await im('hideout-district-layout.js'),{installGymFurniture}=await im('aegis-gym-art.js'),{installOutfitLockers}=await im('aegis-outfit-lockers.js'),{extendFitnessLayout}=await im('hideout-fitness.js'),{installApartmentV3}=await im('aegis-apartment-v3.js'),{createHideoutNavigation}=await im('hideout-navigation.js'),{planqueSolides}=await im('planque-solides.js');
const l=JSON.parse(fs.readFileSync(D+'assets/hideout/layout.json'));extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);installApartmentV3(l,{hero:'ghju'});
const base=[...l.colliders],S=planqueSolides(['centre','ouest','est','command','clinique','dortoir','refectoire','repos','services','biblio']);
const go=(sup)=>{l.colliders=[...base,...sup];const n=createHideoutNavigation(l);return l.stations.filter(s=>n.path({x:l.spawn.x,z:l.spawn.z,elevation:l.spawn.elevation||0},{x:s.x,z:s.z,elevation:s.elevation??s.y??0})?.length).map(s=>s.id);};
const t0=Date.now();const ref=go([]);console.log('sans volume',ref.length,Date.now()-t0,'ms');
for(const p of ['centre','ouest','est','command','clinique']){const r=go(S.filter(s=>s.piece===p));console.log(p,'perdus',ref.filter(i=>!r.includes(i)).join(' ')||'aucun');}
// ajout glouton : on garde un volume seulement s'il ne coupe aucun poste ; les autres sont listés
const garde=[],refuse=[];const lots=[];for(let i=0;i<S.length;i+=8)lots.push(S.slice(i,i+8));
for(const lot of lots){if(go([...garde,...lot]).length>=ref.length){garde.push(...lot);continue;}for(const v of lot){const r=go([...garde,v]);if(r.length>=ref.length)garde.push(v);else refuse.push([v,ref.filter(i=>!r.includes(i))]);}}
for(const [v,p] of refuse)console.log('BLOQUE',v.piece,'x',(v.x-v.hx).toFixed(2),(v.x+v.hx).toFixed(2),'z',(v.z-v.hz).toFixed(2),(v.z+v.hz).toFixed(2),'y',v.y,'h',v.height,'→',p.join(' '));
console.log('gardés',garde.length,'refusés',refuse.length,Date.now()-t0,'ms');
