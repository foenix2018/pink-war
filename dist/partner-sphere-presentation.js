// Presentation-only motion for the secondary (non-interactive) sphere that
// follows the story partner. The game state, route, collision, and support
// actor are never written here. Existing ornaments/geometry are unchanged.
export function createPartnerSpherePresentation(T,{reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false}={}){
 const p=new T.Vector3(),q=new T.Quaternion(),next=new T.Vector3();let initialized=false;
 const reset=()=>{initialized=false;};
 function update(root,wanted,facing,dt,{resetPose=false,clear=()=>true,center=null}={}){
  dt=Math.max(0,Math.min(.075,Number.isFinite(dt)?dt:0));
  if(!initialized||resetPose||p.distanceTo(wanted)>3.5){p.copy(wanted);q.copy(facing);initialized=true;}
  else if(dt>0){
   const a=-Math.expm1(-(reduced?14:7.5)*dt);
   next.copy(p).lerp(wanted,a);
   if(center){
    const x=p.x-center.x,z=p.z-center.z,tx=wanted.x-center.x,tz=wanted.z-center.z;
    const radius=Math.hypot(x,z),desiredRadius=Math.hypot(tx,tz),from=Math.atan2(z,x),to=Math.atan2(tz,tx),turn=Math.atan2(Math.sin(to-from),Math.cos(to-from));
    // Follow an orbit around the hero instead of cutting through the helmet
    // when the partner turns around. Real gameplay position is not altered.
    if(radius>.26&&desiredRadius>.26&&Math.abs(turn)>.42){const r=radius+(desiredRadius-radius)*a,angle=from+turn*a;next.x=center.x+Math.cos(angle)*r;next.z=center.z+Math.sin(angle)*r;}
   }
   const travel=next.distanceTo(p),limit=6.2*dt;if(travel>limit)next.lerp(p,1-limit/travel);
   // Crossing a wall is not a transition. Preserve the last visible safe
   // point while the target moves around it; an explicit scene reset can
   // reanchor the cosmetic sphere without sweeping between floors.
   if(clear(p,next))p.copy(next);
   q.slerp(facing,-Math.expm1(-(reduced?16:9)*dt));
  }
  root.position.copy(p);root.quaternion.copy(q);
 }
 return {update,reset};
}
