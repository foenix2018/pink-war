// Fixed deposits below the plunge pool. Each deposit is an irregular crescent following the local stream.
const stretches=[
 // channel z, side, lateral emphasis (relative to width), along-flow length, number, exposed cobbles
 [-55.8,-1,.70,4.2,12,1],[-49.2,1,.69,4.8,14,1],[-42.5,-1,.78,5.6,18,2],
 [-32.6,-1,.74,6.1,21,2],[-24.4,1,.83,6.2,22,2],[-14,-1,.68,5.4,19,1],
 [-3.6,1,.75,5.2,19,2],[13.2,-1,.70,4.5,19,2],[19.9,1,.75,6.1,21,2],
 [27.9,-1,.75,6.7,22,2],[33.5,1,.77,7.3,18,1],[43.9,-1,.78,7.0,20,2],
 [48.3,1,.79,7.1,18,1],[56.6,-1,.80,7.1,16,1],[60.1,1,.81,6.2,13,1]
];
const rnd=(seed,k)=>{let x=Math.imul(seed+31,1597334677)^Math.imul(k+17,747796405);x=Math.imul(x^(x>>>16),2246822519);return ((x^(x>>>13))>>>0)/4294967296;};
const lerp=(a,b,t)=>a+(b-a)*t;
function onRiver(points,z){
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j];
  if(a.z<=z&&z<=b.z){
   const f=(z-a.z)/(b.z-a.z||1);
   return {x:lerp(a.x,b.x,f),z};
  }
 }
 return null;
}

export function planM07Riverbed(points,{heightAt,waterAt,infoAt,halfWidth,allowed,obstacles=[],low=false}){
 const result=[],patches=new Map();
 for(let i=0;i<stretches.length;i++){
  const [zc,side,lateral,length,budget,exposedCap]=stretches[i];
  const a=onRiver(points,zc-1.6),b=onRiver(points,zc+1.6),p=onRiver(points,zc);
  if(!a||!b||!p)continue;
  const dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz)||1,ux=dx/n,uz=dz/n,nx=-uz,nz=ux;
  const count=low?Math.round(budget*.68):budget;
  const placed=[];let exposed=0;
  // Place the visibly exposed, heavier cobbles first, then the gravel around them.
  for(let j=0;j<count*15&&placed.length<count;j++){
   const seed=2213+i*977+j;
   const ex=exposed<exposedCap&&j<55;
   const along=(rnd(seed,1)-.5)*length*(ex?.91:1),offset=side*(lateral+(rnd(seed,2)-.5)*(ex?.51:.69));
   const width=halfWidth(zc),x=p.x+along*ux+width*offset*nx,z=p.z+along*uz+width*offset*nz;
   const q=infoAt(x,z),water=waterAt(x,z),bed=heightAt(x,z),depth=water-bed;
   if(depth<(ex?.035:.09)||depth>(ex?.44:.68)||q.d<2.2)continue;
   const a=ex?lerp(.39,.75,rnd(seed,4)):lerp(.105,.47,rnd(seed,4)**1.73),b=a*lerp(.48,.78,rnd(seed,5));
   if(q.d+a+.06>halfWidth(q.z)||!allowed(x,z,a))continue;
   if(obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<a+o.radius+.09))continue;
   if(result.some(o=>Math.hypot(o.x-x,o.z-z)<(a+o.a)*.94+.08))continue;
   const angle=Math.atan2(uz,ux)+(rnd(seed,6)-.5)*1.66,top=ex?water+lerp(.08,.26,rnd(seed,8)):Math.min(water-.068,bed+lerp(.11,.40,rnd(seed,8)));
   if(top-bed<.075||(ex&&top-bed>a*.96))continue;
   const sinks=[
    heightAt(x+a*Math.cos(angle)*.65,z+a*Math.sin(angle)*.65),
    heightAt(x-a*Math.cos(angle)*.65,z-a*Math.sin(angle)*.65),
    heightAt(x-b*Math.sin(angle)*.65,z+b*Math.cos(angle)*.65),
    heightAt(x+b*Math.sin(angle)*.65,z-b*Math.cos(angle)*.65)
   ];
   if(Math.max(...sinks)>top+.025)continue;
   const base=Math.min(bed,...sinks)-(ex?.13:.10);
   const item={x,z,a,b,bed,base,top,water,ex,angle,seed,patch:i};
   result.push(item);placed.push(item);if(ex)exposed++;
  }
  if(placed.length)patches.set(i,placed.length);
 }
 return {stones:result,patches};
}

export function makeM07RiverbedGeometry(T,stones){
 const p=[],col=[],uv=[],index=[];
 const tones=[0x9ca49a,0xb0aaa2,0xa0adad,0x939988,0xb8b3a5,0xa69b8a,0x898e91].map(x=>new T.Color(x));
 const color=new T.Color(),stain=new T.Color(0x646e60);
 for(const stone of stones){
  const {x,z,a,b,base,top,water,angle,seed}=stone,cos=Math.cos(angle),sin=Math.sin(angle),first=p.length/3;
  const n=seed%3+5+(stone.ex?2:0),peakX=(rnd(seed,19)-.5)*.24,peakZ=(rnd(seed,21)-.5)*.21;
  const tint=tones[seed%tones.length],incline=(rnd(seed,15)-.5)*.33;
  const add=(lu,lv,h,j)=>{
   const xx=x+lu*cos-lv*sin,zz=z+lu*sin+lv*cos;
   p.push(xx,h,zz);uv.push(xx*.71+seed*.031,zz*.71+h*.20+seed*.065);
   const wet=h<water+.12;
   color.copy(tint).lerp(stain,(wet?.16:.06)+(1-(h-base)/(top-base))*.18);
   color.multiplyScalar(.91+.16*rnd(seed,j+25));
   col.push(color.r,color.g,color.b);
  };
  for(let k=0;k<3;k++){
   for(let j=0;j<n;j++){
    const t=(j+(rnd(seed,j+7)-.5)*.34)*Math.PI*2/n;
    const r=[.73,1,.72][k]*(.84+.16*rnd(seed,j+48)+(rnd(seed,j+k*19+34)-.5)*.09);
    const u=a*(Math.cos(t)*r+peakX*k*.38),v=b*(Math.sin(t)*r+peakZ*k*.31);
    const y=lerp(base,top,[0,.45,.84][k]+(k?(rnd(seed,40+j)-.5)*.16+incline*u/a*.36:0));
    add(u,v,y,j+7*k);
   }
  }
  for(let k=0;k<2;k++)for(let j=0;j<n;j++){
   const a=first+k*n+j,b=first+k*n+(j+1)%n,c=a+n,d=b+n;
   index.push(a,c,b,c,d,b);
  }
  const cap=p.length/3;add(peakX*a,peakZ*b,top,41);
  for(let j=0;j<n;j++)index.push(first+2*n+j,cap,first+2*n+(j+1)%n);
  for(let j=1;j<n-1;j++)index.push(first,first+j,first+j+1);
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['color',col,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();g.name='Lit compact / galets polis par le courant';
 return g;
}
