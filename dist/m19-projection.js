// Stylised data sculpture, facing +Z. Its outline, brow, cheeks and jaw come from
// one authored mesh; the glowing display has no collision of its own.
export function createOrdreProjection(T,{low=false}={}){
 const root=new T.Group(),rows=low?26:38,cols=low?28:40;
 const vertices=[],colors=[],indices=[];
 const cShadow=new T.Color(0x331423),cPink=new T.Color(0xf9475f),tmp=new T.Color();
 const shape=(u,v)=>{
  const aw=1.71*Math.pow(Math.max(.0,1-v*v),.42)*(v<-.30?1+(v+.30)*.38:1);
  const x=u*aw,y=v*2.12;
  const gaussian=(x0,y0,a,b)=>Math.exp(-((x-x0)**2/(a*a)+(y-y0)**2/(b*b)));
  const cheek=gaussian(.94,-.23,.42,.48)+gaussian(-.94,-.23,.42,.48);
  const sockets=gaussian(.63,.40,.45,.22)+gaussian(-.63,.40,.45,.22);
  const brow=gaussian(.62,.76,.42,.15)+gaussian(-.62,.76,.42,.15);
  const nose=.48*gaussian(0,.02,.26,.61)+.25*gaussian(0,-.26,.33,.19);
  const mouth=Math.exp(-(x*x/.46+(y+.73-.07*x*x)**2/.009));
  const volume=.30+.62*Math.max(0,1-u*u)+.20*cheek-.14*sockets+.15*brow+nose-.075*mouth;
  const glowing=Math.max(.1,Math.min(1,.34+.15*cheek+.39*brow+.21*gaussian(0,-.08,.31,.44)-.31*sockets-.28*mouth+.10*Math.sin(21*y+1.3*x)));
  return {x,y,z:volume,glowing};
 };
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const t=shape(2*i/cols-1,2*j/rows-1);vertices.push(t.x,t.y,t.z);
  tmp.copy(cShadow).lerp(cPink,t.glowing);colors.push(tmp.r,tmp.g,tmp.b);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const a=j*(cols+1)+i,b=a+1,c=a+cols+1;
  indices.push(a,b,c,b,c+1,c);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);
 const voxel=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.9,dithering:true,side:T.DoubleSide,toneMapped:false,depthWrite:false});
 root.add(new T.Mesh(g,voxel));
 const cursor=new T.MeshBasicMaterial({color:0xff96a5,transparent:true,opacity:.92,toneMapped:false,depthWrite:false,side:T.DoubleSide});
 for(const q of [-1,1]){
  const p=[],ix=[];
  for(let i=0;i<=14;i++){
   const f=i/14,u=q*(.17+.43*f),v=.184+.048*Math.sin(f*Math.PI)-.026*f;
   const span=.016*Math.sin(f*Math.PI)+.004;
   for(const w of [-1,1]){
    const t=shape(u,v+w*span);p.push(t.x,t.y,t.z+.052);
   }
   if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k);}
  }
  const glyph=new T.BufferGeometry();glyph.setAttribute('position',new T.Float32BufferAttribute(p,3));glyph.setIndex(ix);
  root.add(new T.Mesh(glyph,cursor));
 }
 const phase=(off)=>{voxel.opacity=off?.23:.9;cursor.opacity=off?.14:.92;};
 return {root,phase};
}
