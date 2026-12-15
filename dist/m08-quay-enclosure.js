import {watchAccess,watchAccessColliders} from './m08-watch-stairs.js?v=acier-2';
// Fixed perimeter of the playable quay. The north side follows the existing
// buildings, while the west-side badge approach remains open.
export const QUAY_WALLS=Object.freeze([
 {id:'retour-sud',axis:'x',fixed:99.01,from:-45.08,to:98.94,h:6.25,half:.35},
 {id:'retour-est',axis:'z',fixed:98.94,from:20.13,to:98.66,h:5.82,half:.35}
].map(Object.freeze));
export const QUAY_WATCH=Object.freeze([
 {x:96.06,z:54.70,base:6.42,top:9.70,guard:[[89.92,53.01],[91.97,53.01],[91.97,56.99],[89.92,56.99]]},
 {x:96.10,z:87.97,base:6.71,top:10.04,guard:[[88.81,91.74],[91.88,91.74],[91.88,88.10],[88.81,88.10]]}
].map(w=>Object.freeze({...w,guard:Object.freeze(w.guard.map(Object.freeze))})));
export const QUAY_WATCH_ACCESS=QUAY_WATCH.map(watchAccess);
export function quayEnclosureColliders(){
 return [
  ...QUAY_WALLS.map(w=>({
   id:'quai-beton-'+w.id,kind:'quay-concrete-wall',surface:'concrete',y:0,height:w.h+.125,
   x:w.axis==='x'?(w.from+w.to)*.5:w.fixed,z:w.axis==='x'?w.fixed:(w.from+w.to)*.5,
   hx:w.axis==='x'?(w.to-w.from)*.5:w.half,hz:w.axis==='x'?w.half:(w.to-w.from)*.5
  })),...QUAY_WATCH.flatMap((p,i)=>[
  ...watchAccessColliders(QUAY_WATCH_ACCESS[i])
 ])];
}
export const quayWatchLights=()=>QUAY_WATCH.map(p=>({x:p.x-1.955,y:2.83,z:p.z+.41,
 aim:[p.x-3.71,.19,p.z+.56],intensity:69,range:8.25,angle:.64,color:0xffcc9e,area:'quai'}));

export const quayWatchCabinLights=()=>QUAY_WATCH.map(p=>({x:p.x+.57,y:p.top-.298,z:p.z+.64,
 aim:[p.x+.91,p.base+.22,p.z+.44],intensity:17,range:4.15,angle:.61,color:0xffe6c6,area:'quai'}));

