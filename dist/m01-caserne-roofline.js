const STATION_ROOFS=Object.freeze({
 technique:{skin:'corrugated',end:'concrete',profile:[[-1,.09],[-.66,.47],[-.22,1.56],[.19,1.43],[.38,.54],[.67,.88],[1,.09]]},
 cta:{skin:'paintedMetal',end:'concrete',profile:[[-1,.09],[-.78,.44],[-.40,1.12],[-.17,1.37],[.18,1.43],[.49,1.19],[.77,.57],[1,.09]]},
 vestiaires:{skin:'corrugated',end:'brick',profile:[[-1,.09],[-.65,.39],[-.22,.71],[.22,.77],[.54,.48],[1,.09]]}
});
export function m01CaserneRoofline(rooms){
 return rooms.filter(r=>STATION_ROOFS[r.id]).map(room=>{
  const style=STATION_ROOFS[room.id],base=room.ceiling+.289,
   mid=(room.x1+room.x2)/2,span=(room.x2-room.x1)*.477;
  return {room,base,skin:style.skin,end:style.end,z1:room.z1+.065,z2:room.z2-.065,
   top:style.profile.map(([u,h])=>[mid+u*span,base+h])};
 });
}
export function attachM01CaserneRoofline(T,rooms,{M,add}){
 const buildings=m01CaserneRoofline(rooms);
 let triangles=0;
 for(const {room,base,z1,z2,top,skin,end} of buildings){
  const shape=new T.Shape([[top[0][0],base],[top.at(-1)[0],base],...top.slice().reverse()].map(pt=>new T.Vector2(...pt)));
  const g=new T.ExtrudeGeometry(shape,{depth:z2-z1,steps:1,bevelEnabled:false});
  g.translate(0,0,z1);
  const a=g.attributes.uv;
  for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)/2.45,a.getY(i)/2.45);
  const o=new T.Mesh(g,[M[end],M[skin]]);o.name='N01 / aile de la Caserne 07 / '+room.label;
  o.receiveShadow=true;o.userData.noWorldShadow=true;add(o);
  triangles+=g.attributes.position.count/3;
 }
 return {roofs:buildings.length,triangles};
}
