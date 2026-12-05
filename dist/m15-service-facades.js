const target=new Set(['data','destruct']);
export const isM15ServiceFacade=p=>target.has(p.room);

// The transfer and disposal wings have different exposed pressed-steel
// profiles. At f=0 or 1 these sheets turn back into their own wall bay,
// keeping the adjacent's wall, door clearance and gallery untouched.
export function planM15ServiceFacade(p){
 if(!isM15ServiceFacade(p))return null;
 const shape=p.room==='data'?
  {x:[[0,0],[.12,.73],[.32,1],[.69,.92],[.87,.63],[1,0]],
   lower:[[.21,0],[.44,.46],[.72,1.0],[.89,.83],[1.50,.25],[1.67,0]],
   upper:[[p.h-1.42,0],[p.h-1.30,.65],[p.h-.68,.83],[p.h-.52,0]]}:
  {x:[[0,0],[.10,.88],[.46,1],[.72,.79],[.89,.43],[1,0]],
   lower:[[.22,0],[.45,.78],[.83,.77],[1.19,.39],[1.56,0]],
   upper:[[p.h-1.64,0],[p.h-1.49,.27],[p.h-.95,1],[p.h-.56,.56],[p.h-.45,0]]};
 return {p,...shape,maxDepth:p.room==='data'?.69:.58};
}
export function attachM15ServiceFacades(T,plans,{mats,mesh}){
 const all=plans.map(planM15ServiceFacade).filter(Boolean),batches=new Map(),parts=[],D=(a,b)=>a.map((v,i)=>v-b[i]);let triangles=0;
 function tri(m,a,b,c,dir){
  const u=D(b,a),v=D(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((z,x,i)=>z+x*dir[i],0)<0)[b,c]=[c,b];
  if(!batches.has(m))batches.set(m,{p:[],uv:[]});const batch=batches.get(m);
  for(const p of [a,b,c]){batch.p.push(...p);batch.uv.push((Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0])*.42,p[1]*.42);}
  triangles++;
 }
 for(const s of all){
  const {p}=s,dir=p.along?[0,0,p.side]:[p.side,0,0];
  const pt=([x,f],[y,h],scale)=>{
   const u=p.u+(x-.5)*p.span,depth=p.thick/2-.022+s.maxDepth*f*h*scale;
   return [p.x+(p.along?u:p.side*depth),p.y+y,p.z+(p.along?p.side*depth:u)];
  };
  for(const [section,scale] of [[s.lower,1],[s.upper,.77]]){
   for(let j=1;j<section.length;j++){
    const A=section[j-1],B=section[j];
    for(let i=1;i<s.x.length;i++){
     const a=s.x[i-1],b=s.x[i];
     const m=j===1?'dark':j===section.length-1?'steel':p.room==='data'?'paint':'polymer';
     tri(m,pt(a,A,scale),pt(b,A,scale),pt(b,B,scale),dir);
     tri(m,pt(a,A,scale),pt(b,B,scale),pt(a,B,scale),dir);
    }
   }
  }
 }
 for(const [k,d] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.computeVertexNormals();
  const o=mesh(g,mats[k],0,0,0);o.receiveShadow=true;o.name='M15 / parois profilées des ailes de données';parts.push(o);
 }
 return {stats:{bays:all.length,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
