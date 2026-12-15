import {cutJanusRect} from './m08-junctions.js';

export const EXFIL_COVER=Object.freeze({x1:84.36,x2:91.64,z1:-21.24,z2:-5.55,y:3.97,depth:.24});
export const EXFIL_LANE=Object.freeze({x1:85.29,x2:90.71,z1:-39.25,z2:-2.28});
const E=EXFIL_COVER,L=EXFIL_LANE;
export const EXFIL_POSTS=Object.freeze([84.7,91.3].flatMap(x=>[-18.33,-12.24,-6.27].map(z=>Object.freeze({x,z}))));
export const EXFIL_EQUIPMENT=Object.freeze([
 {x:83.36,z:-6.61,w:1.04,d:1.04,h:1.23},
 {x:93.62,z:-5.78,w:1.29,d:1.16,h:2.06}
].map(Object.freeze));
export const EXFIL_PRACTICALS=Object.freeze([
 {x:88,y:3.66,z:-19.17,aim:[87.75,.10,-16.7],intensity:115,color:0xbceaf6,range:14,angle:.76},
 {x:88,y:3.66,z:-13.49,aim:[87.8,.07,-10.65],intensity:119,color:0xc9eef9,range:14,angle:.76},
 {x:88,y:3.66,z:-8.32,aim:[87.6,.15,-4.87],intensity:121,color:0xceeffb,range:14,angle:.73},
 {x:88,y:4.63,z:-1.815,aim:[87.05,1.43,-1.47],intensity:128,color:0xd9f3ff,range:9,angle:.75}
].map(Object.freeze));

export function exfilCoverAt(x,z){return x>E.x1&&x<E.x2&&z>E.z1&&z<E.z2?E.y+E.depth:-Infinity;}
export function exfilColliders(){
 return [
  {kind:'exfil-extension-roof',surface:'metal',x:(E.x1+E.x2)/2,z:(E.z1+E.z2)/2,hx:(E.x2-E.x1)/2,hz:(E.z2-E.z1)/2,y:E.y,height:E.depth,navPad:.16},
  ...EXFIL_POSTS.map(p=>({kind:'exfil-extension-post',surface:'metal',...p,hx:.138,hz:.151,y:0,height:E.y,navPad:.26})),
  ...EXFIL_EQUIPMENT.map(p=>({kind:'exfil-terrestrial-cabinet',surface:'metal',x:p.x,z:p.z,hx:p.w*.5,hz:p.d*.5,y:0,height:p.h,navPad:.34}))
 ];
}
export function planExfilDeck(spine){
 const panels=[];
 let z=L.z1;
 for(let i=0;z<L.z2-.006;i++){
  let b=Math.min(L.z2,z+[3.63,4.90,3.98,5.04,4.42][i%5]);if(L.z2-b<.48)b=L.z2;
  const mid=[87.84,88.51,87.46,88.13,87.73][i%5];
  for(const [j,x1,x2] of [[0,L.x1,mid-.012],[1,mid+.012,L.x2]])
   panels.push({x1,x2,z1:z+(i?.011:0),z2:b-(b<L.z2?.011:0),finish:.86+.133*(.5+.5*Math.cos(i*3.1+j*1.1)),du:.407*Math.sin(i*3.2+j),dv:.26*j,reverse:(i+j)%3===1});
  z=b;
 }
 return {panels,spine:spine.flatMap(p=>cutJanusRect(p,L))};
}

