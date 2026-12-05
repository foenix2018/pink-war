const buildings=new Map([['-66,43','civil'],['-104,-32','breach']]);

export function m12RefugeSidePlan(site){
 const [x,z,y,w,d,h]=site,type=buildings.get(x+','+z);
 if(!type)return [];
 const b=Math.min(1.63,d*.23),u=Math.max(.94,(d-2.05)*.249),height=type==='breach' ? .88 : 1.04,c=type==='breach' ? .235 : .125;
 return [-1,1].map(side=>({site,side,type,x:x+side*w*.5,z,y,h,u0:-d/2+.24,u1:d/2-.24,
  front:type==='breach' ? .171 : .139,back:-.057,
  slots:[y+2.35,...(h>7?[y+4.92]:[])].flatMap((mid,row)=>[-u,u].map((center,j)=>{
   const a=center-b*.5,g=center+b*.5,l=mid-y-height*.5,t=l+height;
   return {lit:type==='civil'&&row===0&&j===0,poly:[[a,l],[a,t-c],[a+c,t],[g-c,t],[g,t-c],[g,l]]};
  }))}));
}
export function attachM12RefugeSides(T,plans,{mats,mesh}){
 const batches=new Map();let triangles=0;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 function tri(mat,points,out){
  const [a,b,c]=points,u=sub(b,a),v=sub(c,a);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((a,x,i)=>a+x*out[i],0)<0)points.reverse();
  if(!batches.has(mat))batches.set(mat,{p:[],uv:[]});
  const b0=batches.get(mat);
  for(const p of points){b0.p.push(...p);b0.uv.push((Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0])*.48,p[1]*.48);}
  triangles++;
 }
 const q=(m,a,b,c,d,out)=>{tri(m,[a,b,c],out);tri(m,[a,c,d],out);};
 for(const p of plans){
  const lo=.686,hi=p.h-.434,front=p.front,back=p.back,out=[p.side,0,0];
  const at=([u,y],d=front)=>[p.x+p.side*d,p.y+y,p.z+u];
  const outline=new T.Shape([[p.u0,lo],[p.u0,hi],[p.u1,hi],[p.u1,lo]].map(a=>new T.Vector2(...a)));
  for(const s of p.slots)outline.holes.push(new T.Path(s.poly.map(a=>new T.Vector2(...a))));
  const g=new T.ShapeGeometry(outline),pos=g.attributes.position;
  for(let i=0;i<g.index.count;i+=3){
   const ps=[0,1,2].map(j=>g.index.getX(i+j)).map(j=>at([pos.getX(j),pos.getY(j)]));
   tri(p.type==='breach'?'steel':'concrete',ps,out);
  }
  g.dispose();
  for(const {lit,poly} of p.slots){
   for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length],u=b[0]-a[0],y=b[1]-a[1];
    q(j===poly.length-1?'steel':'dark',at(a),at(b),at(b,back),at(a,back),[0,-u,y]);
   }
   for(let j=1;j<poly.length-1;j++)tri(lit?'warm':'glass',[at(poly[0],back+.015),at(poly[j],back+.015),at(poly[j+1],back+.015)],out);
   const c=(poly[0][0]+poly[5][0])*.5,l=poly[0][1]+.016,h=poly[2][1]-.016,d=back+.041;
   q('steel',at([c-.033,l],d),at([c+.033,l],d),at([c+.033,h],d),at([c-.033,h],d),out);
  }
  for(const [u,n] of [[p.u0,-1],[p.u1,1]])q('steel',at([u,lo]),at([u,hi]),at([u,hi],-.076),at([u,lo],-.076),[0,0,n]);
  for(const [y,n] of [[lo,-1],[hi,1]])q('dark',at([p.u0,y]),at([p.u1,y]),at([p.u1,y],-.078),at([p.u0,y],-.078),[0,n,0]);
 }
 for(const [m,{p,uv}] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();g.computeBoundingSphere();
  const o=mesh(g,mats[m],0,0,0);o.receiveShadow=true;o.name='M12 / retours de façades et baies encastrées';
 }
 return {sides:plans.length,windows:plans.reduce((a,p)=>a+p.slots.length,0),batches:batches.size,triangles};
}
