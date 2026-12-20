// Exposed sediment cut against the registered Descent polygon. The rock
// profile stays outside the walkable boundary; fixtures and gate stay put.
export function fitDescentRock(T,{low,room,material,wx,wz,inside,outline,sections,wh,anchors}){
 const S=350/1505,p=[],uv=[],col=[],ix=[];
 const hash=(u,v)=>{const a=Math.sin(u*149.91+v*389.75)*43371.21;return a-Math.floor(a)};
 const levels=[0,.14,.24,.286,.405,.49,.545,.68,.733,.87,1];
 const band=[.80,.84,.61,.90,.97,.65,.88,.69,.94,.79,.92];
 const ledge=[.37,.39,.17,.49,.47,.23,.47,.25,.52,.33,.41];
 const lerp=(a,b,t)=>a+(b-a)*t;
 let caps=0,panels=0;
 function add(u,v,y,tone,bias){
  p.push(wx(v),y,wz(u));uv.push((u*.58+v*.70)*.066,y*.32+u*.008);
  col.push(tone*(1.025+bias*.05),tone*.992,tone*(.972-bias*.035));
  return p.length/3-1;
 }
 const face=(a,b,c,d,flip=false)=>{
  if(flip)ix.push(a,b,d,b,c,d);else ix.push(a,b,c,a,c,d);
 };
 for(const [sid,{a,b,base,top}] of sections.entries()){
  const [u,v]=a,[U,V]=b,len=Math.hypot(U-u,V-v);
  if(len<.02)continue;
  const x=(U-u)/len,z=(V-v)/len,sign=inside(outline,(u+U)/2-z*2,(v+V)/2+x*2)?1:-1;
  const nu=-z*sign,nv=x*sign,N=Math.max(2,Math.ceil(len*S/(low?1.39:1.04)));
  const F=[],B=[];
  for(let j=0;j<=N;j++){
   const h=j/N,cu=lerp(u,U,h),cv=lerp(v,V,h);
   const join=Math.sin(Math.PI*h);
   const mount=anchors.reduce((best,a)=>Math.max(best,Math.max(0,Math.min(1,(2.25-Math.hypot(a.u-cu,a.v-cv)*S)/.93))),0);
   F[j]=levels.map((f,k)=>{
    const grain=hash(sid+j*.73,k+.87),fracture=.12*Math.sin(cu*.31+cv*.23+k*.9);
    // Inward offset stays inside the old 0.61 m rocky face, including fixture seats.
    const inset=lerp(Math.max(.10,Math.min(.54,ledge[k]+join*((grain-.51)*.17+fracture*.33))),.605,mount);
    const dip=k===levels.length-1?(.12+.61*grain)*join:k===0?0:(grain-.5)*.43*join+.11*Math.sin(cv*.31+k);
    const y=lerp(base,top,f)+dip-(k===levels.length-1?.17:0);
    const abrasion=.93+.15*(grain-.5)+.07*Math.sin(cv*.18+cu*.08+k);
    const tone=band[k]*abrasion*(k===0?.79:1);
    return add(cu+nu*inset/S,cv+nv*inset/S,y,tone,fracture);
   });
   const topVertex=F[j].at(-1),y=p[topVertex*3+1];
   B[j]=[add(cu-nu*.69/S,cv-nv*.69/S,Math.min(base,wh(cu,cv)-.51),.60,.1),add(cu-nu*.69/S,cv-nv*.69/S,y+.16,.68,.14)];
   if(j===0)continue;
   for(let k=1;k<levels.length;k++){
    face(F[j-1][k-1],F[j][k-1],F[j][k],F[j-1][k],(j+k+sid)%2===0);
    panels++;
   }
   face(F[j-1].at(-1),F[j].at(-1),B[j][1],B[j-1][1]);caps++;
   face(B[j][0],B[j-1][0],B[j-1][1],B[j][1]);
  }
  for(const j of [0,N])for(let k=1;k<levels.length;k++){
   ix.push(F[j][k-1],F[j][k],B[j][k===levels.length-1?1:0]);
   if(k===levels.length-1)ix.push(F[j][k-1],B[j][1],B[j][0]);
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['uv',uv,2],['color',col,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
 const m=material.clone();m.name='Descente · schiste stratifié et poussière aux pieds';m.side=T.DoubleSide;m.vertexColors=true;
 m.color.multiplyScalar(.84);m.normalScale.setScalar(.49);m.roughness=.91;m.metalness=.035;
 const o=new T.Mesh(g,m);o.name='Descente · coupe de roche stratifiée';o.matrixAutoUpdate=false;room.add(o);
 return {panels,caps,sections:sections.length,draw:1,triangles:ix.length/3};
}
