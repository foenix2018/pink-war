import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const BIO_SERVICE_URL=new URL('./assets/m13/bio-service.pwm.gz',import.meta.url);
export const BIO_SERVICE_BAYS=Object.freeze([{x:27,y:8,z:19},{x:53,y:8,z:19}].map(Object.freeze));

export function createM13BioService(T,parent,mats,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / baies de service murales du BIO-LAB';parent.add(group);
 const palette=Object.fromEntries([
  ['frame','dark',0x616d77,.35],['metal','steel',0xacbab9,.48],['enamel','steel',0xb7c4c0,.08],
  ['skirt','steel',0x657480,.25],['pipe','rust',0xb37255,.34]
 ].map(([k,source,c,metalness])=>{
  const m=k==='enamel'?new T.MeshStandardMaterial({roughnessMap:mats.concrete?.roughnessMap??null}):mats[source].clone();
  m.color.setHex(c);m.metalness=metalness;m.roughness=k==='enamel'?.84:1;
  if(k==='enamel'){m.emissive.setHex(c);m.emissiveIntensity=.16;}
  return [k,m];
 }));
 palette.light=new T.MeshStandardMaterial({color:0xb6dfdf,emissive:0xa9dfe8,emissiveIntensity:.31,roughness:.43});
 let mode='loading',triangles=0,bytes=0,disposed=false;
 function add(geometry,material,x=0,y=0,z=0){
  const o=new T.InstancedMesh(geometry,palette[material],BIO_SERVICE_BAYS.length),m=new T.Matrix4();
  for(const [i,s] of BIO_SERVICE_BAYS.entries())o.setMatrixAt(i,m.makeTranslation(s.x+x,s.y+y,s.z+z));
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(BIO_SERVICE_URL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Baies BIO-LAB indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(p.triangles<=0||p.triangles>1900||p.primitives.length!==6||p.primitives.some(q=>!palette[q.material])){
    for(const q of p.primitives)q.geometry.dispose();throw Error('Baies BIO-LAB hors budget');
   }
   for(const {geometry,material} of p.primitives)add(geometry,material);
   mode='blender';triangles=p.triangles*BIO_SERVICE_BAYS.length;bytes=packed.byteLength;return true;
  }catch{if(!disposed)mode='native-wall';return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length}),dispose(){
  if(disposed)return;disposed=true;for(const o of group.children){o.geometry.dispose();o.dispose?.();}
  for(const m of Object.values(palette))m.dispose();group.clear();group.removeFromParent();
 }};
}
