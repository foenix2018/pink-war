// Visual-only lift cabin hardware. Geometry remains inside the authored 8m deck.
export function liftCabinParts(){
 const parts=[],add=(x,y,z,w,h,d,m)=>parts.push({x,y,z,w,h,d,m});
 for(const q of [-1,1]){
  add(q*3.86,.13,0,.18,.26,7.70,'steel');
  for(const z of [-3.6,-1.2,1.2,3.6])add(q*3.86,.70,z,.12,1.12,.12,'steel');
  for(const h of [.48,1.25])add(q*3.86,h,0,.12,.095,7.7,'steel');
  for(const z of [-3.5,3.5]){
   add(q*3.69,4.73,z,.40,.48,.35,'dark');
   add(q*3.69,4.76,z,.27,.20,.38,'steel');
  }
  add(q*3.6,4.84,0,.34,.20,7.6,'steel');
  add(q*3.45,4.66,0,.12,.06,6.6,'warm');
  add(q*3.83,1.15,-2.5,.20,.37,.31,'dark');
  add(q*3.71,1.18,-2.5,.05,.19,.18,'blue');
 }
 return parts;
}
