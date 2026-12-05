export function m06UseEastReturn(p){
 return p.id==='chaine'&&!p.wide&&p.side===-1&&p.offset>95;
}
export function renderM06EastReturn(p,M,quad){
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),pt=(u,y,d)=>[p.offset-d,p.y+y,p.u+u];
 let triangles=0;
 function tri(m,a,b,c,n){
  let u=sub(b,a),v=sub(c,a);
  const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(normal.reduce((p,x,i)=>p+x*n[i],0)<0)[u,v]=[v,u];
  quad(M[m],a,u,v,true);triangles++;
 }
 function Q(m,a,b,c,d,n){tri(m,a,b,c,n);tri(m,a,c,d,n);}
 const out=[-1,0,0],w=p.w*.5,r=[[-w,-.46,.022],[-w*.84,-.76,.32],[-w*.71,-.55,.57],[w*.60,-.63,.55],[w*.83,-.39,.28],[w,-.31,.022]];
 const top=[[-w,.35,.022],[-w*.84,.61,.32],[-w*.71,.99,.57],[w*.60,.86,.55],[w*.83,.53,.28],[w,.27,.022]];
 const N=[[-w,-.10,.045],[-w*.84,-.08,.22],[-w*.71,-.17,.29],[w*.60,-.22,.27],[w*.83,-.12,.19],[w,.01,.045]];
 const H=[[-w,.12,.045],[-w*.84,.26,.22],[-w*.71,.43,.29],[w*.60,.34,.27],[w*.83,.25,.19],[w,.13,.045]];
 for(let j=1;j<r.length;j++){
  const a=j-1,b=j,mat=j===1||j===5?'graphite':'oxidised';
  Q(mat,pt(...r[a]),pt(...r[b]),pt(...N[b]),pt(...N[a]),out);
  Q('dark',pt(...N[a]),pt(...N[b]),pt(...H[b]),pt(...H[a]),out);
  Q(mat,pt(...H[a]),pt(...H[b]),pt(...top[b]),pt(...top[a]),out);
  const A=top[a],B=top[b];
  Q('steel',pt(...A),pt(...B),pt(B[0],B[1],.002),pt(A[0],A[1],.002),[0,1,0]);
 }
 for(let i=1;i<=4;i++){
  const t=i/5;
  const y=(-.17+.60*t),yr=(-.22+.56*t);
  Q('plate',pt(-w*.68,y-.027,.32),pt(w*.57,yr-.027,.30),pt(w*.57,yr+.028,.40),pt(-w*.68,y+.028,.42),out);
 }
 return triangles;
}
