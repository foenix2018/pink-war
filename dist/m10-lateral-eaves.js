// Curved field-lab eaves and more angular archival casing. Both sit
// above the plane of the glazing and leave the existing canopy distinct.
const section={
 laboratoires:[[1.06,.02],[.83,.26],[.48,.48],[.14,.56],[-.25,.52],[-.52,.36],[-.69,.19],[-.72,.073],[-.49,.125],[.19,.34],[.75,.20],[1.06,.02]],
 archives:[[1.16,.025],[.89,.285],[.26,.285],[-.20,.46],[-.60,.36],[-.71,.235],[-.52,.19],[.12,.245],[.80,.148],[1.16,.025]]
};
export function m10LateralEavePlan(rooms){
 return rooms.flatMap(r=>[[-1,r.x1],[1,r.x2]].map(([s,x])=>{
  const source=section[r.id];if(!source)return null;
  const y=r.y+4.26,z1=r.z1+.25,z2=r.z2+(s>0 ? .40 : .27);
  const points=source.slice(0,-1).map(([u,dy])=>[x-u*s,y+dy]);
  return {id:r.id,x,y,z1,z2,s,points};
 }).filter(Boolean));
}
export function addM10LateralEaves(T,assembly,rooms,{steel,frost,seal}){
 let triangles=0;const eaves=m10LateralEavePlan(rooms);
 for(const e of eaves){
  const shape=new T.Shape(e.points.map(pt=>new T.Vector2(...pt)));
  const g=new T.ExtrudeGeometry(shape,{depth:e.z2-e.z1,steps:1,bevelEnabled:false});
  g.translate(0,0,e.z1);
  assembly.add(g,e.id==='laboratoires'?frost:steel,null,false);triangles+=g.attributes.position.count/3;g.dispose();
  const anchor=e.x-e.s*.05;
  const trim=new T.BoxGeometry(.071,.06,e.z2-e.z1-.06);
  trim.translate(anchor,e.y+.18,(e.z1+e.z2)/2);
  assembly.add(trim,seal,null,false);triangles+=12;trim.dispose();
 }
 return {eaves:eaves.length,triangles};
}