export function renderExfilApproach({M,piece,box,quad,floorRect,low}){
 // Closed metal canopy continued from the original yard shelter, with separate under-skin.
 box(M.agedSteel,E.x1,E.x2,E.y,E.y+E.depth,E.z1,E.z2,{skip:[]});
 const zs=[E.z1,-18.48,-14.95,-11.72,-8.6,E.z2];
 for(let i=1;i<zs.length;i++)for(const [a,b] of [[E.x1+.055,87.987],[88.013,E.x2-.055]]){
  const z=zs[i-1]+.014,zz=zs[i]-.014;
  quad(i%2?M.commandDark:M.commandSteel,[a,E.y-.019,z],[b-a,0,0],[0,0,zz-z]);
 }
 const cx=(E.x1+E.x2)/2,cz=(E.z1+E.z2)/2;
 for(const x of [84.68,91.32]){
  piece(M.graphite,x,E.y-.246,cz,.25,.27,E.z2-E.z1);
  piece(M.helixSteel,x,E.y-.248,cz,.333,.052,E.z2-E.z1);
  for(const off of [-.148,.148])piece(M.agedSteel,x+off,3.47,cz,.056,.141,E.z2-E.z1-.29);
 }
 for(const p of EXFIL_POSTS){
  const {x,z}=p;
  piece(M.graphite,x,.015,z,.275,E.y-.012,.299);
  piece(M.helixSteel,x,.007,z,.40,.093,.422);
  piece(M.agedSteel,x,E.y-.275,z,.367,.26,.427);
  for(const s of [-1,1])for(const q of [-1,1])piece(M.helixSteel,x+s*.156,.090,z+q*.17,.037,.036,.038);
  const inward=x<88?1:-1;
  piece(M.agedSteel,x+inward*.143,.34,z,.073,3.28,.101);
  piece(M.helixSteel,x+inward*.15,3.40,z,.21,.206,.245);
 }
 for(const z of [-18.33,-12.24,-6.27]){
  piece(M.graphite,cx,3.701,z,7.14,.238,.256);
  piece(M.helixSteel,cx,3.678,z,7.19,.056,.332);
 }
 for(const l of EXFIL_PRACTICALS.slice(0,3)){
  for(const s of [-1,1])piece(M.agedSteel,l.x+s*.88,l.y+.20,l.z,.093,E.y-l.y-.198,.112);
  // The lens is inset in a real extruded housing, fed up to the metal canopy.
  piece(M.graphite,l.x,l.y+.012,l.z,2.77,.199,.39);
  piece(M.relayHDAlloy,l.x,l.y-.012,l.z,2.81,.052,.428);
  piece(M.bayBacking,l.x,l.y-.024,l.z,2.65,.029,.263);
  for(const s of [-1,1]){
   piece(M.commandDark,l.x+s*1.325,l.y-.024,l.z,.145,.116,.432);
   piece(M.helixSteel,l.x+s*1.207,l.y-.037,l.z,.013,.024,.266);
   piece(M.agedSteel,l.x+s*.88,l.y+.222,l.z-.105,.092,E.y-l.y-.22,.075);
  }
  for(const x of [l.x-.602,l.x+.602])piece(M.coolOpal,x,l.y-.034,l.z,1.173,.019,.192);
 }
 // Flush removable cable covers and wayfinding inlays along the dry lane.
 for(const x of [L.x1+.16,L.x2-.16]){
  for(const z of [-37.54,-32.25,-26.92,-21.6,-16.28,-10.95,-5.62]){
   floorRect(M.joinSeal,x-.078,x+.078,z-.691,z+.691,.014);
   floorRect(M.routeCool,x-.023,x+.023,z-.663,z+.663,.016);
   for(const q of [-.61,.61])floorRect(M.agedSteel,x-.050,x+.05,z+q-.022,z+q+.022,.017);
  }
 }
 for(const [i,p] of EXFIL_EQUIPMENT.entries()){
  const {x,z,w,d,h}=p;
  piece(M.graphite,x,0,z,w+.055,.125,d+.055);
  piece(M.commandDark,x,.125,z,w-.027,h-.217,d-.027);
  const front=z-d*.5;
  piece(M.relayHDAlloy,x,h-.109,z,w,.104,d);
  piece(M.graphite,x,.20,front+.036,w-.084,h-.37,.077);
  piece(M.eastHDRim,x,i?1.12:.70,front+.017,w-.147,h-(i?1.31:.87),.049);
  for(const f of [-1,1]){
   piece(M.relayHDAlloy,x+f*(w*.5-.034),.192,front+.044,.049,h-.35,.094);
   piece(M.agedSteel,x+f*(w*.5-.114),h*.50,front+.008,.048,.155,.037);
  }
  const ventY=i?.44:.265,ventH=i?.44:.34,slots=low?5:9;
  for(const r of [-1,1]){
   piece(M.eastHDDeckEdge,x+r*(w-.29)*.25,ventY,front+.015,(w-.31)*.5,ventH,.054);
   const step=ventH/(slots+1);
   for(let n=1;n<=slots;n++)piece(M.graphite,x+r*(w-.29)*.25,ventY+n*step,front-.018,(w-.38)*.5,.018,.021);
  }
  piece(M.graphite,x+.16,h-.29,front+.006,.267,.094,.048);
  for(const [j,color] of [i?M.ledBlue:M.ledWhite,M.ledWhite,M.agedSteel].entries())
   piece(color,x+.088+j*.075,h-.255,front-.020,.039,.020,.013);
 }
 return {roofBays:zs.length-1,posts:EXFIL_POSTS.length,equipment:EXFIL_EQUIPMENT.length,lamps:EXFIL_PRACTICALS.length-1};
}
