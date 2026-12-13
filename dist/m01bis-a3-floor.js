const TAU=Math.PI*2;
const clamp=n=>Math.min(1,Math.max(0,n));
export const A3_FLOOR_NAME='Patine du béton fracassé · béton humide de terrasse';
export const A3_FINISHES=Object.freeze([
 Object.freeze({id:'Béton balayé · rampe',rgb:[155,153,148],tint:0xa7a39c,rough:.96,normal:.35}),
 Object.freeze({id:'Béton taloché · terrasse',rgb:[153,153,149],tint:0xa29f98,rough:.93,normal:.25}),
 Object.freeze({id:'Béton lissé · cabine',rgb:[155,153,146],tint:0xa6a29c,rough:.90,normal:.17})
]);
export function a3FloorFamily(vertices){
 const xs=vertices.map(v=>v[0]),zs=vertices.map(v=>v[2]);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
 if(maxX<107.42&&minZ>-93.74&&maxZ<-90.97)return 0;
 if(minX>109.48&&maxX<121.16&&minZ>-99.80&&maxZ<-95.19)return 2;
 return 1;
}
function makeFinishMaps(T,finish,which,low){
 const n=low?128:256,height=new Float32Array(n*n),col=new Uint8Array(n*n*4),nor=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4);
 let seed=8660+766*which;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const grids=[5,14,32].map(k=>({k,a:Float32Array.from({length:k*k},()=>rand()-.5)}));
 function fleck(g,u,v){
  const px=u*g.k,py=v*g.k,a=Math.floor(px),b=Math.floor(py),X=px-a,Y=py-b;
  const x=X*X*(3-2*X),y=Y*Y*(3-2*Y),k=g.k,at=(i,j)=>g.a[(i%k)+k*(j%k)];
  return (at(a,b)*(1-x)+at(a+1,b)*x)*(1-y)+(at(a,b+1)*(1-x)+at(a+1,b+1)*x)*y;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,j=y*n+x,index=j*4,r=rand()-.5;
  const slow=fleck(grids[0],u,v)*.62+fleck(grids[1],u,v)*.28+fleck(grids[2],u,v)*.10;
  const drift=.17*Math.sin(TAU*v)+.102*Math.cos(TAU*(2*v+u));
  const grooves=which===0?Math.pow(.5+.5*Math.cos(TAU*(u*(low?30:54)+drift)),10)*clamp(.65+1.25*fleck(grids[1],u,v)):0;
  const pores=r<-.476?-3.2*(.46+rand()):0;
  const grain=which===0?2.7:which===1?3.5:2.1;
  const tint=17*slow+r*grain+pores-6.2*grooves;
  for(let k=0;k<3;k++)col[index+k]=finish.rgb[k]+tint;
  const roughness=clamp(.895-.047*slow+.048*grooves+r*.033);
  rough[index]=rough[index+1]=rough[index+2]=Math.round(roughness*255);
  col[index+3]=rough[index+3]=nor[index+3]=255;
  height[j]=.5+.003*slow+r*.009+.003*pores-.025*grooves;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=4*(y*n+x),dx=(height[y*n+(x+1)%n]-height[y*n+(x+n-1)%n])*3.6,
   dy=(height[((y+1)%n)*n+x]-height[((y+n-1)%n)*n+x])*3.6,len=Math.hypot(dx,dy,1);
  nor[k]=128-127*dx/len;nor[k+1]=128-127*dy/len;nor[k+2]=128+127/len;
 }
 function tex(bytes,color){
  const t=new T.DataTexture(bytes,n,n,T.RGBAFormat,T.UnsignedByteType);
  t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.anisotropy=low?4:8;t.needsUpdate=true;
  return t;
 }
 return [tex(col,true),tex(nor,false),tex(rough,false)];
}
const concreteCache=new WeakMap();
function concrete(T,k,low){
 if(!concreteCache.has(T))concreteCache.set(T,new Map());
 const cache=concreteCache.get(T),key=k+':'+Number(low);
 if(!cache.has(key)){
  const f=A3_FINISHES[k],[map,normalMap,roughnessMap]=makeFinishMaps(T,f,k,low);
  const m=new T.MeshStandardMaterial({name:f.id,map,normalMap,roughnessMap,color:f.tint,
   roughness:f.rough,metalness:0,envMapIntensity:.12});
  m.normalScale.set(f.normal,f.normal);cache.set(key,m);
 }
 return cache.get(key);
}
function faceGroups(T,o,classify,count){
 o.updateWorldMatrix(true,false);
 const old=o.geometry,geo=old.clone(),p=old.attributes.position,a=old.index;
 const n=a?.count??p.count,X=new T.Vector3(),idx=Array.from({length:count},()=>[]);
 const world=i=>X.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).toArray();
 for(let i=0;i<n;i+=3){
  const face=[i,i+1,i+2].map(j=>a?a.getX(j):j),k=classify(face.map(world));
  idx[k].push(...face);
 }
 geo.setIndex(idx.flat());geo.clearGroups();
 let at=0;idx.forEach((v,k)=>{if(v.length)geo.addGroup(at,v.length,k);at+=v.length;});
 return {mesh:o,prevGeo:old,prevMat:o.material,geo,idx};
}
function activate(changes,materials){
 function setEnabled(on){
  for(const entry of changes){entry.mesh.geometry=on?entry.geo:entry.prevGeo;entry.mesh.material=on?materials(entry):entry.prevMat;}
 }
 setEnabled(true);return setEnabled;
}
export function attachA3Floor(T,root,{low=false}={}){
 const changes=[],materials=A3_FINISHES.map((_,k)=>concrete(T,k,low));
 root.traverse(o=>{if(o.isMesh&&o.material?.name===A3_FLOOR_NAME)changes.push(faceGroups(T,o,a3FloorFamily,3));});
 return {changes,materials,setEnabled:activate(changes,()=>materials)};
}
// Only the narrow exterior descent shares A3's swept concrete. The archives keep their stone flags.
export function attachArchiveRampFloor(T,root,{low=false}={}){
 const changes=[],m=concrete(T,0,low);
 root.traverse(o=>{
  if(!o.isMesh||o.material?.name!=='Patine du béton fracassé · dalles humides d’archives')return;
  const e=faceGroups(T,o,points=>points.every(([x,y,z])=>x>116.99&&x<120.11&&z<-65.87)?1:0,2);
  const uv=e.geo.attributes.uv;
  // Turn the broom marks across this ramp (the A3 climb is on the other world axis).
  if(uv)for(const i of new Set(e.idx[1]))uv.setXY(i,uv.getY(i),-uv.getX(i));
  changes.push(e);
 });
 return {changes,setEnabled:activate(changes,e=>[e.prevMat,m])};
}
