import {solidCollider,footprintContains,colliderBaseAt,segmentBox,worldAxisLimits} from './world-collision.js';
import {NOX_CLIMB} from './hero-climb-nox-data.js';

const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const smooth=v=>(v=clamp(v),v*v*(3-2*v));
const prop=/\b(?:caisses?|crates?|containers?|conteneurs?|jersey|barrier|barrière|concrete.?block|blocks?|bloc|tires?|pneus?)\b/i;
const r=.32, margin=.025, h=1.8;
const physical=b=>solidCollider(b)&&!b.walkableSurface&&!b.slope&&!b.stairBody&&!b.liftId&&!b.liftGateId;
const climbable=b=>physical(b)&&b.mantle!==false&&(b.mantle===true||prop.test(b.kind??''));

export function mantlePoint(m,u){
 // Pull up before the hips cross the front face; settle on a real top.
 const t=smooth((u-.34)/.59), rise=smooth((u-.08)/.59), lip=smooth((u-.42)/.26)*(1-smooth((u-.81)/.19));
 return{x:m.x+(m.toX-m.x)*t,z:m.z+(m.toZ-m.z)*t,y:m.y+(m.toY-m.y)*rise+.075*lip};
}
function clearance(game,p,m,v){
 if(p.worldCanWalk&&!p.worldCanWalk(v.x,v.z,r,{...p,elevation:v.y}))return false;
 const [minX,maxX]=worldAxisLimits(p.worldBounds,'x',r,null,Infinity),[minZ,maxZ]=worldAxisLimits(p.worldBounds,'z',r,null,Infinity);
 if(v.x<minX||v.x>maxX||v.z<minZ||v.z>maxZ)return false;
 const head=v.y+(p.bodyHeight||h);
 if(game.playerCeiling&&Number.isFinite(game.playerCeiling(v.x,v.z,v.y+.12,head+margin,r)))return false;
 for(const b of game.obstacles){
  if(!solidCollider(b)||!footprintContains(b,v.x,v.z,r))continue;
  const base=colliderBaseAt(b,v.x,v.z), top=base+b.height;
  if(b===m.support){
   // Before the feet clear the ledge, remain on its near side.
   if(v.y<top-.018&&footprintContains(b,v.x,v.z,r*.38))return false;
   continue;
  }
  if(v.y<top-.02&&head>base-.01)return false;
 }
 return true;
}
export function findPlayerMantle(game,p,dx,dz){
 if(!p.grounded||p.crouched||p.sliding||p.jetpackActive||p.mantle||Math.hypot(dx,dz)<.1)return null;
 const n=Math.hypot(dx,dz);dx/=n;dz/=n;
 const x=p.x,y=p.elevation,z=p.z;
 let nearest=null;
 // Cast against authored playable colliders, never against arbitrary art or any door/rail/wall.
 // The unexpanded ray acquires the exact face; the stand volume then fits on the object's top.
 for(const b of game.obstacles){
  if(!climbable(b)||Math.min(b.hx,b.hz)<r+.055||footprintContains(b,x,z,-.04))continue;
  const top=colliderBaseAt(b,b.x,b.z)+b.height,dy=top-y;
  if(dy<.49||dy>1.24)continue;
  const at=y+dy*.70,entry=segmentBox({x,y:at,z},{x:x+dx*1.07,y:at,z:z+dz*1.07},b);
  if(entry==null||entry<=.02||(nearest&&entry>=nearest.entry))continue;
  const full=entry*1.07+r+.095,toX=x+dx*full,toZ=z+dz*full;
  if(!footprintContains(b,toX,toZ,-r))continue;
  const lip=entry*1.07+.13,centreX=x+dx*lip,centreZ=z+dz*lip;
  const hands=[-1,1].map(side=>{
   const d=side*.19,px=centreX-dz*d,pz=centreZ+dx*d;
   return footprintContains(b,px,pz,-.035)?[px,top+.062,pz]:[centreX,top+.062,centreZ];
  });
  const m={x,y,z,toX,toY:top,toZ,hands,yaw:Math.atan2(-dx,-dz),support:b,elapsed:0,duration:NOX_CLIMB.duration+.14,entry,progress:0};
  let pass=true;
  for(let i=1;i<=16;i++)if(!clearance(game,p,m,mantlePoint(m,i/16))){pass=false;break;}
  if(pass)nearest=m;
 }
 return nearest;
}
export function stepPlayerMantle(game,p,dt){
 const m=p.mantle;if(!m)return false;
 const t=clamp((m.elapsed+Math.max(0,dt))/m.duration),next=mantlePoint(m,t);
 // A moving door must not enter the player during the maneuver.
 if(!game.obstacles.includes(m.support)||!clearance(game,p,m,next)){
  p.mantle=null;p.grounded=false;p.verticalSpeed=0;return true;
 }
 m.elapsed+=dt;m.progress=t;
 p.x=next.x;p.z=next.z;p.elevation=next.y;p.verticalSpeed=0;
 p.grounded=t>=1;p.jetpackActive=p.jetpackArmed=false;p.jumpImpulseX=p.jumpImpulseZ=0;
 if(p.grounded)p.mantle=null;
 return true;
}
