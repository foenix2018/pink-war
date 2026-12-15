import {cutJanusRect} from './m08-junctions.js';

export const GALLERY_LANE=Object.freeze({x1:-31.15,x2:39.28,z1:-50.58,z2:-45.42});
// These drains are in the open roof strip, not in the primary circulation lane.
export const GALLERY_DRAINS=Object.freeze([-5.3,8.35,21.8,29.4].map((x,i)=>Object.freeze({
 x1:x-[.92,1.18,.81,1.08][i],x2:x+[.92,1.18,.81,1.08][i],z1:-44.34,z2:-43.96
})));
export const GALLERY_CUTS=Object.freeze([GALLERY_LANE,...GALLERY_DRAINS]);
export const cutGalleryFloor=rows=>GALLERY_CUTS.reduce((a,t)=>a.flatMap(r=>cutJanusRect(r,t)),rows);

export function planGalleryDeck(spine){
 const start=GALLERY_LANE.x1,end=GALLERY_LANE.x2,panels=[];
 let p=start;
 for(let i=0;p<end-.005;i++){
  let b=Math.min(end,p+[4.26,3.8,5.04,4.52,5.37][i%5]);if(end-b<.63)b=end;
  const mid=[-47.98,-48.36,-47.49,-48.63,-47.71][i%5];
  for(const [j,z1,z2] of [[0,GALLERY_LANE.z1,mid-.013],[1,mid+.013,GALLERY_LANE.z2]]){
   panels.push({x1:p+(i?.011:0),x2:b-(b<end?.011:0),z1,z2,finish:.868+.122*(.5+.5*Math.sin(i*2.7+j*3.8)),du:.39*Math.cos(i*3.4+j),dv:.26*j,reverse:i%3===1});
  }
  p=b;
 }
 return {panels,spine:cutGalleryFloor(spine)};
}

export const GALLERY_PRACTICALS=Object.freeze([
 {x:-4.8,z:-48.74,y:5.79,roof:9,aim:[-2,.08,-48.25],intensity:139,color:0xbbebf5,range:15,angle:.76},
 {x:9.55,z:-48.5,y:5.57,roof:9,aim:[12,0,-48.65],intensity:149,color:0xc2e9f9,range:15,angle:.77},
 {x:22.3,z:-48.73,y:5.79,roof:9,aim:[24.5,.1,-48.1],intensity:139,color:0xc5eff9,range:16,angle:.77},
 {x:35.8,z:-47.4,y:7.91,roof:8.7,aim:[38,0,-47.88],intensity:170,color:0xd9e9ff,range:16,angle:.74}
].map(Object.freeze));

export const GALLERY_VENTS=Object.freeze([
 {x:-.55,z:-52.5,w:1.55,h:.54},{x:13.6,z:-52.5,w:1.83,h:.49},{x:27.5,z:-52.5,w:1.62,h:.57}
].map(Object.freeze));

export function renderGalleryFitout({M,piece,floorRect,low}){
 for(const l of GALLERY_PRACTICALS){
  const {x,z,y,roof}=l,canopy=roof<9;
  for(const s of [-1,1]){
   piece(M.agedSteel,x+s*.47,y+.195,z,.079,roof-y-.191,.075);
   piece(M.helixSteel,x+s*.47,roof-.047,z,.285,.054,.23);
  }
  // Slim ceiling blade with two separately mounted opal bars.
  piece(M.graphite,x,y+.04,z,canopy?1.54:1.36,.16,canopy?2.54:3.58);
  piece(M.helixSteel,x,y-.009,z,canopy?1.59:1.41,.054,canopy?2.59:3.63);
  for(const s of [-1,1])piece(M.coolOpal,x+s*.34,y-.022,z,.218,.027,canopy?2.23:3.24);
 }
 for(const v of GALLERY_VENTS){
  // Ceiling return plenums located behind the electrical corridor, not over the sky slot.
  const {x,z,w,h}=v,y=7.6;
  for(const s of [-1,1]){
   piece(M.helixSteel,x+s*w*.32,y+h,z,.081,9-y-h,.077);
   piece(M.helixSteel,x+s*w*.32,8.95,z,.24,.051,.23);
  }
  piece(M.agedSteel,x,y,z,w,h,2.1);
  piece(M.graphite,x,y+.064,z+1.043,w-.19,h-.12,.047);
  for(let i=0;i<(low?5:8);i++){
   const j=(i+.5)/(low?5:8)-.5;
   piece(M.helixSteel,x+j*(w-.24),y+.113,z+1.072,.043,h-.223,.091);
  }
  for(const s of [-1,1])piece(M.helixSteel,x,y+.035+(s>0?h-.086:0),z+1.039,w+.055,.054,.126);
 }
 for(const d of GALLERY_DRAINS){
  floorRect(M.joinSeal,d.x1,d.x2,d.z1,d.z2,-.006);
  for(const z of [d.z1,d.z2-.041])floorRect(M.agedSteel,d.x1,d.x2,z,z+.041,.009);
  for(const x of [d.x1,d.x2-.037])floorRect(M.helixSteel,x,x+.037,d.z1+.041,d.z2-.041,.010);
  for(let x=d.x1+.075;x<d.x2-.091;x+=low?.132:.094)floorRect(M.agedSteel,x,x+.033,d.z1+.044,d.z2-.044,.009);
 }
 // Access inserts just inside the lane edge. Do not mask the articulated threshold.
 for(const x of [-23.8,-12.1,-.38,11.74,24.3,32.4]){
  const z=-50.26;
  floorRect(M.joinSeal,x-.59,x+.59,z-.17,z+.17,.014);
  floorRect(M.helixSatin,x-.54,x+.54,z-.124,z+.124,.017);
  for(const q of [-1,1])for(const e of [-1,1])
   floorRect(M.agedSteel,x+q*.449-.018,x+q*.449+.018,z+e*.076-.018,z+e*.076+.018,.019);
 }
 return {lamps:GALLERY_PRACTICALS.length,vents:GALLERY_VENTS.length,drains:GALLERY_DRAINS.length};
}
