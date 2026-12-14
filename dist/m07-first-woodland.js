import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {bankSurfaceSampler} from './m07-cascade-bank.js';
import {makeM07RiverbedGeometry} from './m07-riverbed.js';

const route=[[51.0,-78.83,.64],[53.0,-79.27,1.05],[56.5,-80.54,1.27],[59.7,-81.08,1.39],
 [62.9,-82.08,1.41],[66.1,-83.12,1.32],[69.5,-84.62,1.21],[72.7,-85.01,.70]];
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
export const M07_DEADWOOD=Object.freeze([
 Object.freeze({id:'sapin-fendu',file:'soubois-sapin-fendu',a:[-88.9,66.1],b:[-86.74,62.12],scale:1.04}),
 Object.freeze({id:'chablis',file:'sousbois-chablis',a:[-78.75,61.20],b:[-77.05,57.35],scale:.91}),
]);
export function m07WoodlandLane(z){
 for(let i=1;i<route.length;i++){
  const [a,x,w]=route[i-1],[b,q,v]=route[i];
  if(z>=a&&z<=b){const t=(z-a)/(b-a);return {x:mix(x,q,t),half:mix(w,v,t)};}
 }
 return null;
}
export function m07WoodlandLaneCore(x,z){
 const p=m07WoodlandLane(z);return !!p&&Math.abs(x-p.x)<p.half*.80;
}
// Shared matching trunk footprints; no invisible barrier added to the path.
export function m07DeadwoodCollisions(ground){
 return M07_DEADWOOD.map(({id,a,b,scale})=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=ground(x,z);
  return {id,kind:'bois tombé',surface:'wood',x,z,y,height:.53*scale,top:y+.53*scale,
   hx:Math.hypot(dx,dz)*.465,hz:.245*scale,yaw:-Math.atan2(dz,dx),navPad:.16,shadowTerrain:true};
 });
}
export function woodlandFloorGeometry(T,surface,{low=false}={}){
 const positions=[],indices=[],color=[],uv=[],n=low?86:122,m=9,c=new T.Color(),dry=new T.Color(0x9b8e79),wet=new T.Color(0x776b59);
 for(let i=0;i<n;i++){
  const t=i/(n-1),z=mix(route[0][0],route.at(-1)[0],t),q=m07WoodlandLane(z);
  for(let j=0;j<m;j++){
   const k=2*j/(m-1)-1,s=Math.abs(k),x=q.x+k*(q.half+(.11*Math.sin(t*46+k*4)+.065*Math.sin(t*123+k))*s*s);
   positions.push(x,surface(x,z)+.035,z);
   uv.push(j/(m-1),t);
   c.copy(dry).lerp(wet,.12+s*.43+.29*Math.sin(z*.61+x*.83)**2).multiplyScalar(.88+.16*Math.sin(z*1.83-x*.71)**2);
   const endpoint=clamp(Math.min(t/.11,(1-t)/.10)),variation=.87+.13*Math.cos(z*.75+k*3.1)**2;
   color.push(c.r,c.g,c.b,endpoint*variation);
   if(i&&j){const q=i*m+j;indices.push(q-m-1,q-1,q-m,q-m,q-1,q);}
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['color',color,4],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();return g;
}
export function buildM07FirstWoodland(T,scene,terrain,{low=false,loader=new GLTFLoader()}={}){
 const surface=bankSurfaceSampler(terrain),root=new T.Group();root.name='Sous-bois · entrée forestière du niveau 7';scene.add(root);
 const tl=new T.TextureLoader(),soil=tl.load('./assets/m07-cascade-trail/schiste-humus.webp');
 soil.colorSpace=T.SRGBColorSpace;soil.anisotropy=low?3:6;
 const floor=new T.Mesh(woodlandFloorGeometry(T,surface,{low}),new T.MeshStandardMaterial({name:'Sous-bois · humus tassé',map:soil,
  roughness:1,transparent:true,alphaTest:.03,vertexColors:true,depthWrite:false,envMapIntensity:0}));
 floor.receiveShadow=true;root.add(floor);
 const bark=tl.load('./assets/m07-proctree/sapin-bark.webp');bark.colorSpace=T.SRGBColorSpace;bark.wrapS=bark.wrapT=T.RepeatWrapping;
 const finish=new T.MeshStandardMaterial({name:'Écorce humide de sapin tombé',color:0xb29c86,map:bark,vertexColors:true,roughness:.92,envMapIntensity:.12});
 const photos=[];
 const models=M07_DEADWOOD.map(({file,a,b,scale})=>{
  const P=new T.Vector3(a[0],surface(...a)-.085,a[1]),Q=new T.Vector3(b[0],surface(...b)-.025,b[1]);
  const d=Q.clone().sub(P),holder=new T.Group();holder.name='Chablis · '+file;root.add(holder);
  holder.position.copy(P);holder.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());
  holder.scale.set(Q.distanceTo(P)/4.5,scale,scale);
  const fallback=new T.Mesh(new T.CylinderGeometry(.16,.29,4.5,9).rotateZ(-Math.PI/2).translate(2.25,.25,0),new T.MeshStandardMaterial({color:0x5c4232,map:bark,roughness:.94}));
  fallback.receiveShadow=true;holder.add(fallback);
  return new Promise(resolve=>{
   let settled=false;const complete=(ok)=>{if(settled)return;settled=true;clearTimeout(timer);resolve(ok);};
   const timer=setTimeout(()=>complete(false),6500);
   loader.load('./assets/m07-deadwood/'+file+'.glb',result=>{
    result.scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;if(o.material.name.includes('corce'))o.material=finish;}});
    holder.add(result.scene);holder.remove(fallback);fallback.geometry.dispose();fallback.material.dispose();
    photos.push(file);complete(true);
   },undefined,()=>complete(false));
  });
 });
 const gravel=[];
 const patches=[[-87.1,66.8],[-87.08,60.9],[-79.80,64.7],[-78.7,57.8],[-84.35,55.8]];
 for(const [k,[x,z]] of patches.entries())for(let i=0;i<(low?4:6);i++){
  const a=.15+i*.046,px=x+Math.sin(k*3.3+i*1.42)*.74,pz=z+Math.cos(i*1.63+k*1.33)*.57,y=surface(px,pz);
  if(m07WoodlandLaneCore(px,pz)||y<0)continue;
  gravel.push({x:px,z:pz,a,b:a*.63,base:y-.19,top:y+.07+.019*i,water:0,bed:y,seed:477+i*29+k*43,angle:.32+i*.26,ex:false});
 }
 const rocks=new T.Mesh(makeM07RiverbedGeometry(T,gravel),new T.MeshStandardMaterial({name:'Pierres et débris du sous-bois',vertexColors:true,color:0x929280,roughness:.92}));
 rocks.receiveShadow=true;root.add(rocks);
 return {root,ready:Promise.all(models),stats:()=>({deadwood:photos.length,chips:gravel.length,terrainTriangles:floor.geometry.index.count/3})};
}
