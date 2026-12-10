import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const BIO_PORTAL_URL=new URL('./assets/m13/bio-portal.pwm.gz',import.meta.url);

export function createM13BioPortal(T,parent,mats,room,y,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / sas sud du BIO-LAB';
 group.position.set(room.x,y,room.z+room.d/2);parent.add(group);
 const palette=Object.fromEntries([
  ['concrete','concrete',0x909a9d,.04],['trim','dark',0x57616a,.33],['steel','steel',0x9caab0,.49],
  ['enamel','steel',0xaebabb,.12]
 ].map(([k,source,c,metalness])=>{
  const m=mats[source].clone();m.color.setHex(c);m.metalness=metalness;m.roughness=1;
  m.emissive.setHex(c);m.emissiveIntensity=k==='enamel'?.17:.09;
  return [k,m];
 }));
 palette.glass=new T.MeshStandardMaterial({color:0x427488,metalness:.24,roughness:.27});
 palette.lamp=new T.MeshStandardMaterial({color:0xa8d7e7,emissive:0x9bd6f0,emissiveIntensity:.75,roughness:.38});
 let mode='loading',triangles=0,bytes=0,disposed=false;
 function add(geometry,material,x=0,y=0,z=0){
  const o=new T.Mesh(geometry,palette[material]);o.position.set(x,y,z);
  o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);
 }
 function fallback(){
  for(const s of [-1,1]) add(new T.BoxGeometry(.8,4.76,.86),'trim',s*4.44,2.38);
  add(new T.BoxGeometry(8.24,.61,.785),'steel',0,3.89);
  add(new T.BoxGeometry(9.68,.78,1.14),'trim',0,4.68);
  mode='native';
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(BIO_PORTAL_URL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Sas indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(p.triangles<=0||p.triangles>1800||p.primitives.length!==6||p.primitives.some(q=>!palette[q.material])){
    for(const q of p.primitives)q.geometry.dispose();throw Error('Sas hors budget');
   }
   for(const {geometry,material} of p.primitives)add(geometry,material);
   mode='blender';triangles=p.triangles;bytes=packed.byteLength;return true;
  }catch{if(!disposed)fallback();return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length}),dispose(){
  if(disposed)return;disposed=true;for(const o of group.children)o.geometry.dispose();
  for(const m of Object.values(palette))m.dispose();group.clear();group.removeFromParent();
 }};
}
