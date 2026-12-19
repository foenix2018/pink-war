const TAU=2*Math.PI;
function source(seed){return ()=>{seed=(1664525*seed+1013904223)|0;return (seed>>>0)/4294967296};}
const forms=[
 {n:7,steps:[[-.54,.70,0,0],[-.20,1,-.04,.02],[.16,.83,.08,-.06],[.55,.56,.14,-.12]],gray:.73},
 {n:8,steps:[[-.46,.65,0,0],[-.18,1,0,-.02],[.22,.96,-.09,.075],[.35,.76,-.15,.095]],gray:.83},
 {n:6,steps:[[-.47,.72,0,0],[-.17,1,.06,.02],[.10,.88,-.08,-.08],[.63,.37,-.28,-.20]],gray:.70},
 {n:8,steps:[[-.52,.68,0,0],[-.26,1,-.02,.04],[.175,.86,.12,.04],[.42,.45,.26,-.09]],gray:.90},
 {n:7,steps:[[-.53,.61,0,0],[-.22,1,.02,.02],[.085,.89,.06,.08],[.31,.82,.16,.13]],gray:.78},
];
function makeRock(T,f,id){
 const r=source(8721+id*197),shape=[],angles=[],ring=[],pts=[],indices=[],uv=[],colors=[];
 for(let i=0;i<f.n;i++){angles.push(TAU*(i+.22*(r()-.5))/f.n);shape.push(.79+.20*r());}
 for(const [height,radius,ox,oz] of f.steps){
  const level=[];
  for(let i=0;i<f.n;i++){const a=angles[i],d=radius*shape[i]*(.94+.08*r());level.push([Math.cos(a)*d+ox,height+(r()-.5)*.11+.095*Math.cos(a+.7+id),Math.sin(a)*d+oz]);}
  ring.push(level);
 }
 const col=new T.Color(),dry=new T.Color(0xab9987),patina=new T.Color(0x877b72);
 function tri(a,b,c,band){
  const gain=.85+.22*r();col.copy(dry).lerp(patina,.11+.22*r()+band*.11).multiplyScalar(gain);
  for(const p of [a,b,c]){pts.push(...p);colors.push(col.r,col.g,col.b);uv.push((p[0]+p[2]*.73)*.29+id*.16,(p[1]+p[2]*.41)*.37+id*.33);indices.push(indices.length);}
 }
 for(let k=1;k<ring.length;k++)for(let i=0;i<f.n;i++){
  const j=(i+1)%f.n,A=ring[k-1],B=ring[k];
  tri(A[i],B[i],B[j],k);tri(A[i],B[j],A[j],k);
 }
 const cap=ring.at(-1),center=cap.reduce((a,v)=>a.map((x,j)=>x+v[j]/f.n),[0,0,0]);
 center[1]+=.014;for(let i=0;i<f.n;i++)tri(center,cap[(i+1)%f.n],cap[i],0);
 const g=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',pts,3],['uv',uv,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
 g.computeVertexNormals();g.computeBoundingBox();return g;
}
export function rockCollider(b,ground){
 const width=(b.gmax.x-b.gmin.x)*b.sx,depth=(b.gmax.z-b.gmin.z)*b.sz;
 const xo=(b.gmax.x+b.gmin.x)*.5*b.sx,zo=(b.gmax.z+b.gmin.z)*.5*b.sz,c=Math.cos(b.yaw),s=Math.sin(b.yaw);
 const x=b.x+c*xo+s*zo,z=b.z-s*xo+c*zo;
 const top=b.y+b.gmax.y*b.sy,y=Math.min(ground(x,z)-.13,b.y+b.gmin.y*b.sy);
 return {x,z,y,height:Math.max(.05,top-y),hx:width*.443,hz:depth*.443,collisionYaw:b.yaw,kind:'rocher du désert',surface:'stone',mantle:false};
}
export function mountDesertRocks(T,scene,{material,rnd,ground,shaft}){
 const profiles=forms.map((f,i)=>makeRock(T,f,i)),groups=profiles.map(()=>[]),rocks=[],colliders=[],o=new T.Object3D();
 for(let i=0;i<190;i++){
  const f=i%5,cx=[-165,-74,74,191,21][f],cz=[86,-91,-80,93,15][f];
  let x=cx+(rnd()-.5)*66,z=cz+(rnd()-.5)*42;if(Math.hypot(x-shaft.x,z-shaft.z)<7)z+=10;
  const size=i<12?1.0+rnd()*2.1:.16+2.1*rnd()**3;
  const a=rnd(),yaw=rnd()*TAU,b=rnd(),width=.62+rnd()*.63,rr=rnd(),gg=rnd(),bb=rnd();
  const pick=(i*17+Math.floor(a*7))%profiles.length,geo=profiles[pick],shape=forms[pick];
  const sx=.96*size,sz=width*size,sy=(.91+b*.23)*size,y=ground(x,z)-(.045+.047*size);
  const spec={i,x,z,y,yaw,sx,sy,sz,gmax:geo.boundingBox.max,gmin:geo.boundingBox.min};
  const ob=rockCollider(spec,ground);
  const solid=ob.y+ob.height-ground(ob.x,ob.z)>.105;
  if(solid)colliders.push(ob);
  rocks.push({x,z,y,top:ob.y+ob.height,hx:ob.hx,hz:ob.hz,collider:solid?ob:null,pick});
  groups[pick].push({...spec,color:[(.77+rr*.19)*shape.gray,.79+gg*.20,.79+bb*.19]});
 }
 let triangles=0;
 for(let i=0;i<profiles.length;i++){
  const geo=profiles[i],list=groups[i],m=new T.InstancedMesh(geo,material,list.length);
  m.name='Desert · roche érodée · '+i;
  for(const [j,p] of list.entries()){
   o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.yaw,0);o.scale.set(p.sx,p.sy,p.sz);o.updateMatrix();
   m.setMatrixAt(j,o.matrix);m.setColorAt(j,new T.Color().setRGB(...p.color));
  }
  m.computeBoundingSphere();scene.add(m);triangles+=geo.attributes.position.count/3*list.length;
 }
 return {colliders,rocks,triangles,batches:profiles.length};
}
