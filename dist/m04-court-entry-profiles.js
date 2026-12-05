const forms=[
 {worldX:-40,sign:1,gap:6,finish:'steel',trim:'dark',span:5.25,
  line:[[-1,5.55,.14],[-.83,6.11,.57],[-.58,7.23,1.10],[-.27,7.64,1.36],[.16,7.68,1.39],[.53,7.23,1.05],[.79,6.31,.57],[1,5.47,.16]]},
 {worldX:40,sign:-1,gap:4,finish:'plate',trim:'blue',span:4.48,
  line:[[-1,5.54,.20],[-.68,5.69,.75],[-.43,6.87,1.13],[.19,7.02,1.26],[.54,6.88,1.04],[.74,5.78,.63],[1,5.61,.19]]}
];
export function courtEntryProfiles(walls){
 const counter=[],centre=28;
 for(const f of forms){
  const parts=walls.filter(w=>w.kind==='wall'&&w.look==='janus'&&Math.abs(w.x-f.worldX)<.01&&w.height>=8);
  const a=parts.find(w=>Math.abs(w.z+w.hz-(centre-f.gap/2))<.01);
  const b=parts.find(w=>Math.abs(w.z-w.hz-(centre+f.gap/2))<.01);
  if(!a||!b)continue;
  const x=f.worldX+f.sign*a.hx,draw=(t,y,depth)=>[x+f.sign*depth,y,centre+t*f.span];
  const shell=f.line.map(([u,y,d])=>({back:draw(u,y,.006),front:draw(u,y-.11,d),inside:draw(u,y-.42,d*.82),wall:draw(u,y-.36,.004)}));
  const faces=[];
  const face=(material,n,...pts)=>faces.push({material,n,pts});
  for(let i=1;i<shell.length;i++){
   const l=shell[i-1],r=shell[i];
   face(f.finish,[0,1,0],l.back,l.front,r.front,r.back);
   face(f.trim,[f.sign,0,0],l.front,l.inside,r.inside,r.front);
   face(f.finish,[0,-1,0],l.inside,l.wall,r.wall,r.inside);
  }
  for(const [p,n] of [[shell[0],-1],[shell.at(-1),1]])face(f.trim,[0,0,n],p.back,p.wall,p.inside,p.front);
  counter.push({walls:[a,b],faces});
 }
 return counter;
}
export function attachM04CourtEntryProfiles(walls,M,quad){
 const entries=courtEntryProfiles(walls);let triangles=0;
 for(const entry of entries)for(const {material,n,pts} of entry.faces)for(let i=1;i<pts.length-1;i++){
  const a=pts[0];
  let u=pts[i].map((x,k)=>x-a[k]),v=pts[i+1].map((x,k)=>x-a[k]);
  const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(normal.reduce((p,x,k)=>p+x*n[k],0)<0)[u,v]=[v,u];
  quad(M[material],a,u,v,true);triangles++;
 }
 return {entries:entries.length,triangles};
}
