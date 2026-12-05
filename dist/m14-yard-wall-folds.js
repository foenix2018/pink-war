const profiles={
 lab:{lower:3.34,upper:7.13,bands:[[-1,.012],[-.81,.27],[-.52,.68],[-.22,.91],[.06,.94],[.43,.67],[.70,.30],[1,.012]]},
 transfer:{lower:3.52,upper:7.35,bands:[[-1,.012],[-.85,.29],[-.47,.56],[-.22,.72],[.29,.72],[.54,.51],[.81,.32],[1,.012]]}
};
export function planM14YardWallFolds(walls){
 return walls.flatMap(w=>{
  const id=w.id.split('-')[0],p=profiles[id];
  if(!p||!w.id.startsWith(id+'-e-1'))return [];
  if(Math.abs(w.x-(id==='lab'?-120:85))>.001||w.d<9)return [];
  const zHalf=w.d*.468;
  const sections=p.bands.map(([u,r],i)=>[
   [w.x-w.w*.5,w.y+p.lower+.14,w.z+zHalf*u],
   [w.x-w.w*.5-r*.31,w.y+p.lower+(i%3)*.10,w.z+zHalf*u],
   [w.x-w.w*.5-r,w.y+p.lower+1.12+(i%3)*.18,w.z+zHalf*u],
   [w.x-w.w*.5-r*.89,w.y+p.upper-.49,w.z+zHalf*u],
   [w.x-w.w*.5-r*.34,w.y+p.upper,w.z+zHalf*u],
   [w.x-w.w*.5,w.y+p.upper-.17,w.z+zHalf*u]
  ]);
  return [{id,type:w.id,wall:w,sections}];
 });
}
export function attachM14YardWallFolds(T,root,walls,M){
 const plan=planM14YardWallFolds(walls),mats=new Map(),add=(mat,k)=>{if(!mats.has(mat))mats.set(mat,[]);mats.get(mat).push(...k);};let triangles=0;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 function tri(mat,points,R){
  const [a,b,c]=points,u=sub(b,a),v=sub(c,a);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((a,x,i)=>a+x*R[i],0)<0)points.reverse();
  add(mat,points.flat());triangles++;
 }
 for(const {id,sections} of plan)for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i];
  for(let j=1;j<a.length;j++){
   const m=j===2?'dark':j===3?id==='lab'?'concrete':'paint':j===4?'paint':'concrete';
   const N=j===1?[0,-1,0]:j===5?[0,1,0]:[-1,0,0];
   tri(m,[a[j-1],b[j-1],b[j]],N);tri(m,[a[j-1],b[j],a[j]],N);
  }
 }
 for(const [m,p] of mats){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[p[i+2]/2,p[i+1]/2]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,M[m]);o.name='N14 / parois plissées côté cours';o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);
 }
 return {walls:plan.length,triangles,batches:mats.size};
}
