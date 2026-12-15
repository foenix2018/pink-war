import {EXFIL_LANE} from './m08-exfil-approach.js?v=2';

export const EXFIL_LANDING_LIGHTS=Object.freeze([
 {x:85.66,y:3.26,z:-1.993,aim:[87.55,.29,-2.62],range:6.7,intensity:80,angle:.65,color:0xffd0a6},
 {x:90.34,y:3.26,z:-1.993,aim:[88.51,.35,-2.75],range:6.7,intensity:77,angle:.65,color:0xffd8b7}
].map(Object.freeze));

export function planExfilLanding({x,z,hz}){
 const front=z-hz;
 // The shaft opening is four metres wide: nothing in the frame extends into it.
 return {
  jambs:[-1,1].map(s=>({side:s,x:x+s*2.35,z:front-.60,w:.59})),
  lintel:{x,z:front-.60,w:5.29,y:4.30,top:4.65},
  sill:{x1:x-1.998,x2:x+1.998,z1:EXFIL_LANE.z2,z2:front-.49},
  sumps:[-1,1].map(s=>({x:x+s*3.13,z1:front-4.45,z2:front-2.67,w:.37}))
 };
}

export function renderExfilLanding({LIFT,M,piece,floorRect,low}){
 const {jambs,lintel,sill,sumps}=planExfilLanding(LIFT);
 // Profiled, removable panels over the original shaft cheeks. Reader and door keep their location.
 for(const j of jambs){
  const {x,z,side:s,w}=j;
  piece(M.graphite,x,.009,z,w,4.33,.28);
  piece(M.commandSteel,x,.19,z-.171,w-.026,4.16,.084);
  piece(M.relayHDAlloy,x-s*.215,.205,z-.225,.056,4.10,.039);
  piece(M.agedSteel,x+s*.190,.164,z-.214,.087,3.20,.043);
  piece(M.eastHDDeckEdge,x,.052,z-.08,.575,.157,.37);
  for(const y of [.42,1.36,2.31,3.10]){
   piece(M.graphite,x+s*.045,y,z-.222,.26,.025,.028);
   for(const a of [-1,1])piece(M.relayHDAlloy,x+a*.104,y+.08,z-.221,.024,.024,.012);
  }
  const l=EXFIL_LANDING_LIGHTS[s===-1?0:1];
  piece(M.graphite,l.x,2.93,z-.22,.252,.69,.172);
  piece(M.relayHDAlloy,l.x,2.98,z-.307,.220,.582,.091);
  piece(M.warmOpal,l.x,3.04,z-.358,.108,.445,.024);
  piece(M.agedSteel,l.x,3.60,z-.22,.081,.521,.092);
 }
 piece(M.graphite,lintel.x,lintel.y,lintel.z,lintel.w,lintel.top-lintel.y,.29);
 piece(M.commandSteel,lintel.x,4.38,lintel.z-.175,5.17,.23,.085);
 piece(M.relayHDAlloy,lintel.x,4.315,lintel.z-.21,5.24,.050,.070);
 for(const s of [-1,1]){
  piece(M.agedSteel,lintel.x+s*2.35,4.57,lintel.z+.035,.20,.12,.31);
  for(const y of [4.42,4.58])piece(M.agedSteel,lintel.x+s*2.49,y,lintel.z-.231,.047,.046,.023);
 }
 // Flush landing plates, staggered joints and a small drain on each side, never across foot traffic.
 const {x1,x2,z1,z2}=sill;
 floorRect(M.joinSeal,x1,x2,z1,z2,.008);
 for(const [a,b] of [[x1,LIFT.x-1.16],[LIFT.x-1.146,LIFT.x+1.55],[LIFT.x+1.565,x2]]){
  floorRect(M.eastHDDeckEdge,a+.008,b-.008,z1+.012,z2-.015,.014);
  for(const z of [z1+.22,z2-.19])floorRect(M.agedSteel,a+.054,b-.054,z-.010,z+.010,.017);
 }
 for(const p of sumps){
  floorRect(M.joinSeal,p.x-p.w/2,p.x+p.w/2,p.z1,p.z2,.016);
  for(const s of [-1,1]){
   const x=p.x+s*(p.w/2-.022);
   floorRect(M.helixSteel,x-.018,x+.018,p.z1,p.z2,.020);
  }
  const rows=low?11:19;
  for(let n=0;n<rows;n++){
   const z=p.z1+(n+.5)*(p.z2-p.z1)/rows;
   floorRect(M.agedSteel,p.x-.138,p.x+.138,z-.017,z+.017,.019);
  }
 }
 return {jambs:jambs.length,practicals:EXFIL_LANDING_LIGHTS.length,thresholdPlates:3,drains:sumps.length};
}
