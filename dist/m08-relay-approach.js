// North-east relay: weatherproof light fittings and deck, no changes to the authored ramp.
export const RELAY_CABINETS=Object.freeze([
 {x:95.24,z:-86.68,w:1.04,d:1.85,h:1.63},
 {x:95.24,z:-82.11,w:1.04,d:1.47,h:1.38}
].map(Object.freeze));

export const RELAY_RAMP_BEACONS=Object.freeze([-72.52,-68.93,-65.36,-61.45,-58.08,-55.14]);
export const RELAY_BASE_LIGHTS=Object.freeze([
 {x:75.42,y:2.79,z:-63.7,aim:[79.75,.10,-62.2],range:11,intensity:99,angle:.66,color:0xd9eaf4},
 {x:75.42,y:2.94,z:-57.58,aim:[79.1,.10,-55.5],range:11,intensity:108,angle:.67,color:0xc2eafb},
 {x:90.81,y:2.77,z:-50.45,aim:[87.0,.30,-55.85],range:12,intensity:131,angle:.68,color:0xc1ebfb},
 {x:83.45,y:7.05,z:-74.08,aim:[86.8,5.51,-71.0],range:12,intensity:117,angle:.69,color:0xd2eff9},
 {x:94.81,y:7.44,z:-86.68,aim:[89.15,6.12,-84.2],range:11,intensity:89,angle:.73,color:0xb8ecf8}
].map(Object.freeze));

export function relayCabinetColliders(){
 return RELAY_CABINETS.map(c=>({kind:'relay-service-cabinet',x:c.x,z:c.z,hx:c.w/2,hz:c.d/2,y:6,height:c.h,surface:'metal',navPad:.45}));
}
export const rampRelayHeight=z=>Math.max(0,Math.min(6,(-54-z)*.30));

export function planRelayDeck(f){
 const zs=[f.z1,-93.8,-90.16,-85.75,-82.63,-78.34,f.z2],out=[];
 for(let j=1;j<zs.length;j++){
  const xs=[f.x1,83.37+(j%3)*.52,87.29+(j%2)*.79,92.63+(j%3)*.23,f.x2];
  for(let i=1;i<xs.length;i++)out.push({
   x1:xs[i-1]+(i===1?0:.012),x2:xs[i]-(i===xs.length-1?0:.012),
   z1:zs[j-1]+(j===1?0:.012),z2:zs[j]-(j===zs.length-1?0:.012),
   finish:.89+.13*(.50+.50*Math.sin(i*3.4+j*4.3)),du:.415*Math.cos(i*4+j*2),dv:j*.147,reverse:(j+i)%3===1
  });
 }
 return out;
}

export function renderRelayApproach({M,piece,floorRect,low}){
 // Wall-side power and access hardware in the existing covered doorway apron.
 piece(M.agedSteel,75.31,.61,-58.70,.22,.123,14.55);
 piece(M.graphite,75.34,2.95,-61.2,.23,.145,10.96);
 for(const z of [-63.7,-57.58]){
  piece(M.graphite,75.32,2.51,z,.24,.71,.45);
  piece(M.helixSteel,75.43,2.87,z,.25,.13,.48);
  piece(M.coolOpal,75.47,2.83,z,.163,.047,.35);
  piece(M.agedSteel,75.34,1.30,z,.16,1.22,.13);
 }
 // The foot beacon clips to the face of the existing cooling unit's frame, not the walking axis.
 piece(M.graphite,90.977,2.51,-50.45,.24,.34,.66);
 piece(M.helixSteel,90.853,2.744,-50.45,.208,.119,.67);
 piece(M.coolOpal,90.757,2.705,-50.45,.028,.043,.53);
 piece(M.graphite,83.45,6.927,-74.08,.54,.208,.20);
 piece(M.helixSteel,83.45,7.091,-74.15,.58,.087,.24);
 piece(M.coolOpal,83.45,7.032,-74.005,.42,.045,.02);
 for(const x of [85.08,88.82])piece(M.agedSteel,x,.012,-53.39,.42,.04,.22);

 // Individual lenses sit inside the slope edge hardware; there is no floor obstruction.
 for(const x of [84.175,89.825])for(const z of RELAY_RAMP_BEACONS){
  const y=rampRelayHeight(z);
  piece(M.graphite,x,y+.043,z,.29,.117,.49);
  piece(M.helixSteel,x,y+.093,z,.28,.044,.48);
  piece(M.coolOpal,x+(x<87?.132:-.132),y+.081,z,.026,.057,.331);
  for(const s of [-1,1])piece(M.helixSteel,x,y+.018,z+s*.205,.11,.056,.06);
 }
 // Mechanical base plates and hatch seams are flush to the rooftop deck.
 for(const [x,z] of [[82.52,-76.05],[93.93,-76.02],[84.3,-82.74],[93.14,-91.16]]){
  floorRect(M.joinSeal,x-.60,x+.60,z-.32,z+.32,6.013);
  floorRect(M.helixSatin,x-.554,x+.554,z-.274,z+.274,6.015);
  for(const s of [-1,1])for(const q of [-1,1])floorRect(M.agedSteel,x+s*.47-.032,x+s*.47+.032,z+q*.219-.022,z+q*.219+.022,6.018);
  if(!low)floorRect(M.routeCool,x-.22,x+.22,z-.014,z+.014,6.019);
 }
 // Twin weatherproof cabinets and a power feed ending at the dish base.
 for(const [i,c] of RELAY_CABINETS.entries()){
  const {x,z,w,d,h}=c;
  piece(M.graphite,x,6,z,w+.023,.125,d+.035);
  piece(M.agedSteel,x,6.125,z,w,h-.125,d);
  piece(M.helixSteel,x,6+h-.097,z,w+.12,.097,d+.104);
  piece(M.bayBacking,x-w*.501,6.19,z,.055,h-.31,d-.22);
  for(const s of [-1,1]){
   piece(M.helixSteel,x-w*.53,6.262,z+s*(d*.5-.13),.082,h-.407,.075);
   piece(M.graphite,x-w*.56,6+h*.59,z+s*.37,.082,.25,.062);
  }
  for(const a of [.33,.62]){
   piece(M.graphite,x-w*.531,6+h*a,z,.038,.16,d-.44);
   for(let j=0;j<4;j++)piece(M.helixSteel,x-w*.557,6+h*a+.018+j*.032,z,.019,.012,d-.52);
  }
  if(i===0){
   piece(M.graphite,x-w*.57,6+h-.24,z,.19,.151,.30);
   piece(M.coolOpal,x-w*.667,6+h-.214,z,.018,.081,.235);
  }
  piece(i?M.ledWhite:M.ledBlue,x-w*.559,6+h-.241,z+.15,.013,.028,.242);
 }
 for(const x of [94.55,94.82]){
  const z=-84.36;
  piece(M.graphite,x,6.024,z,.094,.069,5.88);
  for(const t of [-87.10,-85.38,-83.12,-81.57])piece(M.helixSteel,x,6.023,t,.16,.069,.059);
 }
 for(const z of [-87.22,-87.04])piece(M.agedSteel,92.94,6.018,z,3.55,.094,.087);
 return {beacons:RELAY_RAMP_BEACONS.length*2,cabinets:RELAY_CABINETS.length,serviceLights:RELAY_BASE_LIGHTS.length};
}
