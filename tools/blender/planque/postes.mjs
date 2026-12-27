import fs from 'node:fs';
const s=fs.readFileSync(new URL('./nav.mjs',import.meta.url),'utf8').replace(/for\(const hero[\s\S]*$/,'');
fs.writeFileSync(new URL('./_postes_tmp.mjs',import.meta.url),s+`
const l=JSON.parse(fs.readFileSync(D+'assets/hideout/layout.json'));extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);installApartmentV3(l,{hero:'ghju'});
fs.writeFileSync(new URL('./',import.meta.url).pathname+'postes.json',JSON.stringify({postes:l.stations.map(s=>[s.id,s.x,s.elevation??s.y??0,s.z]),portes:(l.doors||[]).map(d=>[d.id,d.x,d.elevation??d.y??0,d.z]),cles:Object.keys(l),spawn:l.spawn,portes_actuelles:(l.doors||[]).map(d=>({id:d.id,name:d.name||d.id,axis:d.axis,x:d.x,z:d.z,y:d.elevation??d.y??0,width:d.width||1.4})),approches_a_degager:[[3.96,0,-7.06],[3.96,0,1.19],[-5.14,0,-6.95]]}));`);
await import('./_postes_tmp.mjs');
