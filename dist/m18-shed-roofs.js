import {HELIX_MACHINE_SHEDS} from './m18-helix-depth.js';

const profiles=[
 [[-1,0],[-.77,.48],[-.44,.73],[.11,.69],[.66,.35],[1,0]],
 [[-1,0],[-.73,.65],[-.24,.90],[.12,.33],[.63,1],[.85,.54],[1,0]],
 [[-1,0],[-.84,.39],[-.52,.40],[-.12,.98],[.34,1],[.73,.55],[1,0]],
 [[-1,0],[-.76,.66],[-.43,.88],[-.10,.88],[.17,.54],[.62,.27],[1,0]],
 [[-1,0],[-.78,.44],[-.43,1],[.20,1],[.48,.61],[.76,.33],[1,0]],
 [[-1,0],[-.62,.67],[-.33,.53],[.08,.97],[.40,.89],[.72,.44],[1,0]]
];
export function planM18ShedRoofs(){
 return HELIX_MACHINE_SHEDS.map((p,i)=>{
  const base=p.y-3.1+p.h*.8-.012,amp=Math.min(p.h*.23,3.2);
  return {p,base,z1:p.z-p.b*1.04,z2:p.z+p.b*1.04,skin:i%2?'steel':'concrete',finish:i%3===0?'paint':'dark',
   cross:profiles[i].map(([x,h])=>[p.x+x*p.a*1.04,base+h*amp])};
 });
}
export function attachM18ShedRoofs(T,{mats,mesh}){
 const all=planM18ShedRoofs(),parts=[],batches=new Map(),d=(a,b)=>a.map((v,i)=>v-b[i]);let triangles=0;
 function add(m,a,b,c,target){
  const u=d(b,a),v=d(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((z,x,i)=>z+x*target[i],0)<0)[b,c]=[c,b];
  if(!batches.has(m))batches.set(m,{p:[],uv:[]});const batch=batches.get(m);
  for(const p of [a,b,c]){batch.p.push(...p);batch.uv.push(p[0]*.37,(p[1]+(n[1]>.8?p[2]:0))*.37);}
  triangles++;
 }
 for(const p of all)for(let i=1;i<p.cross.length;i++){
  const [x,y]=p.cross[i-1],[X,Y]=p.cross[i],a=[x,y,p.z1],b=[X,Y,p.z1],c=[X,Y,p.z2],e=[x,y,p.z2];
  add(p.skin,a,b,c,[0,1,0]);add(p.skin,a,c,e,[0,1,0]);
  for(const [z,s] of [[p.z1,-1],[p.z2,1]]){
   const A=[x,p.base,z],B=[X,p.base,z],C=[X,Y,z],D=[x,y,z];
   add(p.finish,A,B,C,[0,0,s]);add(p.finish,A,C,D,[0,0,s]);
  }
 }
 for(const [m,val] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(val.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(val.uv,2));g.computeVertexNormals();
  const o=mesh(g,mats[m],0,0,0);o.receiveShadow=true;o.name='M18 / toitures des dépendances HELIX';parts.push(o);
 }
 return {stats:{sheds:all.length,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
