// Two street-facing heads, not extra doors. Each is seated in the
// unglazed spandrel between the real openings and the existing cap.
export function planM11ServiceFacets(buildings){
 const helix=buildings.find(b=>b[0]===-104&&b[1]===53),
  dam=buildings.find(b=>b[0]===50&&b[1]===-50);
 return [
  helix&&{id:'sortie',site:helix,anchor:[helix[0]+helix[3]/2-.034,helix[1]],axis:[0,-1],out:[1,0],
   regions:[[-11.30,11.30]],bottom:helix[2]+5.29,top:helix[2]+6.43,reach:1.04,
   sections:[[0,0],[.10,.66],[.26,1],[.55,.86],[.77,.91],[.91,.54],[1,0]],
   folds:[[0,0],[.91,.24],[1,.54],[.58,.81],[0,1]],finish:'concrete'},
  dam&&{id:'barrage',site:dam,anchor:[dam[0],dam[1]+dam[4]/2-.034],axis:[1,0],out:[0,1],
   regions:[[-4.15,-1.65],[1.65,4.15]],bottom:dam[2]+2.53,top:dam[2]+3.86,reach:.74,
   sections:[[0,0],[.13,.73],[.31,1],[.69,.99],[.83,.72],[1,0]],
   folds:[[0,0],[.68,.22],[.46,.45],[1,.73],[0,1]],finish:'paint'}
 ].filter(Boolean);
}
export function attachM11ServiceFacets(T,kit,buildings){
 const plans=planM11ServiceFacets(buildings),batches=new Map();
 let triangles=0;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 function tri(m,a,b,c,out){
  const u=sub(b,a),v=sub(c,a),n=u[1]*v[2]-u[2]*v[1],z=u[0]*v[1]-u[1]*v[0],d=n*out[0]+z*out[1];
  if(Math.abs(d)<1e-8)return;if(d<0)[b,c]=[c,b];
  if(!batches.has(m))batches.set(m,{p:[],uv:[]});const batch=batches.get(m);
  for(const p of [a,b,c]){batch.p.push(...p);batch.uv.push((out[0]?p[2]:p[0])*.43,p[1]*.43);}triangles++;
 }
 for(const p of plans)for(const [a,e] of p.regions){
  const pt=([f,g],[s,y])=>{
   const u=a+(e-a)*f,v=p.reach*g*s;
   return [p.anchor[0]+p.axis[0]*u+p.out[0]*v,p.bottom+(p.top-p.bottom)*y,p.anchor[1]+p.axis[1]*u+p.out[1]*v];
  };
  for(let i=1;i<p.sections.length;i++)for(let j=1;j<p.folds.length;j++){
   const L=p.sections[i-1],R=p.sections[i],A=p.folds[j-1],B=p.folds[j];const aa=pt(L,A),bb=pt(R,A),cc=pt(R,B),dd=pt(L,B);
   const m=j===2?'edge':j===p.folds.length-1?'steel':p.finish;
   tri(m,aa,bb,cc,p.out);tri(m,aa,cc,dd,p.out);
  }
 }
 for(const [m,d] of batches){
  kit.sector('Façades de sortie et de crête');
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));
  g.computeVertexNormals();kit.add(g,m);
 }
 return {facades:plans.length,triangles};
}
