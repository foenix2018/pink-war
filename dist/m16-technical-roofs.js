const shapes={
 maintenance:{axis:'x',overhang:.19,skin:'paint',wall:'concrete',forms:[[-1,.012],[-.83,.56],[-.62,1.08],[-.31,1.72],[.05,1.55],[.35,.76],[.78,.44],[1,.012]]},
 security:{axis:'z',overhang:.16,skin:'concrete',wall:'paint',forms:[[-1,.012],[-.89,.44],[-.58,1.46],[-.27,1.58],[.45,1.58],[.78,.93],[1,.012]]},
 tunnel:{axis:'x',overhang:.21,skin:'paint',wall:'concrete',forms:[[-1,.012],[-.83,.42],[-.6,.7],[-.31,1.01],[0,1.12],[.31,1.01],[.6,.7],[.83,.42],[1,.012]]},
};
export function planM16TechnicalRoofs(rooms){
 return rooms.flatMap(room=>{
  const p=shapes[room.id];if(!p)return [];
  const half=(p.axis==='x'?room.w:room.d)/2+p.overhang;
  const depth=(p.axis==='x'?room.d:room.w)/2+p.overhang;
  const base=room.height+room.h+.344;
  return [{...p,room,half,depth,base,section:p.forms.map(([u,h])=>[u*half,h<.03?h:h*1.65])}];
 });
}
export function attachM16TechnicalRoofs(T,root,rooms,mats){
 const parts=[];
 for(const p of planM16TechnicalRoofs(rooms)){
  const outline=[[-p.half,0],[p.half,0],...p.section.slice().reverse()];
  const g=new T.ExtrudeGeometry(new T.Shape(outline.map(v=>new T.Vector2(...v))),{depth:p.depth*2,steps:1,bevelEnabled:false});
  g.translate(0,0,-p.depth);
  if(p.axis==='z')g.rotateY(Math.PI/2);
  g.translate(p.room.x,p.base,p.room.z);
  const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)/2.3,a.getY(i)/2.3);
  const m=new T.Mesh(g,[mats[p.wall],mats[p.skin]]);
  m.name='M16 / toiture technique / '+p.room.id;m.receiveShadow=true;m.userData.noWorldShadow=true;root.add(m);parts.push(m);
 }
 return {stats:{roofs:parts.length,triangles:parts.reduce((n,o)=>n+o.geometry.attributes.position.count/3,0)},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
