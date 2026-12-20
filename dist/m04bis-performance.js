// A moving door is still a wall until its physical clearance is sufficient.
// Preserve the closed door's collider throughout the animation and only
// replace navigation when the set of physical blockers really changes.
export function createJanusDoorSync(initial,makeDoor){
 const order=new Map(initial.filter(o=>o.door).map(o=>[o.door,o]));
 const known=new Map(order);
 const ids=list=>new Set(list.filter(o=>o.door).map(o=>o.door));
 const key=active=>[...active].sort().join('|');
 let previous=key(ids(initial));
 return (planned,animated)=>{
  const logical=ids(planned),active=new Set([...logical,...animated]);
  const next=key(active);
  if(next===previous)return null;
  previous=next;
  // Keep the original static objects and their original order.
  const result=initial.filter(o=>!o.door||active.delete(o.door));
  for(const id of active){
   if(!known.has(id))known.set(id,makeDoor(id));
   const b=known.get(id);if(b)result.push(b);
  }
  return result;
 };
}
