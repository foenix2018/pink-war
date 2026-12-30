// N16, phone WebGL only. Release *GPU uploads* for immutable Blender scenery
// that has not been submitted recently and whose every owner is well away.
// BufferGeometry/Texture.dispose() leaves the original CPU data and scene
// intact; Three uploads it again on the next real draw. Shared vertex
// attributes, dynamically updated geometry, and video/target textures are
// excluded. No physics or authored object is removed.
const maps=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','bumpMap','alphaMap','lightMap','displacementMap'];
const materials=o=>Array.isArray(o.material)?o.material:o.material?[o.material]:[];
const attrKey=a=>a?.isInterleavedBufferAttribute?a.data:a;
const attributes=g=>[...Object.values(g.attributes||{}),g.index].filter(Boolean).map(attrKey);
const stableAttributes=g=>!g.morphAttributes||!Object.keys(g.morphAttributes).length;
const bytes=g=>attributes(g).reduce((n,a)=>n+(a.array?.byteLength||0),0);
const textureBytes=t=>{const i=t.image;return (i?.width||0)*(i?.height||0)*4*(t.generateMipmaps?4/3:1);};
const allowedTexture=t=>t?.isTexture&&!t.isRenderTargetTexture&&!t.isVideoTexture&&!t.isCubeTexture&&!t.isCompressedTexture&&!t.isData3DTexture&&!t.isDataArrayTexture&&t.image?.width>0&&t.image?.height>0;
const staticMesh=o=>o.isMesh&&!o.isSkinnedMesh&&!o.userData?.noWorldShadow&&(o.userData?.blenderResidualN16||o.userData?.n16RenderBatch||
 o.isInstancedMesh&&o.matrixAutoUpdate===false);
