// Cast footing with a sloped toe. Projection is capped by the existing
// 20 cm collision margin; the passage itself and medical rooms stay clear.
export const CENTRE_FOOTINGS=Object.freeze([
 {axis:'x',fixed:-20,direction:1,a:34.1,b:47.91,shape:'main'},
 {axis:'x',fixed:-20,direction:1,a:52.09,b:65.97,shape:'main'},
 {axis:'z',fixed:66,direction:1,a:-41.83,b:-20.04,shape:'main'},
 {axis:'z',fixed:68,direction:-1,a:-41.83,b:-24.12,shape:'plant'},
 {axis:'x',fixed:-24,direction:1,a:68.1,b:73.28,shape:'plant'},
 {axis:'x',fixed:-24,direction:1,a:76.72,b:81.9,shape:'plant'}
].map(Object.freeze));

export function planM07Footing(terrainHeight){
 return CENTRE_FOOTINGS.map(f=>{
  const steps=Math.ceil((f.b-f.a)/3.1),knots=[];
  const point=(u,d)=>f.axis==='x'?[u,f.fixed+f.direction*d]:[f.fixed+f.direction*d,u];
  for(let i=0;i<=steps;i++){
   const u=f.a+(f.b-f.a)*i/steps;
   const [x,z]=point(u,0),grade=terrainHeight(x,z),p=[];
   const profile=f.shape==='main'?[[.009,-.025],[.151,.035],[.151,.153],[.087,.492],[.043,.578],[.009,.573]]:
    [[.009,-.025],[.139,.028],[.145,.132],[.095,.373],[.046,.485],[.009,.488]];
   for(const [d,y] of profile){const [x,z]=point(u,d);p.push([x,grade+y,z]);}
   knots.push(p);
  }
  return {...f,knots};
 });
}

export function buildM07Footing(T,terrainHeight,{parts,concrete,metal}){
 const rows=planM07Footing(terrainHeight),bins=[[],[]];let triangles=0;
 function tri(points,bin,normal){
  const [a,b,c]=points,u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(n.reduce((p,x,i)=>p+x*normal[i],0)<0)points.reverse();
  bins[bin].push(...points.flat());triangles++;
 }
 for(const {axis,direction,knots} of rows){
  const out=axis==='x'?[0,0,direction]:[direction,0,0];
  const axisN=axis==='x'?[1,0,0]:[0,0,1];
  for(let i=1;i<knots.length;i++){
   const a=knots[i-1],b=knots[i];
   for(let j=1;j<a.length;j++){
    const face=j>3?[0,1,0]:out,bin=j===4?1:0;
    tri([a[j-1],b[j-1],b[j]],bin,face);tri([a[j-1],b[j],a[j]],bin,face);
   }
  }
  for(const [p,side] of [[knots[0],-1],[knots.at(-1),1]]){
   for(let i=1;i<p.length-1;i++)tri([p[0],p[i],p[i+1]],0,axisN.map(x=>x*side));
  }
 }
 const mats=[concrete,metal];
 for(const [i,pos] of bins.entries()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(pos.flatMap((p,j)=>j%3===0?[(p+pos[j+2])/2,pos[j+1]/2]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.Mesh(g,mats[i]);m.name='Centre de la Cascade / socles ajustés au sol';m.receiveShadow=true;parts.push(m);
 }
 return {runs:rows.length,triangles};
}
