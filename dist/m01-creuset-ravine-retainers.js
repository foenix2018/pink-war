const walls=[
 [862,177,869,658],[889,167,892,660],[967,160,965,672],[1005,153,1008,646],
];
const S=350/1505;
// Indexed additions to the existing anchorage mesh. The cast barriers
// run below the bridge landings and don't participate in navigation.
export function appendRavineRetainers({low,wx,wz,pos,uv,col,ix}){
 const start=ix.length,vertexStart=pos.length/3,lines=[];
 function face(points,grey,warm=0){
  const first=pos.length/3;
  for(const [x,y,z] of points){
   pos.push(x,y,z);uv.push((x*.65+z*.8)*.49,y*.86);
   col.push(grey*(1+warm*.14),grey*(1-warm*.042),grey*(1-warm*.16));
  }
  for(let n=1;n<points.length-1;n++)ix.push(first,first+n,first+n+1);
 }
 for(const [wall,[u,v,U,V]] of walls.entries()){
  const dx=wx(V)-wx(v),dz=wz(U)-wz(u),len=Math.hypot(dx,dz),ax=dx/len,az=dz/len,nx=-az,nz=ax;
  const X=wx(v),Z=wz(u);
  const at=(d,w,y)=>[X+ax*d+nx*w,y,Z+az*d+nz*w];
  const count=Math.ceil(len/(low?6.6:5.4));let panels=0,pedestals=0,stays=0;
  const startPanel=ix.length;
  for(const s of [-1,1]){
   const pt=(d,w,y)=>at(d,s*w,y);
   const warm=(wall===1&&s===1||wall===2&&s===-1)?.37:.04;
   // Recessed seam backing, full length, at the same authored height.
   face([pt(0,.35,-17.8),pt(len,.35,-17.8),pt(len,.35,-12.0),pt(0,.35,-12.0)],.41,warm);
   for(let j=0;j<count;j++){
    const a=len*j/count+(j? .037:0),b=len*(j+1)/count-(j<count-1?.037:0);
    const y0=-17.8+(j%4===0?.12:0),y1=-12.11+(j%5===1?-.083:0);
    const grey=.64+.08*Math.sin(j*1.77+wall*.9);
    face([pt(a,.48,y0),pt(b,.48,y0),pt(b,.48,y1),pt(a,.48,y1)],grey,warm);
    // Folded top and narrow rolled shoulders pick up grazing highlights.
    face([pt(a,.48,y1),pt(b,.48,y1),pt(b,.36,-12),pt(a,.36,-12)],grey*1.21,warm);
    face([pt(a,.36,y0),pt(a,.48,y0),pt(a,.48,y1),pt(a,.36,-12)],grey*.61,warm);
    face([pt(b,.48,y0),pt(b,.36,y0),pt(b,.36,-12),pt(b,.48,y1)],grey*.65,warm);
    panels++;
    if(j%2===0){
     const x=a+.24,y=b-.24;
     face([pt(x,.502,-16.88),pt(y,.502,-16.88),pt(y,.502,-16.63),pt(x,.502,-16.63)],grey*1.24,warm);
     stays++;
    }
    // Feet seat into the basalt on the outer pair, never into the hot channel.
    if((wall===0||wall===3)&&j%3===1&&s===(wall===0?1:-1)){
     const a0=(a+b)/2-.38,b0=(a+b)/2+.38;
     face([pt(a0,.78,-19.94),pt(b0,.78,-19.94),pt(b0,.48,-16.17),pt(a0,.48,-16.17)],.65,warm);
     face([pt(a0,.37,-19.94),pt(a0,.78,-19.94),pt(a0,.48,-16.17),pt(a0,.35,-16.17)],.50,warm);
     face([pt(b0,.78,-19.94),pt(b0,.37,-19.94),pt(b0,.35,-16.17),pt(b0,.48,-16.17)],.54,warm);
     pedestals++;
    }
   }
  }
  face([at(0,-.36,-12),at(len,-.36,-12),at(len,.36,-12),at(0,.36,-12)],.84);
  for(const d of [0,len])face([at(d,-.35,-17.8),at(d,.35,-17.8),at(d,.35,-12),at(d,-.35,-12)],.56);
  lines.push({u:[u,U],v:[v,V],start:startPanel,end:ix.length,panels,stays,pedestals});
 }
 return {start,end:ix.length,vertexStart,vertexEnd:pos.length/3,lines};
}
