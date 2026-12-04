const patterns=[
 [0,.16,.29,.02,.15,.25],[0,.08,.19,.30,.24,0],[0,.28,.33,.15,.10,0]
];
export function vesperMidgroundForm(b,i){
 const {w,d,h,kind}=b,phase=i%3,slab=h*(kind==='housing'?.82:kind==='warehouse'?.76:.84);
 const profile=kind==='warehouse'?[
  [-w*.5,0],[-w*.36,h*.125],[-w*.19,.12],[-w*.04,h*.133],[w*.105,.12],[w*.26,h*.118],[w*.41,.16],[w*.50,0]
 ]:kind==='housing'?[
  [-w*.5,0],[-w*.38,h*.052],[-w*(.18+phase*.026),h*.175],[w*.04,h*.227],[w*(.25+phase*.04),h*.21],[w*.5,0]
 ]:patterns[phase].map((k,j)=>[w*(j/5-.5),k*h*.68]);
 return {slab,profile,front:b.z+d*.5,rear:b.z-d*.5,faces:kind==='warehouse'?3:4};
}
export function attachVesperMidground(T,b,i,{shell,dark,metal,mesh,box,low}){
 const {slab,profile,front,rear}=vesperMidgroundForm(b,i),{x,z,w,d,kind}=b;
 const data=new Map();
 function poly(mat,P){
  if(!data.has(mat))data.set(mat,[]);
  for(const a of P.length===3?[0,1,2]:[0,1,2,0,2,3])data.get(mat).push(...P[a]);
 }
 const room=(axis,side,L)=>{
  const normal=axis==='z'?b.z:b.x,c=axis==='z'?b.x:b.z,D=axis==='z'?d:w;
  const f=(t,y,depth=0)=>axis==='z'?[c+side*t,y,normal+side*(D*.5-depth)]:[normal+side*(D*.5-depth),y,c-side*t];
  const quad=(m,u,U,v,V,depth=0)=>poly(m,[f(u,v,depth),f(U,v,depth),f(U,V,depth),f(u,V,depth)]);
  const cols=kind==='warehouse'?3:low?4:5,rows=kind==='warehouse'?2:Math.round(slab/3.6),bay=L/cols,level=slab/rows;
  for(let j=0;j<rows;j++){
   const Y=j*level,V=(j+1)*level,lower=Y+level*.38,upper=V-level*.19;
   quad(j?metal:shell,-L*.5,L*.5,Y,lower);
   quad(shell,-L*.5,L*.5,upper,V);
   for(let k=0;k<cols;k++){
    const a=-L*.5+k*bay,b=a+bay,u=a+bay*.185,U=b-bay*.185;
    if((i*3+j+k*2+side)%8===0){quad(shell,a,b,lower,upper);continue;}
    quad(shell,a,u,lower,upper);quad(shell,U,b,lower,upper);
    const depth=kind==='housing'?.6:kind==='utility'?.47:.34;
    quad(dark,u,U,lower,upper,depth);
    poly(shell,[f(u,lower),f(u,upper),f(u,upper,depth),f(u,lower,depth)]);
    poly(shell,[f(U,lower,depth),f(U,upper,depth),f(U,upper),f(U,lower)]);
    poly(metal,[f(u,lower,depth),f(U,lower,depth),f(U,lower),f(u,lower)]);
    poly(shell,[f(u,upper),f(U,upper),f(U,upper,depth),f(u,upper,depth)]);
   }
  }
 };
 // Two readable faces towards the street; window-free rear fire walls.
 const face= z>10?-1:1,fx=x>0?-1:1;
 room('z',face,w);room('x',fx,d);
 for(const [axis,s,L,D] of [['z',-face,w,d],['x',-fx,d,w]]){
  const u=(t,y)=>axis==='z'?[x+s*t,y,z+s*D/2]:[x+s*D/2,y,z-s*t];
  poly(shell,[u(-L/2,0),u(L/2,0),u(L/2,slab),u(-L/2,slab)]);
 }
 for(let j=0;j<profile.length-1;j++){
  const [[u,v],[p,q]]=profile.slice(j,j+2),a=x+u,c=x+p,U=slab+v,V=slab+q;
  poly(metal,[[a,U,rear],[a,U,front],[c,V,front],[c,V,rear]]);
  const F=[[a,slab,front],[c,slab,front],[c,V,front],[a,U,front]];
  if(v<.001)F.pop();else if(q<.001)F.splice(2,1);
  if(v+q>.001){
   poly(shell,F);poly(shell,F.map(([u,y])=>[u,y,rear]).reverse());
  }
 }
 if(kind==='housing')for(const q of [-1,1]){
  const y=slab*.60;box(metal,x+q*w*.23,y,z+face*(d/2+.63),w*.26,.17,1.31);
  box(dark,x+q*w*.23,y+.31,z+face*(d/2+1.24),w*.24,.44,.085);
 }
 for(const [mat,p] of data){
  const g=new T.BufferGeometry(),uv=[];
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  for(let k=0;k<p.length;k+=3)uv.push((p[k]+p[k+2])*.34,p[k+1]*.31);
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();mesh(g,mat);
 }
}
