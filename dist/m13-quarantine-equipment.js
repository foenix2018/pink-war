import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

export const QUARANTINE_EQUIPMENT_ASSET=new URL('./assets/m13/quarantine-equipment.pwm.gz',import.meta.url);
export const isM13QuarantineEquipment=id=>/^stase-west-(cab|machine)-(-1|1)$/.test(id);
const type=s=>s.id.includes('-cab-')?'cab':'filter';
export const quarantineEquipmentMode=(done=[])=>done.includes('quarantine-data')?'liberee':done.includes('quarantine')?'ouverte':'surveillee';
const STATE={surveillee:[0xe7a861,'CONTRÔLE LOCAL'],ouverte:[0x8bcbd9,'ANNEXE OUVERTE'],liberee:[0x7ddeb6,'SORTIE AUTORISÉE']};
function makeDisplay(T){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=448;canvas.height=112;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 function draw(state){
  ctx.fillStyle='#061820';ctx.fillRect(0,0,448,112);
  ctx.fillStyle='#17313d';ctx.fillRect(0,0,448,42);
  ctx.fillStyle='#a1c2ca';ctx.font='22px monospace';ctx.fillText('PINK / TRAITEMENT AIR',14,30);
  ctx.fillStyle='#'+STATE[state][0].toString(16);ctx.font='bold 30px monospace';ctx.fillText(STATE[state][1],14,83);
  map.needsUpdate=true;
 }
 return {map,draw};
}
export function createM13QuarantineEquipment(T,parent,mats,fixtures,{fetchImpl=globalThis.fetch,photoKit=null}={}){
 const group=new T.Group();group.name='M13 / traitement de l’air, annexe de quarantaine';parent.add(group);
 const sites=fixtures.filter(s=>isM13QuarantineEquipment(s.id));
 const palette={dark:mats.dark.clone(),metal:mats.steel.clone(),pipe:mats.rust.clone(),
  enamel:new T.MeshStandardMaterial({color:0x9aaca1,roughness:.72,metalness:.18,roughnessMap:mats.steel.roughnessMap,emissive:0x7c8984,emissiveIntensity:.13}),
  lit:new T.MeshStandardMaterial({color:0xe7a861,emissive:0xe7a861,emissiveIntensity:.46,roughness:.57})};
 palette.dark.color.setHex(0x616d77);palette.metal.color.setHex(0x91a3aa);palette.pipe.color.setHex(0xa06649);palette.metal.roughness=.74;
 // Keep access grilles and return pipes legible against the high-contrast dusk sky.
 palette.metal.emissive.setHex(0x687d86);palette.metal.emissiveIntensity=.20;
 palette.dark.emissive.setHex(0x445667);palette.dark.emissiveIntensity=.13;
 palette.pipe.emissive.setHex(0x76513b);palette.pipe.emissiveIntensity=.32;
 const display=makeDisplay(T);
 palette.display=new T.MeshBasicMaterial({color:display?0xffffff:0x426371,map:display?.map??null,toneMapped:false});
 const shade=createContactShadows(T,group,sites.length,{rectangular:true,opacity:.59,name:'Ombres douces / équipements de quarantaine'});
 shade.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shade.update(sites.map(s=>({x:s.x,y:s.y+.027,z:s.z,w:s.w*1.14,d:s.d*1.22})));});
 const pose=new T.Object3D();
 function make(geo,key,kind,x=0,y=0,z=0){
  const at=sites.filter(s=>type(s)===kind),o=new T.InstancedMesh(geo,palette[key],at.length);
  const inverse=kind==='filter'?-1:1;
  for(const [i,s] of at.entries()){pose.position.set(s.x+x*inverse,s.y+y,s.z+z*inverse);pose.rotation.y=inverse<0?Math.PI:0;pose.updateMatrix();o.setMatrixAt(i,pose.matrix);}
  o.name=kind+' / '+key;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);return o;
 }
 let mode='loading',triangles=0,bytes=0,state='surveillee',disposed=false;
 display?.draw(state);
 const fallback=[
  make(new T.BoxGeometry(3.63,2.77,2.43),'metal','cab',0,1.63),
  make(new T.BoxGeometry(3.63,.37,3.35),'dark','filter',0,.19),
  make(new T.BoxGeometry(2.62,1.49,2.56),'enamel','filter',0,.98)
 ];
 function remove(o){o.geometry.dispose();o.dispose?.();o.removeFromParent();}
 const ready=(async()=>{
  try{
   if(sites.length!==4)throw Error('Emprises de quarantaine inattendues');
   const r=await fetchImpl(QUARANTINE_EQUIPMENT_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Équipements de quarantaine indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>4200||model.primitives.length!==10||new Set(model.primitives.map(a=>a.material)).size!==10||model.primitives.some(a=>{const [k,m]=a.material.split('-');return !['cab','filter'].includes(k)||!Object.hasOwn(palette,m)||m==='display';})){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Équipements de quarantaine hors budget');
   }
   await photoKit?.ready;
   if(disposed){for(const a of model.primitives)a.geometry.dispose();return false;}
   if(model.primitives.some(a=>a.material.endsWith('-enamel')&&a.geometry.attributes.uv))photoKit?.bindEnamel(palette.enamel);
   for(const {geometry,material} of model.primitives){const [k,m]=material.split('-');make(geometry,m,k);}
   make(new T.PlaneGeometry(.462,.099),'display','filter',0,1.395,1.288);
   for(const o of fallback)remove(o);
   mode='blender';triangles=model.triangles*2+4;bytes=packed.byteLength;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 function update(done=[]){
  const next=quarantineEquipmentMode(done);if(next===state)return;state=next;const c=STATE[next][0];
  palette.lit.color.setHex(c);palette.lit.emissive.setHex(c);display?.draw(next);
 }
 return {ready,update,stats:()=>({mode,state,triangles,bytes,batches:group.children.length-1,units:sites.length,shadows:shade.mesh.count}),
  dispose(){if(disposed)return;disposed=true;unwatch();shade.dispose();for(const o of [...group.children])remove(o);
   display?.map.dispose();for(const m of Object.values(palette))m.dispose();group.removeFromParent();}};
}
