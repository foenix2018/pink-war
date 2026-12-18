import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {labCeilingFixtures} from './m13-mounted-signs.js';

export function archivesCeilingPlan(room,y){
 if(room?.id!=='archives')return [];
 return [-7,7].map(dx=>({x:room.x+dx,y:y+room.h,z:room.z}));
}

export function createArchivesCeiling274(T,parent,room,y,mats,{compact,brushed,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / desserte suspendue Archives';parent.add(group);
 const sites=archivesCeilingPlan(room,y);
 const palette={steel:mats.steel.clone(),dark:mats.dark.clone()};
 for(const [name,m] of Object.entries(palette)){
  m.color.setHex(name==='steel'?0x9ca8b1:0x505963);m.metalness=name==='steel'?.37:.25;m.roughness=.76;
  if(brushed){m.map=brushed;m.emissiveMap=brushed;m.emissive.setHex(name==='steel'?0x9ca8b1:0x505963);m.emissiveIntensity=name==='steel'?.15:.09;m.roughnessMap=null;m.normalMap=mats.concrete?.normalMap??null;m.normalScale?.set(.16,.16);}
 }
 const matrix=new T.Matrix4();let mode='loading',triangles=0,bytes=0,disposed=false;
 function add(g,k,coords){
  const o=new T.InstancedMesh(g,palette[k],coords.length);
  coords.forEach(({x,y,z},i)=>o.setMatrixAt(i,matrix.makeTranslation(x,y,z)));
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;o.userData.noWorldShadow=true;
  o.name='Chemins de câbles / '+k;group.add(o);triangles+=(g.index?.count??g.attributes.position.count)/3*coords.length;
 }
 const ready=(async()=>{
  try{
   if(sites.length!==2)throw Error('emprise');
   const url=new URL('./assets/m13/plafond274/'+(compact?'compact':'standard')+'.pwm.gz',import.meta.url);
   const res=await fetchImpl(url,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!res.ok)throw Error('chemins indisponibles');
   const packed=new Uint8Array(await res.arrayBuffer());
   if(disposed)return false;
   if(packed.length>12000)throw Error('budget');
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>500||model.primitives.length!==2||new Set(model.primitives.map(a=>a.material)).size!==2||model.primitives.some(a=>!Object.hasOwn(palette,a.material))){
    model.primitives.forEach(a=>a.geometry.dispose());throw Error('géométrie inattendue');
   }
   for(const a of model.primitives)add(a.geometry,a.material,sites);
   mode='blender';bytes=packed.length;return true;
  }catch{
   if(disposed||!sites.length)return false;
   const shapes=new Map();
   for(const p of labCeilingFixtures(room,y).filter(p=>p.x!==room.x)){
    const k=[p.m,p.w,p.h,p.d].join('|');if(!shapes.has(k))shapes.set(k,[]);shapes.get(k).push(p);
   }
   for(const [k,coords] of shapes){const [m,w,h,d]=k.split('|');add(new T.BoxGeometry(+w,+h,+d),m,coords);}
   mode='native';return false;
  }
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length,trays:sites.length}),dispose(){
  if(disposed)return;disposed=true;for(const o of group.children){o.geometry.dispose();o.dispose?.();}
  for(const m of Object.values(palette))m.dispose();group.clear();group.removeFromParent();
 }};
}
