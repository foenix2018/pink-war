// North pump gallery, directly between the JANUS courtyard and the containment ring.
// The exposed sides stay within the authored pipe/wall footprints; the main walk
// lanes, doors and report anchor are owned by the campaign layout.
export const NORTH_GALLERY=Object.freeze({
 duct:Object.freeze([[-31.86,2.69],[-34.82,3.19],[-38.29,3.58],[-41.06,1.58]].map(Object.freeze)),
 coolant:Object.freeze({x:1.48,y:.945,z1:-41.70,z2:-30.38,radius:.38}),
 supports:Object.freeze([-31.37,-33.95,-36.30,-39.09,-41.24]),
 flange:Object.freeze([-32.32,-34.58,-36.04,-38.57,-40.38]),
 joints:Object.freeze([-30.82,-32.62,-35.23,-37.72,-40.62,-41.83]),
 lamps:Object.freeze([
  Object.freeze({x:-.43,z:-31.76,y:3.47,color:0xd9e8ff,intensity:34,distance:7.7,accent:true}),
  Object.freeze({x:-.48,z:-34.75,y:3.46,color:0xb8cdef,intensity:22,distance:7.3,accent:true}),
  Object.freeze({x:-.47,z:-37.88,y:3.46,color:0xffcb98,intensity:36,distance:7.8,accent:true}),
  Object.freeze({x:-.42,z:-40.84,y:3.47,color:0xffd0b1,intensity:27,distance:7.4,accent:true})
 ])
});
// Ballistic envelopes are built from the same structural dimensions as the art.
export function northCoolingShotParts(){
 const {x,y,z1,z2,radius}=NORTH_GALLERY.coolant;
 const tube=(a,b,r)=>({a,b,r,surface:'metal'});
 return [
  tube([x,y,z1],[x,y,z2],radius+.004),
  ...NORTH_GALLERY.flange.flatMap(z=>[
   tube([x,y,z-.09],[x,y,z+.09],.449),
   {x:1.52,z,y:0,hx:.41,hz:.30,height:.16,surface:'concrete'},
   {x:1.52,z,y:.151,hx:.365,hz:.22,height:.09,surface:'metal'},
   ...[-1,1].map(s=>tube([1.52+s*.24,.215,z],[x+s*.16,.631,z],.077))
  ]),
  tube([1.50,.272,-41.62],[1.50,.272,-30.46],.091),
  tube([1.83,.272,-41.62],[1.83,.272,-30.46],.066)
 ];
}
export function northVentCollisions(){
 return NORTH_GALLERY.duct.map(([z,len])=>({kind:'north-vent',x:.98,z,y:3.49,hx:.51,hz:len/2,height:.390,surface:'metal'}));
}
export function addNorthGallery({b,pipe,M,low,concrete,deck,pink}){
 const P=NORTH_GALLERY;
 const {iron,steel,black,blue,red,ivory,amber,white,rust}=M;
 const B=b;
 function across(mat,x,y,z,depth,r){pipe(mat,[x-depth*.5,y,z],[x+depth*.5,y,z],r);}
 function trace(mat,points,r){for(let i=1;i<points.length;i++)pipe(mat,points[i-1],points[i],r);}
 // Panel joints and drain on the service side, not a continuous rubber strip.
 B(concrete,-.14,.005,-36.02,3.54,.014,11.86);
 for(let i=0;i<P.joints.length-1;i++){
  const z=(P.joints[i]+P.joints[i+1])*.5,len=P.joints[i]-P.joints[i+1];
  B(i===1||i===4?deck:concrete,-.26,.017,z,2.52,.021,len-.017);
  B(black,-1.647,.016,z,.224,.029,len-.080);
  B(steel,-1.649,.032,z,.245,.018,len-.099);
  for(let k=0;k<(low?7:12);k++)B(black,-1.649,.043,z+(k/(low?6:11)-.5)*(len-.24),.176,.010,.030);
 }
 for(const z of [-31.22,-41.43]){
  B(iron,-.29,.020,z,2.76,.032,.24);
  for(let i=0;i<6;i++)B(steel,-1.48+i*.48,.038,z,.36,.011,.036);
 }
 // Fastened building services. The folded tray ends in a vertical return.
 B(black,-1.37,3.768,-36.01,.70,.136,11.76);
 for(const x of [-1.744,-1.012])B(steel,x,3.72,-36,.054,.106,11.70);
 for(const z of P.supports){
  B(iron,0,3.838,z,3.91,.236,.192);
  B(steel,0,3.705,z,3.86,.043,.276);
  for(const s of [-1,1]){
   B(iron,s*1.86,3.542,z,.155,.458,.27);
   pipe(steel,[s*1.926,3.420,z],[s*1.544,3.724,z],.042);
   B(steel,s*1.84,3.387,z,.122,.042,.196);
  }
  B(steel,-1.371,3.647,z,.822,.086,.093);
  pipe(steel,[-.975,3.663,z],[-.975,3.954,z],.022);
 }
 for(const [x,y,mat] of [[-1.59,3.639,red],[-1.44,3.640,iron],[-1.27,3.637,pink],[-1.13,3.641,black]]){
  trace(mat,[[x,y,-30.33],[x,y,-40.96],[x-.025,y-.042,-41.21],[x-.065,y-.21,-41.41],[x-.065,2.96,-41.55]],.034);
 }
 // External shell of a folded ventilation trunk, with seams and a real grille.
 for(const [z,len] of P.duct){
  B(blue,.98,3.694,z,1.02,.37,len);
  B(steel,.98,3.504,z,1.03,.026,len-.032);
  B(black,.98,3.695,z-len*.5,1.068,.392,.073);
  B(steel,.991,3.700,z+len*.5,1.067,.398,.067);
 }
 for(const z of [-33.18,-39.34]){
  B(iron,.98,3.462,z,.81,.062,.76);
  B(black,.98,3.423,z,.69,.038,.65);
  for(let i=0;i<(low?5:8);i++)B(steel,.98,3.395,z+(i/(low?4:7)-.5)*.49,.62,.034,.029);
  for(const x of [.63,1.33])for(const dz of [-.32,.32])B(steel,x,3.422,z+dz,.036,.023,.034);
 }
 // Four cages, existing local-light budget. One warm service pool marks the report bay.
 for(const [i,l] of P.lamps.entries()){
  const {x,y,z}=l;
  B(steel,x,y+.226,z,.31,.20,.975);
  B(black,x,y+.114,z,.287,.074,.92);
  B(i>1?amber:white,x,y+.067,z,.217,.024,.81);
  for(const q of [-1,1])B(steel,x+q*.134,y+.065,z,.025,.048,.946);
  for(const u of [-.411,0,.411])B(iron,x,y+.039,z+u,.28,.026,.023);
 }
 // Large pressurised coolant tube on bolted saddles, separate low return.
 const {x:X,y:Y,z1,z2,radius}=P.coolant;
 pipe(iron,[X,Y,z2],[X,Y,z1],radius);
 for(const [z1,z2] of [[-30.65,-32.16],[-34.71,-35.93],[-38.68,-40.24]]){
  pipe(rust,[X,Y,z1],[X,Y,z2],.384);
 }
 for(const z of P.flange){
  pipe(steel,[X,Y,z-.09],[X,Y,z+.09],.449);
  pipe(black,[X,Y,z-.025],[X,Y,z+.025],.451);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,x=X+.418*Math.cos(a),y=Y+.418*Math.sin(a);
   pipe(iron,[x,y,z-.122],[x,y,z-.094],.026);
   if(!low)pipe(iron,[x,y,z+.094],[x,y,z+.122],.026);
  }
  B(concrete,1.52,.080,z,.82,.16,.60);
  B(steel,1.52,.179,z,.73,.081,.43);
  for(const s of [-1,1]){
   pipe(iron,[1.52+s*.24,.215,z],[X+s*.16,.631,z],.077);
   B(black,1.52+s*.257,.227,z,.075,.035,.080);
  }
 }
 for(const z of [-34.98,-40.72])pipe(pink,[X,Y,z-.049],[X,Y,z+.049],.386);
 for(const x of [1.50,1.83]){
  pipe(x>1.6?black:blue,[x,.272,-30.46],[x,.272,-41.62],x>1.6?.066:.091);
  for(const z of [-31.03,-33.68,-36.81,-39.43,-41.22])pipe(steel,[x,.272,z-.030],[x,.272,z+.030],x>1.6?.081:.103);
 }
 // One instrument manifold, legible from the lane, with a dial face and real capillary lines.
 for(const z of [-33.83,-38.51]){
  trace(steel,[[1.47,1.28,z],[1.47,1.41,z],[1.24,1.41,z]],.036);
  across(black,1.194,1.383,z,.13,.107);
  across(ivory,1.124,1.383,z,.011,.088);
  trace(black,[[1.115,1.381,z],[1.115,1.434,z-.034]],.007);
  for(const t of [-1,0,1])B(rust,1.114,1.446-Math.abs(t)*.018,z+t*.047,.012,.012,.010);
 }
 // Recessed hatches and sheet-metal kick plates, hard up against existing wall.
 for(const z of [-32.2,-34.38,-38.65,-40.74]){
  B(blue,-1.857,.327,z,.029,.584,1.59);
  B(iron,-1.836,.599,z,.034,.041,1.61);
  for(const d of [-.72,.72])B(steel,-1.816,.538,z+d,.019,.027,.027);
 }
 const Xdoor=-1.85,Zdoor=-35.78;
 B(iron,Xdoor,1.34,Zdoor,.19,2.65,1.56);
 B(blue,-1.733,1.33,Zdoor,.058,2.43,1.39);
 B(black,-1.694,1.88,Zdoor,.028,.59,.97);
 B(M.glass,-1.674,1.88,Zdoor,.017,.511,.888);
 for(const q of [-.27,.27])B(steel,-1.651,1.88+q,Zdoor,.025,.034,.94);
 for(const z of [-.44,-.146,.146,.44])B(steel,-1.649,1.88,Zdoor+z,.028,.57,.031);
 trace(steel,[[-1.681,1.087,Zdoor-.48],[-1.578,1.087,Zdoor-.48],[-1.578,1.087,Zdoor-.28],[-1.681,1.087,Zdoor-.28]],.024);
 for(const z of [-33.12,-39.47]){
  B(black,-1.79,1.37,z,.172,.71,.55);
  B(rust,-1.684,1.37,z,.057,.639,.476);
  B(iron,-1.642,1.49,z,.037,.141,.201);
  B(amber,-1.616,1.498,z-.057,.016,.028,.026);
  B(steel,-1.610,1.31,z+.155,.040,.113,.025);
  for(const u of [-.127,0,.124])trace(u===0?black:red,[[-1.771,1.71,z+u],[-1.771,3.03,z+u],[-1.687,3.33,z+u],[-1.46,3.638,z+u]],.035);
 }
 // The northern bulkhead reads as part of the ring: braces remain above the playable height.
 for(const z of [-30.36,-41.68]){
  B(iron,0,3.825,z,3.91,.24,.31);
  for(const s of [-1,1]){
   B(blue,s*1.835,2.06,z,.113,3.61,.288);
   B(steel,s*1.770,2.065,z,.023,3.54,.20);
  }
 }
 return P.lamps;
}
