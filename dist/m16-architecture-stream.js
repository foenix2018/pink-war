import {N16_ARCHITECTURE} from './m16-architecture-index.js?v=106-asp-v107-ext-v108';
import {gunzipSync} from './vendor/fflate.module.js';
const dRect=(b,x,z)=>Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-z,0,z-b[3]));
// Sector-specific Blender assemblies. No extra textures: use the already
// resident and asynchronously upgraded N16 material library. Original
// geometry stays visible until the complete packet has decoded successfully.
export function mountN16Architecture(T,{root,mats,fallback,compact=true,initial}){
 const group=new T.Group();group.name='PINK / Architecture Blender V104';root.add(group);
 const live=new Map(),pending=new Map(),failed=new Map();let view=initial,disposed=false,active=0,bytes=0,lastSweep=-Infinity;
 function original(id,visible){for(const o of fallback.get(id)||[])o.visible=visible;}
 function remove(id){const v=live.get(id);if(!v)return;v.group.removeFromParent();for(const m of v.meshes)m.geometry.dispose();live.delete(id);original(id,true);}
 async function load(p){
  const ctrl=new AbortController();pending.set(p.id,ctrl);active++;const timer=setTimeout(()=>ctrl.abort(),12000);
  let scene=null,loaded=[];
  try{
   const url=new URL(`./assets/m16/${p.folder||'architecture-v104'}/${p.id}${compact?'':'-hd'}.glb.gz?v=${p.version||104}`,import.meta.url),res=await fetch(url,{signal:ctrl.signal});if(!res.ok)throw Error('HTTP '+res.status);
   const packed=new Uint8Array(await res.arrayBuffer()),raw=gunzipSync(packed);const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   ({scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),url.href));scene.updateMatrixWorld(true);
   const sector=new T.Group();sector.name='N16 V104 / '+p.id;const imported=new Set();let tris=0;
   scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;imported.add(m);const name=m.name.replace(/^V104_/,''),shared=mats[name];if(!shared)throw Error('Material missing '+name);
    o.matrixAutoUpdate=false;o.matrix.copy(o.matrixWorld);o.material=shared;o.userData.n16ArchitectureV104=true;o.userData.n16RenderBatch=true;o.castShadow=!compact;o.receiveShadow=true;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;loaded.push(o);
   });
   if(!loaded.length||tris!==(compact?p.triangles:p.trianglesHD))throw Error('Packet mismatch '+p.id+' '+tris);
   if(disposed||dRect(p.box,view?.x??0,view?.z??0)>100){for(const o of loaded)o.geometry.dispose();for(const m of imported)m.dispose();return;}
   for(const o of loaded)sector.add(o);for(const m of imported)m.dispose();group.add(sector);live.set(p.id,{group:sector,meshes:loaded,triangles:tris});bytes+=packed.length;original(p.id,false);
  }catch(e){if(scene)scene.traverse(o=>{if(o.isMesh&&!loaded.includes(o)){o.geometry?.dispose();if(!Object.values(mats).includes(o.material))o.material?.dispose();}});for(const o of loaded)o.geometry.dispose();if(!disposed){failed.set(p.id,Date.now());console.warn('N16 / architecture '+p.id+' — source conservée',e.message);}}
  finally{clearTimeout(timer);pending.delete(p.id);active--;if(!disposed)pump();}
 }
 function pump(){if(disposed||!view||active>=(compact?2:3))return;const candidates=N16_ARCHITECTURE.map(p=>({p,d:dRect(p.box,view.x,view.z)})).filter(({p,d})=>d<(compact?48:70)&&!live.has(p.id)&&!pending.has(p.id)&&(!failed.has(p.id)||Date.now()-failed.get(p.id)>60000)).sort((a,b)=>a.d-b.d);while(active<(compact?2:3)&&candidates.length)void load(candidates.shift().p);}
 function update(p){if(!p||disposed)return;view=p;const now=performance.now();if(now-lastSweep<250)return;lastSweep=now;for(const spec of N16_ARCHITECTURE){const v=live.get(spec.id);if(!v)continue;const d=dRect(spec.box,p.x,p.z);if(d>(compact?92:125)){remove(spec.id);continue;}const vis=d<(compact?58:86)+(v.group.visible?8:0);v.group.visible=vis;original(spec.id,!vis);if(compact&&spec.detailCenters){for(const o of v.meshes){const match=/maintenance-detail-(\d+)__/.exec(o.name);if(!match)continue;const a=spec.detailCenters[match[1]];if(a)o.visible=Math.hypot(p.x-a[0],p.z-a[1])<20+(o.visible?4:0);}}}pump();}
 if(initial)update(initial);
 return {update,stats:()=>({ready:[...live.keys()],pending:pending.size,triangles:[...live.values()].filter(v=>v.group.visible).reduce((a,v)=>a+v.triangles,0),transportBytes:bytes,failed:[...failed.keys()]}),dispose(){disposed=true;for(const c of pending.values())c.abort();for(const k of [...live.keys()])remove(k);group.removeFromParent();}};
}
