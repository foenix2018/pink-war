import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {labCeilingFixtures} from './m13-mounted-signs.js';

export function staseMaintenanceLighting(room,floor) {
 if(room?.id!=='stase')return [];
 const Y=floor+room.h;
 return [
  ...[-12,-6,0,6,12].map(x=>({x:room.x+x,y:Y-1.10,z:room.z-6.1,color:0xffe6c6,power:146,range:22})),
  ...[-10,10].map(x=>({x:room.x+x,y:Y-.50,z:room.z+3.1,color:0xf8e2c5,power:78,range:18}))
 ];
}

export function createStaseCeiling282(T,root,room,floor,mats,{compact,light,brushed,fetchImpl=globalThis.fetch}={}) {
 const group=new T.Group();group.name='M13 / desserte de stase et éclairage de travail';root.add(group);
 if(room)group.position.set(room.x,floor+room.h,room.z);
 const palette={steel:mats.steel.clone(),dark:mats.dark.clone(),opal:mats.warm.clone()};
 for(const [key,material] of Object.entries(palette)){
  const opal=key==='opal',steel=key==='steel';
  const base=opal?0xf9dfbf:steel?0xb5c3cb:0x535f68;
  material.color.setHex(base);material.metalness=opal?0:steel?.5:.23;material.roughness=opal?.43:steel?.65:.80;
  if(brushed){
   material.map=brushed;material.emissiveMap=brushed;
   material.roughnessMap=null;
   material.normalMap=mats.concrete?.normalMap??null;material.normalScale?.set(opal?.018:.13,opal?.018:.13);
  }
  material.emissive.setHex(base);material.emissiveIntensity=opal?1.10:steel?.13:.10;
 }
 let mode='loading',triangles=0,bytes=0,disposed=false,sources=[];
 const coords=staseMaintenanceLighting(room,floor);
 function installLights(refit){
  const lamps=refit?coords:labCeilingFixtures(room,floor).filter(p=>p.m==='warm')
   .map(p=>({...p,y:p.y-.18,color:0xffb56a,power:26,range:14}));
  sources=lamps.map(p=>{const s=light?.(p.x,p.y,p.z,p.color,p.power,p.range);if(s&&refit)s.stase282=true;return s;}).filter(Boolean);
 }
 const ready=(async()=>{
  if(!coords.length){mode='absent';return false;}
  try{
   const url=new URL('./assets/m13/plafond282/'+(compact?'compact':'standard')+'.pwm.gz',import.meta.url);
   const res=await fetchImpl(url,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!res.ok)throw Error('Asset absent');
   const packed=new Uint8Array(await res.arrayBuffer());
   if(disposed)return false;
   if(packed.length>22000)throw Error('Taille inattendue');
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>1900||model.primitives.length!==3||new Set(model.primitives.map(a=>a.material)).size!==3||model.primitives.some(a=>!Object.hasOwn(palette,a.material))){
    model.primitives.forEach(a=>a.geometry.dispose());throw Error('Géométrie inattendue');
   }
   for(const a of model.primitives){
    const o=new T.Mesh(a.geometry,palette[a.material]);o.name='Plafond de stase / '+a.material;o.receiveShadow=a.material!=='opal';o.userData.noWorldShadow=true;group.add(o);
   }
   triangles=model.triangles;bytes=packed.length;mode='blender';installLights(true);return true;
  }catch{
   if(disposed)return false;
   // The legacy ceiling remains visually functional if its pack cannot be downloaded.
   const byMaterial=new Map();
   for(const p of labCeilingFixtures(room,floor)){
    const k=JSON.stringify([p.m,p.w,p.h,p.d]);if(!byMaterial.has(k))byMaterial.set(k,[]);byMaterial.get(k).push(p);
   }
   const matrix=new T.Matrix4();
   for(const [key,sites] of byMaterial){
    const [m,w,h,d]=JSON.parse(key);
    const o=new T.InstancedMesh(new T.BoxGeometry(w,h,d),mats[m],sites.length);
    sites.forEach((p,i)=>o.setMatrixAt(i,matrix.makeTranslation(p.x-room.x,p.y-floor-room.h,p.z-room.z)));
    o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);triangles+=12*sites.length;
   }
   mode='native';installLights(false);return false;
  }
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length,candidateLights:sources.length}),dispose(){
  if(disposed)return;disposed=true;for(const m of Object.values(palette))m.dispose();
  for(const o of group.children){o.geometry.dispose();o.dispose?.();}
  group.clear();group.removeFromParent();for(const s of sources)s.intensity=0;
 }};
}
