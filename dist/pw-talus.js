// Named escarpment toes. The length follows the slope; width opens downhill.
// No authored roads, collision builders, nav meshes, floor heights or save data change.
const sites={
 15:[[-147,14,13,9],[-142,11,15,8],[-151,-72,17,10],[-145,-62,19,10],[-76,-68,12,8],[-150,-132,14,9],[90,115,14,8],[163,111,12,8],[162,98,13,9]],
 16:[[175,117,13,9],[174,137,14,10],[168,152,17,11],[151,173,16,10],[94,122,16,9],[154,45,17,10],[-170,124,14,8],[-115,130,16,9],[-91,126,12,8]],
 19:[[-25,19,14,8],[-29,3,14,9],[27,14,15,8],[29,-4,18,9],[35,-24,18,9],[-33,-33,17,9],[-42,-45,15,8],[36,-64,15,8]],
};
const palette={
 // Fresh cut chips, worn stone and exposed parent rock: cool/warm colors vary inside each family.
 15:[[0xb6b8bf,0xc0ad9d,0x93978f],[0x898c95,0xa38e79,0x676f80],[0x656e7c,0x7d736c,0x515e6b]],
 16:[[0xb0b9a2,0xa5aaa0,0x969187],[0x797e76,0x928575,0x718782],[0x627779,0x555f60,0x786f65]],
 19:[[0xa7a19b,0xada598,0x858f9b],[0x73777c,0x878073,0x6d7277],[0x565c62,0x686966,0x52545a]],
};
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function slopeAt(sample,x,z,stride=2){
 return [(sample(x+stride,z)-sample(x-stride,z))/(2*stride),(sample(x,z+stride)-sample(x,z-stride))/(2*stride)];
}
export function fitsTalus(protect,x,z,r){
 if(protect(x,z))return false;
 for(let k=0;k<8;k++){const a=k*Math.PI/4;if(protect(x+Math.cos(a)*r,z+Math.sin(a)*r))return false;}
 return true;
}
export function createTalusPlan(chapter,{sample,protect,compact=false}){
 const authored=sites[chapter]??[],rand=rng(chapter*11701),fans=[],stones=[];
 const lowPoint=(x,z)=>sample(x,z);
 for(const [i,[ox,oz,length,width]] of authored.entries()){
  // Find the actual toe if the authored seed falls on the first flatter lip.
  let x=ox,z=oz,best=-Infinity;
  for(let dx=-3;dx<=3;dx+=1.5)for(let dz=-3;dz<=3;dz+=1.5){
   const u=ox+dx,v=oz+dz,dy=slopeAt(sample,u,v),pitch=Math.hypot(...dy);
   const clear=fitsTalus(protect,u,v,1.05),weight=clear?Math.min(pitch,1.66)-Math.hypot(dx,dz)*.12:-Infinity;
   if(weight>best){best=weight;x=u;z=v;}
  }
  if(best===-Infinity)continue;
  const [dx,dz]=slopeAt(sample,x,z),d=Math.hypot(dx,dz);
  if(!Number.isFinite(d)||d<.1)continue;
  const vx=-dx/d,vz=-dz/d,fan={x,z,vx,vz,length,width,id:i};
  fans.push(fan);
  const limit=compact?33:61;
  for(let j=0;j<limit;j++){
   const k=rand()**1.26,u=(rand()+rand()-1)*(1.8+width*k*.59);
   const X=x+vx*length*k-vz*u,Z=z+vz*length*k+vx*u;
   const sl=slopeAt(sample,X,Z,1.3),p=Math.hypot(...sl);
   if(p>2.65 || j>4&&p<.13&&k<.32)continue;
   const type=j%13===0&&k<.66?2:j%4===0?1:0;
   const w=(type===2?.62+rand()*.65:type===1?.23+rand()*.37:.085+rand()*.19)*(1-.22*k);
   const h=Math.min(type===2?.63:.25,w*(type===2?.62:type===1?.52:.32));
   const dep=w*(.62+rand()*.38),radius=Math.max(w,dep)*1.2+.22;
   if(!fitsTalus(protect,X,Z,radius)||stones.some(q=>(q.x-X)**2+(q.z-Z)**2<(.42*(q.w+w))**2))continue;
   const y=lowPoint(X,Z);
   if(!Number.isFinite(y))continue;
   // Seat in the heightfield and lean downslope. The toe stays below the grade.
   const tilt=Math.min(.57,Math.atan(p)*.58),pNorm=p||1,sink=h*(.24+.17*Math.min(1,p));
   stones.push({fan:i,x:X,y:y-sink,z:Z,terrain:y,w,h,d:dep,yaw:rand()*Math.PI*2,
    nx:-sl[0]/pNorm*Math.sin(tilt),ny:Math.cos(tilt),nz:-sl[1]/pNorm*Math.sin(tilt),
    type,color:palette[chapter][type][(rand()*3)|0],radius});
  }
 }
 return {fans,stones,protect};
}
// Soft sorted apron at the same positions as the three sizes of solid stone.
export function talusMask(plan,x,z){
 let mask=0;
 for(const f of plan.fans){
  const u=x-f.x,v=z-f.z,a=u*f.vx+v*f.vz,b=Math.abs(v*f.vx-u*f.vz);
  if(a< -2||a>f.length||b>f.width)continue;
  const t=a/f.length,w=1.5+f.width*.59*Math.max(0,t);
  const border=.84+.12*Math.sin(x*.77+z*.44+f.id)+.07*Math.sin(x*.19-z*.39);
  const k=smooth(-2,1.5,a)*(1-smooth(.59,1,t))*(1-smooth(w*.52,w*border,b));
  mask=Math.max(mask,k);
 }
 return mask>0&&!plan.protect(x,z)?mask:0;
}

