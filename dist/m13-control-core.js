import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const CONTROL_CORE_ASSET=new URL('./assets/m13/control-core.pwm.gz',import.meta.url);
export function createM13ControlCore(T,parent,mats,site,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / réacteur de contrôle';group.position.set(site.x,site.y,site.z);parent.add(group);
 const palette={
  base:new T.MeshStandardMaterial({color:0x36434f,roughness:.72,metalness:.25,emissive:0x293848,emissiveIntensity:.31}),
  steel:new T.MeshStandardMaterial({color:0x879aa7,roughness:.62,metalness:.42,emissive:0x40525c,emissiveIntensity:.38}),
  body:new T.MeshStandardMaterial({color:0x546a76,roughness:.68,metalness:.23,emissive:0x344953,emissiveIntensity:.32}),
  sleeve:new T.MeshStandardMaterial({color:0x9b6b51,roughness:.73,metalness:.19,emissive:0x5d4031,emissiveIntensity:.26}),
  pulse:new T.MeshStandardMaterial({color:0xe756a2,roughness:.6,emissive:0xff68b3,emissiveIntensity:1.04}),
  status:new T.MeshBasicMaterial({color:0xe6a062,toneMapped:false})
 };
 if(mats.steel.roughnessMap)palette.steel.roughnessMap=mats.steel.roughnessMap;
 const add=(geometry,material,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geometry,palette[material]);o.position.set(x,y,z);o.name='Réacteur / '+material;o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);return o;
 };
 const fallback=[
  add(new T.CylinderGeometry(3.13,3.37,1.52,20),'base',0,.76),
  add(new T.CylinderGeometry(1.05,1.24,17.4,18),'body',0,10.05),
  add(new T.CylinderGeometry(2.40,3.08,1.30,20),'steel',0,19.89)
 ];
 for(const y of [4.1,8.7,13.2,17.1]){
  const o=add(new T.TorusGeometry(1.93,.11,6,24),'pulse',0,y);o.rotation.x=Math.PI/2;fallback.push(o);
 }
 let mode='loading',triangles=0,bytes=0,disposed=false,stopped=false;
 function setStopped(next){
  next=Boolean(next);if(next===stopped)return;stopped=next;
  palette.pulse.color.setHex(stopped?0x67535d:0xe756a2);
  palette.pulse.emissiveIntensity=stopped?0:1.04;
  // Small standby indicator remains while the electrical rings themselves extinguish.
  palette.status.color.setHex(stopped?0x8aa5a1:0xe6a062);
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(CONTROL_CORE_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Réacteur M13 indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>9000||packed.length>125000||
      model.primitives.length!==6||new Set(model.primitives.map(a=>a.material)).size!==6||
      model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Réacteur M13 hors budget');
   }
   for(const p of model.primitives)add(p.geometry,p.material);
   for(const o of fallback){o.geometry.dispose();o.removeFromParent();}
   triangles=model.triangles;bytes=packed.length;mode='blender';return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,setStopped,stats:()=>({mode,triangles,bytes,batches:group.children.length,stopped}),
  dispose(){if(disposed)return;disposed=true;for(const o of [...group.children])o.geometry.dispose();
   for(const m of Object.values(palette))m.dispose();group.removeFromParent();}};
}
