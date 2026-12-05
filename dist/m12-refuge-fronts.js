// The locked buildings keep their physics body. This build cuts genuine
// recesses in the south shell and backs each one with opaque glass/metal.
export const M12_FRONT_RECESS=.43;
export function planM12RefugeFront(site,rnd){
 const [x,z,y,w,d,h]=site,edge=z+d/2,profile=x>78&&z<0?'angular':x<-60?'shelter':'quay';
 const door={kind:'door',u:0,w:2.24,low:.689,high:2.98},slots=[];
 for(let xx=x-w/2+.7;xx<x+w/2-.45;xx+=2.4)for(let yy=y+2.35;yy<y+h-.6;yy+=2.65){
  const u=xx-x,c=yy-y,on=rnd()>.57,v=Math.min(1.48,2*(w/2-Math.abs(u)-.25));
  if(v<.65||c+.53>=h-.455||c-.53<door.high+.13&&Math.abs(u)<(door.w+v)/2+.12)continue;
  slots.push({kind:'window',u,w:v,low:c-.45,high:c+.51,on,cut:profile==='angular'?.24:profile==='shelter'?.13:.18});
 }
 return {site,x,y,z:edge,w,d,h,profile,door,slots};
}
function outline(slot){
 const {u,w,low:l,high:h}=slot,a=u-w/2,b=u+w/2,c=slot.cut??.06;
 return [[a,l],[a,h-c],[a+c,h],[b-c,h],[b,h-c],[b,l]];
}
export function attachM12RefugeFronts(T,plans,{mats,mesh}){
 const batches=new Map(),shift=(a,b)=>a.map((v,i)=>v-b[i]);let triangles=0;
 const put=(mat,ps,out)=>{
  if(!batches.has(mat))batches.set(mat,{p:[],uv:[]});const d=batches.get(mat);
  const a=ps[0],b=ps[1],c=ps[2],u=shift(b,a),v=shift(c,a);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((z,x,i)=>z+x*out[i],0)<0)ps.reverse();
  for(const p of ps){d.p.push(...p);d.uv.push((Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0])*.48,p[1]*.48);}
  triangles++;
 };
 const q=(m,a,b,c,d,out)=>{put(m,[a,b,c],out);put(m,[a,c,d],out);};
 for(const p of plans){
  const a=-p.w/2+.035,b=p.w/2-.035,base=.678,top=p.h-.395;
  const wall=new T.Shape();wall.moveTo(a,base);wall.lineTo(b,base);wall.lineTo(b,top);wall.lineTo(a,top);wall.closePath();
  const at=([u,y],d=0)=>[p.x+u,p.y+y,p.z-d];
  const openings=[p.door,...p.slots];
  for(const o of openings){const path=new T.Path(),poly=outline(o);path.moveTo(...poly[0]);for(const pt of poly.slice(1))path.lineTo(...pt);path.closePath();wall.holes.push(path);}
  const g=new T.ShapeGeometry(wall),v=g.attributes.position;
  for(let i=0;i<g.index.count;i+=3){const point=j=>{const k=g.index.getX(i+j);return at([v.getX(k),v.getY(k)]);};
   put('concrete',[point(0),point(1),point(2)],[0,0,1]);}
  g.dispose();
  for(const o of openings){
   const poly=outline(o),depth=o.kind==='door'?.42:.42;
   for(let i=0;i<poly.length;i++){
    const A=poly[i],B=poly[(i+1)%poly.length],u=B[0]-A[0],v=B[1]-A[1];
    q(i===poly.length-1?'steel':'dark',at(A),at(B),at(B,depth),at(A,depth),[v,-u,0]);
   }
   if(o.kind==='window'){
    // A solid pane seals the rear of the recess, with the original warm
    // lighting placement and a real added front mullion (no new point light).
    const C=[o.u,(o.low+o.high)/2],mat=o.on?'warm':'glass';
    for(let i=0;i<poly.length;i++)put(mat,[at(C,depth-.08),at(poly[i],depth-.08),at(poly[(i+1)%poly.length],depth-.08)],[0,0,1]);
    const A=[o.u-.026,o.low+.023],B=[o.u+.026,o.high-.034],k=depth-.11;
    q('steel',at(A,k),at([B[0],A[1]],k),at(B,k),at([A[0],B[1]],k),[0,0,1]);
   }
  }
  for(const [u,normal] of [[a,-1],[b,1]]){
   q('concrete',at([u,base]),at([u,top]),at([u,top],.69),at([u,base],.69),[normal,0,0]);
  }
 }
 for(const [m,d] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.computeVertexNormals();
  const o=mesh(g,mats[m],0,0,0);o.receiveShadow=true;o.name='M12 / façades maçonnées et ébrasements';
 }
 return {buildings:plans.length,windows:plans.reduce((a,p)=>a+p.slots.length,0),triangles,batches:batches.size};
}
