// Les Jardins suspendus / architecture Blender authored against the native metric plan.
// No light sources, animation timer, shadow-map pass, remote asset, or per-frame allocation.
export function mountN09Canopies(T,root,{low}={}){
 let disposed=false,model=null;const variant=low?'compact':'full';
 const report={state:'loading',variant,zones:0,meshes:0,triangles:0,bytes:0};
 function drop(s){const geo=new Set(),mats=new Set(),maps=new Set();s?.traverse(o=>{if(o.geometry)geo.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){mats.add(mat);for(const t of Object.values(mat))if(t?.isTexture)maps.add(t);}});s?.removeFromParent();geo.forEach(v=>v.dispose());mats.forEach(v=>v.dispose());maps.forEach(v=>v.dispose());}
 const ready=(async()=>{
  try{
   const url=new URL('./assets/m09/verrieres/verrieres-'+variant+'.glb.gz',import.meta.url),[res,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);if(!res.ok)throw Error('HTTP '+res.status);
   let bin=await res.arrayBuffer();report.bytes=bin.byteLength;if(new Uint8Array(bin,0,2)[0]===31){
    if(typeof DecompressionStream!=='undefined')bin=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    else{const{gunzipSync}=await import('./vendor/fflate.module.js');bin=gunzipSync(new Uint8Array(bin)).buffer;}
   }
   if(disposed)return false;
   const source=(await new GLTFLoader().parseAsync(bin,url.href)).scene;if(disposed){drop(source);return false;}
   const zones=new Set();source.traverse(o=>{if(!o.isMesh)return;zones.add(o.userData.N09_zone);o.castShadow=false;o.receiveShadow=true;o.geometry.computeBoundingSphere();report.meshes++;report.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});
   if(zones.size!==10||zones.has(undefined)){drop(source);throw Error('Architecture incomplète');}
   report.zones=zones.size;source.name='Jardins suspendus / verrières bioclimatiques Blender';root.add(source);model=source;report.state='ready';return true;
  }catch(e){if(!disposed){report.state='fallback';report.error=String(e?.message||e);console.warn('N09 / verrières – architecture originale conservée',e);}return false;}
 })();return {ready,report,dispose(){disposed=true;drop(model);model=null;}};
}
