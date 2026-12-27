import {eligibleN19Residual,geometryKey,activeInstanceCount} from './m19-residual-rules.js?v=2';
const keyFor=o=>geometryKey(o.geometry)+(Array.isArray(o.material)?'_m'+o.material.length:'_s');
function freeSource(s){const geometries=new Set(),materials=new Set(),textures=new Set();s?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(mat);for(const v of Object.values(mat))if(v?.isTexture)textures.add(v);}});geometries.forEach(x=>x.dispose());materials.forEach(x=>x.dispose());textures.forEach(x=>x.dispose());}
// The physical geometry is authored in Blender and swapped onto the exact original game
// meshes. Original transforms, materials, UV textures, state, collision and animation remain.
export async function prepareN19Residual(T,scene,{low,exterieur=true}){
 let roots=[],lookup=new Map(),disposed=false;
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const tag=low?'compact':'full',base=new URL('./assets/m19-citadelle/obj/',import.meta.url),resp=await fetch(new URL('n19-residual-'+tag+'.json',base));if(!resp.ok)throw Error('Missing manifest');const manifest=await resp.json();
  const interior=new Set(['forge-carriers','basin-valve','factory-service']);
  const selected=Object.fromEntries(Object.entries(manifest.audit).filter(([,r])=>exterieur||interior.has(r.role)));
  const expected=Object.fromEntries(Object.entries(manifest.instanceCounts).filter(([k])=>k in selected));
  const names=[...new Set(Object.values(selected).map(r=>r.asset))];
  function assemble(parts,source,key){
   const geometries=parts.map(part=>{const n=source.getObjectByName(part.node);if(!n?.isMesh)throw Error('No Blender source '+part.node);const g=n.geometry.clone().applyMatrix4(n.matrixWorld);return {g,slot:part.materialIndex};});
   if(geometries.length===1){const {g,slot}=geometries[0];for(const k of ['uv','uv1','uv2']){const a=g.attributes[k];if(a)for(let i=0;i<a.count;i++)a.setY(i,1-a.getY(i));}g.clearGroups();g.addGroup(0,g.index?.count||g.attributes.position.count,slot);g.computeBoundingBox();g.computeBoundingSphere();g.name='N19 Blender '+key;return g;}
   const attrs=new Map();let totalV=0,totalI=0;for(const {g} of geometries){totalV+=g.attributes.position.count;totalI+=g.index?.count||g.attributes.position.count;for(const [k,a] of Object.entries(g.attributes))attrs.set(k,Math.max(attrs.get(k)||0,a.itemSize));}
   const data=new Map();for(const [k,stride] of attrs)data.set(k,new Float32Array(totalV*stride));
   const idx=totalV>65535?new Uint32Array(totalI):new Uint16Array(totalI),out=new T.BufferGeometry();let vo=0,io=0;
   for(const {g,slot} of geometries){const nv=g.attributes.position.count,ni=g.index?.count||nv;
    for(const [k,stride] of attrs){const a=g.attributes[k],dest=data.get(k);for(let i=0;i<nv;i++)for(let j=0;j<stride;j++){let v=a&&j<a.itemSize?(j===0?a.getX(i):j===1?a.getY(i):j===2?a.getZ(i):a.getW(i)):(k==='color'?1:0);if(/^uv/.test(k)&&j===1)v=1-v;dest[(vo+i)*stride+j]=v;}}
    for(let i=0;i<ni;i++)idx[io+i]=vo+(g.index?g.index.getX(i):i);out.addGroup(io,ni,slot);vo+=nv;io+=ni;g.dispose();}
   for(const [k,stride] of attrs)out.setAttribute(k,new T.BufferAttribute(data.get(k),stride));out.setIndex(new T.BufferAttribute(idx,1));out.computeBoundingBox();out.computeBoundingSphere();out.name='N19 Blender '+key;return out;
  }
  // Read one gzip GLB shard at a time (rather than retaining every original and copy).
  // Same lossless transport as the project's existing PWM. Safari fallback is preexisting fflate.
  let transferred=0,unpacked=0;
  for(const name of names){
   const response=await fetch(new URL(name,base));if(!response.ok)throw Error('Missing Blender shard '+name);
   let bytes=await response.arrayBuffer();transferred+=bytes.byteLength;
   if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='glTF'){
    if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    else{const {gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(new Uint8Array(bytes));bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);}
   }
   unpacked+=bytes.byteLength;
   const gltf=await new GLTFLoader().parseAsync(bytes,base.href),source=gltf.scene;source.updateMatrixWorld(true);roots.push(source);
   for(const [key,r] of Object.entries(selected))if(r.asset===name)lookup.set(key,{g:assemble(r.parts,source,key),record:r});
   freeSource(source);roots.pop();
  }
  const report={ready:true,active:false,variant:tag,expected:manifest.expectedPlacements,referencePlacements:manifest.expectedPlacements,expectedInstances:Object.values(expected).reduce((a,b)=>a+b,0),matchedInstances:0,unique:lookup.size,transport:manifest.transport,compressedBytes:transferred,rawBytes:unpacked,matched:0,unmatched:[],roles:{},sourceTriangles:0,blenderTriangles:0};
  function apply(){if(disposed||report.active)return report.active;const candidates=[];scene.traverse(o=>{const role=eligibleN19Residual(o);if(role)candidates.push({o,role,key:keyFor(o)});});
   for(const {o,role,key} of candidates)if(!lookup.has(key))report.unmatched.push({role,key,name:o.name});
   // Spatial culling may divide a fixed native batch on Mac/tablet, but the
   // exact per-template instance count remains invariant. Do not change any matrices.
   const counts=new Map();
   for(const {o,key}of candidates)counts.set(key,(counts.get(key)||0)+activeInstanceCount(o));
   
   const bad=Object.entries(expected||{}).filter(([key,n])=>counts.get(key)!==n);
   if(!expected||bad.length||report.unmatched.length||counts.size!==Object.keys(expected).length){report.error='Unexpected scene change; originals retained';report.countMismatches=bad.map(([key,n])=>({key,expected:n,actual:counts.get(key)||0}));return false;}
   report.expected=candidates.length;report.matchedInstances=[...counts.values()].reduce((a,b)=>a+b,0);
   const originals=[];for(const {o,role,key} of candidates){const part=lookup.get(key);originals.push(o.geometry);o.geometry=part.g;o.userData.blenderResidualN19=true;o.userData.blenderGeometryKey=key;if(o.isInstancedMesh&&o.count>0){o.computeBoundingSphere();o.computeBoundingBox();}report.matched++;report.roles[role]=(report.roles[role]||0)+1;report.sourceTriangles+=part.record.sourceTriangles*activeInstanceCount(o);report.blenderTriangles+=part.record.blenderTriangles*activeInstanceCount(o);}
   const live=new Set();scene.traverse(o=>{if(o.geometry)live.add(o.geometry)});for(const g of new Set(originals))if(!live.has(g))g.dispose();report.active=report.matched===report.expected;return report.active;
  }
  function dispose(){if(disposed)return;disposed=true;for(const {g} of lookup.values())g.dispose();lookup.clear();}
  return {report,apply,dispose};
 }catch(e){for(const r of roots)freeSource(r);for(const {g}of lookup.values())g.dispose();console.warn('N19 résidu Blender — géométrie originale conservée',e.message);return null;}
}