const inside=(o,root)=>{for(let p=o;p;p=p.parent)if(p===root)return true;return false;};
const materialTextures=m=>maps.map(k=>m?.[k]).filter(allowedTexture);
export function createN16ResidencyLedger({now=()=>performance.now(),idleMs=5000,far=45,maxGeometry=415,maxTexture=155,maxEvictGeometry=24,maxEvictTexture=6,sweepMs=900}={}){
 const records=new Map();let at=-Infinity,evicted=0,evictedTextures=0,evictedBytes=0,restored=0,lastGeometry=0,lastTexture=0;
 function add(resource,kind,bounds,estimated=0){
  records.set(resource,{resource,kind,bounds,estimated,last:-Infinity,resident:false,ever:false});}
 function touch(resource,t=now()){
  const r=records.get(resource);if(!r)return;
  if(r.ever&&!r.resident)restored++;
  r.last=t;r.resident=true;r.ever=true;
 }
 function sweep(player,counts={},time=now()){
  lastGeometry=counts.geometries??0;lastTexture=counts.textures??0;
  if(!player||time-at<sweepMs)return;at=time;
  let g=Math.min(maxEvictGeometry,Math.max(0,lastGeometry-maxGeometry)),tx=Math.min(maxEvictTexture,Math.max(0,lastTexture-maxTexture));
  if(!g&&!tx)return;
  const candidates=[...records.values()].filter(r=>r.resident&&time-r.last>=idleMs&&r.bounds.distanceToPoint({x:player.x,y:player.elevation??player.y??0,z:player.z})>far)
    .sort((a,b)=>a.last-b.last||b.estimated-a.estimated);
  for(const r of candidates){
   if(r.kind==='geometry'&&g<=0||r.kind==='texture'&&tx<=0)continue;
   r.resource.dispose();r.resident=false;evictedBytes+=r.estimated;
   if(r.kind==='geometry'){g--;evicted++;}else{tx--;evictedTextures++;}
   if(!g&&!tx)break;
  }
 }
 return {add,touch,sweep,stats:()=>({candidates:records.size,resident:[...records.values()].filter(r=>r.resident).length,evicted,evictedTextures,evictedMiB:+(evictedBytes/1048576).toFixed(2),restored,geometries:lastGeometry,textures:lastTexture}),clear(){records.clear();}};
}
export function mountN16GPUResidency(T,renderer,scene,root,options={}){
 if(!renderer?.isWebGLRenderer||typeof renderer.renderBufferDirect!=='function')return {begin(){},stats:()=>({enabled:false}),dispose(){}};
 const led=createN16ResidencyLedger(options),uses=new Map(),textureUses=new Map(),attributeOwners=new Map(),box=new T.Box3();
 scene.updateMatrixWorld(true);
 // Count every underlying attribute buffer once per distinct geometry.
 const geometries=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);});
 for(const g of geometries)for(const a of new Set(attributes(g)))attributeOwners.set(a,(attributeOwners.get(a)||0)+1);
 function record(map,key,eligible,bounds){
  let e=map.get(key);if(!e){e={eligible:true,bounds:new T.Box3()};map.set(key,e);}
  e.eligible&&=eligible;if(bounds)e.bounds.union(bounds);
 }
 scene.traverse(o=>{
  if(!o.isMesh||!o.geometry)return;
  const g=o.geometry,eligible=inside(o,root)&&staticMesh(o)&&stableAttributes(g)&&attributes(g).every(a=>a.usage===35044);
  let b=null;
  if(eligible){
   if(o.isInstancedMesh){if(!o.boundingBox)o.computeBoundingBox();b=o.boundingBox;}
   else{if(!g.boundingBox)g.computeBoundingBox();b=g.boundingBox;}
   if(b&&!b.isEmpty())box.copy(b).applyMatrix4(o.matrixWorld);else b=null;
  }
  record(uses,g,eligible&&!!b,b?box:null);
  for(const m of materials(o))for(const t of materialTextures(m))record(textureUses,t,eligible&&!!b,b?box:null);
 });
 for(const [g,e] of uses)if(e.eligible&&!e.bounds.isEmpty()&&attributes(g).every(a=>attributeOwners.get(a)===1))led.add(g,'geometry',e.bounds,bytes(g));
 for(const [t,e] of textureUses)if(e.eligible&&!e.bounds.isEmpty()&&allowedTexture(t))led.add(t,'texture',e.bounds,textureBytes(t));
 const original=renderer.renderBufferDirect;let stamp=0,active=true;const terrainTilesSeen=new Set();
 const wrapped=function(camera,scene,geometry,material,object,group){
  if(active){if(object?.userData?.n16TerrainTile)terrainTilesSeen.add(geometry);led.touch(geometry,stamp);if(material)for(const key of maps){const tex=material[key];if(tex)led.touch(tex,stamp);}}
  return original.call(this,camera,scene,geometry,material,object,group);
 };
 renderer.renderBufferDirect=wrapped;
 return {begin(p,enabled=true){active=enabled;if(!enabled)return;stamp=(options.now||(()=>performance.now()))();const memory=renderer.info.memory;if(memory.geometries<terrainTilesSeen.size)terrainTilesSeen.clear();const terrainGeometryAliases=Math.max(0,terrainTilesSeen.size-1);led.sweep(p,{geometries:Math.max(0,memory.geometries-terrainGeometryAliases),textures:memory.textures},stamp);},stats:()=>({enabled:true,terrainAliases:Math.max(0,terrainTilesSeen.size-1),...led.stats()}),dispose(){active=false;terrainTilesSeen.clear();led.clear();if(renderer.renderBufferDirect===wrapped)renderer.renderBufferDirect=original;}};
}

// Some imported actors own per-instance mixers, instanced replacement buffers
// and private materials. Detaching their root alone does not run every model's
// explicit release hook. Never dispose shared template geometry ourselves.
const retiredActors=new WeakSet();
export function retireN16Actor(model){
 if(!model||retiredActors.has(model))return false;
 retiredActors.add(model);
 try{model.userData?.dispose?.();}catch(error){console.warn('N16 / libération acteur',error?.message||error);}finally{model.removeFromParent?.();}
 return true;
}
