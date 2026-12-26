import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

export const DESK_CHAIR_ASSET=new URL('./assets/m14/desk-chair.pwm.gz',import.meta.url);
const setbacks={dispatch:.81,optics:1.19};
export function planM14Chairs(furniture){
 return furniture.filter(p=>Object.hasOwn(setbacks,p.type)).map(p=>({
  id:p.id+'-chair',desk:p.id,
  x:p.x+Math.sin(p.face)*setbacks[p.type],y:p.y,z:p.z+Math.cos(p.face)*setbacks[p.type],yaw:p.face,
 }));
}
export function m14ChairCollisions(positions){
 return positions.map(p=>({id:p.id,kind:'siège opérateur',x:p.x,z:p.z,y:p.y,hx:.295,hz:.295,height:.90,navPad:.07}));
}
export function createM14Chairs(T,parent,mats,positions,{fetchImpl=globalThis.fetch,photoKit=null}={}){
 const root=new T.Group();root.name='M14 / sièges opérateur';parent.add(root);
 const dark=mats.dark.clone(),steel=mats.steel.clone();
 dark.emissive.setHex(0x46525b);dark.emissiveIntensity=.33;
 steel.emissive.setHex(0x57616a);steel.emissiveIntensity=.41;
 const fabric=new T.MeshStandardMaterial({color:0x536e71,roughness:.89,emissive:0x3c5457,emissiveIntensity:.42});
 const palette={dark,steel,fabric};
 const shadow=createContactShadows(T,root,positions.length,{name:'M14 / assises : ombres',opacity:.68});
 shadow.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shadow.update(positions.map(p=>({x:p.x,z:p.z,y:p.y+.021,w:.76,d:.76})));});
 let parts=[],mode='loading',triangles=0,bytes=0,disposed=false;
 function attach(primitives){
  const pose=new T.Object3D();
  parts=primitives.map(p=>{
   const mesh=new T.InstancedMesh(p.geometry,palette[p.material],positions.length);
   for(const [i,s] of positions.entries()){pose.position.set(s.x,s.y,s.z);pose.rotation.y=s.yaw;pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);}
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.userData.noWorldShadow=true;
   mesh.name='Sièges / '+p.material;root.add(mesh);return mesh;
  });
 }
 function clear(){for(const m of parts){m.geometry.dispose();m.dispose();m.removeFromParent();}parts=[];}
 const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
 attach([{material:'steel',geometry:box(.12,.48,.12,0,.24,0)},{material:'fabric',geometry:box(.47,.075,.46,0,.48,0)},{material:'dark',geometry:box(.42,.42,.09,0,.70,.20)}]);
 const ready=(async()=>{
  try{
   const r=await fetchImpl(DESK_CHAIR_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Siège indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   if(packed.length>18000)throw Error('Siège hors budget');
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>1000||model.primitives.length!==3||new Set(model.primitives.map(a=>a.material)).size!==3||model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Siège hors budget');
   }
   await photoKit?.ready;
   if(disposed){for(const p of model.primitives)p.geometry.dispose();return false;}
   if(model.primitives.some(p=>p.material==='fabric'&&p.geometry.attributes.uv))photoKit?.bind(fabric,'seat');
   clear();attach(model.primitives);mode='blender';bytes=packed.length;triangles=model.triangles;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,stats:()=>({mode,bytes,triangles,chairs:positions.length,batches:parts.length}),dispose(){
  if(disposed)return;disposed=true;clear();unwatch();shadow.dispose();for(const m of Object.values(palette))m.dispose();root.removeFromParent();
 }};
}
