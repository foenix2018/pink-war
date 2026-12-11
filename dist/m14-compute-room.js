export const OLD_COMPUTE_FURNITURE='s14-locks-1-furn';
export const COMPUTE_ROOM=Object.freeze({x:-36.52,y:44,z:-114.938,face:0});
export function computeRoomCollisions(){
 const p=COMPUTE_ROOM;
 const b=(id,x,z,hx,hz,height)=>({id:'m14-compute-'+id,kind:'mobilier calcul',x:p.x+x,z:p.z+z,hx,hz,y:p.y,height,navPad:.07});
 return [...[-1,1].flatMap(q=>[-1.85,-.03,1.79].map((z,i)=>b('cluster-'+q+'-'+i,q*2.39,z,.652,.767,2.81))),
  ...[-1,1].map(q=>b('coolant-'+q,q*2.25,2.88,.60,.253,2.29))];
}
