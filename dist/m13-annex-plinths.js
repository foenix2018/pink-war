// Four independent foundations: each carries its unchanged deck, ramp mouth
// and fascia hardware. Width tapers only below the upper bracket collar.
const profiles={
 security:[[.86,.75,-.10,.07,.29],[.69,.67,-.08,.04,.22],[.81,.80,-.04,.02,.17]],
 research:[[.68,.78,.12,-.06,.22],[.73,.91,.11,-.04,.18],[.89,.88,.06,-.02,.16]],
 'stase-west':[[.93,.62,-.02,.13,.26],[.71,.69,-.02,.09,.19],[.94,.83,0,.06,.22]],
 'reactor-north':[[.76,.86,.09,.01,.23],[.88,.73,-.04,.0,.20],[.79,.92,-.03,.01,.14]]
};
export function planM13AnnexPlinths(annexes){
 return annexes.flatMap(a=>{
  const src=profiles[a.id];if(!src)return [];
  const top=a.height-.61,collar=a.height-6.92,bottom=-24,gap=collar-bottom;
  const levels=src.map(([sx,sz,dx,dz,cut],i)=>({y:bottom+gap*[0,.34,.72][i],sx,sz,dx,dz,cut}));
  levels.push({y:collar,sx:.966,sz:.998,dx:0,dz:0,cut:.13},{y:a.height-2.40,sx:.978,sz:.998,dx:0,dz:0,cut:.115},{y:top,sx:.982,sz:.993,dx:0,dz:0,cut:.085});
  const rings=levels.map(l=>{
   const dx=a.w/2*l.sx,dz=a.d/2*l.sz,x=a.x+a.w/2*l.dx,z=a.z+a.d/2*l.dz,t=dx*l.cut,v=dz*l.cut;
   return [[-dx+t,-dz],[dx-t,-dz],[dx,-dz+v],[dx,dz-v],[dx-t,dz],[-dx+t,dz],[-dx,dz-v],[-dx,-dz+v]].map(([u,w])=>[x+u,l.y,z+w]);
  });
  return [{id:a.id,a,rings,levels}];
 });
}
export function attachM13AnnexPlinths(T,annexes,{mats,mesh}){
 const all=planM13AnnexPlinths(annexes),batches=new Map(),parts=[],D=(a,b)=>a.map((v,i)=>v-b[i]);let triangles=0;
 function tri(m,a,b,c,dir){
  const u=D(b,a),v=D(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(n.reduce((z,x,i)=>z+x*dir[i],0)<0)[b,c]=[c,b];
  if(!batches.has(m))batches.set(m,{p:[],uv:[]});const batch=batches.get(m);
  for(const p of [a,b,c]){batch.p.push(...p);batch.uv.push((Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0])*.32,p[1]*.32);}
  triangles++;
 }
 for(const item of all){
  const {rings,a}=item;
  for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++){
   const k=(j+1)%8,p=rings[i-1][j],q=rings[i-1][k],r=rings[i][k],s=rings[i][j];
   const out=[(r[0]+s[0])/2-a.x,0,(r[2]+s[2])/2-a.z];
   const m=i===4&&(j+a.id.length)%2===0?'steel':(j%2&&i<4)?'dark':'concrete';
   tri(m,p,q,r,out);tri(m,p,r,s,out);
  }
  for(const [ring,d] of [[rings[0],-1],[rings.at(-1),1]]){
   for(let i=1;i<ring.length-1;i++)tri('concrete',ring[0],ring[i],ring[i+1],[0,d,0]);
  }
 }
 for(const [k,d] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.computeVertexNormals();
  const o=mesh(g,mats[k],0,0,0);o.receiveShadow=true;o.name='M13 / socles porteurs des annexes';parts.push(o);
 }
 return {stats:{annexes:all.length,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