// Rings have different silhouettes: thin broken chips, worn stones, split boulders.
export function talusGeometry(T,type,compact=false){
 const n=type===1?(compact?7:9):type===2?7:5,rand=rng(1135+type*991);
 const phases=Array.from({length:n},()=>[.79+rand()*.28,rand()*.23-.115,rand()*.24-.12]);
 const layers=type===0?[[-.19,.77,0],[.21,1,0],[.57,.61,-.17]]:
  type===1?[[-.25,.62,0],[.10,.99,0],[.59,.78,.08],[.80,.44,.17]]:
  [[-.30,.80,-.08],[.08,.98,0],[.48,.88,.13],[.90,.57,-.19]];
 const pts=[],idx=[];
 for(const [j,[h,r,c]] of layers.entries())for(let i=0;i<n;i++){
  const [m,ox,oy]=phases[i],a=2*Math.PI*i/n+.16;
  const x=Math.cos(a)*m*r+ox*r+c,z=Math.sin(a)*r*m+oy*r*.65;
  const y=h+oy*(type===2?.65:1)+(type===2?x*.22-z*.13:x*.085);
  pts.push(x,y,z);
  if(j){const b=(j-1)*n+i,d=(j-1)*n+(i+1)%n;idx.push(b,b+n,d+n,b,d+n,d);}
 }
 const u=(layers.length-1)*n,num=pts.length/3;
 pts.push(type===2?-.18:.14,type===2?1.00:type===1?.82:.61,type===2?.09:0);
 for(let i=0;i<n;i++)idx.push(u+i,num,u+(i+1)%n);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
 return g;
}
export function attachTalus(T,root,geology,plan,{compact=false}={}){
 const group=new T.Group();group.name='Éboulis / éclats, pierres et blocs';root.add(group);
 const mat=geology.bind(new T.MeshStandardMaterial({name:'Pierre en dépôt',color:0xffffff,roughness:.96}),{strength:.95});
 const p=new T.Vector3(),q=new T.Quaternion(),r=new T.Quaternion(),up=new T.Vector3(0,1,0),n=new T.Vector3(),scale=new T.Vector3(),matrix=new T.Matrix4(),color=new T.Color();
 const bins=[];let triangles=0;
 for(let type=0;type<3;type++){
  const set=plan.stones.filter(o=>o.type===type);if(!set.length)continue;
  const g=talusGeometry(T,type,compact),mesh=new T.InstancedMesh(g,mat,set.length);
  mesh.name=['Éclats anguleux','Pierres usées','Blocs fendus'][type];
  mesh.receiveShadow=true;mesh.userData.noWorldShadow=true;
  for(const [i,o] of set.entries()){
   n.set(o.nx,o.ny,o.nz);q.setFromUnitVectors(up,n);r.setFromAxisAngle(up,o.yaw);
   matrix.compose(p.set(o.x,o.y,o.z),q.multiply(r),scale.set(o.w,o.h,o.d));mesh.setMatrixAt(i,matrix);
   mesh.setColorAt(i,color.setHex(o.color));
  }
  mesh.computeBoundingSphere();group.add(mesh);bins.push({mesh,g});triangles+=set.length*g.index.count/3;
 }
 return {stats:()=>({fans:plan.fans.length,stones:plan.stones.length,draws:bins.length,triangles}),dispose(){group.removeFromParent();for(const {mesh,g} of bins){mesh.dispose();g.dispose();}mat.dispose();}};
}
