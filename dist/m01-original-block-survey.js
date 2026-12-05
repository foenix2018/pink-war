import {LEVEL1_MAP} from './level1-layout.js';

// Primary quarter, not the distant skyline or the extension. These two
// façades address the street the player uses between the triage and the viaduct.
// Only solid spandrels can take new trim. Windows and gaps remain authoritative.
const FACES=Object.freeze([
 {id:'atelier-ouest',faceX:-13,normal:1,z0:3,z1:37},
 {id:'îlot-est',faceX:15,normal:-1,z0:22,z1:46}
]);

export function surveyM01OriginalBlocks(parts=LEVEL1_MAP.buildingParts){
 return FACES.map(f=>({...f,supports:parts.filter(p=>Math.abs(p.x-f.faceX)<.012&&p.z>=f.z0+.2&&p.z<=f.z1-.2
  &&p.y>=10.3&&p.y<=14.2&&p.w<=.40&&p.d>=2.55&&p.h>=.65&&!p.window&&!p.slab).sort((a,b)=>a.y-b.y||a.z-b.z)}));
}

export function m01UpperBlockProfiles(parts=LEVEL1_MAP.buildingParts){
 return surveyM01OriginalBlocks(parts).flatMap(f=>f.supports
  .filter((p,i)=>f.id==='atelier-ouest'?(i%10!==8&&(p.y<11||p.y>12)):i%4!==3)
  .map((p,i)=>{
   const west=f.id==='atelier-ouest',length=p.d-(west?.21:.35),height=p.h*(west?.82:.70);
   const z1=p.z-length/2,z2=p.z+length/2,y1=p.y-height/2,y2=p.y+height/2;
   const at=p.x+f.normal*(p.w/2-.022),rise=west?.53+(i%3)*.10:.37+(i%2)*.16;
   return {id:f.id,side:f.normal,p,at,z1,z2,y1,y2,rise,west};
  }));
}

export function addM01UpperBlockProfiles(T,rows,materials,mesh){
 const batches=new Map();
 function face(mat,p,n){
  if(!batches.has(mat))batches.set(mat,{position:[],uv:[]});
  const b=batches.get(mat),a=new T.Vector3(...p[0]),u=new T.Vector3(...p[1]),v=new T.Vector3(...p[2]);
  if(u.sub(a).cross(v.sub(a)).dot(new T.Vector3(...n))<0)p=p.slice().reverse();
  for(let i=1;i<p.length-1;i++)for(const [x,y,z] of [p[0],p[i],p[i+1]]){
   b.position.push(x,y,z);b.uv.push((Math.abs(n[2])>.5?x:z)/2.1,(Math.abs(n[1])>.5?x:y)/2.4);
  }
 }
 for(const s of rows){
  const {side,at,z1,z2,y1,y2,rise,west}=s,D=z2-z1;
  const us=west?[0,.14,.42,.81,1]:[0,.21,.76,1];
  const os=west?[.018,.55,.95,1,.022]:[.020,.86,1,.018];
  const foot=(i,y)=>[at,y,z1+us[i]*D];
  const body=(i,isTop)=>[at+side*rise*os[i]*(isTop?(west?1:.64):(west?.54:1)),isTop?y2:y1,z1+us[i]*D];
  for(let i=0;i<us.length-1;i++){
   const j=i+1;
   face(west?materials.brick:materials.mineral,[body(i,false),body(j,false),body(j,true),body(i,true)],[side,0,0]);
   face(materials.cap,[foot(i,y2),body(i,true),body(j,true),foot(j,y2)],[0,1,0]);
   face(materials.underside,[foot(i,y1),body(i,false),body(j,false),foot(j,y1)],[0,-1,0]);
  }
  for(const [i,n] of [[0,-1],[us.length-1,1]])face(materials.cap,[foot(i,y1),body(i,false),body(i,true),foot(i,y2)],[0,0,n]);
 }
 let triangles=0;
 for(const [m,b] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.position,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.computeVertexNormals();mesh(g,m);
  triangles+=b.position.length/9;
 }
 return {members:rows.length,triangles,materials:batches.size};
}
