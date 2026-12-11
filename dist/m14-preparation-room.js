export const LAB_PREP=Object.freeze({x:-109.63,y:32,z:-53.115,face:0});
export function preparationRoomCollisions(){
 const p=LAB_PREP;
 const b=(id,x,z,hx,hz,y,height)=>({id:'m14-preparation-'+id,kind:'mobilier de préparation',x:p.x+x,z:p.z+z,hx,hz,y:p.y+y,height,navPad:.07});
 return [b('bed',0,0,1.77,.59,0,1.00),b('enclosure',-.462,-.01,1.112,.556,1,1.382),
  ...[.255,1.577].map((x,i)=>b('storage-'+i,x,5.222,.61,.397,0,1.59))];
}
