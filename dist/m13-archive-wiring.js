import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {mountServerCableRoutes,serverLoomPlan} from './server-cable-looms.js';

export const ARCHIVE_WIRING_ASSET=new URL('./assets/m13/archive-wiring.pwm.gz',import.meta.url);
export const ARCHIVE_WIRING_COMPACT_ASSET=new URL('./assets/m13/archive-wiring-compact.pwm.gz',import.meta.url);
export function archiveRackFeeds(layout){
 const racks=layout.RACKS.filter(r=>/^rack-[0-3]-[01]$/.test(r.id));
 const feeds=[];
 for(const a of racks.filter(r=>r.id.endsWith('-0'))){
  const b=racks.find(r=>r.id===a.id.slice(0,-1)+'1');
  if(b&&a.x===b.x&&a.y===b.y&&Math.abs(b.z-a.z-7)<.015&&Math.abs(a.h-3.8)<.015&&a.h===b.h)
   feeds.push({x:a.x,y:a.y,z:(a.z+b.z)/2,racks:[a,b]});
 }
 return feeds;
}
export function createM13ArchiveWiring(T,parent,layout,mats,{compact=false,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / desserte raccordée des baies';parent.add(group);
 const sites=archiveRackFeeds(layout);
 const palette={metal:mats.steel.clone(),mount:mats.dark.clone(),rubber:new T.MeshStandardMaterial({color:0x25282c,roughness:.71}),
  data:new T.MeshStandardMaterial({color:0x344c6b,roughness:.56,metalness:.08})};
 palette.metal.color.setHex(0x9ca9b5);palette.metal.roughness=.74;
 palette.mount.color.setHex(0x546478);
 let fallback,mode='loading',triangles=0,bytes=0,disposed=false;
 const pose=new T.Object3D();
 const ready=(async()=>{
  try{
   if(sites.length!==4)throw Error('Enveloppe des baies inattendue');
   const r=await fetchImpl(compact?ARCHIVE_WIRING_COMPACT_ASSET:ARCHIVE_WIRING_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Desserte des baies indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(p.triangles<=0||p.triangles>(compact?1100:1900)||p.primitives.length!==4||new Set(p.primitives.map(a=>a.material)).size!==4||p.primitives.some(a=>!Object.hasOwn(palette,a.material))){
    for(const a of p.primitives)a.geometry.dispose();throw Error('Desserte hors budget');
   }
   for(const {geometry,material} of p.primitives){
    const o=new T.InstancedMesh(geometry,palette[material],sites.length);
    for(const [i,s] of sites.entries()){pose.position.set(s.x,s.y,s.z);pose.updateMatrix();o.setMatrixAt(i,pose.matrix);}
    o.name='Desserte des baies / '+material;o.receiveShadow=true;o.userData.noWorldShadow=true;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();group.add(o);
   }
   mode='blender';triangles=p.triangles*sites.length;bytes=packed.byteLength;return true;
  }catch{
   if(disposed)return false;
   const routes=serverLoomPlan(T,13,layout).map(r=>({...r,signalLength:.13,intensity:r.intensity*.62,
    cords:r.cords.map(c=>({...c,radius:c.radius*.60}))}));
   fallback=mountServerCableRoutes(T,group,routes,{compact});mode='native';return false;
  }
 })();
 return {ready,stats:()=>fallback?{...fallback.stats,mode}:{mode,routes:sites.length,cords:sites.length*6,triangles,bytes,batches:group.children.length,lights:0},dispose(){
  if(disposed)return;disposed=true;fallback?.dispose();
  for(const o of group.children){o.geometry?.dispose();o.dispose?.();}
  for(const m of Object.values(palette))m.dispose();group.removeFromParent();
 }};
}
