import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const LAB_STRUCTURE_ASSET=new URL('./assets/m14/lab-structure.pwm.gz',import.meta.url);
function frameRun(w,room,y,from,to){
 const alongX=w.w>w.d;
 const side=Math.sign(alongX?room.z-w.z:room.x-w.x);
 if(!side||to-from<.9)return [];
 const count=Math.ceil((to-from)/2.6),pitch=(to-from)/count;
 return Array.from({length:count},(_,i)=>{
  const at=from+(i+.5)*pitch;
  return {wall:w.id,room:room.id,
   x:alongX?at:w.x+side*w.w/2,y,z:alongX?w.z+side*w.d/2:at,
   yaw:alongX?(side>0?0:Math.PI):side*Math.PI/2,
   width:pitch-.036,inside:alongX?[0,side]:[side,0],
  };
 });
}
export function planM14LabStructure(room,walls,spaces){
 if(!room)return [];
 const y=room.height+room.h/2;
 const gallery=walls.filter(w=>w.y===room.height&&w.id.startsWith('lab-')&&w.material==='wall'&&w.w>=8&&w.d<1)
  .flatMap(w=>frameRun(w,room,y,w.x-w.w/2+.71,w.x+w.w/2-.71));
 if(!spaces)return gallery;
 const annexes=spaces.rooms.filter(r=>r.room===room.id).flatMap(r=>
  spaces.walls.filter(w=>w.kind==='partition'&&w.id.startsWith(r.id+'-')).flatMap(w=>{
   const mid=r.y+w.h*.5;
   if(/-side-[ab]$/.test(w.id))return frameRun(w,r,w.id==='s14-lab-1-side-a'?r.y+3.68:mid,w.x-w.w/2+.70,w.x+w.w/2-.76);
   // The existing screens and their wall clips occupy the centre of the back wall.
   // Split the service run rather than putting the profile behind the glass or cables.
   if(w.id===r.id+'-back')return [
    ...frameRun(w,r,mid,w.z-w.d/2+.67,r.z-1.54),
    ...frameRun(w,r,mid,r.z+1.54,w.z+w.d/2-.67),
   ];
   return []; // No trim on the door jambs, lintel or ceiling.
  }));
 return [...gallery,...annexes];
}
export function createM14LabStructure(T,parent,mats,positions,{fetchImpl=globalThis.fetch}={}){
 const root=new T.Group();root.name='M14 / ossature technique de Recherche';parent.add(root);
 const dark=mats.dark.clone(),steel=mats.steel.clone();
 dark.color.setHex(0x39464d);dark.emissive.setHex(0x34444b);dark.emissiveIntensity=.33;
 steel.color.setHex(0x98aeb4);steel.emissive.setHex(0x657980);steel.emissiveIntensity=.41;
 const palette={dark,steel,
  conduit:new T.MeshStandardMaterial({color:0x9a6f51,roughness:.45,metalness:.48,emissive:0x694e40,emissiveIntensity:.39}),
  lit:new T.MeshBasicMaterial({color:0xa1d8e6,toneMapped:false}),
 };
 const o=new T.Object3D();
 const frames=positions.map(p=>{
  o.position.set(p.x,p.y,p.z);o.rotation.y=p.yaw;o.scale.set(p.width/2.4,1,1);o.updateMatrix();return o.matrix.clone();
 });
 let parts=[],mode='loading',triangles=0,bytes=0,disposed=false;
 function attach(primitives){
  parts=primitives.map(p=>{
   const m=new T.InstancedMesh(p.geometry,palette[p.material],frames.length);
   frames.forEach((f,i)=>m.setMatrixAt(i,f));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
   m.name='Ossature Recherche / '+p.material;m.receiveShadow=p.material!=='lit';m.userData.noWorldShadow=true;root.add(m);return m;
  });
 }
 function clear(){for(const m of parts){m.geometry.dispose();m.dispose();m.removeFromParent();}parts=[];}
 const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
 attach([{material:'dark',geometry:box(2.4,.51,.10,0,0,.051)},
         {material:'steel',geometry:box(2.4,.10,.32,0,-.211,.162)}]);
 const ready=(async()=>{
  try{
   const r=await fetchImpl(LAB_STRUCTURE_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Ossature indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   if(packed.length>18000)throw Error('Ossature hors budget réseau');
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>960||model.primitives.length!==4||new Set(model.primitives.map(a=>a.material)).size!==4||model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Ossature hors budget géométrique');
   }
   clear();attach(model.primitives);mode='blender';bytes=packed.length;triangles=model.triangles;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,modules:positions.length,batches:parts.length}),dispose(){
  if(disposed)return;disposed=true;clear();for(const m of Object.values(palette))m.dispose();root.removeFromParent();
 }};
}
