import {m15FurnitureFinish} from './m15-hf-materials.js?v=1';
import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';
import {fetchN16Asset as fetchCampaignAsset} from './n16-startup-budget.js';

export const ARCHIVE_READING=Object.freeze({
 'lab-suite-0-furn-0':{asset:new URL('./assets/m15/chimie-spectrometrie.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'lab-suite-0-furn-1':{asset:new URL('./assets/m15/chimie-echantillons.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'lab-suite-1-furn-0':{asset:new URL('./assets/m15/biologie-microscopie.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'lab-suite-1-furn-1':{asset:new URL('./assets/m15/biologie-documentation.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'lab-suite-2-furn-0':{asset:new URL('./assets/m15/sterile-enceinte.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'lab-suite-2-furn-1':{asset:new URL('./assets/m15/sterile-rangement.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'lab-suite-3-furn-0':{asset:new URL('./assets/m15/observation-consoles.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'lab-suite-3-furn-1':{asset:new URL('./assets/m15/observation-enregistreurs.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'archives-suite-0-furn-0':{asset:new URL('./assets/m15/registres-rayons.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'archives-suite-0-furn-1':{asset:new URL('./assets/m15/registres-depouillement.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'archives-suite-3-furn-0':{asset:new URL('./assets/m15/transferts-numerisation.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'archives-suite-3-furn-1':{asset:new URL('./assets/m15/transferts-expedition.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'data-suite-0-furn-0':{asset:new URL('./assets/m15/donnees-calcul.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'data-suite-0-furn-1':{asset:new URL('./assets/m15/donnees-calcul.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'data-suite-1-furn-0':{asset:new URL('./assets/m15/donnees-optique.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'data-suite-1-furn-1':{asset:new URL('./assets/m15/donnees-optique.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'data-suite-2-furn-0':{asset:new URL('./assets/m15/donnees-cartouches.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'data-suite-2-furn-1':{asset:new URL('./assets/m15/donnees-cartouches.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'data-suite-3-furn-0':{asset:new URL('./assets/m15/donnees-supervision.pwm.gz?v=100-blender',import.meta.url),yaw:-Math.PI/2},
 'data-suite-3-furn-1':{asset:new URL('./assets/m15/donnees-telemetrie.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'destruct-suite-0-furn-0':{asset:new URL('./assets/m15/technique-thermique.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'destruct-suite-0-furn-1':{asset:new URL('./assets/m15/technique-filtration.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'destruct-suite-1-furn-0':{asset:new URL('./assets/m15/technique-distribution.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'destruct-suite-1-furn-1':{asset:new URL('./assets/m15/technique-verification.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'destruct-suite-2-furn-0':{asset:new URL('./assets/m15/technique-isolement.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'destruct-suite-2-furn-1':{asset:new URL('./assets/m15/technique-balisage.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'destruct-suite-3-furn-0':{asset:new URL('./assets/m15/technique-etabli.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'destruct-suite-3-furn-1':{asset:new URL('./assets/m15/technique-servante.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'pods-suite-0-furn-0':{asset:new URL('./assets/m15/stase-surveillance.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'pods-suite-0-furn-1':{asset:new URL('./assets/m15/stase-divan.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'pods-suite-1-furn-0':{asset:new URL('./assets/m15/stase-lit.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'pods-suite-1-furn-1':{asset:new URL('./assets/m15/stase-chariot.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'access-shelter--1-console':{asset:new URL('./assets/m15/abri-controle-acces.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI/2,ceiling:3.4},
 'access-shelter-1-console':{asset:new URL('./assets/m15/abri-controle-acces.pwm.gz?v=100-blender',import.meta.url),yaw:-Math.PI/2,ceiling:3.4},
 'security-shelter--1-console':{asset:new URL('./assets/m15/abri-garde-radio.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI/2,ceiling:3.4},
 'security-shelter-1-console':{asset:new URL('./assets/m15/abri-garde-radio.pwm.gz?v=100-blender',import.meta.url),yaw:-Math.PI/2,ceiling:3.4},
 'archives-suite-1-furn-0':{asset:new URL('./assets/m15/archives-fonds-papier.pwm.gz',import.meta.url),yaw:0},
 'archives-suite-1-furn-1':{asset:new URL('./assets/m15/archives-negatifs.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'archives-suite-2-furn-0':{asset:new URL('./assets/m15/archives-lecture.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI},
 'archives-suite-2-furn-1':{asset:new URL('./assets/m15/archives-index.pwm.gz?v=100-blender',import.meta.url),yaw:0},
 'arena-shelter--1-console':{asset:new URL('./assets/m15/abri-premiers-secours.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI/2,ceiling:3.4},
 'arena-shelter-1-console':{asset:new URL('./assets/m15/abri-transmissions.pwm.gz?v=100-blender',import.meta.url),yaw:-Math.PI/2,ceiling:3.4},
 'evac-shelter--1-console':{asset:new URL('./assets/m15/abri-accueil-evac.pwm.gz?v=100-blender',import.meta.url),yaw:Math.PI/2,ceiling:3.4},
 'evac-shelter-1-console':{asset:new URL('./assets/m15/abri-reserve-evac.pwm.gz?v=100-blender',import.meta.url),yaw:-Math.PI/2,ceiling:3.4},
});

// Only opted-in chapter loaders use a bounded queue. Start each asset's
// deadline when it obtains a slot, not while the browser waits behind dozens
// of competing requests. A whole-phase deadline preserves recovery on 4G.
export function createArchiveDownloadQueue(fetchImpl,{concurrency=3,fetchTimeout=12000,phaseTimeout=18000}={}){
 const controller=new AbortController(),waiting=[];let active=0,ended=false;
 const width=Math.max(1,Math.min(4,Number(concurrency)||1));
 function stop(){if(ended)return;ended=true;clearTimeout(timer);controller.abort();while(waiting.length)waiting.shift().reject(new Error('Mobilier : délai du secteur dépassé'));}
 const timer=setTimeout(stop,phaseTimeout);
 function pump(){while(!ended&&active<width&&waiting.length){const job=waiting.shift();active++;
  fetchCampaignAsset(job.asset,{fetchFile:fetchImpl,signal:controller.signal,timeout:fetchTimeout})
   .then(job.resolve,job.reject).finally(()=>{active--;pump();});
 }}
 function get(asset){return new Promise((resolve,reject)=>{if(ended){reject(new Error('Mobilier : téléchargement interrompu'));return;}waiting.push({asset,resolve,reject});pump();});}
 return {get,stop,finish(){clearTimeout(timer);}};
}
export function attachArchiveReading(T,parent,plans,renderFallback,{fetchImpl=globalThis.fetch,steelSurface,photoKit=null,catalog=ARCHIVE_READING,fetchTimeout=6000,downloadConcurrency=0,phaseTimeout=18000,distanceCull=false}={}){
 const group=new T.Group();group.name='PINK / Mobilier des annexes';parent.add(group);
 const make=(color,emissive,roughness=.64,metalness=.27)=>new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:.24});
 const mat={dark:make(0x293740,0x354752),steel:make(0x8c9497,0x8b948b),tan:make(0xaf835a,0x896a55,.83,.03),paper:make(0xe4ddbb,0x998e6d,.86,.02),slate:make(0x51656c,0x374b56),screen:make(0x6daaa5,0x44877c,.25,.13),pane:new T.MeshPhysicalMaterial({color:0x9bd3e5,transparent:true,opacity:.22,roughness:.2,metalness:.06,depthWrite:false})};
 if(steelSurface?.normalMap)for(const m of [mat.steel,mat.slate]){m.normalMap=steelSurface.normalMap;m.roughnessMap=steelSurface.roughnessMap;m.normalScale.set(.27,.27);}
 const finishMaterials=new Map();
 function finish(p,x){
  const role=m15FurnitureFinish(p.id,x.material),base=mat[x.material];
  if(!photoKit||!role||!x.geometry.attributes.uv)return base;
  const key=x.material+'-'+role;if(!finishMaterials.has(key)){const m=base.clone();if(photoKit.bind(m,role))finishMaterials.set(key,m);else{m.dispose();return base;}}
  return finishMaterials.get(key);
 }
 const data=plans.filter(p=>Object.hasOwn(catalog,p.id)),states={},fallbacks=new Set(),fixedGroups=new Map();let viewPos=null,viewCell='';
 // Only on compact mobile: distant indoor pieces cannot be seen through a sealed wall.
 // Hysteresis preserves open-door views and avoids flicker on zone boundaries.
 const visible=(id,o)=>{if(!distanceCull||!viewPos||id.startsWith('abri-')||id.includes('-shelter-'))return;const d=Math.hypot(o.position.x-viewPos.x,o.position.z-viewPos.z);o.visible=d<=(o.visible?76:66);};
 const update=p=>{if(!distanceCull||!p)return;const k=Math.floor(p.x/7)+','+Math.floor(p.z/7);if(k===viewCell)return;viewCell=k;viewPos={x:p.x,z:p.z};for(const [id,o] of fixedGroups)visible(id,o);};
 const shadow=createContactShadows(T,group,data.length,{opacity:.40,rectangular:true});
 shadow.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shadow.update(data.map(p=>({x:p.x,y:p.y+.021,z:p.z,w:p.w+.27,d:p.d+.26})));});
 let disposed=false;
 const sources=new Map(),downloads=downloadConcurrency?createArchiveDownloadQueue(fetchImpl,{concurrency:downloadConcurrency,fetchTimeout,phaseTimeout}):null;
 function obtain(asset){
  if(!sources.has(asset.href))sources.set(asset.href,(async()=>{
   let bytes;
   if(downloads)bytes=await downloads.get(asset);
   else{const r=await fetchImpl(asset,{signal:globalThis.AbortSignal?.timeout?.(fetchTimeout)});if(!r.ok)throw Error('Mobilier indisponible');bytes=await r.arrayBuffer();}
   const packed=new Uint8Array(bytes);
   if(packed.length>42000)throw Error('Mobilier hors budget');
   const raw=gunzipSync(packed);return {buffer:raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),bytes:packed.length};
  })());
  return sources.get(asset.href);
 }
 const ready=Promise.all(data.map(async p=>{
  const fallback=renderFallback([p]);fallbacks.add(fallback);
  states[p.id]={mode:'native'};
  try{
   const {buffer,bytes}=await obtain(catalog[p.id].asset);if(disposed)return false;
   const model=parsePWM(T,buffer);
   if(!model.triangles||model.triangles>4200||model.primitives.some(x=>!Object.hasOwn(mat,x.material))){
    for(const x of model.primitives)x.geometry.dispose();throw Error('Géométrie hors budget');
   }
   await photoKit?.ready;
   if(disposed){for(const x of model.primitives)x.geometry.dispose();return false;}
   const o=new T.Group();o.position.set(p.x,p.y,p.z);o.rotation.y=catalog[p.id].yaw;group.add(o);fixedGroups.set(p.id,o);visible(p.id,o);
   for(const x of model.primitives){const m=new T.Mesh(x.geometry,finish(p,x));m.receiveShadow=true;m.userData.noWorldShadow=true;o.add(m);}
   fallback.dispose();fallbacks.delete(fallback);
   states[p.id]={mode:'blender',triangles:model.triangles,bytes};return true;
  }catch(error){states[p.id].reason=error.name;return false;}
 })).finally(()=>downloads?.finish());
 return {ready,update,visibility:()=>({visible:[...fixedGroups.values()].filter(o=>o.visible).length,total:fixedGroups.size}),stats:()=>states,dispose(){if(disposed)return;disposed=true;downloads?.stop();sources.clear();fixedGroups.clear();unwatch();shadow.dispose();for(const f of fallbacks)f.dispose();group.traverse(o=>o.geometry?.dispose());Object.values(mat).forEach(m=>m.dispose());for(const m of finishMaterials.values())m.dispose();finishMaterials.clear();group.removeFromParent();}};
}
