// Fixed AEGIS acoustic vault. Polygonal frames tie into the lateral returns
// of the sealed roof. The original slab remains the authoritative collider.
export const RANGE_VAULT_SECTION=Object.freeze([
 [-13.48,3.10,3.87],[-12.68,3.33,4.02],[-11.47,3.84,4.44],
 [-9.36,4.43,4.73],[-6.84,4.59,4.84],[-3.14,4.71,4.92],
 [0,4.75,4.94],[3.14,4.71,4.92],[6.84,4.59,4.84],[9.36,4.43,4.73],
 [11.47,3.84,4.44],[12.68,3.33,4.02],[13.48,3.10,3.87]
].map(Object.freeze));
export const RANGE_VAULT_STATIONS=Object.freeze(Array.from({length:12},(_,i)=>31-8*i));
export function attachRangeVault(T,root,mats){
 const sectors=new Map();
 function emit(z,key,...p){
  const k=Math.floor((z+65)/32)+':'+key;
  if(!sectors.has(k))sectors.set(k,{key,p:[]}); sectors.get(k).p.push(...p.flat());
 }
 const quad=(z,key,a,b,c,d)=>{emit(z,key,a,b,c);emit(z,key,a,c,d);};
 const s=RANGE_VAULT_SECTION;
 for (const z of RANGE_VAULT_STATIONS){
  const p=([x,lo,hi],edge,side)=>[x,edge==='lo'?lo:hi,z+side*(.21+Math.abs(x)*.013)];
  for(let i=1;i<s.length;i++){
   const a=s[i-1],b=s[i],A=p(a,'lo',1),B=p(b,'lo',1),C=p(b,'hi',1),D=p(a,'hi',1);
   quad(z,'metal',A,B,C,D);
   quad(z,'metal',p(b,'lo',-1),p(a,'lo',-1),p(a,'hi',-1),p(b,'hi',-1));
   quad(z,'trim',p(a,'lo',-1),p(b,'lo',-1),B,A);
   // Black channel beneath the crown runs into the bright side chamfers.
   if(i===3||i===10){
    const L=[a[0],a[1]-.018,z+.048],R=[b[0],b[1]-.018,z+.048];
    quad(z,'track',L,R,[R[0],R[1],z+.15],[L[0],L[1],z+.15]);
   }
  }
  for(const [x,lo,hi] of [s[0],s.at(-1)]){
   const f=.21+Math.abs(x)*.013;
   const a=[x,lo,z-f],b=[x,lo,z+f],c=[x,hi,z+f],d=[x,hi,z-f];
   if(x<0)quad(z,'trim',a,b,c,d);else quad(z,'trim',b,a,d,c);
  }
 }
 // Continuous perforated acoustic side lining slopes into the existing walls.
 // Slots are geometric material breaks; roof and acoustic closure stay intact.
 const accents=[[-13.43,3.85],[-12.98,4.02],[-12.25,4.48],[-11.2,4.94]];
 for(const z of RANGE_VAULT_STATIONS.slice(0,-1))for(const side of [-1,1]){
  const lo=z-7.45,hi=z-.55;
  for(let i=1;i<accents.length;i++){
   const [x,y]=accents[i-1],[u,v]=accents[i],A=[side*x,y,lo],B=[side*u,v,lo],C=[side*u,v,hi],D=[side*x,y,hi];
   if(side<0)quad(z,i===2?'padding':'wall',D,C,B,A);else quad(z,i===2?'padding':'wall',A,B,C,D);
  }
 }
 let triangles=0;
 for(const {key,p} of sectors.values()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2]*.23)*.46,p[i+1]*.58]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,key==='track'?mats.cyan:mats[key]);o.name='Stand / voûte acoustique et nervures';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);
  triangles+=p.length/9;
 }
 return {frames:RANGE_VAULT_STATIONS.length,batches:sectors.size,triangles,minClearance:3.1};
}
