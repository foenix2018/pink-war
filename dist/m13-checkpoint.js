import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {CHECKPOINT_TOWERS,CHECKPOINT_GANTRY,CONTROL_LIGHTS,m13CheckpointMode} from './m13-checkpoint-plan.js';

export const CHECKPOINT_MODEL=new URL('./assets/m13/ordre-checkpoint.pwm.gz',import.meta.url);
export function createM13Checkpoint(T,parent,mats,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / poste de contrôle ORDRE';parent.add(group);
 const model=new T.Group();group.add(model);
 const palette=Object.fromEntries([
  ['concrete','concrete',0x87919b],['armor','dark',0x65727e],['steel','steel',0x8c9ca4]
 ].map(([k,source,c])=>{
  const m=mats[source].clone();m.color.setHex(c);m.roughness=.76;m.metalness=k==='concrete'?.04:.24;
  m.emissive.setHex(c);m.emissiveIntensity=.076;return [k,m];
 }));
 palette.glass=new T.MeshStandardMaterial({color:0x8aa9b6,roughness:.31,metalness:.10,transparent:true,opacity:.23,
  depthWrite:false,forceSinglePass:true,side:T.DoubleSide});
 palette.lens=new T.MeshStandardMaterial({color:0xb38b65,emissive:0xffbd76,emissiveIntensity:.31,roughness:.55});
 const signal=new T.MeshBasicMaterial({color:0xff674e,toneMapped:false});
 const ledGeometry=new T.BoxGeometry(1,1,1);
 for(const l of CONTROL_LIGHTS){
  const led=new T.Mesh(ledGeometry,signal);led.position.set(l.x,l.y,l.z);led.scale.set(l.w,l.h,.04);
  led.name='ORDRE / voyant d’accès';led.userData.noWorldShadow=true;group.add(led);
 }
 let state='controle',mode='loading',triangles=0,bytes=0,disposed=false;
 function add(geometry,material,x=0,y=0,z=0){
  const o=new T.Mesh(geometry,palette[material]);o.position.set(x,y,z);
  o.receiveShadow=material!=='glass';o.userData.noWorldShadow=true;model.add(o);return o;
 }
 function fallback(){
  for(const p of CHECKPOINT_TOWERS){
   add(new T.BoxGeometry(p.w*.90,.34,p.d*.94),'concrete',p.x,p.y+.17,p.z);
   add(new T.BoxGeometry(p.w*.82,p.h*.64,p.d*.86),'armor',p.x,p.y+p.h*.34,p.z);
   add(new T.BoxGeometry(p.w*.94,.40,p.d*.94),'steel',p.x,p.y+p.h*.67,p.z);
   add(new T.BoxGeometry(p.w*.84,1.71,p.d*.84),'glass',p.x,p.y+p.h*.78,p.z);
   add(new T.BoxGeometry(p.w*.94,.70,p.d*.94),'steel',p.x,p.y+p.h*.914,p.z);
  }
  const b=CHECKPOINT_GANTRY;add(new T.BoxGeometry(b.width,.72,b.depth),'steel',b.x,b.y-.06,b.z);
  triangles=model.children.length*12;mode='native';
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(CHECKPOINT_MODEL,{signal:globalThis.AbortSignal?.timeout?.(6500)});
   if(!r.ok)throw Error('Portique indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(p.triangles<=0||p.triangles>4000||p.primitives.length!==5||p.primitives.some(q=>!palette[q.material])){
    for(const q of p.primitives)q.geometry.dispose();throw Error('Portique hors budget');
   }
   for(const {geometry,material} of p.primitives)add(geometry,material);
   mode='blender';triangles=p.triangles;bytes=packed.byteLength;return true;
  }catch{if(!disposed)fallback();return false;}
 })();
 return {ready,update(done){
  const next=m13CheckpointMode(done);
  if(next!==state){state=next;signal.color.setHex(state==='autorise'?0x82c5b2:state==='relais'?0xffbd78:0xff674e);}
 },stats:()=>({mode,state,triangles,bytes,batches:model.children.length,towers:CHECKPOINT_TOWERS.length}),dispose(){
  if(disposed)return;disposed=true;model.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  for(const m of Object.values(palette))m.dispose();ledGeometry.dispose();signal.dispose();group.clear();group.removeFromParent();
 }};
}
