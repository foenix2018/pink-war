import {coreRoomDoor} from './m19-core-fixtures.js';
const specs={
 'sector-2':{skin:'concrete',tip:1.55,curve:[[2.83,0],[4.63,.43],[6.36,1],[9.29,.89],[11.52,.46],[11.83,0]]},
 'sector-3':{skin:'paint',tip:1.70,curve:[[2.91,0],[3.77,.68],[5.41,.4],[7.92,.94],[10.78,1],[11.62,0]]},
 'sector-4':{skin:'ceramic',tip:1.37,curve:[[2.80,0],[4.43,.58],[7.07,.86],[9.46,1],[10.89,.52],[11.78,0]]}
};
export function planM19RelayButtresses(rooms,walls){
 return rooms.flatMap(room=>{
  const p=specs[room.id];if(!p)return [];
  const {housing:{x,z,yaw}}=coreRoomDoor(room), nx=Math.sin(yaw),nz=Math.cos(yaw),tx=nz,tz=-nx;
  return [-1,1].flatMap(sign=>{
   const cx=x+tx*sign*10.4,cz=z+tz*sign*10.4;
   const wall=walls.find(w=>Math.abs(cx-w.x)<w.w/2+.001&&Math.abs(cz-w.z)<w.d/2+.001);
   if(!wall)return [];
   const local=(u,h,v)=>[cx+tx*u+nx*v,room.height+h,cz+tz*u+nz*v];
   return [{...p,local,wall,room,sign}];
  });
 });
}
export function attachM19RelayButtresses(T,root,rooms,walls,mats){
 const plan=planM19RelayButtresses(rooms,walls),parts=[],batches=new Map(),skip=new Set();
 const emit=(key,a,b,c,d)=>{if(!batches.has(key))batches.set(key,[]);batches.get(key).push(...a,...b,...c,...a,...c,...d);};
 for(const p of plan){
  const sections=p.curve.map(([h,r])=>{
   const lean=p.sign*(h-7)*.188,width=2.8+.40*r;
   return [p.local(lean-width,h,.19),p.local(lean-width*.62,h,.285+p.tip*r*.66),p.local(lean+width*.24,h,.285+p.tip*r),p.local(lean+width*.75,h,.285+p.tip*r*.44),p.local(lean+width,h,.19)];
  });
  skip.add(p.wall.id);
  for(let i=1;i<sections.length;i++)for(let j=1;j<sections[i].length;j++){
   const key=j===1?'dark':j===3?'steel':p.skin;
   emit(key,sections[i-1][j-1],sections[i-1][j],sections[i][j],sections[i][j-1]);
  }
 }
 for(const [key,p] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.34,p[i+1]*.39]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,mats[key]);
  o.name='M19 / contreforts des trois relais';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);
 }
 return {skip,stats:{buttresses:plan.length,triangles:[...batches.values()].reduce((s,p)=>s+p.length/9,0),batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
