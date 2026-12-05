import {Assembly} from './geo.js';

// The two original Blender piers both have a three-point roof slope.
// Seat the new crowns on that exact slope; preserve the opening, door
// tracks, underlying sensors and the ORDRE header between the piers.
export function planM09GateCrowns(colliders){
 return colliders.filter(p=>p.kind==='sas ORDRE').sort((a,b)=>a.x-b.x).map((p,i)=>{
  const style=i===0?'inlet':'return',peak=p.y+p.height;
  const orig=u=>peak-(u<=1?(1-u)/3:(u-1)*2);
  const relief=i===0?[
   [-1.89,0,.0],[-1.50,1.08,.12],[-.84,2.1,.59],[.04,2.44,.69],[1.0,2.25,.60],[1.56,1.35,.20],[1.86,0,0]
  ]:[
   [-1.89,0,0],[-1.40,1.21,.21],[-.72,1.56,.54],[.38,1.48,.46],[1.0,1.51,.49],[1.51,.93,.21],[1.86,0,0]
  ];
  return {x:p.x,z:p.z,style,nodes:relief.map(([u,h,d])=>({u,y:orig(u)-.018,h,d})),rear:p.z-p.hz+.08,front:p.z+p.hz-.07};
 });
}
export function attachM09GateCrowns(T,parent,{colliders,materials}){
 const plans=planM09GateCrowns(colliders),batches=new Map(),data=(m)=>{if(!batches.has(m))batches.set(m,{p:[],uv:[]});return batches.get(m);};
 let triangles=0;
 function face(m,points,toward){
  const d=data(m);
  for(const ids of [[0,1,2],[0,2,3]]){
   const ps=ids.map(i=>new T.Vector3(...points[i])),n=ps[1].clone().sub(ps[0]).cross(ps[2].clone().sub(ps[0]));
   if(n.lengthSq()<1e-10)continue;
   if(n.dot(new T.Vector3(...toward))<0)ps.reverse();
   for(const p of ps){d.p.push(...p);d.uv.push((p.x+p.z)*.46,p.y*.46);}
   triangles++;
  }
 }
 for(const p of plans){
  const N=(q,hi,end)=>[p.x+q.u,q.y+(hi?q.h:0),end==='front'?p.front+(hi?q.d:0):p.rear-(hi?q.d*.35:0)];
  for(let i=1;i<p.nodes.length;i++){
   const a=p.nodes[i-1],b=p.nodes[i],roof=p.style==='inlet'?'steel':'facade';
   face(roof,[N(a,true,'rear'),N(a,true,'front'),N(b,true,'front'),N(b,true,'rear')],[0,1,0]);
   for(const end of ['front','rear']){
    face(i===1||i===p.nodes.length-1?'dark':'facade',[N(a,false,end),N(b,false,end),N(b,true,end),N(a,true,end)],[0,0,end==='front'?1:-1]);
   }
  }
 }
 const group=new T.Group();group.name='Jardins / couronnements du sas biotech';parent.add(group);
 const kit=new Assembly();
 for(const [m,d] of batches){
  if(!d.p.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));
  g.computeVertexNormals();kit.add(g,materials.get(m),undefined,false);g.dispose();
 }
 kit.build(group,{name:group.name});for(const item of kit.items)item.geometry.dispose();
 kit.items.length=0;
 for(const o of group.children)o.receiveShadow=true;
 return {group,crowns:plans.length,triangles,batches:group.children.length};
}
