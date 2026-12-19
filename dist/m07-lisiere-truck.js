import {lisiereTruckParts} from './m07-lisiere-truck-meshes.js?v=1';
export const lisiereTruckPose=Object.freeze({x:-72,z:90.5,yaw:Math.PI-.2});
export function createLisiereTruck(T,{ground,mapReady=Promise.resolve(null)}){
 const g=new T.Group();g.name='Camion AEGIS · lisière';
 const {x,z,yaw}=lisiereTruckPose;g.position.set(x,ground(x,z),z);g.rotation.y=yaw;
 const mats={
  coat:new T.MeshStandardMaterial({name:'AEGIS · peinture oxydée',vertexColors:true,metalness:.27,roughness:.80}),
  dark:new T.MeshStandardMaterial({name:'AEGIS · acier et caoutchouc',vertexColors:true,metalness:.15,roughness:.91}),
  glass:new T.MeshStandardMaterial({name:'AEGIS · vitrage transparent',vertexColors:true,transparent:true,opacity:.30,roughness:.24,metalness:.03,envMapIntensity:.85,depthWrite:false,side:T.DoubleSide}),
  light:new T.MeshStandardMaterial({name:'AEGIS · lentilles de signalisation éteintes',vertexColors:true,roughness:.31,metalness:.21})
 };
 let triangles=0,bytes=0;const shade=new T.Color(),paint=new T.Color();
 for(const [kind,parts] of Object.entries(lisiereTruckParts)){
  const p=[],co=[],uv=[],faces=[];
  for(const [j,[v,f,c]] of parts.entries()){
   const offset=p.length/3;paint.setHex(c);
   for(const [i,[x,y,z]] of v.entries()){
    p.push(x,y,z);uv.push(x*1.05+z*.70+j*.179,y*1.77+z*.47-j*.11);
    const dust=(kind==='coat'||kind==='dark')? .87+.126*Math.sin(i*1.59+j*2.19)+.11*Math.min(1,y*.60):1;
    shade.copy(paint).multiplyScalar(dust);co.push(shade.r,shade.g,shade.b);
   }
   for(const f0 of f)for(const i of f0)faces.push(offset+i);
  }
  const geo=new T.BufferGeometry();
  for(const [name,data,size] of [['position',p,3],['color',co,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geo.setIndex(faces);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mats[kind]);mesh.name='Camion AEGIS · '+kind;mesh.receiveShadow=kind!=='glass';mesh.castShadow=kind==='coat'||kind==='dark';
  g.add(mesh);triangles+=faces.length/3;
  bytes+=geo.index.array.byteLength+Object.values(geo.attributes).reduce((n,a)=>n+a.array.byteLength,0);
 }
 const ready=mapReady.then(map=>{if(map){mats.coat.map=map;mats.coat.needsUpdate=true;}return !!map;});
 return {root:g,ready,stats:{triangles,bytes,draws:g.children.length}};
}
