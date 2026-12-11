import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const MOTOR_DOORS_ASSET=new URL('./assets/m13/motor-doors.pwm.gz',import.meta.url);
export const MOTOR_DOORS_COMPACT=new URL('./assets/m13/motor-doors-compact.pwm.gz',import.meta.url);
const HALF_LEAF=1.99,HALF_DEPTH=.24,STOP_DISTANCE=4.18,LEAF_HEIGHT=3.54;
export function m13DoorPlan(rooms,y){
 return rooms.flatMap(r=>[
  ['sud',0,1,r.d/2,0],['nord',0,-1,r.d/2,Math.PI],
  ['est',1,0,r.w/2,Math.PI/2],['ouest',-1,0,r.w/2,-Math.PI/2]
 ].map(([side,nx,nz,edge,yaw])=>({id:r.id+'-'+side,x:r.x+nx*(edge-.49),z:r.z+nz*(edge-.49),y,yaw,nx,nz,tx:nz,tz:-nx,open:0,stay:0})));
}

export function createM13DoorController(rooms,y){
 const sites=m13DoorPlan(rooms,y);
 const colliders=sites.flatMap(s=>[-1,1].map(side=>({
  id:'porte-'+s.id+'-'+side,kind:'porte-motorisee',surface:'metal',passageDoor:true,x:0,z:0,y:s.y,
  height:LEAF_HEIGHT,hx:s.nx?HALF_DEPTH:HALF_LEAF,hz:s.nx?HALF_LEAF:HALF_DEPTH
 })));
 function transform(){
  for(const [i,s] of sites.entries())for(const [j,side] of [-1,1].entries()){
   const c=colliders[i*2+j],d=side*(2.008+s.open*STOP_DISTANCE);
   c.x=s.x+s.tx*d;c.z=s.z+s.tz*d;
  }
 }
 transform();
 let revision=0;
 function update(dt,actors){
  const step=Math.max(0,Math.min(.10,dt||0));
  let changed=false;
  for(const s of sites){
   const before=s.open;
   const approach=actors.some(a=>{
    if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.z)||(a.hp??1)<=0||Math.abs((a.elevation??a.y??s.y)-s.y)>6.5)return false;
    const dx=a.x-s.x,dz=a.z-s.z;
    return Math.abs(dx*s.nx+dz*s.nz)<10&&Math.abs(dx*s.tx+dz*s.tz)<6.05;
   });
   s.stay=approach?1.15:Math.max(0,s.stay-step);
   const target=Number(approach||s.stay>0);
   s.open=step===0?target:s.open<target?Math.min(target,s.open+step*2.7):Math.max(target,s.open-step*1.42);
   changed ||= s.open!==before;
  }
  if(changed){revision++;transform();}
 }
 return {sites,colliders,update,get revision(){return revision;}};
}

export function mountM13Doors(T,parent,controller,mats,{compact=false,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / portes coulissantes';parent.add(group);
 const palette={dark:mats.dark.clone(),shell:mats.steel.clone(),rail:mats.steel.clone(),
  insert:new T.MeshStandardMaterial({color:0x344c55,roughness:.72,metalness:.31})};
 palette.dark.color.setHex(0x5c6670);palette.rail.color.setHex(0x919ba6);
 palette.shell.color.setHex(0x718992);palette.shell.roughness=.69;
 // A trace of baked ambient fill keeps the unlit steel legible at night.
 palette.shell.emissive.setHex(0x5d727d);palette.shell.emissiveIntensity=.33;
 palette.rail.emissive.setHex(0x566776);palette.rail.emissiveIntensity=.27;
 palette.dark.emissive.setHex(0x303b45);palette.dark.emissiveIntensity=.22;
 palette.insert.emissive.setHex(0x263f49);palette.insert.emissiveIntensity=.29;
 const pose=new T.Object3D(),items=[];
 let synced=-1,mode='loading',triangles=0,bytes=0,disposed=false;
 function make(g,key,moving){
  const o=new T.InstancedMesh(g,palette[key],moving?controller.colliders.length:controller.sites.length);
  o.receiveShadow=true;o.userData.noWorldShadow=true;o.name=(moving?'Vantaux':'Rail')+' / '+key;
  group.add(o);const item={o,moving};items.push(item);write(item,true);return item;
 }
 function write({o,moving},initial=false){
  if(!initial&&!moving)return;
  for(const [i,s] of controller.sites.entries()){
   pose.rotation.y=s.yaw;
   if(moving){for(let j=0;j<2;j++){const c=controller.colliders[i*2+j];pose.position.set(c.x,c.y,c.z);pose.updateMatrix();o.setMatrixAt(i*2+j,pose.matrix);}}
   else{pose.position.set(s.x,s.y,s.z);pose.updateMatrix();o.setMatrixAt(i,pose.matrix);}
  }
  o.instanceMatrix.needsUpdate=true;
  // Default geometry bounds are computed once with enough padding to contain full leaf travel.
  if(initial){o.computeBoundingSphere();if(moving)o.boundingSphere.radius+=STOP_DISTANCE;}
 }
 const basic=[
  make(new T.BoxGeometry(3.98,3.49,.31).translate(0,1.779,0),'shell',true),
  make(new T.BoxGeometry(16.52,.213,.228).translate(0,3.584,.245),'dark',false)
 ];
 function remove(v){v.o.removeFromParent();v.o.geometry.dispose();v.o.dispose?.();items.splice(items.indexOf(v),1);}
 const ready=(async()=>{
  try{
   const r=await fetchImpl(compact?MOTOR_DOORS_COMPACT:MOTOR_DOORS_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Modèle de porte indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>(compact?780:1600)||model.primitives.length!==6||new Set(model.primitives.map(a=>a.material)).size!==6||model.primitives.some(a=>{const [k,m]=a.material.split('-');return !['leaf','frame'].includes(k)||!Object.hasOwn(palette,m);})){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Porte hors budget');
   }
   for(const {geometry,material} of model.primitives){const [k,m]=material.split('-'),moving=k==='leaf';
    make(geometry,m,moving);triangles+=(geometry.index?.count??geometry.attributes.position.count)/3*(moving?controller.colliders.length:controller.sites.length);}
   for(const v of basic)remove(v);
   mode='blender';bytes=packed.byteLength;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,sync:()=>{if(synced===controller.revision)return;synced=controller.revision;for(const v of items)write(v);},stats:()=>({mode,triangles,bytes,doors:controller.sites.length,batches:items.length}),
  dispose(){if(disposed)return;disposed=true;for(const v of [...items])remove(v);for(const m of Object.values(palette))m.dispose();group.removeFromParent();}};
}
