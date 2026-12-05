// Security-neutral service canopies on the administration and electrical
// decks. Four supports per canopy stand wholly over pre-existing solid
// equipment footprints rather than across the pedestrian approaches.
export function planM14YardShelters(equipment){
 return equipment.filter(p=>/^admin-yard-1-|^locks-yard-1-/.test(p.id)).map(p=>{
  const power=p.material==='transformer',base=p.y+(power?3.08:2.87);
  const x1=p.x-p.w/2-.47,x2=p.x+p.w/2+.47,z1=p.z-p.d/2-.34,z2=p.z+p.d/2+.45;
  const fractions=power?[[0,0],[.12,.49],[.29,.94],[.56,1.10],[.76,.75],[.89,.43],[1,.02]]
   :[[0,.03],[.16,.52],[.37,.64],[.58,.42],[.83,.56],[1,0]];
  return {p,power,base,z1,z2,section:fractions.map(([u,h])=>[x1+(x2-x1)*u,base+h]),
   feet:[-1,1].flatMap(a=>[-1,1].map(b=>[p.x+a*(p.w/2-.18),p.y,p.z+b*(p.d/2-.18)]))};
 });
}

export function attachM14YardShelters(T,equipment,{mats,mesh,beam,box}){
 const all=planM14YardShelters(equipment),parts=[],batches=new Map(),D=(a,b)=>a.map((x,i)=>x-b[i]);
 let triangles=0;
 function tri(m,a,b,c,dir){
  const u=D(b,a),v=D(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((z,x,i)=>z+x*dir[i],0)<0)[b,c]=[c,b];
  if(!batches.has(m))batches.set(m,{p:[],uv:[]});const batch=batches.get(m);
  for(const p of [a,b,c]){batch.p.push(...p);batch.uv.push(p[0]*.5,(p[1]+p[2])*.5);}
  triangles++;
 }
 const q=(m,a,b,c,d,dir)=>{tri(m,a,b,c,dir);tri(m,a,c,d,dir);};
 for(const p of all){
  const front=p.power?-.18:.16,thick=.145,pt=(a,z,down=0)=>[a[0],a[1]+(z===p.z2?front:0)-down,z];
  for(let i=1;i<p.section.length;i++){
   const a=p.section[i-1],b=p.section[i],L=pt(a,p.z1),R=pt(b,p.z1),A=pt(a,p.z2),B=pt(b,p.z2);
   q(p.power?'steel':'paint',L,R,B,A,[0,1,0]);
   q('dark',pt(a,p.z1,thick),pt(b,p.z1,thick),pt(b,p.z2,thick),pt(a,p.z2,thick),[0,-1,0]);
   for(const [z,s] of [[p.z1,-1],[p.z2,1]])q('steel',pt(a,z),pt(b,z),pt(b,z,thick),pt(a,z,thick),[0,0,s]);
  }
  for(const [a,i] of [[p.section[0],-1],[p.section.at(-1),1]]){
   q('dark',pt(a,p.z1),pt(a,p.z2),pt(a,p.z2,thick),pt(a,p.z1,thick),[i,0,0]);
  }
  for(const [x,y,z] of p.feet){
   const i=p.section.findIndex(([v])=>v>=x),[a,b]=p.section.slice(i-1,i+1),f=(x-a[0])/(b[0]-a[0]);
   const h=a[1]+(b[1]-a[1])*f+front*(z-p.z1)/(p.z2-p.z1)-thick*.68;
   box(x,y+.075,z,.22,.15,.22,'dark');
   beam([x,y+.03,z],[x,h,z],.103,'steel');
   const n=x>p.p.x?-1:1;
   beam([x,h-.51,z],[x+n*.41,h+.08,z],.058,'dark');
  }
 }
 for(const [k,d] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.computeVertexNormals();
  const o=mesh(g,mats[k],0,0,0);o.receiveShadow=true;o.name='M14 / abris techniques extérieurs';parts.push(o);
 }
 return {stats:{canopies:all.length,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
