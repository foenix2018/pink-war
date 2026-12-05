const styles={
 'sector-1':{skin:'steel',trim:'dark',profile:[[-1,0],[-.83,.24],[-.51,1.31],[-.07,1.14],[.13,.62],[.62,1.48],[.89,.43],[1,0]]},
 'sector-2':{skin:'paint',trim:'steel',profile:[[-1,0],[-.79,.44],[-.48,.93],[-.12,1.18],[.24,1.16],[.58,.89],[.85,.45],[1,0]]},
 'sector-7':{skin:'concrete',trim:'dark',profile:[[-1,0],[-.76,.70],[-.43,1.28],[-.20,.60],[.21,.66],[.62,1.16],[.8,.76],[1,0]]}
};

// Authored shelters already have collision-backed ceilings. These three
// neighborhoods give their own contours to the actual small buildings,
// without widening any street-level obstacle or copying the distant roofs.
export function planM17NeighborhoodShelters(spaces){
 return spaces.shelters.flatMap(p=>{
  const style=styles[p.room];
  if(!style)return [];
  const slab=spaces.walls.find(w=>w.id===p.id+'-ceiling');
  if(!slab)return [];
  const east=Math.abs(p.door.x-p.x)>.01,base=slab.y+slab.h-.014,zSpan=(east?slab.d:slab.w)*.48,d=(east?slab.w:slab.d)*.478;
  return [{p,slab,style,east,base,d,section:style.profile.map(([u,h])=>[u*zSpan,base+h])}];
 });
}
export function attachM17NeighborhoodShelters(T,spaces,{mats,mesh}){
 const all=planM17NeighborhoodShelters(spaces),parts=[],batches=new Map(),D=(a,b)=>a.map((v,i)=>v-b[i]);let triangles=0;
 function tri(m,a,b,c,dir){
  const u=D(b,a),v=D(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((z,x,i)=>z+x*dir[i],0)<0)[b,c]=[c,b];
  if(!batches.has(m))batches.set(m,{p:[],uv:[]});const batch=batches.get(m);
  for(const p of [a,b,c]){batch.p.push(...p);batch.uv.push((Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0])*.48,(p[1]+(n[1]>.8?p[2]:0))*.48);}
  triangles++;
 }
 const q=(m,a,b,c,d,dir)=>{tri(m,a,b,c,dir);tri(m,a,c,d,dir);};
 for(const p of all){
  const pt=([x,y],v)=>p.east?[p.p.x+v,y,p.p.z-x]:[p.p.x+x,y,p.p.z+v];
  for(let i=1;i<p.section.length;i++){
   const a=p.section[i-1],b=p.section[i];
   q(i===1?'steel':p.style.skin,pt(a,-p.d),pt(b,-p.d),pt(b,p.d),pt(a,p.d),[0,1,0]);
   for(const s of [-1,1]){
    const v=s*p.d,dir=p.east?[s,0,0]:[0,0,s],A=pt([a[0],p.base],v),B=pt([b[0],p.base],v),C=pt(b,v),E=pt(a,v);
    q(p.style.trim,A,B,C,E,dir);
   }
  }
 }
 for(const [k,d] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.computeVertexNormals();
  const o=mesh(g,mats[k],0,0,0);o.receiveShadow=true;o.name='M17 / abris de quartier';parts.push(o);
 }
 return {stats:{shelters:all.length,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
