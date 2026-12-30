import {eligibleN16Residual,geometryKey} from './m16-residual-rules.js?v=2-104';
import {orderedShardDownload,fetchN16Asset} from './n16-startup-budget.js';
import {auditN16ResidualCatalog} from './n16-residual-v108-audit.js';
const keyFor=o=>geometryKey(o.geometry)+(Array.isArray(o.material)?'_m'+o.material.length:'_s');
function freeSource(s){const geometries=new Set(),materials=new Set(),textures=new Set();s?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(mat);for(const v of Object.values(mat))if(v?.isTexture)textures.add(v);}});geometries.forEach(x=>x.dispose());materials.forEach(x=>x.dispose());textures.forEach(x=>x.dispose());}
// The physical geometry is authored in Blender and swapped onto the exact original game
// meshes. Original transforms, materials, UV textures, state, collision and animation remain.
export async function prepareN16Residual(T,scene,{low,onProgress=()=>{}}){
 let roots=[],lookup=new Map(),disposed=false;const controller=new AbortController();
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const tag=low?'compact':'full',base=new URL('./assets/m16/obj/',import.meta.url);
  const manifest=await fetchN16Asset(new URL('n16-residual-'+tag+'.json?v=101-blender',base),{signal:controller.signal,read:r=>r.json()});
  const names=[...new Set(Object.values(manifest.audit).map(r=>r.asset))];
  function assemble(parts,source,key){
   const geometries=parts.map(part=>{const n=source.getObjectByName(part.node);if(!n?.isMesh)throw Error('No Blender source '+part.node);const g=n.geometry.clone().applyMatrix4(n.matrixWorld);return {g,slot:part.materialIndex};});
   if(geometries.length===1){const {g,slot}=geometries[0];for(const k of ['uv','uv1','uv2']){const a=g.attributes[k];if(a)for(let i=0;i<a.count;i++)a.setY(i,1-a.getY(i));}g.clearGroups();g.addGroup(0,g.index?.count||g.attributes.position.count,slot);g.computeBoundingBox();g.computeBoundingSphere();g.name='N16 Blender '+key;return g;}
   const attrs=new Map();let totalV=0,totalI=0;for(const {g} of geometries){totalV+=g.attributes.position.count;totalI+=g.index?.count||g.attributes.position.count;for(const [k,a] of Object.entries(g.attributes))attrs.set(k,Math.max(attrs.get(k)||0,a.itemSize));}
   const data=new Map();for(const [k,stride] of attrs)data.set(k,new Float32Array(totalV*stride));
   const idx=totalV>65535?new Uint32Array(totalI):new Uint16Array(totalI),out=new T.BufferGeometry();let vo=0,io=0;
   for(const {g,slot} of geometries){const nv=g.attributes.position.count,ni=g.index?.count||nv;
    for(const [k,stride] of attrs){const a=g.attributes[k],dest=data.get(k);for(let i=0;i<nv;i++)for(let j=0;j<stride;j++){let v=a&&j<a.itemSize?(j===0?a.getX(i):j===1?a.getY(i):j===2?a.getZ(i):a.getW(i)):(k==='color'?1:0);if(/^uv/.test(k)&&j===1)v=1-v;dest[(vo+i)*stride+j]=v;}}
    for(let i=0;i<ni;i++)idx[io+i]=vo+(g.index?g.index.getX(i):i);out.addGroup(io,ni,slot);vo+=nv;io+=ni;g.dispose();}
   for(const [k,stride] of attrs)out.setAttribute(k,new T.BufferAttribute(data.get(k),stride));out.setIndex(new T.BufferAttribute(idx,1));out.computeBoundingBox();out.computeBoundingSphere();out.name='N16 Blender '+key;return out;
  }
  // Bounded prefetch of compressed shards; decompress and assemble serially.
  // Never retain multiple decoded source scenes at once.
  await orderedShardDownload(names,name=>fetchN16Asset(new URL(name+(name.includes('archive-reader-hardware')||name.includes('operator-fixtures')?'?v=101-blender':''),base),{signal:controller.signal}),async(name,downloaded,index,total)=>{
   let bytes=downloaded;
   if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='glTF'){
    if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    else{const {gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(new Uint8Array(bytes));bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);}
   }
   const gltf=await new GLTFLoader().parseAsync(bytes,base.href),source=gltf.scene;source.updateMatrixWorld(true);roots.push(source);
   for(const [key,r] of Object.entries(manifest.audit))if(r.asset===name)lookup.set(key,{g:assemble(r.parts,source,key),record:r});
   freeSource(source);roots.pop();onProgress(index,total);
  },{width:3});
  const report={ready:true,active:false,variant:tag,expected:manifest.expectedPlacements,referencePlacements:manifest.expectedPlacements,expectedInstances:manifest.expectedInstances,matchedInstances:0,unique:lookup.size,transport:manifest.transport,compressedBytes:manifest.compressedBytes,rawBytes:manifest.rawBytes,matched:0,unmatched:[],roles:{},sourceTriangles:0,blenderTriangles:0};
  function apply(){if(disposed||report.active)return report.active;const candidates=[];scene.traverse(o=>{const role=eligibleN16Residual(o);if(role)candidates.push({o,role,key:keyFor(o)});});
   const instances=o=>Math.max(1,o.isInstancedMesh?o.count:1);
   for(const {o,role,key} of candidates)if(!lookup.has(key))report.unmatched.push({role,key,name:o.name,instances:instances(o)});
   // Exact audit of all geometry templates and instance counts. Recognize
   // only the recorded V108 compact migration; leave new geometry untouched.
   const counts=new Map();for(const {o,key}of candidates)counts.set(key,(counts.get(key)||0)+instances(o));
   const audit=auditN16ResidualCatalog(manifest,counts,report.unmatched);report.countMismatches=audit.bad;
   if(!audit.accepted){report.error='Unexpected scene change; originals retained';return false;}
   const matched=candidates.filter(({key})=>lookup.has(key));report.catalogRevision=audit.revision;report.scenePlacements=candidates.length;
   report.expected=matched.length;report.matchedInstances=matched.reduce((n,{o})=>n+instances(o),0);report.preservedNewPlacements=report.unmatched.length;report.preservedNewInstances=report.unmatched.reduce((n,x)=>n+x.instances,0);
   const originals=[];for(const {o,role,key} of matched){const part=lookup.get(key);originals.push(o.geometry);o.geometry=part.g;// Per-object metadata: objective assemblies can share the same userData.
    o.userData={...o.userData,blenderResidualN16:true,blenderGeometryKey:key};if(o.isInstancedMesh&&o.count>0){o.computeBoundingSphere();o.computeBoundingBox();}report.matched++;report.roles[role]=(report.roles[role]||0)+1;report.sourceTriangles+=part.record.sourceTriangles*(o.count??1);report.blenderTriangles+=part.record.blenderTriangles*(o.count??1);}
   const live=new Set();scene.traverse(o=>{if(o.geometry)live.add(o.geometry)});for(const g of new Set(originals))if(!live.has(g))g.dispose();report.active=report.matched===report.expected;report.complete=report.active&&report.preservedNewPlacements===0;return report.active;
  }
  function dispose(){if(disposed)return;disposed=true;for(const {g} of lookup.values())g.dispose();lookup.clear();}
  return {report,apply,dispose};
 }catch(e){controller.abort();for(const r of roots)freeSource(r);for(const {g}of lookup.values())g.dispose();console.warn('N16 résidu Blender — géométrie originale conservée',e.message);return null;}
}
