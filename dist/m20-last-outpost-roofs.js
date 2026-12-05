const styles={
 'sector-0':{skin:'aegis',trim:'dark',reach:.68,fold:[[-1,0],[-.81,.69],[-.52,1.27],[-.20,1.30],[.38,.88],[.69,.75],[1,0]]},
 'sector-6':{skin:'bunker',trim:'steel',reach:.49,fold:[[-1,0],[-.79,.58],[-.45,.94],[-.07,1.43],[.38,1.42],[.79,.81],[1,0]]}
};
// Two authored walk-in shelters. Their retained slabs support the covers.
// The short visor starts above the lintel and does not add posts or anything
// to the collision layer, especially not to the farewell or dawn sequence.
export function planM20LastOutposts(spaces){
 return spaces.shelters.flatMap(p=>{
  const style=styles[p.room];
  if(!style)return [];
  const slab=spaces.walls.find(w=>w.id===p.id+'-ceiling');
  if(!slab)return [];
  const east=Math.abs(p.door.x-p.x)>.01,base=slab.y+slab.h-.012,d=(east?slab.w:slab.d)*.48,span=(east?slab.d:slab.w)*.48;
  return [{p,slab,style,east,base,d,span,section:style.fold.map(([u,h])=>[u*span,base+h])}];
 });
}
export function attachM20LastOutpostRoofs(T,spaces,{mats,mesh}){
 const all=planM20LastOutposts(spaces),parts=[],batches=new Map(),d=(a,b)=>a.map((v,i)=>v-b[i]);let triangles=0;
 function add(m,a,b,c,target){
  const u=d(b,a),v=d(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((z,x,i)=>z+x*target[i],0)<0)[b,c]=[c,b];
  if(!batches.has(m))batches.set(m,{p:[],uv:[]});const batch=batches.get(m);
  for(const p of [a,b,c]){batch.p.push(...p);batch.uv.push((Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0])*.48,(p[1]+(n[1]>.8?p[2]:0))*.48);}
  triangles++;
 }
 const q=(m,a,b,c,e,t)=>{add(m,a,b,c,t);add(m,a,c,e,t);};
 for(const p of all){
  const pt=([x,y],v)=>p.east?[p.p.x+v,y,p.p.z-x]:[p.p.x+x,y,p.p.z+v];
  for(let i=1;i<p.section.length;i++){
   const a=p.section[i-1],b=p.section[i],a0=[a[0],p.base],b0=[b[0],p.base];
   q(p.style.skin,pt(a,-p.d),pt(b,-p.d),pt(b,p.d),pt(a,p.d),[0,1,0]);
   for(const s of [-1,1]){
    const v=s*p.d,dir=p.east?[s,0,0]:[0,0,s];
    q(p.style.trim,pt(a0,v),pt(b0,v),pt(b,v),pt(a,v),dir);
   }
  }
  const front=p.d,outer=p.d+p.style.reach,x=p.span*.74;
  const L=[-x,p.base+.17],R=[x,p.base+.17],A=[-x*.87,p.base+.05],B=[x*.87,p.base+.03],
   U=[-x*.87,p.base-.082],V=[x*.87,p.base-.082];
  q('steel',pt(L,front),pt(R,front),pt(B,outer),pt(A,outer),[0,1,0]);
  q(p.style.trim,pt(A,outer),pt(B,outer),pt(V,outer),pt(U,outer),p.east?[1,0,0]:[0,0,1]);
  q('dark',pt([-x,p.base-.059],front),pt(U,outer),pt(V,outer),pt([x,p.base-.059],front),[0,-1,0]);
  q(p.style.trim,pt(L,front),pt(A,outer),pt(U,outer),pt([-x,p.base-.059],front),p.east?[0,0,1]:[-1,0,0]);
  q(p.style.trim,pt(R,front),pt(B,outer),pt(V,outer),pt([x,p.base-.059],front),p.east?[0,0,-1]:[1,0,0]);
 }
 for(const [m,b] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.computeVertexNormals();
  const o=mesh(g,mats[m],0,0,0);o.receiveShadow=true;o.name='M20 / couverture des derniers postes';parts.push(o);
 }
 return {stats:{shelters:all.length,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
