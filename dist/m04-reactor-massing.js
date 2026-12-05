// Fictional exterior shell for the JANUS scenery. No functional reactor
// internals; the existing interactive crown, anchors, and effects remain separate.
const sides=12,TAU=Math.PI*2;
const belts=[
 [.04,.91],[.41,.99],[1.04,.98],[1.18,.92],[3.62,.73],[3.92,.76],[4.67,.76],
 [4.83,.80],[5.22,.81],[5.60,.70],[7.81,.59],[8.18,.63],[8.46,.63],[8.71,.56]
];
export function planM04ReactorMassing(o){
 const cap=o.hx,point=(r,y,a)=>[o.x+r*Math.sin(a),y,o.z+r*Math.cos(a)];
 const rings=belts.map(([y,r])=>Array.from({length:sides},(_,i)=>point(cap*r,y,TAU*i/sides)));
 return {o,rings,point,frame:[[-.12,.93,6.52],[.04,.89,7.27],[.18,.82,8.73],[.36,.71,10.48],[.55,.65,12.58],[.72,.62,13.43]]};
}
export function attachM04ReactorMassing(T,o,{M,add,low=false}){
 const {rings,point}=planM04ReactorMassing(o),buffers=new Map();
 function tri(m,...p){if(!buffers.has(m))buffers.set(m,[]);buffers.get(m).push(...p.flat());}
 function quad(m,a,b,c,d){tri(m,a,b,c);tri(m,a,c,d);}
 const face=(r,y,i)=>point(r,y,TAU*(i%sides)/sides);
 for(let n=1;n<rings.length;n++){
  const A=rings[n-1],B=rings[n];
  for(let i=0;i<sides;i++){
   const j=(i+1)%sides,a=A[i],b=A[j],c=B[j],d=B[i];
   if(n!==9){
    const materials=[M.dark,M.plate,M.steel,M.dark,M.steel,M.plate,M.dark,M.plate,M.ledMagenta,M.dark,M.steel,M.dark,M.plate];
    quad(materials[n-1],a,b,c,d);continue;
   }
   // Glowing seams do not replace the steel: infill is backset behind the lip.
   const at=(u,v)=>a.map((p,k)=>(p+(b[k]-p)*u)*(1-v)+(d[k]+(c[k]-d[k])*u)*v);
   const p=(u,v)=>{const a=at(u,v);return[a[0]+(o.x-a[0])*.012,a[1],a[2]+(o.z-a[2])*.012];};
   quad(M.black,a,at(.11,0),at(.11,1),d);quad(M.black,at(.89,0),b,c,at(.89,1));
   quad(i%3===0?M.ledCyan:M.ledMagenta,p(.11,0),p(.89,0),p(.89,1),p(.11,1));
  }
 }
 // Angular exoskeleton carries the polygonal crown. The base feet keep
 // their entire bulk inside the old 12 m reactor footprint. The core is
 // left open above the crown, so the existing rift column shows through.
 for(let i=0;i<6;i++){
  const ang=TAU*(i+.33)/6,delta=low?.092:.10;
  const profile=[[0,.96,1],[.55,.97,1],[3.65,.83,.88],[4.71,.80,.70],[8.5,.70,.74],[10.15,.66,.63],[12.68+(i%3)*.35,.61,.48],[13.17+(i%3)*.35,.54,.27]];
  const r=profile.map(([y,r,w])=>[
   point(r*o.hx,y,ang-delta*w),point(r*o.hx,y,ang+delta*w),point((r-.071)*o.hx,y,ang+delta*w),point((r-.071)*o.hx,y,ang-delta*w)
  ]);
  for(let n=1;n<r.length;n++){
   for(let j=0;j<4;j++){const k=(j+1)%4;quad(j===0?M.steel:M.dark,r[n-1][j],r[n-1][k],r[n][k],r[n][j]);}
  }
  quad(M.plate,...r.at(-1).slice().reverse());
 }
 for(let i=0;i<sides;i++)quad(M.plate,face(o.hx*.56,8.71,i),face(o.hx*.56,8.71,i+1),face(o.hx*.42,8.72,i+1),face(o.hx*.42,8.72,i));
 let triangles=0;
 for(const [m,p] of buffers){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.5,p[i+1]*.6]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const h=new T.Mesh(g,m);h.name='M04 / coque du Réacteur Vesper-Est';h.receiveShadow=true;add(h);triangles+=p.length/9;
 }
 return {risers:6,belts:belts.length,triangles,batches:buffers.size};
}
