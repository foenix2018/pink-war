import {ROOMS,FLOORS} from './m10-layout.js';

// Shapes in the actual room axes, above the sign panel and clear of
// the authored door throat. The bridge ribs are below the original deck.
export function m10RoomBridgeProfiles(){
 const rooms=ROOMS.map(r=>{
  const lab=r.id==='laboratoires',u=r.doorX,y=r.y;
  return {id:r.id,base:r.z2+.105,depth:lab?1.13:.76,
   folds:lab?[[u-3.1,y+4.22],[u-2.25,y+4.91],[u+.18,y+5.25],[u+2.25,y+4.79],[u+3.1,y+4.22]]
    :[[u-3.05,y+4.22],[u-1.92,y+4.61],[u+1.92,y+4.61],[u+3.05,y+4.22]],
   clear:{x1:u-1.9,x2:u+1.9,y:y+3.6} };
 });
 const b=FLOORS.find(f=>f.id==='liaison-aegis'),q=FLOORS.find(f=>f.id==='quai-aegis');
 // Below the authored continuous deck, not on it. Seat through to the
 // overlap with the quay, maintaining the no-double-face floor contract.
 const join={from:b.x1-.12,to:q.x1+.22,z1:b.z1+.38,z2:b.z2-.38,top:b.height-.20,
  section:[[b.x1-.12,b.height-1.00],[b.x1+1.24,b.height-1.81],[b.x1+3.26,b.height-2.61],
   [b.x1+6.46,b.height-3.10],[q.x1-2.24,b.height-2.83],[q.x1-.94,b.height-2.02],[q.x1+.22,b.height-.98]]};
 return {rooms,join};
}

// Cross sections shared by WebGL and WebGPU; no coplanar caps on the deck.
// Profile data stays independent of the renderer for clearance/route tests.
export function addM10RoomBridgeProfiles(T,assembly,{steel,frost,dark,seal}){
 const {rooms,join}=m10RoomBridgeProfiles();
 function extrude(points,z,depth,material){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:false});
  g.translate(0,0,z);assembly.add(g,material,null,false);g.dispose();
 }
 for(const r of rooms){
  const lab=r.id==='laboratoires', thickness=lab ? .24 : .19;
  // Underside returns to the fixed upper frame; the nose sits above the inscription.
  const body=[...r.folds,...r.folds.slice().reverse().map(([x,y])=>[x,y-thickness])];
  extrude(body,r.base-.19,r.depth+.19,lab?frost:steel);
  const lip=r.folds.map(([x,y])=>[x,y-.025]);
  extrude([...lip,...lip.slice().reverse().map(([x,y])=>[x,y-.065])],
   r.base+r.depth,.045,lab?steel:dark);
 }
 const top=join.section.map(([x,y],i)=>[x,i===0||i===join.section.length-1?join.top+.053:y+.58]);
 const section=[...top,...join.section.slice().reverse()];
 for(const z of [join.z1,join.z2-.30])extrude(section,z,.30,dark);
 for(const z of [join.z1-.036,join.z2]) {
  const rim=join.section.map(([x,y])=>[x,y+.035]);
  extrude([...rim,...join.section.slice().reverse().map(([x,y])=>[x,y+.098])],z,.036,steel);
 }
 for(const i of [1,3,5]){
  const [x,y]=join.section[i],h=y+.55,b=.21;
  extrude([[x-b,11.74],[x+b,11.74],[x+.31,h+.086],[x+.20,h-.016],[x-.20,h-.016],[x-.31,h+.086]],join.z1+.12,join.z2-join.z1-.24,seal);
 }
 return rooms.length+1;
}
