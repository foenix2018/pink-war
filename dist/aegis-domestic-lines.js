// Sweep a closed, continuous surface along a hose or lead, with no tubes
// penetrating its neighbours at bends. Longitudinal ribs are modeled in the
// arc-length frame, so their pitch is even across hang, bends and returns.
export function domesticLine(T,points,radius,{low=false,bellows=0}={}){
 const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)),false,'centripetal');
 const length=curve.getLength(),n=Math.ceil(Math.max(8,Math.min(low?144:192,length/(bellows?(low?.036:.008):(low?.099:.049))))),s=low?6:10;
 const f=curve.computeFrenetFrames(n,false),p=[],uv=[],ix=[],corrugations=bellows?Math.min(length/bellows,n/3):0;
 for(let i=0;i<=n;i++){
  const t=i/n,C=curve.getPointAt(t),N=f.normals[i],B=f.binormals[i];
  for(let j=0;j<=s;j++){
   const a=j*2*Math.PI/s,r=radius*(bellows?1+.13*Math.cos(t*corrugations*2*Math.PI+.38*Math.sin(2*a)):1);
   p.push(C.x+r*(N.x*Math.cos(a)+B.x*Math.sin(a)),C.y+r*(N.y*Math.cos(a)+B.y*Math.sin(a)),C.z+r*(N.z*Math.cos(a)+B.z*Math.sin(a)));
   uv.push(j/s,t*length/.15);
  }
  if(i===n)continue;
  for(let j=0;j<s;j++){const a=i*(s+1)+j,b=a+s+1;ix.push(a,a+1,b,b,a+1,b+1);}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const normal=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3();
 for(let i=0;i<=n;i++){
  const a=i*(s+1),b=a+s;v.fromBufferAttribute(normal,a).add(w.fromBufferAttribute(normal,b)).normalize();
  normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z);
 }
 return g;
}
