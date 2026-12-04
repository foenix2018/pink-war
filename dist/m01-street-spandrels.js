// The original headers and glazing remain authoritative. Treat the two
// sides of the clinic street differently and stop where the slabs are gone.
const wings=Object.freeze([
 {id:'triage',x:-15,side:1,a:47.8,b:71.9,ys:[6.85,10.45,14.05]},
 {id:'opposite',x:17,side:-1,a:50.5,b:74.5,ys:[6.85,10.45,14.05]}
].map(Object.freeze));

export function m01StreetSpandrels(parts){
 return wings.flatMap(wing=>{
  const by=wing.ys.map(y=>parts.filter(p=>Math.abs(p.x-wing.x)<.015&&p.z>=wing.a&&p.z<=wing.b
   &&Math.abs(p.y-y)<.018&&p.d>2.9&&p.w<=.32&&p.h>=.65&&!p.window&&!p.slab).sort((a,b)=>a.z-b.z));
  return by.flatMap((row,floor)=>row.flatMap((p,i)=>{
   // The missing bays read as real loss, not an arbitrary solid valance
   // across the existing holes. The open ground-level route is untouched.
   if((i+2*floor+(wing.side<0?2:0))%7===5)return [];
   const h=p.h*.39,w=p.d-.11,tip=wing.side===1?.51:.73;
   return [{...wing,base:p,floor,ordinal:i,z0:p.z-w*.5,z1:p.z+w*.5,y0:p.y-h,y1:p.y+h,
    x0:p.x+wing.side*(p.w*.5-.014),rise:tip}];
  }));
 });
}

export function addM01StreetSpandrels(T,rows,materials,mesh){
 const surfaces=new Map();
 function face(mat,p,n){
  if(!surfaces.has(mat))surfaces.set(mat,{position:[],uv:[]});
  const {position,uv}=surfaces.get(mat);
  const a=new T.Vector3(...p[0]),b=new T.Vector3(...p[1]),c=new T.Vector3(...p[2]);
  if(b.sub(a).cross(c.sub(a)).dot(new T.Vector3(...n))<0)p=p.slice().reverse();
  for(let i=1;i<p.length-1;i++)for(const [x,y,z] of [p[0],p[i],p[i+1]]){
   position.push(x,y,z);uv.push((Math.abs(n[2])>.5?x:z)*.48,(Math.abs(n[1])>.5?x:y)*.48);
  }
 }
 for(const s of rows){
  const {side,x0,y0,y1,z0,z1,rise}=s,L=z1-z0;
  const zs=s.id==='triage'?[z0,z0+L*.19,z1-L*.19,z1]:[z0,z0+L*.24,z1-L*.10,z1];
  const offsets=s.id==='triage'?[.025,rise,rise,.025]:[.015,rise*.52,rise,.025];
  const u=(i,isTop)=>[x0+side*offsets[i]*(isTop?(s.id==='triage'?.83:1):.49),isTop?y1:y0,zs[i]];
  const v=(i,isTop)=>[x0,isTop?y1:y0,zs[i]];
  for(let i=0;i<3;i++){
   const j=i+1;
   face(i===1?materials.face:materials.cap,[u(i,false),u(j,false),u(j,true),u(i,true)],[side,0,0]);
   face(materials.cap,[v(i,true),u(i,true),u(j,true),v(j,true)],[0,1,0]);
   face(materials.underside,[v(i,false),u(i,false),u(j,false),v(j,false)],[0,-1,0]);
  }
  for(const [i,n] of [[0,-1],[3,1]])face(materials.cap,[v(i,false),u(i,false),u(i,true),v(i,true)],[0,0,n]);
 }
 let triangles=0;
 for(const [m,{position,uv}] of surfaces){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();mesh(g,m);
  triangles+=position.length/9;
 }
 return {bands:rows.length,triangles,materials:surfaces.size};
}
