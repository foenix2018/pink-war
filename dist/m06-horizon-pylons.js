import {boxUV} from './blender-models.js';
import {Assembly} from './geo.js';
export const PYLON_LOCATIONS=Object.freeze([[-480,80],[-300,180],[-110,250],[90,300],[300,260],[480,170]]);
export const PYLON_LUGS=Object.freeze([[39.1,-10],[39.1,-6.8],[39.1,-3.6],[39.1,3.6],[39.1,6.8],[39.1,10],[45.25,-6.45],[45.25,6.45]]);
export function pylonPlacements(height,low){
 return PYLON_LOCATIONS.map(([x,z],i)=>{
  const a=PYLON_LOCATIONS[Math.max(0,i-1)],b=PYLON_LOCATIONS[Math.min(PYLON_LOCATIONS.length-1,i+1)];
  const yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]),sy=[1,.98,1.04,1.02,1.05,.99][i],s=Math.sin(yaw),c=Math.cos(yaw);
  const local=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const feet=[-4.2,4.2].flatMap(a=>[-4.2,4.2].map(b=>local(a,b)));
  const y=Math.max(...feet.map(([x,z])=>height(x,z)),height(x,z))+.2;
  const lugs=PYLON_LUGS.map(([y0,z0])=>{const [w,d]=local(0,z0);return [w,y+y0*sy,d];});
  return {x,z,y,yaw,sy,feet,lugs,near:low?i===2||i===3:i>=1&&i<=4};
 });
}
export function lineSpan(a,b,low=false){
 const len=Math.hypot(b[0]-a[0],b[2]-a[2]),sag=Math.max(6,Math.min(14,len*.055)),shape=.70;
 const tolerance=low?.44:.235,n=Math.ceil(Math.sqrt(sag*1.14/tolerance));
 const point=t=>{const drop=sag*(Math.cosh(shape)-Math.cosh(shape*(2*t-1)))/(Math.cosh(shape)-1);
   return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-drop,a[2]+(b[2]-a[2])*t];};
 return {a,b,n,sag,tolerance,point};
}
export function createPylonMeshes(T,asset,{height,group,M,low=false,own=a=>a}){
 const names=new Map(asset.children.map(n=>[n.name.replace(/_/g,' '),n]));
 if(!names.has('Pylone Proche')||!names.has('Pylone Lointain'))throw Error('Variantes de pylône absentes');
 const root=new T.Group();root.name='M06 / pylônes et câbles Blender';
 const towerLot=new Assembly(),posts=pylonPlacements(height,low),cache=new Map(),orig=new Set(),temp=new Set();
 const mat=(role)=>{
   if(!cache.has(role)){const m=(M[role]||M.steel).clone();m.color.lerp(new T.Color(0x9ca6ad),.13);cache.set(role,own(m));}
   return cache.get(role);
 };
 const mat4=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),up=new T.Vector3(0,1,0);
 let triangles=0;
 for(const p of posts){
  q.setFromAxisAngle(up,p.yaw);const a=mat4.compose(v.set(p.x,p.y,p.z),q,s.set(1,p.sy,1));
  names.get(p.near?'Pylone Proche':'Pylone Lointain').traverse(o=>{
   if(!o.isMesh)return;
   const source=o.material,g=o.geometry,m=mat(source.name);
   if(!temp.has(g))boxUV(T,g,m.userData?.tile||2);
   temp.add(g);orig.add(source);
   triangles+=(g.index?.count||g.attributes.position.count)/3;
   towerLot.add(g,m,a,false);
  });
  const footingMaterial=mat('concrete');
  for(const [x,z] of p.feet){
    const base=Math.min(...[-1,1].flatMap(dx=>[-1,1].map(dz=>height(x+dx*.84,z+dz*.84))))-.63;
    const g=new T.BoxGeometry(1.72,p.y+.13-base,1.72);
    boxUV(T,g,2);towerLot.add(g,footingMaterial,new T.Matrix4().makeTranslation(x,(p.y+.13+base)/2,z),false);g.dispose();
    triangles+=12;
  }
 }
 const towers=towerLot.build(root);
 for(const o of towers)own(o.geometry);
 for(const p of towerLot.items)p.geometry.dispose();
 towerLot.items.length=0;
 for(const p of temp)p.dispose();
 for(const m of orig)m.dispose();
 const points=[],indices=[];
 let segments=0,spans=0,reference=0;
 for(let i=1;i<posts.length;i++){
  for(let j=0;j<PYLON_LUGS.length;j++){
    const span=lineSpan(posts[i-1].lugs[j],posts[i].lugs[j],low),r=j>=6?.078:.096;
    spans++;segments+=span.n;reference+=16;
    const dx=span.b[0]-span.a[0],dz=span.b[2]-span.a[2],d=Math.hypot(dx,dz),nx=-dz/d,nz=dx/d;
    const first=points.length/3;
    for(let k=0;k<=span.n;k++){
     const [x,y,z]=span.point(k/span.n);
     points.push(x+r*nx,y,z+r*nz,x-r*nx,y,z-r*nz,x,y+r,z,x,y-r,z);
     if(k){
       const b=first+k*4,a=b-4;
       indices.push(a,b,b+1,a,b+1,a+1,a+2,b+2,b+3,a+2,b+3,a+3);
     }
    }
  }
 }
 const g=own(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)));g.setIndex(indices);g.computeBoundingSphere();
 const cable=new T.Mesh(g,own(new T.MeshBasicMaterial({color:0x51474a,side:T.DoubleSide})));cable.name='M06 / câbles raccordés aux isolateurs';root.add(cable);
 group.add(root);
 return {blender:true,towers:posts.length,spans,segments,reference,lots:towers.length+1,triangles:triangles+indices.length/3};
}
