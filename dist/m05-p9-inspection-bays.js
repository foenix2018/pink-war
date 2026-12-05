// Fixed inspection structures inside the P9 pump hall, inspired by the
// elevated maintenance volume in the level loading art. Not climbable.
export function planM05InspectionBays(){
 return [
  {id:'south-return',z:20.17,side:1,a:-91.44,b:-81.34,top:13.33,f:.67},
  {id:'south-extended',z:20.17,side:1,a:-78.92,b:-65.27,top:13.11,f:.39},
  {id:'north-short',z:51.83,side:-1,a:-90.61,b:-81.75,top:13.25,f:.53},
 ];
}
export function attachM05InspectionBays(M,quad,piece){
 const P=planM05InspectionBays();
 let panels=0,braces=0,panes=0;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 function triA(m,a,b,c,n){
  const u=sub(b,a),v=sub(c,a);
  const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];
  return {m,a,u:x*n[0]+y*n[1]+z*n[2]>0?u:v,v:x*n[0]+y*n[1]+z*n[2]>0?v:u};
 }
 // Existing surface batching takes a parallelogram. For the tapered
 // ribs, use two edge-sharing tapered sections approximated by
 // five distinct projected strips; each strip is planar and flush.
 function plane(m,a,b,c,n){
  const q=triA(m,a,b,c,n);quad(q.m,q.a,q.u,q.v);panels++;
 }
 for(const p of P){
  const w=p.b-p.a;
  const x0=p.a,x1=p.b;
  const level=[[-.06,.08],[.48,.57],[1.24,.80],[1.65,.63],[1.92,.17]];
  const y=p.top-.94;
  for(let f=1;f<level.length;f++){
   const [u,h]=level[f-1],[v,j]=level[f];
   plane(f===3?M.steel:M.plate,[x0,y+h,p.z+p.side*u],[x1,y+h,p.z+p.side*u],[x0,y+j,p.z+p.side*v],[0,1,0]);
   plane(M.dark,[x0,y+h-.13,p.z+p.side*u],[x1,y+h-.13,p.z+p.side*u],[x0,y+j-.13,p.z+p.side*v],[0,-1,0]);
  }
  // Real separate glass sections behind the lip, not a flat sign.
  const edge=p.z+p.side*1.76;
  for(let i=0;i<Math.floor(w/1.82);i++){
   const x=x0+.41+i*1.82,L=1.48;
   const md=i===2?M.steel:M.metroGlazing;
   plane(md,[x,10.38,edge],[x+L,10.38,edge],[x,11.67,edge],[0,0,p.side]);
   if(i!==2)panes++;
   plane(M.plate,[x-.15,10.29,edge+p.side*.04],[x+L+.18,10.29,edge+p.side*.04],[x-.15,10.41,edge+p.side*.04],[0,0,p.side]);
   piece(M.dark,x-.12,10.28,edge+p.side*.045,.13,1.58,.11);
   const v=p.z+p.side*1.63;
   plane(i%3===0?M.cyan:M.white,[x+.22,10.51,v],[x+L-.18,10.51,v],[x+.22,10.56,v],[0,0,p.side]);
  }
  // End plates double as vertical diagonal braces into the original wall.
  for(const [x,s] of [[x0,-1],[x1,1]]){
   plane(M.plate,[x,10.14,p.z],[x,11.61,p.z+p.side*1.86],[x,11.28,p.z],[s,0,0]);
   plane(M.steel,[x+s*.035,11.32,p.z],[x+s*.035,12.79,p.z+p.side*1.86],[x+s*.035,11.69,p.z],[s,0,0]);
   braces+=2;
  }
  piece(M.rust,(x0+x1)/2,y+.48,p.z+p.side*1.94,w,.16,.17);
 }
 return {rooms:P.length,panels,braces,panes};
}
