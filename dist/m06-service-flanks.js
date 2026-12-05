// Service façades: the furnace's oxidation screens under the original
// clerestory, and the shorter unloading-wall louver. Not additional rooms:
// both backs are seated in the existing wall, with clear ground underneath.
export function m06ServiceFlankPlans(areas){
 const foundry=areas.find(a=>a.id==='coulee'),dock=areas.find(a=>a.id==='quai');
 return [
  {id:'coulee',anchor:[foundry.x1-.18,foundry.z2],axis:[0,-1],out:[-1,0],
   skin:'oxidised',section:[[0,0],[.52,.23],[1,.54],[.74,.81],[0,1]],
   bays:[
    {span:[6.5,30.1],y:[6.91,10.96],depth:1.04,face:[0,.11,.44,.87,1]},
    {span:[32.0,45.1],y:[7.13,11.02],depth:.86,face:[0,.16,.51,.77,1]},
    {span:[50.2,74],y:[6.87,10.85],depth:1.12,face:[0,.10,.55,.88,1]}
   ]},
  {id:'quai',anchor:[dock.x2,dock.z2-.18],axis:[-1,0],out:[0,-1],
   skin:'corrugated',section:[[0,0],[.63,.18],[.77,.35],[.38,.49],[1,.74],[0,1]],
   bays:[
    {span:[1.4,18.3],y:[5.51,8.86],depth:.84,face:[0,.08,.23,.82,1]},
    {span:[19.8,34.3],y:[5.73,8.78],depth:1.03,face:[0,.15,.57,.84,1]}
   ]}
 ];
}

export function renderM06ServiceFlanks({areas,M,quad}){
 const plans=m06ServiceFlankPlans(areas);
 let triangles=0;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 function tri(m,a,b,c,out){
  let u=sub(b,a),v=sub(c,a);
  const x=u[1]*v[2]-u[2]*v[1],z=u[0]*v[1]-u[1]*v[0];
  if(x*out[0]+z*out[1]<0)[u,v]=[v,u];
  if(Math.abs(x*out[0]+z*out[1])<1e-8)return;
  quad(M[m],a,u,v,true);triangles++;
 }
 for(const p of plans)for(const b of p.bays){
  const [a,e]=b.span,[lo,hi]=b.y;
  // Ends taper into the existing wall, while the central sheet projects by
  // a full service-panel thickness. Diagonal seams keep the metal truthful.
  const widths=[0,.62,1,.87,0];
  const pt=(i,[d,h])=>{
   const u=a+(e-a)*b.face[i],v=b.depth*widths[i]*d;
   return [p.anchor[0]+p.axis[0]*u+p.out[0]*v,lo+(hi-lo)*h,p.anchor[1]+p.axis[1]*u+p.out[1]*v];
  };
  for(let i=1;i<b.face.length;i++)for(let j=1;j<p.section.length;j++){
   const L=p.section[j-1],H=p.section[j],a=pt(i-1,L),b1=pt(i,L),c=pt(i,H),d=pt(i-1,H);
   const finish=j===2||j===p.section.length-1?(p.id==='coulee'?'graphite':'steel'):p.skin;
   tri(finish,a,b1,c,p.out);tri(finish,a,c,d,p.out);
  }
 }
 return {facades:plans.length,bays:plans.reduce((n,p)=>n+p.bays.length,0),triangles};
}
