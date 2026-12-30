// N09 · remodelling from the actual Blender stone/wetstone components + existing metric bridges and greenhouses.
// A single compact/full static GLB; standard KHR_mesh_quantization only. No added dynamic lights,
// extra frame loop, shadow pass or procedural rock geometry. Original rock remains available on failure.
// Mobile: tiny services outside the near field are sampled from existing update(), with hysteresis.
export function mountN09Relief(T,root,{low=false,onReady=()=>{}}={}){
 const variant=low?'compact':'full';let disposed=false,model=null;const report={state:'loading',variant,meshes:0,triangles:0,bytes:0,zones:0,replacementMeshes:0,serviceMeshes:0,additionMeshes:0,suppressedTriangles:0,massifs:0,detailCulled:0};
 const details=[];let lastCull=-Infinity;
 function adaptEye(t,eye){if(!low||!eye||!model||!Number.isFinite(t)||Math.abs(t-lastCull)<.25)return;lastCull=t;let hidden=0;for(const d of details){const lim=d.radius+(d.mesh.visible?70:62);d.mesh.visible=d.center.distanceToSquared(eye)<=lim*lim;if(!d.mesh.visible)hidden++;}report.detailCulled=hidden;}
 const gs=new Set(),ms=new Set(),ts=new Set();
 function collect(scene){scene.traverse(o=>{if(!o.isMesh)return;gs.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(mat);for(const x of Object.values(mat))if(x?.isTexture)ts.add(x);}});}
 function drop(scene){scene?.removeFromParent();for(const g of gs)g.dispose();for(const m of ms)m.dispose();for(const t of ts)t.dispose();gs.clear();ms.clear();ts.clear();}
 const ready=(async()=>{let parsed;
  try{
   const url=new URL('./assets/m09/relief/relief-'+variant+'.glb.gz',import.meta.url),[r,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);if(!r.ok)throw Error('HTTP '+r.status);let bin=await r.arrayBuffer();report.bytes=bin.byteLength;
   if(new Uint8Array(bin,0,2)[0]===31){if(typeof DecompressionStream!=='undefined')bin=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();else{const{gunzipSync}=await import('./vendor/fflate.module.js');const u=gunzipSync(new Uint8Array(bin));bin=u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength);}}
   if(disposed)return false;parsed=(await new GLTFLoader().parseAsync(bin,url.href)).scene;collect(parsed);if(disposed){drop(parsed);return false;}
   const zones=new Set(),services=new Set();
   parsed.traverse(o=>{if(!o.isMesh)return;const {N09_relief_role:role,N09_relief_zone:zone}=o.userData;
    if(!['replacement','service','addition'].includes(role)||typeof zone!=='string')throw Error('Lot relief incomplet');if(role==='replacement'){zones.add(zone);report.replacementMeshes++;}else if(role==='addition'){report.additionMeshes++;}else{services.add(zone);report.serviceMeshes++;}
    if(!o.geometry.attributes.normal?.normalized)throw Error('Normales quantifiées absentes');
    o.geometry.computeBoundingSphere();o.castShadow=false;o.receiveShadow=true;report.massifs+=Number(o.userData.N09_basin_massifs)||0;report.meshes++;report.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
   });
   if(zones.size!==11||services.size!==12||report.additionMeshes!==1||report.replacementMeshes!==22||report.serviceMeshes!==27||report.massifs!==6)throw Error('Secteurs Blender incomplets');report.zones=zones.size;report.serviceZones=services.size;
   parsed.name='N09 · relief naturel continu et réseaux ancrés Blender';root.add(parsed);parsed.updateWorldMatrix(true,true);if(low)parsed.traverse(o=>{if(o.isMesh&&/_(JOINTS|INSTRUMENTS|VOYANTS)$/.test(o.name)){const bs=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);details.push({mesh:o,center:bs.center,radius:bs.radius});}});model=parsed;report.state='ready';onReady();return true;
  }catch(e){if(parsed)drop(parsed);model=null;if(!disposed){report.state='fallback';report.error=String(e?.message||e);console.warn('M09 / relief : roches originales conservées',e);}return false;}
 })();return{ready,report,adaptEye,dispose(){if(disposed)return;disposed=true;drop(model);details.length=0;model=null;report.state='disposed';}};
}
