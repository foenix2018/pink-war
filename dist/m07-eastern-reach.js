import {localBankWidth} from './m07-water-bank-profile.js?v=1';
const mix=(a,b,t)=>a+(b-a)*t;
const easing=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};

export function easternReach(points){
 const tip=points.at(-1),start=points.findIndex(p=>p.x>=48&&p.z>=57);
 if(start<0||tip.x<100)return points;
 // Nothing upstream of the straight final reach changes. Merge near-collinear
 // rows there; spend the saved triangles where the river turns out of sight.
 const keep=points.filter((p,i)=>i<=start||i===points.length-1||(i-start)%3===0);
 let last=tip;
 for(const [x,z] of [[106.5,64.45],[109.7,65.2],[113.8,66.6],[118.8,69.2],[124.9,73.4],[131.0,78.6],[136,84.5]]){
  last={x,z,s:last.s+Math.hypot(x-last.x,z-last.z)};keep.push(last);
 }
 return keep;
}

export function easternBanks(T,terrain,points,waterAt,groundAt,material,low){
 const far=points.filter(p=>p.x>=100);if(far.length<4)return null;
 const lo=39,hi=99,xRows=low?[100,101.5,103.5,106,109.5,113.5,118,123,128,134,141]:[100,101,102.5,104,106,109,112,115,119,123,127,131,136,141],w=xRows.length-1;
 const step=200/(low?140:220);
 const first=Math.ceil((100-hi)/step),last=Math.floor((100-lo)/step),h=last-first;
 const cA=new T.Color(),cB=new T.Color(),mud=new T.Color(0x5b4a35),turf=new T.Color(0x565044),c=new T.Color();
 const sample=terrain.geometry.getAttribute('position'),colors=terrain.geometry.getAttribute('color'),columns=Math.round(200/step)+1;
 const edgeAt=z=>{
  const t=(z+100)/step,i=Math.min(columns-2,Math.max(0,Math.floor(t))),f=t-i;
  const a=i*columns+columns-1,b=a+columns;
  cA.fromBufferAttribute(colors,a);cB.fromBufferAttribute(colors,b);cA.lerp(cB,f);
  return mix(sample.getY(a),sample.getY(b),f);
 };
 const bank=(x,z)=>{
  let min=Infinity,projZ=z,projX=x;
  for(let i=1;i<far.length;i++){
   const a=far[i-1],b=far[i],dx=b.x-a.x,dz=b.z-a.z,u=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))),v=a.z+u*dz;
   const d=Math.hypot(x-(a.x+u*dx),z-v);if(d<min){min=d;projZ=v;projX=a.x+u*dx;}
  }
  return {d:min,projZ,projX};
 };
 const ground=(x,z)=>{
  if(x<=100)return groundAt(x,z);
  const oldY=edgeAt(z),{d,projZ,projX}=bank(x,z),water=waterAt(projZ);
  const oldContinuation=mix(oldY,groundAt(x,z),easing(100,108,x));
  const width=localBankWidth(projX,z<projZ?-1:1)-3.4*easing(130,136,x);
  const shore=easing(width-1.45,width+2.6,d),swale=water-.78+1.63*shore;
  const undulation=(.13*Math.sin(.82*x+.35*z)+.27*Math.cos(.20*x-.31*z))*shore;
  const back=easing(7.5,16,d),newY=mix(swale+undulation,oldContinuation,back);
  const blend=easing(100,105,x)*(1-easing(134,141,x));
  return mix(oldContinuation,newY+easing(133,136,x)*1.16*(1-back),blend);
 };
 const position=[],color=[],uv=[],index=[];
 for(let i=0;i<=h;i++){
  const z=100-(first+i)*step;
  for(let j=0;j<=w;j++){
   const x=xRows[j],y=ground(x,z),{d}=bank(x,z);
   position.push(x,y,z);uv.push(x/200+.5,.5-z/200);
   c.copy(turf).lerp(mud,1-easing(4.5,8.5,d)).multiplyScalar(1+.12*Math.sin(x*.64+z*.55));
   c.lerp(cA,Math.max(1-easing(100,115,x),easing(7,15,d)*.78));color.push(c.r,c.g,c.b);
   if(i&&j){const q=i*(w+1)+j;index.push(q-w-2,q-w-1,q-1,q-w-1,q,q-1);}
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',position,3],['color',color,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(index);g.computeVertexNormals();
 const mesh=new T.Mesh(g,material);mesh.name='Rivière · rive est hors parcours';mesh.receiveShadow=true;
 return {mesh,ground};
}
