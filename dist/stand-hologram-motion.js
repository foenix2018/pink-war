// Fictional training lane orders: native enemy animation, speed, hitboxes,
// combat state and steering remain authoritative. Only choose a reachable
// exercise waypoint instead of trying to path through the safety rail.
import {bodyOverlapsHeight,footprintContains,solidCollider} from './world-collision.js';
const bays=[[-58,-24.6],[-24.6,-6.6],[-6.6,11.4],[11.4,17.2]];
const offsets=[[2.6,0],[-2.6,0],[0,-3.0],[0,2.4],[1.8,-1.8],[-1.8,-1.8],[1.8,1.8],[-1.8,1.8]];
export function standHologramMotionOrder(actor,obstacles,time,seen){
 if(!actor.trainingHologram||actor.form==='probe'||actor.hp<=0)return null;
 const bay=bays.find(b=>actor.z>=b[0]&&actor.z<b[1]);if(!bay)return null;
 const margin=Math.max(actor.radius||.8,actor.trainingFootprint||0)+.08;
 const within=(x,z)=>Math.abs(x)+margin<12.5&&z-margin>bay[0]&&z+margin<bay[1];
 function clear(x,z){
  const n=Math.max(2,Math.ceil(Math.hypot(x-actor.x,z-actor.z)/.5));
  for(let i=1;i<=n;i++){const p={x:actor.x+(x-actor.x)*i/n,z:actor.z+(z-actor.z)*i/n,elevation:actor.elevation||0,bodyHeight:actor.bodyHeight||1.8};
   if(!within(p.x,p.z)||obstacles.some(o=>solidCollider(o)&&!o.walkableSurface&&bodyOverlapsHeight(p,o)&&footprintContains(o,p.x,p.z,margin)))return false;}
  return true;
 }
 let g=actor.trainingRoute;
 if(!g||Math.hypot(actor.x-g.x,actor.z-g.z)<.48||time>=g.until){
  const i=((g?.index??(actor.id%offsets.length))+1)%offsets.length;g=null;
  for(let j=0;j<offsets.length;j++){const k=(i+j)%offsets.length,[dx,dz]=offsets[k];
   const x=actor.x+dx,z=actor.z+dz;if(clear(x,z)){g={x,z,index:k,until:time+3.0};break;}}
  actor.trainingRoute=g;
 }
 if(!g)return null;
 return {point:g,state:'advance',stopDistance:.25,speedScale:1,canFire:!!seen,
  ...(actor.ranged&&seen?{}:{yaw:Math.atan2(g.x-actor.x,g.z-actor.z)+Math.PI})};
}
