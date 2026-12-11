import {Assembly,bevelBox,limb,matrix} from './geo.js';

// The existing west service opening lies between the two solid wall chunks.
export function labPortalPlan(room,walls){
 if(!room)return null;
 const x=room.x-room.w/2,y=room.height,z=room.z;
 const west=walls.filter(w=>w.id?.startsWith('wall-5-')&&Math.abs(w.x-x)<.01&&w.d>5);
 if(west.length!==2)return null;
 const [left,right]=west.toSorted((a,b)=>a.z-b.z);
 const edges=[left.z+left.d/2,right.z-right.d/2];
 return {x,y,z,edges,opening:edges[1]-edges[0],ceiling:y+room.h};
}
export function attachLabPortal(T,root,r,walls,mats,{compact=false,light}={}){
 const q=labPortalPlan(r,walls);
 if(!q)return {stats:{opening:0,jambs:0},dispose(){}};
 const pbr=(color,metalness=.28,roughness=.60)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const own={casing:pbr(0x47535d,.46),shell:pbr(0xadb8ba,.33,.52),zinc:pbr(0x718992,.54,.42),
  gasket:pbr(0x242c33,.03,.87),stone:pbr(0x6a7579,.05,.80)};
 const group=new T.Group();group.name='M18 / accès du laboratoire de séparation';root.add(group);
 const batches=new Assembly();
 const p=([x,y,z])=>[q.x+x,q.y+y,q.z+z];
 function add(k,g,tx){batches.add(g,own[k]??mats[k],tx,!compact);g.dispose();}
 const b=(k,x,y,z,w,h,d,r=.02)=>add(k,r?bevelBox(w,h,d,Math.min(w,h,d,r*3)/3,1):new T.BoxGeometry(w,h,d),matrix(p([x,y,z])));
 const line=(k,a,z,r)=>add(k,limb(p(a),p(z),r,r,6));
 // Shallow prefabricated shutter jambs attach to existing masonry, entirely outside the walkable opening.
 for(const s of [-1,1]){
  const e=q.edges[s===-1?0:1]-q.z;
  const z=e+s*.27;
  b('gasket',-.228,3.027,z,.579,5.98,.52,.034);
  b('casing',-.347,3.02,z,.397,5.89,.486,.032);
  b('shell',-.556,3.025,z,.088,5.824,.424,.022);
  b('zinc',-.612,3.03,e+s*.126,.044,5.82,.075,.011);
  for(const yy of [.274,5.75])b('stone',-.393,yy,z,.434,.194,.49,.034);
  for(let n=0;n<3;n++){
   const j=e+s*(.94+n*.91);
   b('shell',-.328,1.58,j,.098,2.806,.88,.020);
   b('zinc',-.388,1.32,j,.075,.125,.86,.021);
   b('casing',-.405,2.945,j,.103,.188,.89,.023);
  }
  const access=e+s*.98;
  b('gasket',-.404,1.621,access,.125,.614,.465,.023);
  b('casing',-.489,1.625,access,.075,.519,.403,.023);
  b('zinc',-.532,1.626,access,.044,.424,.330,.017);
  for(const dz of [-.11,.11]){
   b('gasket',-.558,1.69,access+dz,.02,.084,.093,.008);
   b('blue',-.572,1.71,access+dz,.018,.02,.04,.004);
   line('casing',[-.463,1.896,access+dz],[-.463,2.96,access+dz],.024);
  }
  for(const yy of [2.26,2.68])b('zinc',-.445,yy,access,.117,.072,.296,.009);
  for(const dz of [-.10,.10])b('shell',-.618,3.545,z+dz,.175,.332,.094,.018);
  b('blue',-.718,3.535,z,.031,.25,.185,.009);
  light?.(...p([-.91,3.52,e+s*.10]),0xaee2f4,18,8);
 }
 b('casing',-.308,6.108,0,.62,.40,11.02,.067);
 b('zinc',-.631,6.127,0,.088,.192,10.52,.022);
 for(const s of [-1,1]) {
  b('zinc',-.208,7.055,s*4.74,.244,1.89,.233,.026);
  b('casing',-.208,7.91,s*4.74,.55,.182,.55,.036);
 }
 // Flush anti-slip inserts do not require a separate collision step.
 for(const dx of [-.44,.02,.48])b('stone',dx,.067,0,.42,.015,9.78,.004);
 for(const dx of [-.56,.60])b('zinc',dx,.075,0,.046,.017,9.78,.004);
 batches.build(group);for(const q of batches.items)q.geometry.dispose();batches.items.length=0;
 return {stats:{opening:q.opening,jambs:2,triangles:batches.meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)},
  dispose(){group.removeFromParent();for(const m of batches.meshes)m.geometry.dispose();for(const m of Object.values(own))m.dispose();}};
}
