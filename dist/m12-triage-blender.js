import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {attachNativeTriageCots} from './m12-room-objects.js?v=triage-1';

export const TRIAGE_MODEL=new URL('./assets/m12/triage-cots.pwm.gz',import.meta.url);
export function createBlenderTriageCots(T,root,mats,{fetchImpl=fetch,photoKit=null}={}){
 const group=new T.Group();group.name='AEGIS / brancards Blender de l’infirmerie';root.add(group);
 const palette={olive:0x829485,linen:0xc2bda5,seam:0x576a5e};
 const cloth=Object.fromEntries(Object.entries(palette).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:.92,metalness:0})]));
 const materials={...cloth,steel:mats.steel,rubber:mats.rubber};
 const meshes=[];let disposed=false,fallback=null,mode='loading',triangles=0,bytes=0;
 const ready=(async()=>{
  try{
   const res=await fetchImpl(TRIAGE_MODEL);if(!res.ok)throw Error('Modèle du triage indisponible');
   const packed=new Uint8Array(await res.arrayBuffer());if(disposed)return;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>4200||model.primitives.length!==5||model.primitives.some(p=>!materials[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Modèle du triage invalide');
   }
   await photoKit?.ready;
   if(disposed){for(const p of model.primitives)p.geometry.dispose();return;}
   if(photoKit)for(const p of model.primitives)if(cloth[p.material]&&p.geometry.attributes.uv)photoKit.bind(cloth[p.material],'linen');
   for(const p of model.primitives){
    const o=new T.Mesh(p.geometry,materials[p.material]);o.name='Infirmerie / brancards · '+p.material;
    o.userData.noWorldShadow=true;o.receiveShadow=true;group.add(o);meshes.push(o);
   }
   mode='blender';triangles=model.triangles;bytes=packed.byteLength;
  }catch{
   if(disposed)return;
   fallback=attachNativeTriageCots(T,group);mode='native';
  }
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:meshes.length}),dispose(){
  if(disposed)return;disposed=true;fallback?.dispose();
  for(const m of meshes)m.geometry.dispose();
  for(const m of Object.values(cloth))m.dispose();
  group.clear();group.removeFromParent();
 }};
}