export function renderQuayEnclosure(M,{box,piece,low}){
 let panels=0,towers=0;
 for(const w of QUAY_WALLS){
  const A=w.axis==='x',span=w.to-w.from,c=(w.from+w.to)*.5;
  const panel=(m,x,y,k,u,h,d)=>piece(m,A?x:w.fixed+k,y,A?w.fixed+k:x,A?u:d,h,A?d:u);
  panel(M.quayWallSeam,c,-.045,0,span,w.h+.045,w.half*2-.07);
  // Each panel sits on the same curb; recessed seams reveal the backing,
  // not the fog or exterior sky behind it.
  let a=w.from;
  for(let i=0;a<w.to-.008;i++){
   let b=Math.min(w.to,a+[4.40,5.50,4.96,6.17,5.07][i%5]);if(w.to-b<.68)b=w.to;
   const at=(a+b)*.5,W=b-a-.025;
   panel(i%4===0?M.quayWallAlt:M.quayWallConcrete,at,.30,0,W,w.h-.461,w.half*2-.015);
   panel(M.quayWallSeam,at,.012,0,W,.331,w.half*2+.004);
   panel(M.dockRail,at,w.h-.088,0,W+.012,.213,w.half*2+.11);
   const inner=-1;
   if(i%4===0)panel(M.quayWallAlt,at,.361,inner*(w.half+.022),W-.112,.431,.071);
   if(i%5===1)panel(M.quayWallSeam,at-W*.44,.529,inner*(w.half+.010),.094,w.h-.992,.063);
   if(!low||i%2===0)for(const y of [1.32,4.22]){
    panel(M.quayWallSeam,at+W*.36,y,inner*(w.half-.002),.145,.132,.029);
    panel(M.quayWallSeam,at-W*.35,y,inner*(w.half-.002),.145,.132,.029);
   }
   a=b;panels++;
  }
 }
 for(const [i,p] of QUAY_WATCH.entries()){
  const {x,z,base:y,top}=p,l=quayWatchLights()[i];
  piece(M.quayWallAlt,x,y-.41,z,3.63,.244,3.63);
  // Closed main shaft with an elevated observation cabin. Openings are
  // geometrically cut between the sill, posts and header.
  const sides=[-1,1],post=.22;
  for(const s of sides)for(const q of sides){
   piece(M.dockRail,x+s*2.03,y+.019,z+q*2.03,post,top-y-.161,post);
   piece(M.quayWallAlt,x+s*1.521,y-1.127,z+q*1.521,.29,.968,.29);
  }
  for(const s of sides)for(const axis of [0,1]){
   const at=(u,yy,w,h,depth,m,r=2.055)=>piece(m,axis?x+s*r:x+u,yy,axis?z+u:z+s*r,axis?depth:w,h,axis?w:depth);
   at(0,y+.045,4.14,.984,.171,M.quayWallSeam);
   at(0,top-.637,4.18,.457,.195,M.quayWallSeam);
   at(0,y+1.015,4.16,.098,.237,M.dockRail);
   at(0,top-.67,4.19,.079,.236,M.dockRail);
   for(const a of [-1,0,1]){
    at(a*1.352,y+1.087,1.254,top-y-1.754,.031,M.glass);
    if(a!==1)at((a+.5)*1.352,y+1.079,.088,top-y-1.726,.137,M.dockRail);
   }
  }
  piece(M.quayWallSeam,x,top-.185,z,4.70,.242,4.64);
  piece(M.dockRail,x,top+.032,z,4.77,.091,4.70);
  piece(M.dockRail,x+.85,top+.120,z+.44,.66,.095,.64);
  piece(M.quayWallSeam,x+.85,top+.21,z+.44,.080,.683,.084);
  piece(M.dockStatus,x+.85,top+.86,z+.44,.15,.13,.15);
  // A steel screen at the side of the observatory, outside the hatch
  // and aligned with its floor frame. Visual solid is also the shot hull.
  const sh=QUAY_WATCH_ACCESS[i].screen;
  piece(M.quayWallSeam,sh.x,sh.y,sh.z,sh.w,sh.h,sh.d);
  for(const z of [sh.z-sh.d*.5+.039,sh.z+sh.d*.5-.039])
   piece(M.dockRail,sh.x,sh.y,z,sh.w+.012,sh.h,.082);
  piece(M.dockRail,sh.x,sh.y+sh.h-.039,sh.z,sh.w+.012,.039,sh.d);
  for(const q of [-1,0,1])piece(M.dockSeal,sh.x-.069,sh.y+.118,sh.z+q*.375,.029,1.19,.345);
  const c=quayWatchCabinLights()[i];
  piece(M.dockSeal,c.x,c.y+.028,c.z,.58,.103,.179);
  piece(M.warmOpal,c.x,c.y-.013,c.z,.49,.044,.127);
  // Arm, enclosed lamp and conduit are bolted to the shaft, not to the window.
  piece(M.dockRail,x-1.714,l.y+.10,l.z,.119,.187,.241);
  piece(M.dockRail,x-1.82,l.y+.105,l.z,.28,.078,.115);
  piece(M.dockSeal,l.x,l.y+.041,l.z,.298,.137,.431);
  piece(M.warmOpal,l.x,l.y-.023,l.z,.213,.043,.303);
  piece(M.dockSeal,x-1.742,.135,l.z,.044,2.77,.082);
  towers++;
 }
 return {panels,towers,lights:towers};
}
