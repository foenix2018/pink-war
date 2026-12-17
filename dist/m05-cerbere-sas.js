export function layCerbereSas(M,{floorRect,ceilRect,piece},low){
 // Existing corridor x44–51, z76–80. All supports are wall-mounted or above the clear opening.
 floorRect(M.floorJoint,44,51,76,80,-.006);
 for(const [a,b] of [[44,45.21],[45.21,47.73],[47.73,49.57],[49.57,51]])
   floorRect(M.floorConcrete,a+.017,b-.017,76.019,79.981,0);
 for(const x of [44.19,50.77]){
  floorRect(M.plate,x-.19,x+.19,76.35,79.65,.011);
  for(const z of [77.1,78,78.9])piece(M.steel,x,.012,z,.328,.017,.041);
 }
 for(const z of [76.29,79.71]){
  for(const x of [45.45,47.3,49.55]){
   floorRect(M.dark,x-.68,x+.68,z-.105,z+.105,.015);
   for(let j=0;j<(low?6:9);j++)piece(M.steel,x-.54+j*(low?.216:.135),.016,z,.049,.015,.17);
  }
  piece(M.plate,47.48,0,z,6.83,.24,.14);
 }
 for(const z of [76.237,79.763]){
  for(const [a,b] of [[44.30,45.63],[45.66,47.72],[47.75,50.62]]){
   piece(M.dark,(a+b)/2,.264,z,b-a,.83,.143);
   piece(M.plate,(a+b)/2,1.083,z,b-a,.103,.204);
   for(const x of [a+.085,b-.085])for(const y of [.34,.98])piece(M.steel,x,y,z,.049,.058,.17);
  }
  // Existing bulkheads remain load-bearing: side strips and headers stay outside the opening.
  for(const x of [44.19,50.75]){
   piece(M.steel,x,1.20,z,.36,2.44,.15);
   for(const y of [1.32,2.14,3.44])piece(M.dark,x,y,z,.31,.055,.20);
  }
 }
 for(const x of [44.20,50.76])piece(M.steel,x,3.70,78,.31,.106,3.36);
 for(const x of [44.64,46.01,47.38,48.75,50.10]){
  ceilRect(M.plate,x-.635,x+.635,76.30,79.70,3.703);
  piece(M.steel,x-.667,3.677,78,.054,.057,3.40);
 }
 for(const z of [76.40,79.60])piece(M.steel,47.46,3.655,z,6.45,.085,.107);
 // Closed signal cabinet recessed against the north lining; no freestanding obstacle.
 piece(M.dark,46.4,1.10,76.24,.79,.78,.12);
 piece(M.steel,46.4,1.15,76.336,.74,.66,.07);
 piece(M.black,46.4,1.34,76.38,.54,.31,.038);
 for(let j=0;j<(low?4:7);j++)piece(M.steel,46.4,1.37+j*.036,76.404,.463,.012,.019);
 piece(M.dark,46.68,1.43,76.404,.049,.152,.04);
 for(const z of [76.35,76.48]){
  piece(M.rust,46.42,1.88,z,.04,1.53,.042);
  piece(M.rust,48.40,3.378,z,3.97,.047,.049);
  for(const x of [46.51,48,49.8])piece(M.steel,x,3.356,z,.061,.092,.069);
 }
 piece(M.plate,50.39,3.286,76.32,.37,.25,.37);
 return ['sol gris jointé','seuils','drains','plinthes','parements','renforts','faux plafond','coffret','gaines','tubes'];
}

// Exact intensity comparison: even subtle authored flicker is retained; stationary batches are not uploaded.
export function syncFixtureColors(mesh,list,color,stats){
 let dirty=false;
 for(let i=0;i<list.length;i++){
  const f=list[i],level=Math.max(f.kind==='emergency'?.22:.04,f.level);
  if(f.instanceLevel===level)continue;
  f.instanceLevel=level;
  mesh.setColorAt(i,color.copy(f.color).multiplyScalar(level));
  stats.colorWrites++;dirty=true;
 }
 if(dirty){mesh.instanceColor.needsUpdate=true;stats.uploads++;}
}
