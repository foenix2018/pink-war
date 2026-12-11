import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const ADMIN_DOOR_ASSET=new URL('./assets/m14/admin-doors.pwm.gz',import.meta.url);
export const RESEARCH_DOOR_ASSET=new URL('./assets/m14/research-doors.pwm.gz',import.meta.url);
export const ARCHIVE_DOOR_ASSET=new URL('./assets/m14/archive-doors.pwm.gz',import.meta.url);
export const NETWORK_DOOR_ASSET=new URL('./assets/m14/network-doors.pwm.gz',import.meta.url);
const description={
 locks:{asset:NETWORK_DOOR_ASSET,name:'Contrôle réseau',leaf:0x5c8799,leafFill:0x405964,lit:0xb4e9f4},
 data:{asset:ARCHIVE_DOOR_ASSET,name:'Archives de transition',leaf:0xb09d78,leafFill:0x75674b,lit:0xe9bd82},
 admin:{asset:ADMIN_DOOR_ASSET,name:'Administration',leaf:0x626e64,leafFill:0x475449,lit:0xb1e5f1},
 lab:{asset:RESEARCH_DOOR_ASSET,name:'Recherche Convergence',leaf:0x98b9bc,leafFill:0x647e85,lit:0xb8f7ff}
};
const faces=[['south',0,1,0],['north',0,-1,Math.PI],['west',-1,0,-Math.PI/2],['east',1,0,Math.PI/2]];
function positionsFor(room,id){
 if(room?.id!==id)return [];
 return faces.map(([face,nx,nz,yaw])=>({face,nx,nz,yaw,x:room.x+nx*room.w/2,z:room.z+nz*room.d/2,y:room.height}));
}
export const networkDoorPositions=room=>positionsFor(room,'locks');
export const networkDoorCollisions=room=>doorCollisions(room,'locks');
export const adminDoorPositions=room=>positionsFor(room,'admin');
export const researchDoorPositions=room=>positionsFor(room,'lab');
export const archiveDoorPositions=room=>positionsFor(room,'data');
export const archiveDoorCollisions=room=>doorCollisions(room,'data');
export const adminDoorCollisions=room=>doorCollisions(room,'admin');
export const researchDoorCollisions=room=>doorCollisions(room,'lab');
function doorCollisions(room,id){
 const depth=id==='admin'?.59:id==='data'?.64:id==='locks'?.65:.60;
 return positionsFor(room,id).flatMap(({face,nx,nz,x,z,y})=>{
  const part=(name,u,horizontal,depth,base,h)=>({id:'m14-'+id+'-'+face+'-'+name,kind:'porte coulissante',x:x+nz*u,z:z-nx*u,y:y+base,hx:nx?depth:horizontal,hz:nz?depth:horizontal,height:h,navPad:0});
  return [part('jamb-a',-4.855,.64,depth,.0,3.98),part('jamb-b',4.855,.64,depth,0,3.98),
   part('rail',0,5.49,.68,3.69,.92),part('infill',0,5.08,.373,4.41,3.59)];
 });
}
export const createM14NetworkDoors=(T,parent,mats,room,options)=>mountDoors(T,parent,mats,room,'locks',options);
export const createM14ArchiveDoors=(T,parent,mats,room,options)=>mountDoors(T,parent,mats,room,'data',options);
export const createM14AdminDoors=(T,parent,mats,room,options)=>mountDoors(T,parent,mats,room,'admin',options);
export const createM14ResearchDoors=(T,parent,mats,room,options)=>mountDoors(T,parent,mats,room,'lab',options);
function mountDoors(T,parent,mats,room,id,{fetchImpl=globalThis.fetch}={}){
 const positions=positionsFor(room,id),root=new T.Group(),spec=description[id];
 root.name='M14 / portes encastrées / '+spec.name;parent.add(root);
 const lit=new T.MeshBasicMaterial({color:spec.lit,toneMapped:false});
 const leaf=new T.MeshStandardMaterial({color:spec.leaf,metalness:id==='lab'?.16:.35,roughness:.65,emissive:spec.leafFill,emissiveIntensity:.36});
 const dark=mats.dark.clone(),steel=mats.steel.clone();
 dark.color.setHex(0x46525b);dark.emissive.setHex(0x263039);dark.emissiveIntensity=.33;
 steel.color.setHex(0x8c979d);steel.emissive.setHex(0x3e4d59);steel.emissiveIntensity=.34;
 const palette={dark,concrete:mats.concrete,steel,leaf,lit};
 const groups=positions.map(p=>{const g=new T.Group();g.name='Accès '+p.face;g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;root.add(g);return g;});
 let geos=[],triangles=0,bytes=0,mode='loading',disposed=false;
 function attach(batches){
  for(const p of batches){
   geos.push(p.geometry);
   const instances=new T.InstancedMesh(p.geometry,palette[p.material],groups.length);
   for(let i=0;i<groups.length;i++){
    const g=groups[i];g.updateMatrix();instances.setMatrixAt(i,g.matrix);
   }
   instances.instanceMatrix.needsUpdate=true;
   instances.name=spec.name+' / '+p.material;
   instances.receiveShadow=p.material!=='lit';
   instances.userData.noWorldShadow=true;
   root.add(instances);
  }
 }
 const fallback=()=>{
  const geometry=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
  attach([[-4.855,4.855].map(x=>({material:'dark',geometry:geometry(1.28,3.98,1.18,x,1.99,0)})),{material:'dark',geometry:geometry(10.98,.92,1.36,0,4.15,0)},{material:'concrete',geometry:geometry(10.16,3.59,.60,0,6.20,0)}].flat());
 };
 fallback();
 function clear(){for(const g of geos)g.dispose();geos=[];for(const o of [...root.children])if(o.isInstancedMesh){o.dispose();o.removeFromParent();}}
 const ready=(async()=>{
  try{
   const r=await fetchImpl(spec.asset,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Modèle de porte manquant');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>2700||packed.length>38000||
      model.primitives.length!==5||new Set(model.primitives.map(a=>a.material)).size!==5||
      model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Porte M14 hors budget');
   }
   clear();attach(model.primitives);triangles=model.triangles;bytes=packed.length;mode='blender';return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,doors:groups.length,batches:geos.length}),dispose(){
  if(disposed)return;disposed=true;clear();lit.dispose();leaf.dispose();dark.dispose();steel.dispose();root.removeFromParent();
 }};
}
