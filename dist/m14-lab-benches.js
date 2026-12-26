import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

export const BENCH_ASSETS={
 optics:new URL('./assets/m14/bench-optics.pwm.gz',import.meta.url),
 samples:new URL('./assets/m14/bench-samples.pwm.gz',import.meta.url),
};
export const selectM14LabBenches=plans=>plans.filter(p=>p.room==='lab'&&Object.hasOwn(BENCH_ASSETS,p.type));

export function createM14LabBenches(T,parent,plans,{fetchImpl=globalThis.fetch,photoKit=null}={}){
 const root=new T.Group();root.name='M14 / postes d’optique et de préparation';parent.add(root);
 const make=(color,roughness,metalness,emissive,emissiveIntensity)=>
  new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity});
 const palette={
  dark:make(0x374852,.71,.29,0x354752,.39),steel:make(0x98acb4,.37,.59,0x829398,.36),
  ceramic:make(0x9caeaa,.48,.07,0x819d9b,.33),cable:make(0x151c24,.89,.06,0x343b40,.28),
  amber:make(0xb27b43,.64,.26,0x925420,.53),lit:new T.MeshBasicMaterial({color:0x9fd6da,toneMapped:false}),
 };
 const shadows=createContactShadows(T,root,plans.length,{name:'M14 / postes de laboratoire : ombres',opacity:.68});
 shadows.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{
  shadows.update(on?plans.map(p=>({x:p.x,z:p.z,y:p.y+.021,w:p.w+.13,d:p.d+.13})):[]);
 });
 let disposed=false;
 const models=plans.map(p=>({p,mode:'loading',triangles:0,bytes:0,group:null}));
 const ready=Promise.all(models.map(async m=>{
  try{
   const r=await fetchImpl(BENCH_ASSETS[m.p.type],{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Modèle indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   if(packed.length>21000)throw Error('Banc hors budget réseau');
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>1700||model.primitives.length!==6
      ||new Set(model.primitives.map(a=>a.material)).size!==6||model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Banc hors budget géométrique');
   }
   await photoKit?.ready;
   if(disposed){for(const p of model.primitives)p.geometry.dispose();return false;}
   if(model.primitives.some(p=>p.material==='steel'&&p.geometry.attributes.uv))photoKit?.bind(palette.steel,'metal');
   const group=new T.Group();group.name='Recherche / '+m.p.type;group.position.set(m.p.x,m.p.y,m.p.z);group.rotation.y=m.p.face;
   for(const p of model.primitives){
    const mesh=new T.Mesh(p.geometry,palette[p.material]);mesh.name=p.material;
    mesh.receiveShadow=p.material!=='lit';mesh.userData.noWorldShadow=true;group.add(mesh);
   }
   root.add(group);m.group=group;m.mode='blender';m.bytes=packed.length;m.triangles=model.triangles;
   if(m.p.fallback)m.p.fallback.visible=false;
   return true;
  }catch{if(!disposed)m.mode='native';return false;}
 }));
 return {ready,stats:()=>({mode:models.length&&models.every(m=>m.mode==='blender')?'blender':models.some(m=>m.mode==='loading')?'loading':'native',
  benches:models.map(m=>({type:m.p.type,mode:m.mode,bytes:m.bytes,triangles:m.triangles,batches:m.group?.children.length??0}))}),
  dispose(){
   if(disposed)return;disposed=true;unwatch();shadows.dispose();
   for(const m of models){for(const mesh of m.group?.children??[])mesh.geometry.dispose();m.group?.removeFromParent();}
   for(const m of Object.values(palette))m.dispose();root.removeFromParent();
  }};
}
