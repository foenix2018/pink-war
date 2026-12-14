import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {PYLON_AXES} from './m07-pylon-axes.js';
export const M07_PYLON=Object.freeze({x:-41,z:42,yaw:.9});
export function pylonFootPoint(x,y,z,height){
 const c=Math.cos(M07_PYLON.yaw),s=Math.sin(M07_PYLON.yaw);
 const px=M07_PYLON.x+x*c+z*s,pz=M07_PYLON.z-x*s+z*c;
 return {x:px,y:height(px,pz)+y-.063,z:pz};
}
const projected=(p,height)=>pylonFootPoint(p[0],p[2],-p[1],height);
const PYLON_FOOTPRINT=[[-10.24,2.1,1.52,1.83],[-6.0,2.15,1.22,1.69],[-1.85,2.03,1.03,1.47],[2.30,2.13,.83,1.25],[6.62,2.17,.73,1.06],[10.38,1.60,.70,.90],[8.46,.86,2.12,.62]];
export function m07PylonClearance(x,z,margin=0){
 const dx=x-M07_PYLON.x,dz=z-M07_PYLON.z;
 if(Math.abs(dx)>13||Math.abs(dz)>14)return true;
 const c=Math.cos(M07_PYLON.yaw),s=Math.sin(M07_PYLON.yaw),a=dx*c-dz*s,b=dx*s+dz*c;
 return !PYLON_FOOTPRINT.some(([p,hx,hz])=>Math.abs(a-p)<hx+margin&&Math.abs(b)<hz+margin);
}
export function m07PylonCollision(height){
 const P=(u)=>pylonFootPoint(u,0,0,height);
 const longitudinal=PYLON_FOOTPRINT;
 const bodies=longitudinal.map(([u,hx,hz,h],i)=>{
  const {x,y,z}=P(u);
  return {id:'pylone-segment-'+i,kind:'pylon',x,z,y:y-.035,hx,hz,height:h,yaw:M07_PYLON.yaw,top:y+h,surface:'metal',ballistic:false,navPad:.16,shadowTerrain:true};
 });
 const shotParts=[];
 for(const [a,b,r] of PYLON_AXES){
  const A=projected(a,height),B=projected(b,height);
  const n=Math.max(1,Math.ceil(Math.hypot(B.x-A.x,B.y-A.y,B.z-A.z)/.42));
  for(let i=0;i<n;i++){
   const t=i/n,s=(i+1)/n,f=(a,b,u)=>a+(b-a)*u;
   const ax=f(A.x,B.x,t),az=f(A.z,B.z,t),ay=f(A.y,B.y,t),bx=f(A.x,B.x,s),bz=f(A.z,B.z,s),by=f(A.y,B.y,s);
   // Short boxes enclose each small span rather than the open bays.
   shotParts.push({x:(ax+bx)/2,z:(az+bz)/2,y:Math.min(ay,by)-r,hx:Math.abs(ax-bx)/2+r,hz:Math.abs(az-bz)/2+r,height:Math.abs(ay-by)+2*r,surface:'metal'});
  }
 }
 const all=shotParts.flatMap(b=>[[b.x-b.hx,b.y,b.z-b.hz],[b.x+b.hx,b.y+b.height,b.z+b.hz]]);
 const mn=all.reduce((a,b)=>a.map((v,k)=>Math.min(v,b[k])),[Infinity,Infinity,Infinity]),mx=all.reduce((a,b)=>a.map((v,k)=>Math.max(v,b[k])),[-Infinity,-Infinity,-Infinity]);
 const shotBounds={x:(mn[0]+mx[0])/2,z:(mn[2]+mx[2])/2,y:mn[1],hx:(mx[0]-mn[0])/2,hz:(mx[2]-mn[2])/2,height:mx[1]-mn[1]};
 const shot={...bodies[0],ballistic:true,shotParts,shotBounds};
 bodies[0]=shot;
 return {bodies,shot};
}

export function buildM07FallenPylon(T,scene,height,{loader=new GLTFLoader()}={}){
 const group=new T.Group();group.name='Sous-bois · pylône effondré et ancré';scene.add(group);
 const model=new T.Group();group.add(model);
 // Conservative fallback if the art file cannot load, itself aligned with the actual trellis.
 const steel=new T.MeshStandardMaterial({name:'Acier galvanisé patiné',color:0x5d686a,roughness:.72,metalness:.60});
 const pieces=PYLON_AXES.filter((_,i)=>i<26||i%4===0).map(([a,b,r])=>{
  const A=new T.Vector3(a[0],a[2],-a[1]),B=new T.Vector3(b[0],b[2],-b[1]),v=B.clone().sub(A);
  const g=new T.BoxGeometry(Math.max(.064,r*1.6),v.length(),Math.max(.064,r*1.4));
  return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())).translate(...A.clone().lerp(B,.5).toArray());
 });
 function place(g){
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const q=pylonFootPoint(p.getX(i),p.getY(i),p.getZ(i),height);
   p.setXYZ(i,q.x,q.y,q.z);
  }
  g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 const quick=new T.Mesh(place(mergeGeometries(pieces)),steel);quick.receiveShadow=true;group.add(quick);
 for(const p of pieces)p.dispose();
 let active=false,triangles=0,materials=0;
 const ready=new Promise(resolve=>{
  let settled=false;const complete=(ok)=>{if(settled)return;settled=true;clearTimeout(timer);resolve(ok);};
  const timer=setTimeout(()=>complete(false),6200);
  loader.load('./assets/m07-pylon/pylone-tombe.glb',asset=>{
   asset.scene.updateMatrixWorld(true);
   asset.scene.traverse(o=>{
    if(!o.isMesh)return;
    const g=place(o.geometry.clone().applyMatrix4(o.matrixWorld));
    const mesh=new T.Mesh(g,o.material);
    mesh.name='Pylône · '+o.material.name;mesh.receiveShadow=true;model.add(mesh);
    triangles+=(g.index?.count??g.attributes.position.count)/3;materials++;
   });
   if(model.children.length){group.remove(quick);quick.geometry.dispose();steel.dispose();active=true;}
   complete(active);
  },undefined,()=>complete(false));
 });
 return {group,ready,stats:()=>({blender:active,triangles,materials,beams:PYLON_AXES.length})};
}
