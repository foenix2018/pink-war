// Service-side weather returns, each on one solid wall segment. Never bridge
// the central doors, and keep the memorial and the actual archive windows.
export function planM16CourtyardEaves(walls,rooms){
 return walls.flatMap(w=>{
  const archive=w.id.startsWith('archives-n1'),medical=w.id.startsWith('medical-e1');
  if(!archive&&!medical)return [];
  const room=rooms.find(r=>w.id.startsWith(r.id+'-')),span=(archive?w.w:w.d)-.48;
  const structuralTop=room.height+room.h;
  if(span<3)return [];
  return [{w,room,span,archive,base:structuralTop-(archive?1.09:1.55),reach:archive?1.13:.94,
   template:archive?[[0,0],[.09,.61],[.29,1],[.52,.88],[.77,.68],[.91,.54],[1,0]]
    :[[0,0],[.08,.44],[.21,.91],[.41,.84],[.58,.53],[.78,1],[1,0]]}];
 });
}
export function attachM16CourtyardEaves(T,walls,rooms,{mats,mesh,beam}){
 const all=planM16CourtyardEaves(walls,rooms),batches=new Map(),parts=[],D=(a,b)=>a.map((v,i)=>v-b[i]);let triangles=0;
 function tri(m,a,b,c,dir){
  const u=D(b,a),v=D(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((z,x,i)=>z+x*dir[i],0)<0)[b,c]=[c,b];
  if(!batches.has(m))batches.set(m,{p:[],uv:[]});const batch=batches.get(m);
  for(const p of [a,b,c]){batch.p.push(...p);batch.uv.push((Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0])*.48,p[1]*.48);}
  triangles++;
 }
 const q=(m,a,b,c,d,dir)=>{tri(m,a,b,c,dir);tri(m,a,c,d,dir);};
 for(const p of all){
  const {w}=p,out=p.archive?[0,0,1]:[1,0,0];
  const pt=([u,s],y,n)=>{const d=.25+s*p.reach*n,l=(u-.5)*p.span;
   return [w.x+(p.archive?l:d),p.base+y,w.z+(p.archive?d:l)];};
  const ceiling=p.archive?[[0,1],[.48,1.08],[1,.69]]:[[0,.96],[.44,1],[.73,.79],[1,.58]];
  const skin=p.archive?'concrete':'steel',t=.16;
  for(let i=1;i<p.template.length;i++){
   const L=p.template[i-1],R=p.template[i];
   for(let j=1;j<ceiling.length;j++){
    const [a,y]=ceiling[j-1],[b,h]=ceiling[j];
    q(skin,pt(L,y,a),pt(R,y,a),pt(R,h,b),pt(L,h,b),[0,1,0]);
    q('dark',pt(L,y-t,a),pt(R,y-t,a),pt(R,h-t,b),pt(L,h-t,b),[0,-1,0]);
   }
   const [n,h]=ceiling.at(-1),v=p.archive?'steel':'paint';
   q(v,pt(L,h,n),pt(R,h,n),pt(R,h-t,n),pt(L,h-t,n),out);
  }
  for(const [u,s] of [[.23,.84],[.79,.65]]){
   const a=[u,s];
   beam(pt(a,.18,0),pt(a,.60,.82),.076,'steel');
  }
 }
 for(const [k,d] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.computeVertexNormals();
  const o=mesh(g,mats[k],0,0,0);o.receiveShadow=true;o.name='M16 / corniches des cours de service';parts.push(o);
 }
 return {stats:{eaves:all.length,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
