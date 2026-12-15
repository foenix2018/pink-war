// Display-only service cabling for the fictional HELIX machine. The lower
// bundles stay inside the existing machine footprint; the long runs are overhead.
const pick=(a,r,y,u=0)=>[Math.sin(a)*r+Math.cos(a)*u,y,Math.cos(a)*r-Math.sin(a)*u];
const tau=2*Math.PI;
export function planCoreCables(){
 const lower=[],upper=[],carriers=[];
 for(let i=0;i<6;i++){
  const a=i*tau/6;
  for(const [j,lane] of [-.156,.156].entries()){
   const y=2.04+j*.16,r=3.09;
   lower.push({key:'lower',index:i,lane,angle:a,radius:j?.088:.116,skin:j?'braid':'flex',points:[
    pick(a,r,y,lane),pick(a,r+.335,y-.048,lane),pick(a,3.555,1.67,lane*.96),
    pick(a,3.655,.91,lane*.86),pick(a,3.59,.66,lane*.81),pick(a,3.39,.49,lane*.78)
   ]});
  }
 }
 for(const [i,s,t] of [[1,1,1],[2,1,-1],[4,-1,-1],[5,-1,1]]){
  const a=i*tau/6;
  carriers.push({x:s*7.65,z:t*1.98});
  for(const [j,lane] of [-.138,.138].entries()){
   const z=t*1.98+lane,socketY=12.38+j*.149;
   upper.push({key:'upper',index:i,lane,angle:a,radius:j?.093:.143,skin:j?'braid':'flex',points:[
    pick(a,2.72,socketY,lane),pick(a,3.08,socketY+.12,lane),[s*3.23,13.20,z],
    [s*3.27,14.18,z],[s*3.51,14.86,z],[s*4.06,15.14,z],[s*5.61,15.48,z],[s*7.62,15.48,z]
   ]});
  }
 }
 return {lower,upper,carriers};
}

export function renderCoreCables({T,M,core,piece,add,low}){
 if(!core)return {lower:0,upper:0,carriers:0,batches:0,triangles:0};
 const {lower,upper,carriers}=planCoreCables(),all=[...lower,...upper],x=core.x,z=core.z;
 const full=(p)=>new T.Vector3(x+p[0],p[1],z+p[2]);
 const pools=new Map(),addGeo=(m,g,matrix)=>{
  const data=pools.get(m)??{p:[],n:[],i:[]};pools.set(m,data);
  if(matrix)g.applyMatrix4(matrix);
  const pivot=data.p.length/3;
  for(const v of g.attributes.position.array)data.p.push(v);
  for(const v of g.attributes.normal.array)data.n.push(v);
  for(const v of g.index.array)data.i.push(v+pivot);
  g.dispose();
 };
 const basis=new T.Vector3(0,1,0),unit=new T.Vector3(1,1,1);
 for(const c of all){
  const pts=c.points.map(full),curve=new T.CatmullRomCurve3(pts),steps=low?(c.key==='lower'?12:17):(c.key==='lower'?18:28);
  addGeo(c.skin==='braid'?M.coreCableBraid:M.coreCableFlex,new T.TubeGeometry(curve,steps,c.radius,low?6:9,false));
  const mouth=pts[0],tangent=pts[1].clone().sub(mouth).normalize();
  const orientation=new T.Quaternion().setFromUnitVectors(basis,tangent);
  const fixed=(center,r1,r2,length,m)=>addGeo(m,new T.CylinderGeometry(r1,r2,length,low?7:10),new T.Matrix4().compose(center,orientation,unit));
  fixed(mouth,c.radius+.048,c.radius+.048,.19,M.coreHDTrim);
  fixed(mouth.clone().addScaledVector(tangent,.112),c.radius+.023,c.radius+.039,.095,M.coreCableBraid);
 }
 for(const p of carriers){
  const X=x+p.x,Z=z+p.z,s=Math.sign(p.x);
  piece(M.coreHDMatte,X,15.20,Z,.48,.71,.66);
  piece(M.coreHDTrim,X,15.17,Z,.54,.088,.73);
  piece(M.coreHDRoof,X,15.89,Z,.64,.105,.74);
  piece(M.ledMagenta,X-s*.248,15.66,Z,.018,.037,.24);
  for(const d of [4.23,5.85]){
   piece(M.coreHDTrim,x+s*d,15.31,Z,.125,.57,.53);
   piece(M.coreHDMatte,x+s*d,15.32,Z,.165,.082,.57);
  }
 }
 let triangles=0;
 for(const [m,b] of pools){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
  g.setIndex(b.i);g.computeBoundingSphere();triangles+=b.i.length/3;
  const object=new T.Mesh(g,m);object.name='JANUS / faisceaux de service du réacteur';
  object.receiveShadow=true;object.userData.noWorldShadow=true;add(object);
 }
 return {lower:lower.length,upper:upper.length,carriers:carriers.length,batches:pools.size,triangles};
}
