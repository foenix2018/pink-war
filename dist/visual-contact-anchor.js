// Cosmetic contact anchoring, never a hit test or damage calculation.
// The compact plasma flash can stay on a moving in-game chassis for its
// short lifetime, while the emitted debris remains in world space.
const finite3=p=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
const actorPoint=a=>({x:a.x,y:a.elevation??0,z:a.z});
const actorYaw=a=>Number.isFinite(a.yaw)?a.yaw:0;
export function createVisualContactAnchor(event,point,normal){
 if(event?.targetId==null||!finite3(point)||!finite3(normal))return null;
 return {id:event.targetId,form:event.targetForm,point:{x:point.x,y:point.y,z:point.z},normal:{x:normal.x,y:normal.y,z:normal.z},
  origin:{x:point.x,y:point.y,z:point.z},normalOrigin:{x:normal.x,y:normal.y,z:normal.z},actor:null,resolved:false,attached:false,finished:false,yawDelta:0};
}
export function updateVisualContactAnchor(a,game,dt,follow=true){
 if(!a||a.finished)return a;
 const roster=game?.enemies;
 if(!follow){a.attached=false;a.finished=true;a.actor=null;return a;}
 if(!Array.isArray(roster))return a;
 if(!a.resolved){
  a.resolved=true;
  const target=roster.find(e=>e.id===a.id&&e.hp>0);
  const p=target&&actorPoint(target);
  // Never pick a replacement with an unrelated form or a static prop.
  if(!target||!finite3(p)||(a.form&&target.form&&a.form!==target.form&&a.form!=='machine'&&!(target.guard&&a.form==='trooper'))){
   a.finished=true;return a;
  }
  a.actor=target;a.start=p;a.yaw=actorYaw(target);a.attached=true;return a;
 }
 const target=a.actor,p=target&&actorPoint(target);
 if(!target||!roster.includes(target)||!(target.hp>0)||!finite3(p)){
  a.attached=false;a.finished=true;a.actor=null;return a;
 }
 const turn=Math.atan2(Math.sin(actorYaw(target)-a.yaw),Math.cos(actorYaw(target)-a.yaw)),c=Math.cos(turn),s=Math.sin(turn);
 const x=a.origin.x-a.start.x,z=a.origin.z-a.start.z;
 const next={x:p.x+x*c+z*s,y:p.y+a.origin.y-a.start.y,z:p.z-x*s+z*c};
 // A removed/recycled/teleported actor must never drag a lingering flash
 // across a room. Freeze at its last authenticated visual position.
 if(!finite3(next)||Math.hypot(next.x-a.point.x,next.y-a.point.y,next.z-a.point.z)>Math.max(.85,Math.min(.125,Math.max(0,Number(dt)||0))*15+.15)){
  a.attached=false;a.finished=true;a.actor=null;return a;
 }
 a.point=next;
 a.normal.x=a.normalOrigin.x*c+a.normalOrigin.z*s;a.normal.z=-a.normalOrigin.x*s+a.normalOrigin.z*c;
 a.normal.y=a.normalOrigin.y;a.yawDelta=turn;a.attached=true;return a;
}
