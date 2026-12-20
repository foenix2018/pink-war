const anchors=[
 [846,184,.12,-.22],[990,207,-.21,.17],[838,335,-.08,-.14],
 [1018,345,.12,.19],[855,584,-.05,-.28],[1017,575,.15,.13]
];
const hash=(u,v)=>{const a=Math.sin(u*149.91+v*389.75)*43371.21;return a-Math.floor(a)};
export function fitRavineRock(T,{low,room,material,wx,wz}){
 const S=350/1505,p=[],uv=[],col=[],ix=[];
 const edges=low?8:11,y=[-20.42,-16.18,-10.65,-5.22,-1.72];
 const profile=[.992,.96,.78,.62,.49];
 const strata=[.57,.79,.64,.90,1.02];
 const tips=[],fractures=[];
 function add(x,y,z,c,t){
  p.push(x,y,z);
  uv.push((x*.74+z*.51)*.36,y*.39+x*.083);
  col.push(c*(1.015+t*.026),c*.98,c*(.94-t*.034));
  return p.length/3-1;
 }
 for(const [id,[u,v,du,dv]] of anchors.entries()){
  const X=wx(v),Z=wz(u),phase=id*1.79+.14;
  const rings=[];
  for(const [k,h] of y.entries()){
   const radial=profile[k];
   rings[k]=[];
   for(let j=0;j<edges;j++){
    const a=2*Math.PI*j/edges+phase+(hash(j,id)-.5)*.37,c=Math.cos(a),s=Math.sin(a);
    const draft=(.82+.19*hash(id*1.6,j)+.13*Math.sin(j*2.7+id))*(.94+.08*hash(j,k));
    const dx=Math.max(-14.35,Math.min(14.35,c*13.9*radial*draft+dv*9.5*k/4));
    const dz=Math.max(-6.42,Math.min(6.42,s*6.38*radial*draft+du*4.8*k/4));
    const H=h+(k===0?0:((hash(j+k*.66,id*1.13)-.5)*(k===4?2.16:1.55)));
    const shadow=strata[k]*(.82+.30*hash(j*.53,id+1)+.09*Math.sin(j*1.83+k*.96));
    rings[k].push(add(X+dx*S,H,Z+dz*S,shadow,Math.cos(j*2.1+id)));
   }
   if(k===0)continue;
   for(let j=0;j<edges;j++){
    const n=(j+1)%edges,[a,b,c,d]=[rings[k-1][j],rings[k-1][n],rings[k][n],rings[k][j]];
    if((j+id+k)%3===0){ix.push(a,d,b,b,d,c);fractures.push(a);}
    else ix.push(a,c,b,a,d,c);
   }
  }
  const cap=add(X+dv*1.71*S,-.17-(id%3)*.51,Z+du*2.9*S,1.00,.24);tips.push(cap);
  const end=rings.at(-1);
  for(let j=0;j<edges;j++)ix.push(end[j],cap,end[(j+1)%edges]);
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['uv',uv,2],['color',col,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 const m=material.clone();m.name='Passerelles · basalte stratifié des flancs';m.vertexColors=true;m.side=T.DoubleSide;
 m.color.setHex(0x55514f);m.emissive.setHex(0x170804);m.emissiveIntensity=.33;m.roughness=.95;
 m.normalScale.setScalar(.54);m.flatShading=true;
 const o=new T.Mesh(g,m);o.name='Passerelles · six contreforts de basalte';o.matrixAutoUpdate=false;room.add(o);
 return {mesh:o,draw:1,triangles:ix.length/3,ribs:anchors.length,strata:y.length,fractures:fractures.length};
}
