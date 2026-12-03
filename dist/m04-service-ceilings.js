const expand=(r,p)=>({x1:r.x1-p,x2:r.x2+p,z1:r.z1-p,z2:r.z2+p});
export function m04AtelierRoofPlan(workshop,relay,pad=0){
 const a=expand(workshop,pad),b=expand(relay,pad);
 return [
  {x1:a.x1,x2:b.x1,z1:a.z1,z2:a.z2},
  {x1:b.x1,x2:a.x2,z1:a.z1,z2:b.z1},
  {x1:b.x1,x2:a.x2,z1:b.z2,z2:a.z2}
 ];
}
// Dress from the overhead envelope. These are ceiling components, not new
// lights or solids that could intersect a doorway or change the light pool.
export function renderM04ServiceCeilings(M,piece){
 let structures=0;
 const add=(...p)=>{piece(...p);structures++;};
 // Inspection: suspension rail for the equipment, removable square service tiles.
 for(const x of [-7.65,7.65]){
  add(M.dark,x,4.031,68,.22,.115,11.38);
  for(const z of [63.6,66.55,69.45,72.40]){
   add(M.steel,x,3.985,z,.57,.047,.92);
   for(const q of [-1,1]) add(M.plate,x+q*.17,4.128,z,.09,.078,.11);
  }
 }
 for(const z of [64.08,68.25,72.36]){
  add(M.steel,0,4.117,z,18.9,.064,.125);
  for(const x of [-5,5])add(M.dark,x,4.034,z,.33,.13,.31);
 }
 // Server workshop: black cables in zinc trays, on brackets, away from the lamps.
 for(const x of [44,53.35,61.35,69.35,77.4]){
  add(M.dark,x,4.25,28,.26,.115,54.7);
  for(const q of [-1,1])add(M.steel,x+q*.14,4.24,28,.026,.172,54.7);
  for(const z of [4,10,16,22,28,34,40,46,52]){
   add(M.plate,x,4.178,z,.40,.058,.07);
   add(M.steel,x,4.383,z,.145,.12,.064);
  }
 }
 // The eastern relay has its own cable drops and inspection covers.
 for(const z of [19.25,23.75,28.25,32.75,37.25]){
  add(M.steel,86,4.394,z,11.58,.098,.123);
  for(const x of [82.96,89.04])add(M.dark,x,4.326,z,.29,.094,.28);
 }
 // Cable trough above the pipe runs, leaving headroom and the existing lamps.
 for(const x of [-1.34,1.34]){
  add(M.steel,x,3.78,-36,.332,.155,11.46);
  add(M.dark,x,3.747,-36,.265,.039,11.46);
  for(const z of [-40.94,-37.72,-34.46,-31.2])add(M.plate,x,3.735,z,.40,.235,.085);
 }
 return structures;
}
