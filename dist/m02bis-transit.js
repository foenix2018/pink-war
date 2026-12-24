// The bridge is a second walkable surface, not a height field painted onto the street.
export const TRANSIT_BRIDGE={minX:-8.75,maxX:8.75,minZ:-20.05,maxZ:-15.95,y:12};
const RIGHT={x:7.45,start:9,finish:-15.95,up:true};
const LEFT={x:-7.45,start:-20.05,finish:-46.55,up:false};
const HALF=1.30, LANDING=.94;
export const TRANSIT_CONSOLE=Object.freeze({x:-7.90,z:-59.51,radius:1.38});
export const TRANSIT_WALL_Z=-42.48;
// Barrage du Directoire : juste après le pied de l'escalier gauche, que plus rien ne traverse.
export const TRANSIT_BARRIER_Z=-47.6;
export const TRANSIT_DOOR_Z=-61;
export const TRANSIT_BLOCKS=Object.freeze([
 {x:-7.45,z:5.2,hx:.50,hz:.50},{x:7.45,z:-10.3,hx:.5,hz:.50},
 {x:-7.45,z:-29.36,hx:.50,hz:.5},{x:-7.45,z:-39.25,hx:.5,hz:.5},
 {x:-7.90,z:-60.66,hx:.34,hz:.11},
 {x:9.63,z:-54.1,hx:1.1,hz:2.1},{x:-10.28,z:-50.75,hx:1.15,hz:2.55}
]);
const on=(v,a,b)=>v>=a&&v<=b;
const b=TRANSIT_BRIDGE;
function flightHeight(f,z){
 const run=(f.start-f.finish-2*LANDING)/3, t=f.start-z;
 const first=Math.min(4,4*t/run), second=Math.max(0,Math.min(4,4*(t-run-LANDING)/run)), third=Math.max(0,Math.min(4,4*(t-2*(run+LANDING))/run));
 return f.up?first+second+third:12-first-second-third;
}
export function transitSurface(x,z,r=.27){
 if(on(x,b.minX+r,b.maxX-r)&&on(z,b.minZ+r,b.maxZ-r)&&!(Math.abs(x)<.60+r&&z<-19.31+r))return 12;
 // The inside steps can meet the deck seamlessly along its full width.
 for(const f of [RIGHT,LEFT]){
  const end=f.up? f.finish-r:f.start+r;
  if(Math.abs(x-f.x)<=HALF-r&&on(z,f.up?end:f.finish,f.up?f.start:end))
   return flightHeight(f,Math.max(f.finish,Math.min(f.start,z)));
 }
 return null;
}
export function transitGround(x,z,r,doorOpen){
 if(Math.abs(z-TRANSIT_WALL_Z)<.26+r && Math.abs(x)>10.0-r)return false;
 if(z < TRANSIT_DOOR_Z+.24+r){
  if(Math.abs(x+5)>=2.12-r||!doorOpen||z < -68.5+r)return false;
 }
 for(const o of TRANSIT_BLOCKS)if(Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<r)return false;
 // Near the foot a stair has solid risers, not standing headroom.
 for(const f of [RIGHT,LEFT]){
  if(Math.abs(x-f.x)>HALF+.12+r||!on(z,f.finish-r,f.start+r))continue;
  const h=flightHeight(f,Math.max(f.finish,Math.min(f.start,z)));
  if(h>.08&&h<2.55)return false;
 }
 return true;
}
export function transitStep(p,x,z,ground,r=.27){
 const surface=transitSurface(x,z,r);
 const y=p.y||0;
 // Enter from the foot or continue along the same connected deck. This does not lift a player below it.
 if(surface!==null&&Math.abs(surface-y)<=.24)return surface;
 if(y>.085)return null; // guardrails or solid stringers
 return ground?0:null;
}
export function transitRestore(x,z,y,r=.27){
 const surface=transitSurface(x,z,r);
 return Number.isFinite(y)&&y>.085&&surface!==null&&Math.abs(y-surface)<.27?surface:0;
}
