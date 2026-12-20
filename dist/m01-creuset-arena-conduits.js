// Four original exterior feed routes, continued to the inner maintenance rim.
// Positions are authored in floor-plan units; the pipe mesh is continuous.
export const ARENA_RUNS=Object.freeze([
 [[1187,34,2.16],[1185,53,2.16],[1170,63,2.16],[1109,63,2.16],[1094,82,2.16],[1094,151,2.16],[1094,162,4.92],[1106,195,4.92],[1135,223,4.92],[1146,215,4.92]],
 [[1358,46,2.16],[1360,59,2.16],[1375,66,2.16],[1401,66,2.16],[1419,82,2.16],[1424,183,2.16],[1413,211,4.92],[1397,230,4.92],[1377,251,4.92],[1360,239,4.92]],
 [[1198,611,2.16],[1153,610,2.16],[1139,595,2.16],[1116,573,4.92],[1128,537,4.92],[1160,556,4.92],[1180,558,4.92]],
 [[1327,613,2.16],[1345,609,2.16],[1352,585,2.16],[1369,577,2.16],[1394,575,2.16],[1408,564,4.92],[1397,535,4.92],[1367,527,4.92],[1336,549,4.92]],
].map(route=>Object.freeze(route.map(Object.freeze))));
const anchors=[8,8,5,7],colors=[.71,.76,.80,.74],two=Math.PI*2;
export function fitArenaConduits(T,{low,rooms,wx,wz,m}){
 const pos=[],nrm=[],uv=[],col=[],ix=[],V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
 const at=(u,v,y)=>V(wx(v),y,wz(u));
 const push=(p,n,u,v,t)=>{pos.push(p.x,p.y,p.z);nrm.push(n.x,n.y,n.z);uv.push(u,v);col.push(t,t*.991,t*.988);};
 function span(profile,N,t){
  const first=pos.length/3,metric=[0];for(let j=1;j<profile.length;j++)metric.push(metric[j-1]+profile[j][0].distanceTo(profile[j-1][0]));
  for(let j=0;j<profile.length;j++){
   const [P,r,explicit]=profile[j],axis=explicit||profile[Math.min(j+1,profile.length-1)][0].clone().sub(profile[Math.max(j-1,0)][0]).normalize();
   const side=axis.clone().cross(Math.abs(axis.y)>.94?V(0,0,1):up).normalize(),other=axis.clone().cross(side);
   for(let s=0;s<=N;s++){
    const a=two*(s%N)/N,v=side.clone().multiplyScalar(Math.cos(a)).addScaledVector(other,Math.sin(a));
    push(P.clone().addScaledVector(v,r),v,s/N,metric[j]*.30,t);
   }
  }
  for(let j=1;j<profile.length;j++)for(let s=0;s<N;s++){
   const a=first+(j-1)*(N+1)+s,b=a+N+1;ix.push(a,a+1,b+1,a,b+1,b);
  }
  const last=profile.at(-1),d=last[2]||last[0].clone().sub(profile.at(-2)[0]).normalize(),base=pos.length/3,l=first+(profile.length-1)*(N+1);
  push(last[0],d,.5,.5,t*.80);
  for(let s=0;s<=N;s++)push(V(...pos.slice((l+s)*3,(l+s)*3+3)),d,.5+(s/N)*.5,.5,t*.82);
  for(let s=0;s<N;s++)ix.push(base,base+1+s,base+2+s);
 }
 function member(A,B,w,h,t){
  const U=B.clone().sub(A).normalize(),X=U.clone().cross(Math.abs(U.y)>.93?V(0,0,1):up).normalize().multiplyScalar(w*.5),Y=U.clone().cross(X).normalize().multiplyScalar(h*.5);
  const corners=P=>[P.clone().sub(X).sub(Y),P.clone().add(X).sub(Y),P.clone().add(X).add(Y),P.clone().sub(X).add(Y)];
  const a=corners(A),b=corners(B);
  function face(p,v){
   const f=pos.length/3,n=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
   p.forEach((vtx,i)=>push(vtx,n,i&1,i>1?.75:0,v));ix.push(f,f+1,f+2,f,f+2,f+3);
  }
  face(a.slice().reverse(),t);face(b,t);
  for(let i=0;i<4;i++){const j=(i+1)%4;face([a[i],a[j],b[j],b[i]],t+(i%2?.13:0));}
 }
 const windows=[];
 for(const [i,raw] of ARENA_RUNS.entries()){
  const P=raw.map(([u,v,y])=>at(u,v,y)),r=.66,route=[[P[0],r]];
  for(let j=1;j<P.length-1;j++){
   const A=P[j-1],B=P[j],C=P[j+1],reach=Math.min(1.13,B.distanceTo(A)*.27,B.distanceTo(C)*.27);
   const p=B.clone().addScaledVector(A.clone().sub(B).normalize(),reach),q=B.clone().addScaledVector(C.clone().sub(B).normalize(),reach);
   for(let s=0;s<=(low?2:6);s++){
    const a=s/(low?2:6),b=1-a;
    route.push([p.clone().multiplyScalar(b*b).addScaledVector(B,2*a*b).addScaledVector(q,a*a),r]);
   }
  }
  const end=P.at(-1),before=P.at(-2),endDir=end.clone().sub(before).normalize(),E=t=>end.clone().addScaledVector(endDir,t);
  route.push([E(-.75),r,endDir],[E(-.67),.77,endDir],[E(-.43),.77,endDir],[E(-.38),r,endDir],[E(-.11),r,endDir],[E(-.063),.74,endDir],[end,.74,endDir]);
  span(route,low?8:16,colors[i]);
  const j=anchors[i],a=P[j].clone().lerp(P[j+1],.50),d=P[j+1].clone().sub(P[j]).normalize();
  const axis=[[a.clone().addScaledVector(d,-.14),.71,d],[a.clone().addScaledVector(d,-.10),.79,d],[a.clone().addScaledVector(d,.13),.79,d],[a.clone().addScaledVector(d,.17),.71,d]];
  // A collar is open at each end; it is not an opaque plug in the pipe.
  for(let k=1;k<axis.length;k++){
   const first=pos.length/3, sides=low?8:16, X=d.clone().cross(up).normalize(), Y=d.clone().cross(X);
   for(const row of [axis[k-1],axis[k]])for(let q=0;q<sides;q++){
    const t=q*Math.PI*2/sides,N=X.clone().multiplyScalar(Math.cos(t)).addScaledVector(Y,Math.sin(t));
    push(row[0].clone().addScaledVector(N,row[1]),N,q/sides,k*.24,.93);
   }
   for(let q=0;q<sides;q++){const s=(q+1)%sides;ix.push(first+q,first+s,first+s+sides,first+q,first+s+sides,first+q+sides);}
  }
  const u=(raw[j][0]+raw[j+1][0])*.5,v=(raw[j][1]+raw[j+1][1])*.5;
  const ang=Math.atan2((v-378)/203,(u-1236)/181),b=at(1236+186*Math.cos(ang),378+209*Math.sin(ang),4.20);
  const pick=B=>B.clone().add(V(0,-.52,0)),foot=b.clone().add(V(0,.32,0)),T0=pick(a);
  member(b.clone().add(V(0,-.11,0)),foot,.78,.62,.75);
  member(foot,T0,.26,.25,.68);
  member(b.clone().add(V(0,-.53,0)),T0.clone().lerp(foot,.23),.18,.19,.61);
  member(T0,pick(a).add(V(0,.32,0)),.34,.31,.89);
  windows.push({u:raw.at(-1)[0],v:raw.at(-1)[1],y:end.y,direction:{x:endDir.x,z:endDir.z},anchor:{u,v,x:a.x,z:a.z}});
 }
 const g=new T.BufferGeometry();
 for(const [key,data,size] of [['position',pos,3],['normal',nrm,3],['uv',uv,2],['color',col,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);g.computeBoundingSphere();
 const mat=m.steel.clone();mat.name='Arène · fer noir des conduites / tube';mat.vertexColors=true;mat.side=T.DoubleSide;mat.color.setHex(0x454953);
 const mesh=new T.Mesh(g,mat);mesh.name='Arène · quatre conduites de ceinture';mesh.userData.arenaConduits=windows;rooms[6].add(mesh);
 return {triangles:ix.length/3,draw:1};
}
