const profiles=[
 {key:[-54,20],y0:3.03,y1:4.29,span:.45,
  nodes:[[-1,0,0],[-.83,.30,.18],[-.62,.49,.27],[-.34,.32,.22],[0,.65,.41],[.36,.34,.28],[.65,.50,.29],[.86,.28,.16],[1,0,0]]},
 {key:[-52,8],y0:5.48,y1:6.62,span:.44,
  nodes:[[-1,0,0],[-.86,.22,.14],[-.51,.66,.31],[-.30,.72,.36],[.21,.72,.36],[.57,.475,.235],[.84,.26,.13],[1,0,0]]}
];
// The fronts remain real wall planes below the new masonry. Nothing is
// placed on the existing windows or above the roof line.
export function planM11CivicStonework(buildings){
 return profiles.flatMap((f,i)=>{
  const b=buildings.find(b=>b[0]===f.key[0]&&b[1]===f.key[1]);
  if(!b)return [];
  const [x,z,y,w,d,h]=b;if(f.y1>=h)return [];
  const normal=[-1,0,0],pt=(u,v,r)=>[x-w/2-r,y+v,z+u*d*f.span];
  const final=f.nodes.map(([u,t,r])=>({u,r,upper:f.y0+(f.y1-f.y0)*(.36+.64*t),base:f.y0+(f.y1-f.y0)*(.035+.22*t)}));
  return [{building:b,normal,pt,final,trim:i===0?'concrete':'edge'}];
 });
}
export function attachM11CivicStonework(kit,buildings){
 const set=planM11CivicStonework(buildings);let faces=0;
 const dot=(a,b)=>a.reduce((d,x,i)=>d+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]);
 function Q(face,material,out){
  const [a,b,c]=face,u=sub(b,a),v=sub(c,a);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(dot(n,out)<0)face.reverse();
  kit.quad(...face,material);faces++;
 }
 kit.sector('Quartier civil / pierre des étages');
 for(const {normal,pt,final,trim} of set){
  const section=({u,r,upper:H,base:h})=>[pt(u,h,0),pt(u,h+.026,r*.72),pt(u,h+.08,r),pt(u,H-.085,r),pt(u,H,r*.72),pt(u,H,0)];
  for(let i=1;i<final.length;i++){
   const a=section(final[i-1]),b=section(final[i]);
   for(let j=1;j<a.length;j++){
    const material=j===2||j===4?trim:j===3?'brick':'wetRock';
    Q([a[j-1],b[j-1],b[j],a[j]],material,j===1?[0,-1,0]:j===5?[0,1,0]:normal);
   }
  }
  // The ends taper to zero depth inside the original wall.

 }
 return {facades:set.length,faces};
}
