import {Assembly} from './geo.js';

// The west arcade is founded on its original 40 m slab and seven columns.
// A longitudinal fold rises toward the public plaza with a low outer edge.
export const M10_ARCADE_PROFILE=Object.freeze({
 base:6.038,z1:14.18,z2:53.82,
 cross:[[-40.08,.04],[-39.47,.61],[-38.43,.93],[-37.04,.94],[-36.19,.55],[-35.78,.53],[-34.82,1.14],[-33.11,1.46],[-31.58,1.32],[-30.91,.54],[-30.82,0]],
 runs:[[14.18,.18],[16.12,.70],[18.22,1],[28.1,.94],[35.8,1.25],[43.9,1.14],[50.6,.93],[52.3,.52],[53.82,.15]]
});

export function addM10ColonnadeProfile(T,root,M){
 const plan=M10_ARCADE_PROFILE,buckets=new Map();let triangles=0;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 function tri(m,a,b,c,target){
  const u=sub(b,a),v=sub(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((z,x,i)=>z+x*target[i],0)<0)[b,c]=[c,b];
  if(!buckets.has(m))buckets.set(m,{p:[],uv:[]});const d=buckets.get(m);
  const ax=Math.abs(target[0])>.5?2:0,bx=Math.abs(target[1])>.5?2:1;
  for(const p of [a,b,c]){d.p.push(...p);d.uv.push(p[ax]/2.35,p[bx]/2.35);}triangles++;
 }
 const pt=([x,h],[z,f])=>[x,plan.base+h*f,z],plain=([x],[z])=>[x,plan.base,z];
 for(let j=1;j<plan.cross.length;j++){
  const a=plan.cross[j-1],b=plan.cross[j],m=j===5||j===6?'metal':'white';
  for(let i=1;i<plan.runs.length;i++){
   const k=plan.runs[i-1],l=plan.runs[i],P=pt(a,k),Q=pt(b,k),R=pt(b,l),S=pt(a,l);
   tri(m,P,Q,R,[0,1,0]);tri(m,P,R,S,[0,1,0]);
  }
  for(const [k,s] of [[plan.runs[0],-1],[plan.runs.at(-1),1]]){
   const P=plain(a,k),Q=plain(b,k),R=pt(b,k),S=pt(a,k);
   tri('metal',P,Q,R,[0,0,s]);tri('metal',P,R,S,[0,0,s]);
  }
 }
 // The outer folded drip edge closes the terrace-facing side of the slab.
 const a=plan.cross[0];
 for(let i=1;i<plan.runs.length;i++){
  const k=plan.runs[i-1],l=plan.runs[i];
  tri('metal',plain(a,k),plain(a,l),pt(a,l),[-1,0,0]);tri('metal',plain(a,k),pt(a,l),pt(a,k),[-1,0,0]);
 }
 const group=new T.Group();group.name='HELIX / pli de la colonnade ouest';root.add(group);
 const kit=new Assembly();
 for(const [m,d] of buckets){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));
  g.computeVertexNormals();kit.add(g,M[m],undefined,false);g.dispose();
 }
 kit.build(group,{name:group.name});for(const item of kit.items)item.geometry.dispose();
 kit.items.length=0;group.children.forEach(o=>{o.receiveShadow=true;});
 return {stats:()=>({triangles,batches:group.children.length}),dispose:()=>{group.traverse(o=>o.geometry?.dispose());group.removeFromParent();}};
}
