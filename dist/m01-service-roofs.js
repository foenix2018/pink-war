import {M01_ROOF_PATCHES} from './m01-ceiling-layout.js';

const forms=Object.freeze({
 'workshop-east-roof':Object.freeze([[-.5,0],[-.29,1.45],[-.18,.18],[.14,1.67],[.25,.18],[.49,1.19],[.5,0]]),
 'lab-roof':Object.freeze([[-.5,0],[-.38,.71],[-.16,1.77],[0,2.13],[.16,1.77],[.38,.71],[.5,0]])
});

export function m01ServiceRoofPlans(){
 return M01_ROOF_PATCHES.filter(p=>forms[p.id]).map(p=>{
  const lab=p.id==='lab-roof',w=p.w-(lab?1.26:.58),d=p.d-(lab?1.48:.74);
  const y=p.y+p.h/2-.022,z0=p.z-d/2,z1=p.z+d/2,profile=forms[p.id];
  const a=(i,z)=>[p.x+profile[i][0]*w,y+profile[i][1],z],b=(i,z)=>[p.x+profile[i][0]*w,y,z];
  const surfaces=[],face=(role,...vertices)=>surfaces.push({role,vertices});
  for(let i=0;i<profile.length-1;i++){
   const role=lab?(i===2||i===3?'seam':'roof'):(i%2===0?'roof':'seam');
   face(role,a(i,z0),a(i,z1),a(i+1,z1),a(i+1,z0));
   for(const [z,s] of [[z0,1],[z1,-1]]){
    const end=[b(i,z),b(i+1,z),a(i+1,z),a(i,z)];
    if(profile[i][1]===0)end.pop();
    if(profile[i+1][1]===0)end.splice(2,1);
    face('gable',...(s===1?end.reverse():end));
   }
  }
  return {patch:p,profile,surfaces,y};
 });
}

export function addM01ServiceRoofs(T,assembly,materials){
 const rows=m01ServiceRoofPlans();let triangles=0;
 for(const {surfaces} of rows){
  const groups=new Map();
  for(const {role,vertices} of surfaces){
   const mat=materials[role];
   if(!groups.has(mat))groups.set(mat,{positions:[],uv:[]});
   const {positions,uv}=groups.get(mat);
   for(let i=1;i<vertices.length-1;i++){
    const points=[vertices[0],vertices[i],vertices[i+1]];
    for(const [x,y,z] of points){positions.push(x,y,z);uv.push(x*.36,(role==='gable'?y:z)*.36);}
    triangles++;
   }
  }
  for(const [mat,{positions,uv}] of groups){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.computeVertexNormals();assembly.add(g,mat);
  }
 }
 return {roofs:rows.length,triangles};
}
