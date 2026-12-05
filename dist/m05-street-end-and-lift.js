export function m05StreetEndPlan(r){
 const w=r.x2-r.x1,x=u=>r.x1+w*u,front=r.z1+.15;
 return {front,x,tiers:[
  {y0:11.92,y1:16.08,soft:.045,depth:.34,reveal:.39,bays:[[.068,.23],[.31,.61],[.70,.93]]},
  {y0:16.08,y1:19.90,soft:.06,depth:.54,reveal:.46,bays:[[.076,.30],[.43,.68],[.76,.928]]},
  {y0:19.90,y1:24.08,soft:.095,depth:.15,reveal:.35,bays:[[.12,.32],[.39,.61],[.72,.889]]},
  {y0:24.08,y1:28.42,soft:.156,depth:-.26,reveal:.26,bays:[[.18,.43],[.52,.81]]},
  {y0:28.42,y1:30.63,soft:.255,depth:-.65,reveal:.22,bays:[[.33,.62]]}
 ]};
}
function m05Painter(M,quad){
 let quads=0;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const face=(mat,a,b,d,n,tri=false)=>{
  let u=sub(b,a),v=sub(d,a);
  const c=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(c.reduce((p,x,i)=>p+x*n[i],0)<0)[u,v]=[v,u];
  quad(M[mat],a,u,v,tri);quads+=tri ? .5 : 1;
 };
 return {face,count:()=>quads};
}

export function renderM05StreetEnd(street,M,quad){
 const {front,x,tiers}=m05StreetEndPlan(street),{face,count}=m05Painter(M,quad);let windows=0;
 const p=(u,y,d)=>[x(u),y,front+d];
 const wall=(m,x0,x1,y0,y1,d)=>face(m,p(x0,y0,d),p(x1,y0,d),p(x0,y1,d),[0,0,1]);
 const band=(m,x0,x1,y,front0,back)=>face(m,p(x0,y,front0),p(x0,y,back),p(x1,y,front0),[0,1,0]);
 for(const [i,t] of tiers.entries()){
  const {y0,y1,soft:s,depth:d,reveal,bays}=t,base=y0+.66,head=y1-.64,body=i%2?'ceiling':'concrete',back=d-reveal;
  wall(body,s,1-s,y0,base,d);wall(body,s,1-s,head,y1,d);
  let from=s;
  for(const [j,[l,r]] of bays.entries()){
   wall(body,from,l,base,head,d);
   wall((i+j)%3===1?'streetWarm':'streetTint',l,r,base,head,back);
   band('plate',l,r,base,d,back);
   face('dark',p(l,head,d),p(r,head,d),p(l,head,back),[0,-1,0]);
   face('plate',p(l,base,d),p(l,base,back),p(l,head,d),[1,0,0]);
   face('plate',p(r,base,back),p(r,base,d),p(r,head,back),[-1,0,0]);
   from=r;windows++;
  }
  wall(body,from,1-s,base,head,d);
  const backEdge=-1.42;
  face(body,p(s,y0,backEdge),p(s,y0,d),p(s,y1,backEdge),[-1,0,0]);
  face(body,p(1-s,y0,d),p(1-s,y0,backEdge),p(1-s,y1,d),[1,0,0]);
  band('plate',s,1-s,y1,d,backEdge);
  face('plate',p(s,y0,d),p(1-s,y0,d),p(s,y0,backEdge),[0,-1,0]);
 }
 return {windows,triangles:count()*2};
}

export function renderM05LiftApron(T,rooms,doors,walls,M,quad){
 const d=doors.find(d=>d.id==='cabine'),r=rooms.find(r=>r.id==='orme');
 const w=d&&walls.find(w=>w.kind==='wall'&&Math.abs(w.x-d.fixed)<.01&&w.hz>w.hx&&w.height===r?.ceiling);
 if(!d||!w||!r)return {triangles:0};
 const {face,count}=m05Painter(M,quad),W=d.width*.5+.52;
 const profile=[[0,.77],[.22,.72],[.70,.46],[.86,.30],[.86,.122],[.68,.109],[.20,.43],[0,.48]];
 const ring=(u)=>profile.map(([depth,y])=>[d.fixed-w.hx-depth,d.height+y,d.centre+u]);
 const A=ring(-W),B=ring(W);
 for(let i=0;i<profile.length;i++){
  const j=(i+1)%profile.length;
  const n=i<3?[0,1,0]:i===3?[-1,0,0]:[0,-1,0];
  face(i===3?'steel':i<4?'plate':'dark',A[i],B[i],A[j],n);
 }
 // Cut ends use the actual concave profile, with no triangles outside it.
 const cap=T.ShapeUtils.triangulateShape(profile.map(p=>new T.Vector2(...p)),[]);
 for(const [section,n] of [[A,-1],[B,1]])for(const [i,j,k] of cap)
  face('steel',section[i],section[j],section[k],[0,0,n],true);
 return {triangles:count()*2};
}
