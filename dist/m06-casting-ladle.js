// The hanging casting pocket from chapter 06's artwork. Geometry is purely
// scenic, hangs from the pre-existing bridge, and never enters a playable lane.
const TAU=Math.PI*2;
export function m06CastingLadleProfile(){
 return [[-1.66,.54],[-1.57,.79],[-1.42,.84],[-.96,.93],[-.51,1.05],[-.23,1.17],[-.10,1.20],[-.05,1.14],
  [-.14,1.00],[-.37,.98],[-1.24,.60],[-1.35,.43],[-1.35,0]];
}
export function attachM06CastingLadle(T,group,M,{low=false}={}){
 const by=new Map(), profile=m06CastingLadleProfile(), n=low?20:32;
 const point=([y,r],a,section)=>[r*Math.sin(a),y-(section>=5&&section<=9?.29*Math.max(0,1-Math.min(a,TAU-a)/.49):0),r*Math.cos(a)];
 function tri(key,a,b,c){
  if(!by.has(key))by.set(key,[]);
  by.get(key).push(...a,...b,...c);
 }
 function quad(key,a,b,c,d){tri(key,a,b,c);tri(key,a,c,d);}
 for(let k=1;k<profile.length;k++)for(let j=0;j<n;j++){
  const a=j*TAU/n,b=(j+1)*TAU/n;
  const m=k<2?'soot':k===3||k===6?'plate':k===7?'steel':k>=8?'refractory':'oxidised';
  const p=profile[k-1],q=profile[k],p0=point(p,a,k-1),p1=point(p,b,k-1),q1=point(q,b,k),q0=point(q,a,k);
  if(q[1]===0)tri(m,p0,p1,q0);else quad(m,p0,p1,q1,q0);
 }
 // Closed bottom plate. The upper end remains open, with a folded lip.
 for(let j=0;j<n;j++){
  const a=j*TAU/n,b=(j+1)*TAU/n;
  tri('soot',[0,profile[0][0],0],point(profile[0],b,0),point(profile[0],a,0));
 }
 // Worn radial ribs tie into the rim and bottom saddle.
 for(let j=0;j<8;j++){
  const a=TAU*(j+.5)/8;
  const A=point([-.37,1.12],a-.044,4),B=point([-.37,1.12],a+.044,4),
   C=point([-1.38,.88],a+.069,3),D=point([-1.38,.88],a-.069,3);
  quad('plate',D,C,B,A);
  quad('steel',point([-1.38,.81],a-.069,3),D,A,point([-.37,1.09],a-.044,4));
 }
 let tris=0;
 for(const [key,p] of by){
  const old=M[key],m=['oxidised','steel','plate'].includes(key)?old.clone():old;
  if(m!==old){m.emissive.setHex(key==='oxidised'?0x7d4830:0xa4856c);m.emissiveIntensity=key==='oxidised'?.19:.18;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.63,p[i+1]*.70]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,m);o.name='M06 / poche de coulée à bec';o.receiveShadow=true;group.add(o);tris+=p.length/9;
 }
 const charge=new T.CircleGeometry(.79,n).rotateX(-Math.PI/2);
 const mFill=M.hotBowl||new T.MeshStandardMaterial({color:0x9e5632,emissive:0xde4a08,emissiveIntensity:.42,roughness:.71,metalness:.1});
 const filled=new T.Mesh(charge,mFill);filled.position.y=-.585;filled.name='M06 / charge sous le bec';group.add(filled);
 const axleG=new T.CylinderGeometry(.24,.30,.41,low?10:16);
 for(const q of [-1,1]){
  const o=new T.Mesh(axleG,M.steel);o.position.set(q*1.03,-.59,-.09);o.rotation.z=q*Math.PI/2;group.add(o);
 }
 // An oval chain (not a single rod): every alternate link turns a quarter turn.
 const shape=new T.TorusGeometry(.164,.045,low?5:6,low?10:14);
 shape.scale(1,1.46,1);
 const links=new T.InstancedMesh(shape,M.steel,13);
 const o=new T.Object3D();
 for(let side of [-1,1])for(let i=0;i<5;i++){
  const t=(i+.45)/5; o.position.set(side*(1.105*(1-t)+.048*t),-.45+t*1.87,-.085);
  o.rotation.set(0,i%2?Math.PI/2:0,side*.54);o.updateMatrix();
  links.setMatrixAt((side===-1?0:5)+i,o.matrix);
 }
 for(let i=0;i<3;i++){o.position.set(0,1.40+i*.33,-.085);o.rotation.set(0,i%2?0:Math.PI/2,0);o.updateMatrix();links.setMatrixAt(10+i,o.matrix);}
 links.instanceMatrix.needsUpdate=true;links.computeBoundingSphere();links.name='M06 / maillons alternés';group.add(links);
 const hanger=new T.Mesh(new T.CylinderGeometry(.094,.10,1.06,low?8:12),M.dark);hanger.position.set(0,2.47,-.085);group.add(hanger);
 return {triangles:tris,batches:by.size,chainLinks:links.count,minLocalY:profile[0][0],filledBelowLip:true};
}
