export const SHELTER_FURNITURE=Object.freeze({
 'bunker-ouest':{node:'Communications',fixtures:[
   {id:'desk',x:-3.45,z:-3.22,hx:1.26,hz:.50,h:1.0},
   {id:'chair',x:-3.53,z:-1.83,hx:.28,hz:.32,h:1.07},
 ]},
 'bunker-est':{node:'Distribution',fixtures:[
   {id:'cabinet',x:3.52,z:-3.29,hx:1.42,hz:.53,h:2.08},
   {id:'filter',x:4.49,z:-.78,hx:.76,hz:.77,h:1.03},
 ]}
});
export function shelterFurnitureCollision(b,y){
 return (SHELTER_FURNITURE[b.id]?.fixtures??[]).map(q=>({
  id:b.id+'/'+q.id,x:b.x+q.x,y:y-.06,z:b.z+q.z,hx:q.hx,hz:q.hz,height:q.h+.06,
  kind:'furniture',surface:'metal',
 }));
}
