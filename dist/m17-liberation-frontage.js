const patches=[
 {id:'angle ouest',x:-176,z:86,w:13.6,d:12.0,levels:4.7,face:'brick',skew:1},
 {id:'maison des ateliers',x:-116,z:88,w:12.4,d:11.2,levels:3.85,face:'iron',skew:-1},
 {id:'toit de la place',x:-99,z:1,w:13.0,d:10.1,levels:3.3,face:'brick',skew:1},
];
const outline=[[-1,-.60],[-.64,-1],[.62,-1],[1,-.53],[1,.52],[.63,1],[-.63,1],[-1,.59]];
export function m17FrontagePlan(groundAt){
 return patches.map(p=>{
  const h=groundAt(p.x,p.z)-.23, W=p.w*.5,D=p.d*.5;
  const foundation=outline.map(([x,z])=>[p.x+x*W,h,p.z+z*D]);
  const heights=[.02,3.55,7.15,10.76,14.23,17.1].slice(0,Math.ceil(p.levels)+1);
  const stack=heights.map((y,i)=>foundation.map(([x,_,z],j)=>{
   const shrink=i>3?1-(i-3)*.06:1,lean=i*.078*p.skew;
   return [p.x+(x-p.x)*shrink+lean,h+y+(i===heights.length-1?.89*Math.sin(j*2.7+p.skew):0),p.z+(z-p.z)*shrink+i*.106];
  }));
  return {...p,h,W,D,foundation,stack};
 });
}
export function frontageCollisions(groundAt){
 return m17FrontagePlan(groundAt).flatMap(p=>[
  {id:p.id+'-ground',kind:'mur de Vesper',x:p.x,z:p.z,y:p.h,hx:p.W-.58,hz:p.D*.64,height:3.55,navPad:.07},
  ...[-1,1].map(s=>({id:p.id+'-return-'+s,kind:'mur de Vesper',x:p.x,z:p.z+s*p.D*.80,y:p.h,hx:p.W*.67,hz:p.D*.20,height:3.55,navPad:.07})),
 ]);
}
export function attachM17LiberationFrontage(T,root,mats,{groundAt,compact=false}){
 const P=m17FrontagePlan(groundAt),b=new Map(),parts=[],owned=[];
 const tri=(k,...p)=>{if(!b.has(k))b.set(k,[]);b.get(k).push(...p.flat());};
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d);};
 const mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 let bays=0;
 for(const p of P){
  const S=p.stack;
  for(let n=1;n<S.length;n++)for(let j=0;j<outline.length;j++){
   const k=(j+1)%outline.length,a=S[n-1][j],b=S[n-1][k],c=S[n][k],d=S[n][j];
   if(n===1){quad('base',a,d,c,b);continue;}
   const q=(u,v)=>mid(mid(a,b,u),mid(d,c,u),v),L=Math.hypot(a[0]-b[0],a[2]-b[2]),nX=(b[2]-a[2])/L,nZ=-(b[0]-a[0])/L;
   const at=(u,v,depth=0)=>{const a=q(u,v);return[a[0]+nX*depth,a[1],a[2]+nZ*depth];};
   const cells=L>5?3:2;
   for(let i=0;i<cells;i++){
    const l=i/cells,r=(i+1)/cells,U=l+.17/cells,V=r-.13/cells;
    const token=(n+j+i)%5===0?'soot':p.face;
    quad(token,at(l,0),at(l,.25),at(r,.25),at(r,0));
    // At upper floors there are actual missing panels and broken lintels.
    const broken=n===S.length-1&&(i+j+p.skew)%3===0;
    if(!broken)quad(token,at(l,.83),at(l,1),at(r,1),at(r,.83));
    else tri('base',at(l,.83),at(l,.99),at(r,.83));
    quad(token,at(l,.25),at(l,.83),at(U,.83),at(U,.25));
    quad(token,at(V,.25),at(V,.83),at(r,.83),at(r,.25));
    const a=at(U,.25),b=at(V,.25),c=at(V,.83),d=at(U,.83);
    const e=at(U,.25,-.30),f=at(V,.25,-.30),g=at(V,.83,-.30),h=at(U,.83,-.30);
    quad('base',a,e,h,d);quad('base',b,c,g,f);
    quad('soot',a,b,f,e);if(!broken)quad('soot',d,h,g,c);
    if(!broken&&(i+j+n)%2===0)quad((n+i)%5===0?'warm':'glass',e,h,g,f);
    else if(!broken)tri('soot',e,h,f);
    bays++;
   }
  }
  for(const [i,R] of S.entries()){
   if(i<1)continue;
   const center=[p.x,p.h+(R[0][1]+R[4][1])*.5-p.h,p.z];
   for(let j=0;j<R.length;j++){
    if(i===S.length-1&&(j+p.skew)%3===0)continue;
    tri('roof',center,R[(j+1)%R.length],R[j]);
   }
  }
  // Two hanging canvas panels are attached to steel bar across the surviving
  // masonry, with natural sag and no printed direction or fake objectives.
  const R=S[2],a=R[5],c=R[6],n=compact?5:9;
  for(let i=0;i<n;i++){
   const p=(u,v)=>{
    const t=.28+u*.44,k=mid(a,c,t);
    return[k[0]+.13*v*Math.sin(u*6),k[1]-(.22+3.0*v+.20*Math.sin(u*Math.PI)*v),k[2]+.09+v*.19*Math.sin(u*5+v*1.7)];
   };
   const u=i/n,v=(i+1)/n;quad('cloth',p(u,0),p(v,0),p(v,1),p(u,1));
  }
 }
 const mat=p=>{const m=new T.MeshStandardMaterial({roughness:.88,metalness:.05,side:T.DoubleSide,...p});owned.push(m);return m;};
 const M={base:mat({color:0x8c8275,emissive:0x463c35,emissiveIntensity:.15}),brick:mat({color:0xa09183,emissive:0x4c3b39,emissiveIntensity:.23}),
  iron:mat({color:0x666677,emissive:0x3f333d,emissiveIntensity:.18}),soot:mat({color:0x363139,emissive:0x3b2425,emissiveIntensity:.15}),
  roof:mat({color:0x656271}),glass:mat({color:0x554958,transparent:true,opacity:.48,depthWrite:false,forceSinglePass:true}),
  warm:mats.warm,cloth:mat({color:0x9a2859,emissive:0x6a183c,emissiveIntensity:.34})};
 let triangles=0;
 for(const [key,p] of b){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.34,p[i+1]*.43]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,M[key]);o.name='N17 / immeubles balafrés / '+key;
  o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);parts.push(o);triangles+=p.length/9;
 }
 return {stats:{buildings:P.length,bays,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
