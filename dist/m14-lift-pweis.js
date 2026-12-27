// The existing N14 cabin and source level coordinates, in metres.
// Local mission-only controller; no shared player or weapon-system changes.
import {slabCollision} from './world-collision.js';
export const SHAFT=Object.freeze({x:35,z:-125,low:44,high:68,half:4,opening:4.08,travel:12,controlX:35,controlZ:-127.55});
export function shaftInside(x,z,half=SHAFT.half){return Math.abs(x-SHAFT.x)<=half&&Math.abs(z-SHAFT.z)<=half;}
export function upperRingRects(f){
 const {x,z,opening:h}=SHAFT;
 return [{x1:f.x1,x2:x-h,z1:f.z1,z2:f.z2},{x1:x+h,x2:f.x2,z1:f.z1,z2:f.z2},{x1:x-h,x2:x+h,z1:f.z1,z2:z-h},{x1:x-h,x2:x+h,z1:z+h,z2:f.z2}];
}
const box=(kind,x,z,y,hx,hz,height,extra={})=>({kind,x,z,y,hx,hz,height,navPad:.06,surface:'metal',...extra});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createConvergenceLift(){
 let y=SHAFT.low,mode='lower',started=0,speed=0,colliders=[],console=null;
 const p={get y(){return y;},get moving(){return mode==='moving';},get mode(){return mode;},
  reset(up=false){y=up?SHAFT.high:SHAFT.low;mode=up?'upper':'lower';started=0;speed=0;p.sync();},
  canBoard(player){return mode==='lower'&&player.grounded&&Math.abs(player.elevation-y)<.3&&shaftInside(player.x,player.z,3.35);},
  start(time,player){if(!p.canBoard(player))return false;mode='moving';started=time;p.sync();return true;},
  surface(x,z){return shaftInside(x,z,mode==='upper'?SHAFT.opening:SHAFT.half)?{id:'m14-moving-cabin',height:y,surface:'metal'}:null;},
  collisionParts(core,station){
   const ring=upperRingRects(core).map(r=>slabCollision((r.x1+r.x2)/2,(r.z1+r.z2)/2,SHAFT.high,(r.x2-r.x1)/2,(r.z2-r.z1)/2,.84,{traversalFloor:true}));
   const {x,z}=SHAFT;
   colliders=[
    slabCollision(x,z,y,4,4,.30,{kind:'m14-cabin-floor',traversalFloor:true,surface:'metal',dynamicLift:true}),
    box('m14-cabin-roof',x,z,y+4.89,4,4,.22,{dynamicLift:true}),
    ...[-1,1].map(q=>box('m14-cabin-side',x,z+q*3.90,y,.3+3.5,.075,4.62,{dynamicLift:true})),
    ...[-1,1].map(q=>box('m14-cabin-gate',x+q*3.90,z,-1000,.09,3.82,.001,{dynamicLift:true})),
    ...[-1,1].map(q=>box('m14-upper-rail',x,z+q*4.18,68,4.05,.08,1.48)),
    ...[-1,1].map(q=>box('m14-upper-gate',x+q*4.18,z,68,.09,3.82,1.55,{dynamicLift:true}))
   ];
   console=station||null;if(console){console.x=SHAFT.controlX;console.z=SHAFT.controlZ;}p.sync();return [...ring,...colliders];
  },
  sync(){for(const b of colliders){
   if(b.kind==='m14-cabin-floor')b.y=y-.30;
   else if(b.kind==='m14-cabin-roof')b.y=y+4.89;
   else if(b.kind==='m14-cabin-side')b.y=y;
   else if(b.kind==='m14-cabin-gate'){b.y=mode==='moving'?y:-1000;b.height=mode==='moving'?4.62:.001;}
   else if(b.kind==='m14-upper-gate'){b.y=mode==='upper'?-1000:68;b.height=mode==='upper'?.001:1.55;}
  }if(console)console.y=y;},
  tick(now,player){
   if(mode!=='moving')return {completed:false,aborted:false};
   // A deliberate escape/fall never leaves the player at the wrong altitude.
   if(!shaftInside(player.x,player.z,4.13)||player.elevation<y-.9||player.elevation>y+5.1)return {completed:false,aborted:true};
   const a=clamp((now-started)/SHAFT.travel,0,1),next=SHAFT.low+(SHAFT.high-SHAFT.low)*(a*a*(3-2*a)),delta=next-y;
   const previous=y;y=next;speed=6*(SHAFT.high-SHAFT.low)*a*(1-a)/SHAFT.travel;
   if(Math.abs(player.elevation-previous)<.34&&player.grounded){player.elevation=y;player.verticalSpeed=0;}
   else player.elevation+=delta; // a legal jump stays relative to the moving floor.
   if(a>=1){mode='upper';speed=0;}
   p.sync();return {completed:mode==='upper',aborted:false};
  },
  snapshot:()=>({y,mode,moving:mode==='moving',speed,cabinClosed:mode==='moving',upperClosed:mode!=='upper'})
 };
 return p;
}
