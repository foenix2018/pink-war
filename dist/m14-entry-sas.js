import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const ENTRY_SAS=Object.freeze({x:-100,y:8,z:77});
export const ENTRY_SAS_ASSET=new URL('./assets/m14/entry-sas.pwm.gz',import.meta.url);
export function entrySasCollisions(){
 const p=ENTRY_SAS,kind='portique du sas';
 return [
  ...[-1,1].flatMap((q,i)=>[
   {id:'m14-portique-socle-'+i,kind,x:p.x+q*3.23,z:p.z,y:p.y,hx:.786,hz:.883,height:.376,navPad:.08},
   {id:'m14-portique-pied-'+i,kind,x:p.x+q*3.23,z:p.z,y:p.y+.36,hx:.626,hz:.78,height:4.03,navPad:.08}
  ]),
  {id:'m14-portique-linteau',kind,x:p.x,z:p.z+.04,y:p.y+4.19,hx:3.817,hz:.82,height:.841,navPad:0}
 ];
}
export function createM14EntrySas(T,parent,mats,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M14 / portique extérieur de contrôle';group.position.set(ENTRY_SAS.x,ENTRY_SAS.y,ENTRY_SAS.z);parent.add(group);
 const palette={
  dark:new T.MeshStandardMaterial({color:0x45535d,roughness:.71,metalness:.28,emissive:0x293848,emissiveIntensity:.31}),
  steel:new T.MeshStandardMaterial({color:0x90a1ac,roughness:.61,metalness:.34,emissive:0x40525c,emissiveIntensity:.34}),
  concrete:mats.concrete.clone(),
  hazard:new T.MeshStandardMaterial({color:0xbe8a51,roughness:.65,metalness:.11,emissive:0x765633,emissiveIntensity:.21}),
  signal:new T.MeshBasicMaterial({color:0xff9a73,toneMapped:false})
 };
 if(mats.steel.roughnessMap)palette.steel.roughnessMap=mats.steel.roughnessMap;
 const add=(geometry,material,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geometry,palette[material]);o.position.set(x,y,z);o.name='Portique / '+material;o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);return o;
 };
 const fallback=[
  ...[-3.23,3.23].flatMap(x=>[add(new T.BoxGeometry(1.56,.31,1.75),'concrete',x,.16),add(new T.BoxGeometry(1.18,4,1.24),'dark',x,2.33)]),
  add(new T.BoxGeometry(7.5,.57,1.59),'dark',0,4.67)
 ];
 let mode='loading',triangles=0,bytes=0,disposed=false,bypassed=false;
 function setBypassed(next){
  next=Boolean(next);if(next===bypassed)return;bypassed=next;
  palette.signal.color.setHex(bypassed?0x8cdfeb:0xff9a73);
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(ENTRY_SAS_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Portique M14 indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>2700||packed.length>38000||
      model.primitives.length!==5||new Set(model.primitives.map(a=>a.material)).size!==5||
      model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Portique M14 hors budget');
   }
   for(const p of model.primitives)add(p.geometry,p.material);
   for(const o of fallback){o.geometry.dispose();o.removeFromParent();}
   triangles=model.triangles;bytes=packed.length;mode='blender';return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,setBypassed,stats:()=>({mode,triangles,bytes,batches:group.children.length,bypassed}),
  dispose(){if(disposed)return;disposed=true;for(const o of [...group.children])o.geometry.dispose();
   for(const m of Object.values(palette))m.dispose();group.removeFromParent();}};
}
