// M02 fabric canopy: a curved, tensioned surface, not a flat plane.
export function canopySurface({width,depth,rise,edge,low=false}){
 if(![width,depth,rise,edge].every(Number.isFinite)||width<=0||depth<=0||rise<=0||edge<0)throw Error('Invalid shelter dimensions');
 const nx=low?8:16,nz=low?4:10,positions=[],uvs=[],indices=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/nz,x=(u-.5)*width,z=(v-.5)*depth;
  const across=1-Math.abs(2*u-1),fold=Math.sin(v*Math.PI*4)*Math.sin(u*Math.PI)*Math.sin(v*Math.PI);
  const y=edge+Math.max(0,rise*across*(.94+.06*Math.cos(v*Math.PI*2))+.018*fold);
  positions.push(x,y,z);uvs.push(u,v);
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;
  indices.push(a,c,b,b,c,d);
 }
 return {positions,uvs,indices,nx,nz};
}
export function createMarketCanopy(T,{width,depth,rise,edge,low=false,cloth,metal,groundFrame=false}){
 const root=new T.Group();root.name='M02 / toile tendue et armature';
 const s=canopySurface({width,depth,rise,edge,low}),g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(s.positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(s.uvs,2));g.setIndex(s.indices);g.computeVertexNormals();
 const cover=new T.Mesh(g,cloth);cover.receiveShadow=true;cover.castShadow=!low;root.add(cover);
 const tube=(a,b,r=.021)=>{
  const from=new T.Vector3(...a),to=new T.Vector3(...b),delta=to.clone().sub(from);
  const m=new T.Mesh(new T.CylinderGeometry(r,r,delta.length(),low?6:10),metal);
  m.position.copy(from).add(to).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
  m.receiveShadow=true;root.add(m);
 };
 for(const z of [-depth/2,depth/2])for(const x of [-width/2,width/2]){
  tube([x,edge,z],[0,edge+rise,z]);
  if(groundFrame)tube([x,0,z],[x,edge,z]);
 }
 tube([0,edge+rise,-depth/2],[0,edge+rise,depth/2]);
 for(const x of [-width/2,width/2])tube([x,edge,-depth/2],[x,edge,depth/2]);
 return root;
}
