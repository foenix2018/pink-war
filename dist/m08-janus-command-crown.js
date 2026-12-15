const outline=[[-.88,-1],[.73,-1],[1,-.58],[1,.49],[.68,1],[-.65,1],[-1,.51],[-1,-.62]];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const sep=(a,b)=>a.map((v,i)=>v-b[i]);
export function planM08CommandCrown(b){
 const x=(b.x1+b.x2)*.5,z=b.z2-3.45;
 const sections=[[.04,8.65,3.8,0,-.8],[.66,9.0,4.35,0,-.21],[1.27,9.32,4.66,0,-.11],
   [5.06,12.76,6.43,.34,.48],[5.75,13.18,6.82,.31,.52],[6.36,12.86,6.29,.21,.33],[6.65,11.38,4.81,.06,.02]].map(([h,W,D,u,v])=>
   outline.map(([i,j])=>[x+W*i+u,b.h+h,z+D*j+v]));
 return {sections,x,z};
}
export function attachM08CommandCrown(T,root,b,M,{low=false,glass=null}={}){
 const {sections:S,x,z}=planM08CommandCrown(b),layers=new Map(),parts=[];
 function tri(k,a,b,c){if(!layers.has(k))layers.set(k,[]);layers.get(k).push(...a,...b,...c);}
 function q(k,a,b,c,d){tri(k,a,b,c);tri(k,a,c,d);}
 let panes=0;
 for(let h=1;h<S.length;h++)for(let i=0;i<8;i++){
  const j=(i+1)%8,a=S[h-1][i],b=S[h-1][j],c=S[h][j],d=S[h][i];
  if(h!==3||i===0||i===1||i===7){q(h===1?'graphite':h===5?'steel':'panel',a,d,c,b);continue;}
  const loc=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v);
  const D=sep(b,a),l=Math.hypot(D[0],D[2]),n=[D[2]/l,0,-D[0]/l];
  const p=(u,v,s=0)=>loc(u,v).map((w,k)=>w+n[k]*s);
  const cols=l>10?5:l>4?2:1;
  for(let k=0;k<cols;k++){
   const L=k/cols,U=(k+1)/cols,S=L+.065/cols,E=U-.065/cols;
   const A=p(S,.14),B=p(E,.14),C=p(E,.91),D=p(S,.91);
   const Ai=p(S,.14,-.27),Bi=p(E,.14,-.27),Ci=p(E,.91,-.27),Di=p(S,.91,-.27);
   q('graphite',p(L,0),p(L,.14),p(U,.14),p(U,0));
   q('steel',p(L,.91),p(L,1),p(U,1),p(U,.91));
   q('steel',p(L,.14),p(L,.91),D,A);q('steel',B,C,p(U,.91),p(U,.14));
   q('panel',A,Ai,Di,D);q('panel',B,C,Ci,Bi);
   q('steel',A,B,Bi,Ai);q('dark',D,Di,Ci,C);
   q('controlGlass',Ai,Di,Ci,Bi);
   // The warm control equipment is inset behind the sash and not part of glass.
   const mid=S+.28*(E-S),end=E-.16*(E-S);
   q(k%2?'ledMagenta':'ledRed',p(mid,.30,-.69),p(mid,.43,-.69),p(end,.43,-.69),p(end,.30,-.69));
   q('graphite',p(S,.18,-.71),p(S,.29,-.71),p(E,.29,-.71),p(E,.18,-.71));
   panes++;
  }
 }
 const rim=S.at(-1),center=[x,rim[0][1]-.02,z];
 for(let i=0;i<8;i++)tri('panel',center,rim[(i+1)%8],rim[i]);
 const material=glass??new T.MeshPhysicalMaterial({color:0xb76c7d,roughness:.27,metalness:.055,transparent:true,opacity:.37,depthWrite:false,forceSinglePass:true,side:T.DoubleSide});
 let triangles=0;
 for(const [k,p] of layers){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.33,p[i+1]*.40]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,k==='controlGlass'?material:M[k]);
  o.name='N08 / couronne de commandement JANUS / '+k;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);triangles+=p.length/9;
 }
 return {panes,triangles,batches:parts.length};
}
