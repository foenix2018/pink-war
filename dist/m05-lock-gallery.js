export const GALLERY_FINISH=Object.freeze([
 'plaque de seuil à fleur','sol béton jointé','drainage latéral','protections murales acier',
 'châssis de grilles et ailettes','chemin de câbles sous plafond','deux alimentations en gaine rigide',
 'boîtiers et fixations visibles','panneaux de plafond et trappe','raccord du linteau côté écluse'
]);

// Only the visual model is memoised. Mission state, proximity, progress and collisions stay live.
export function syncLigne9DoorPose(door,meter){
 const locked=door.state==='closed', amount=door.open;
 meter.considered++;
 if(door.model.root.userData.openAmount===amount&&door.model.root.userData.locked===locked){
  meter.skipped++;
  return false;
 }
 door.model.update(amount,locked);
 meter.writes++;
 return true;
}

export function finishM05LockGallery(M,{floorRect,piece},{low=false}={}){
 const x=-76,wallL=-77.85,wallR=-74.15;
 // Flush transitions at both mouths. Keep within actual doorway width where the original leaf pivots.
 for(const [z,w] of [[52,2.77],[64,3.54]]){
  floorRect(M.dark,x-w/2,x+w/2,z-.17,z+.17,.016);
  for(const [a,b] of [[-w/2,-.54],[-.525,.694],[.709,w/2]])
   floorRect(M.steel,x+a,x+b,z-.151,z+.151,.021);
 }
 // Concrete sections with staggered cuts and existing wet mark kept above the new surface.
 const slabs=[[52.19,54.44,75.61],[54.46,57.22,76.66],[57.24,59.95,75.48],[59.97,62.15,76.38],[62.17,63.81,75.64]];
 for(const [a,b,seam] of slabs){
  floorRect(M.floorConcrete,wallL+.105,-seam-.007,a,b,.021);
  floorRect(M.concrete,-seam+.007,wallR-.105,a,b,.021);
  floorRect(M.floorJoint,-seam-.007,-seam+.007,a,b,.019);
 }
 for(const z of [54.45,57.23,59.96,62.16])floorRect(M.floorJoint,wallL+.08,wallR-.08,z-.009,z+.009,.019);
 // Two thin drain strips with slats only where a maintenance bay can collect water.
 for(const [X,z0,z1] of [[wallL+.09,55.25,63.76],[wallR-.09,52.20,63.76]]){
  floorRect(M.plate,X-.072,X+.072,z0,z1,.020);
  for(const z of [56.09,60.87,63.24]){
   floorRect(M.black,X-.055,X+.055,z-.202,z+.202,.024);
   for(let j=0;j<(low?7:10);j++)piece(M.steel,X,.024,z-.169+j*.337/(low?6:9),.105,.007,.013);
  }
 }
 // The rail mouths remain on the existing concrete, not across the path.
 for(const s of [-1,1]){
  const X=s<0?wallL:wallR;
  for(const [a,b] of [[55.29,57.82],[57.86,60.50],[60.54,63.78]]){
   const z=(a+b)/2;
   piece(M.dark,X-s*.028,.022,z,.075,.22,b-a);
   piece(M.steel,X-s*.038,.231,z,.083,.045,b-a);
   piece(M.plate,X-s*.021,.727,z,.047,.29,b-a);
   for(const z of [a+.105,b-.105])piece(M.steel,X-s*.05,.809,z,.036,.058,.075);
  }
 }
 // Ventilation niches have real backing, beveled edges inherited from the level and inset louvres.
 for(const [s,z,y] of [[1,56.83,1.76],[-1,61.25,1.53]]){
  const X=s<0?wallL:wallR;
  piece(M.plate,X-s*.045,y,z,.095,.64,.99);
  piece(M.black,X-s*.095,y+.071,z,.032,.499,.839);
  for(let k=0;k<(low?6:8);k++)piece(M.steel,X-s*.124,y+.106+k*.406/(low?5:7),z,.041,.026,.786);
  for(const v of [-1,1])for(const w of [-1,1])piece(M.dark,X-s*.10,y+.288+w*.263,z+v*.446,.032,.032,.036);
 }
 // Tray and side conduits fixed against the actual ceiling/wall, outside the fire door's sweep.
 piece(M.dark,-77.31,3.060,58.625,.33,.083,10.36);
 for(const X of [-77.44,-77.19])piece(M.plate,X,3.132,58.62,.056,.117,10.34);
 for(const z of [54.48,56.86,59.30,61.77,63.36]){
  piece(M.steel,-77.31,3.137,z,.354,.047,.07);
  for(const X of [-77.47,-77.17])piece(M.steel,X,3.179,z,.05,.22,.077);
 }
 for(const [i,y] of [[0,2.584],[1,2.737]]){
  const mat=i?M.plate:M.rust;
  piece(mat,-74.276,y,58.38,.085,.085,10.55);
  for(const z of [54.19,56.75,59.87,62.82]){
   piece(M.steel,-74.23,y-.045,z,.126,.159,.079);
   piece(M.dark,-74.189,y+.087,z,.058,.042,.054);
  }
 }
 for(const [z,y] of [[55.41,2.49],[60.44,2.46]]){
  piece(M.plate,-74.279,y,z,.271,.371,.48);
  piece(M.steel,-74.429,y+.032,z,.045,.30,.408);
  for(const s of [-1,1])piece(M.dark,-74.456,y+.075,z+s*.165,.023,.042,.042);
  piece(M.dark,-74.412,y-.151,z+.13,.087,.152,.091);
 }
 // Panelled false ceiling. Do not copy over the tube luminaires on the central axis.
 for(const [a,b] of [[52.48,54.86],[54.89,57.30],[57.33,60.74],[60.77,63.78]]){
  for(const X of [-76.94,-75.16])piece(M.plate,X,3.322,(a+b)/2,1.265,.073,b-a);
  piece(M.steel,-75.16,3.277,b-.022,1.31,.048,.045);
 }
 piece(M.dark,-75.16,3.256,59.94,.974,.066,.734);
 piece(M.plate,-75.16,3.219,59.94,.903,.043,.663);
 for(const z of [59.69,60.17])piece(M.steel,-75.16,3.202,z,.154,.02,.038);
 // The far end is a casing attached to the walls/lintel, not another gate.
 for(const X of [wallL+.031,wallR-.031])piece(M.plate,X,.021,63.875,.122,3.25,.25);
 piece(M.plate,x,3.246,63.878,3.68,.145,.25);
 for(const X of [-77.76,-74.24])for(const y of [.26,1.31,2.67,3.10])
  piece(M.steel,X,y,63.725,.093,.045,.035);
 return {features:GALLERY_FINISH.length,slabs:slabs.length,grilles:2,extraLights:0};
}
