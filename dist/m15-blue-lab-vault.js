import {LAB,BLUE_PODS} from './m15-blue-lab-spec.js?v=1';
export function blueLabVaultPlan(compact=false){
 const n=compact?8:12;
 return BLUE_PODS.map(({id,x})=>({
  id,x,z1:LAB.z-4.04,z2:LAB.z+3.26,
  // Quarter-round ends start above all handrails and head clearance.
  profile:Array.from({length:n+1},(_,i)=>{
   const a=i/n*Math.PI;return [x+Math.cos(a)*2.16,LAB.y+6.84+Math.pow(Math.sin(a),.78)*1.24];
  })
 }));
}
export function attachBlueLabVault(T,{materials,stash,parent,compact}){
 const ret=blueLabVaultPlan(compact);
 function q(mat,quads){
  const pos=[],uv=[];
  for(const rows of quads)for(const i of [0,1,2,0,2,3]){
   const p=rows[i];pos.push(...p);uv.push((p[0]+p[2])/2.3,p[1]/1.25);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  stash(parent,mat,geo,0,0,0);geo.dispose();
 }
 for(const v of ret){
  const {profile,z1,z2}=v,body=[],ribs=[],inside=[];
  for(let i=0;i<profile.length-1;i++){
   const [[a,A],[b,B]]=profile.slice(i,i+2);
   body.push([[a,A,z1],[a,A,z2],[b,B,z2],[b,B,z1]]);
   for(const z of [z1+.14,z1+(z2-z1)*.52,z2-.19]){
    const t=.106,d=.12;
    ribs.push([[a,A-d,z-t],[a,A-d,z+t],[b,B-d,z+t],[b,B-d,z-t]]);
    ribs.push([[b,B-d,z-t],[a,A-d,z-t],[a,A,z-t],[b,B,z-t]]);
    ribs.push([[a,A-d,z+t],[b,B-d,z+t],[b,B,z+t],[a,A,z+t]]);
   }
   if(i===2||i===profile.length-4){
    const t=.24,Bx=b+(a-b)*t,By=B+(A-B)*t;
    inside.push([[b,B-.019,z1+.18],[b,B-.019,z2-.19],[Bx,By-.019,z2-.19],[Bx,By-.019,z1+.18]].reverse());
   }
  }
  q(materials.concrete,body);q(materials.alloy,ribs);q(materials.ice,inside);
  // Close the two springlines against the retained concrete lid.
  const sides=[profile[0],profile.at(-1)];
  for(const [i,[x,y]] of sides.entries()){
   const face=[[x,y,z1],[x,y,z2],[x,LAB.y+LAB.ceiling,z2],[x,LAB.y+LAB.ceiling,z1]];
   q(materials.edge,[i===0?face:face.reverse()]);
  }
 }
 return ret.length;
}
