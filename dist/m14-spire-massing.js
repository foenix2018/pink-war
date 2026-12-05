const TAU=Math.PI*2;
export const M14_SPIRE=Object.freeze({
 x:35,z:-83, levels:[
 [-30,13.4,11.8,0],[-10,15.2,12.5,.04],[18,10.48,9.42,.09],[33,12.33,10.46,.11],
 [56,9.60,8.35,.17],[69,10.45,11.18,.19],[78,13.76,13.01,.22],
 [98,8.35,8.14,.28],[114,9.96,9.01,.30],[126,12.72,10.40,.33],
 [143,7.86,7.40,.42],[157,10.40,9.68,.46],[162,8.70,8.21,.46]],
 decks:[[28,17,1.3,1.6],[73,22,1.8,2.1],[117,29,2.2,2.15],[151,41,2.55,2.4],[160,62,2.72,2.0]]
});
export function m14SpireVertex(y,rx,rz,a,twist){
 const fl=1+.09*Math.cos(4*a),t=a+twist;
 return[M14_SPIRE.x+rx*fl*Math.cos(t),y,M14_SPIRE.z+rz*fl*Math.sin(t)];
}
export function attachM14SpireMassing(T,root,mats,{compact=false}={}){
 const b=new Map(),parts=[],counts={flanks:0,decks:0,pinkFields:0};
 function tri(k,a,c,d){if(!b.has(k))b.set(k,[]);b.get(k).push(...a,...c,...d);}
 const quad=(k,a,c,d,e)=>{tri(k,a,c,d);tri(k,a,d,e);};
 const sections=M14_SPIRE.levels.map(([y,w,d,t])=>Array.from({length:16},(_,i)=>m14SpireVertex(y,w,d,i*TAU/16,t)));
 const mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 for(let i=1;i<sections.length;i++)for(let j=0;j<16;j++){
  const n=(j+1)%16,a=sections[i-1][j],d=sections[i][j],c=sections[i][n],e=sections[i-1][n];
  if(j%4===0){
   const f0=mid(a,e,.28),f1=mid(a,e,.49),f2=mid(d,c,.49),f3=mid(d,c,.28);
   quad('fold',a,d,f3,f0);quad('dark',f1,f2,c,e);
   quad(i%3===0?'strip':'steel',f0,f3,f2,f1);counts.flanks++;
  }else quad(j%4===1?'fold':j%4===2?'steel':'dark',a,d,c,e);
 }
 const top=sections.at(-1),center=[M14_SPIRE.x,top[0][1],M14_SPIRE.z];
 for(let i=0;i<16;i++)tri('fold',center,top[(i+1)%16],top[i]);
 const steps=compact?28:40;
 for(const [y,rise,w,depth] of M14_SPIRE.decks){
  function p(i,x,y){
   const a=i/steps*TAU,fac=1+.018*Math.sin(a*7);
   return[M14_SPIRE.x+(rise+x)*Math.cos(a)*fac,y,M14_SPIRE.z+(rise+x)*Math.sin(a)*fac*.91];
  }
  for(let i=0;i<steps;i++){
   const j=i+1,k=i%7===0?depth*1.22:depth, inner=-w, outer=.3;
   // Closed facetted service gantry in seven repeating cassettes:
   // outer flared parapet, inset luminaires and actual underside.
   quad('fold',p(i,inner,y+.31),p(j,inner,y+.31),p(j,outer-.16,y+.58),p(i,outer-.16,y+.58));
   quad('steel',p(i,outer-.16,y+.58),p(j,outer-.16,y+.58),p(j,outer,y+.19),p(i,outer,y+.19));
   quad('recess',p(i,outer,y+.19),p(j,outer,y+.19),p(j,outer-.14,y-.48),p(i,outer-.14,y-.48));
   quad('steel',p(i,outer-.14,y-.48),p(j,outer-.14,y-.48),p(j,inner*.48,y-k),p(i,inner*.48,y-k));
   quad('dark',p(i,inner*.48,y-k),p(j,inner*.48,y-k),p(j,inner,y-.61),p(i,inner,y-.61));
   quad('steel',p(i,inner,y-.61),p(j,inner,y-.61),p(j,inner,y+.31),p(i,inner,y+.31));
   if(i%7!==0){
    const c=p(i,.299,y+.06),d=p(j,.299,y+.06),e=p(j,.275,y-.12),f=p(i,.275,y-.12);
    quad('strip',mid(c,d,.12),mid(c,d,.83),mid(f,e,.83),mid(f,e,.12));counts.pinkFields++;
   }
  }
  // The cantilever cassettes terminate on six actual stays, instead
  // of unsupported orbiting rings. Rings remain scenic, above circulation.
  for(let l=0;l<6;l++){
   const a=l*TAU/6+.30,rootRadius=y>=145?7.20:y>=100?8.21:9.12;
   const at=(r,h,side)=>[M14_SPIRE.x+Math.cos(a)*r-Math.sin(a)*side,h,M14_SPIRE.z+Math.sin(a)*r*.91+Math.cos(a)*side];
   const F=[at(rootRadius,y-depth-1.11,-.94),at(rootRadius,y-depth-1.11,.94),at(rise-w+.28,y-.65,.62),at(rise-w+.28,y-.65,-.62)];
   const G=[at(rootRadius,y-.18,-1.30),at(rootRadius,y-.18,1.30),at(rise-w+.28,y+.22,.78),at(rise-w+.28,y+.22,-.78)];
   quad('fold',G[0],G[1],G[2],G[3]);quad('steel',F[0],F[3],F[2],F[1]);
   quad('recess',F[0],G[0],G[3],F[3]);quad('recess',F[1],F[2],G[2],G[1]);
  }
  counts.decks++;
 }
 const paint=(color,emissive,emissiveIntensity)=>new T.MeshStandardMaterial({color,roughness:.7,metalness:.25,emissive,emissiveIntensity,side:T.DoubleSide});
 const owned={fold:paint(0x596573,0x293d54,.19),recess:paint(0x303342,0x481233,.23),strip:paint(0xf872ba,0xff288f,1.72)};
 const pool={dark:mats.dark,steel:mats.steel,...owned};
 let count=0;
 for(const [key,p] of b){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.27,p[i+1]*.29]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,pool[key]);o.name='M14 / Ossature sculptée de Convergence / '+key;
  o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);parts.push(o);count+=p.length/9;
 }
 return {stats:{...counts,triangles:count,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of Object.values(owned))m.dispose();}};
}
