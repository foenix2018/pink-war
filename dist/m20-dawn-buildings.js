// Nearest buildings only: old planning grids survive, the top floors step
// back into a brighter sky. Flat screens and fake floating lights are not used.
export function dawnBuildingPlan(i,x,z,w,d,top){
 const shelf=top-(3.4+(i%3)*1.13),lean=(i%2===0?1:-1)*w*.10;
 const scale=(i%4===0?.73:i%4===1?.79:.87),depth=.83+(i%3)*.035;
 const at=y=>{
  const t=Math.max(0,Math.min(1,(y-shelf)/(top-shelf)));
  return {x:x+lean*t,z:z-d*.086*t,w:w*(1+(scale-1)*t),d:d*(1+(depth-1)*t)};
 };
 return {shelf,at,top};
}
export function morningTowerGeometry(T,plan,ground=-36.8){
 const ring=(y)=>{
  const {x,z,w,d}=plan.at(y);
  return [[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+u*w*.5,y,z+v*d*.5]);
 };
 const A=ring(ground),B=ring(plan.shelf),C=ring(plan.top),p=[],uv=[];
 for(const [lo,hi] of [[A,B],[B,C]])for(let k=0;k<4;k++){
  const n=(k+1)%4,v=[lo[k],lo[n],hi[n],hi[k]];
  for(const i of [0,1,2,0,2,3]){p.push(...v[i]);uv.push(v[i][0]+v[i][2],v[i][1]);}
 }
 for(const i of [0,1,2,0,2,3]){p.push(...C[i]);uv.push(C[i][0],C[i][2]);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return geo;
}
