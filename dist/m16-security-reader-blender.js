// N16 only. The original screen and five status LED meshes (plus their
// materials, signal animation, position and collision) are not touched.
export function attachM16SecurityReader(T,reader,cradle,{compact,screen,confirmed}){
 const report={ready:false,active:false,variant:compact?'compact':'full',triangles:0,originalsRetained:true,originalMeshCount:0};let staged=[],disposed=false,source=null;
 const ready=(async()=>{try{
  const old=reader.children.filter(o=>o.isMesh),face=cradle.children.filter(o=>o.isMesh&&o.material!==screen&&o.material!==confirmed);
  const screens=cradle.children.filter(o=>o.isMesh&&o.material===screen),leds=cradle.children.filter(o=>o.isMesh&&o.material===confirmed);
  if(old.length!==2||face.length!==6||screens.length!==1||leds.length!==5)throw Error('N16 reader source geometry changed');
  const base=new URL('./assets/m16/obj/',import.meta.url),res=await fetch(new URL('n16-security-reader.json',base));if(!res.ok)throw Error('Reader manifest unavailable');const manifest=await res.json();
  const file=await fetch(new URL('n16-security-reader'+(compact?'-compact':'')+'.glb.gz',base));if(!file.ok)throw Error('Reader Blender asset unavailable');let bytes=await file.arrayBuffer();
  if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='glTF'){
   if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   else{const {gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(new Uint8Array(bytes));bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);}
  }
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');source=(await new GLTFLoader().parseAsync(bytes,base.href)).scene;source.updateMatrixWorld(true);
  for(const [name,target] of [[manifest.pedestal,reader],[manifest.chassis,cradle]]){
   const node=source.getObjectByName(name),parts=[];node?.traverse(o=>{if(o.isMesh)parts.push(o);});if(parts.length!==1)throw Error('Missing Blender reader stage '+name);
   const og=parts[0],g=og.geometry.clone().applyMatrix4(og.matrixWorld),m=new T.Mesh(g,og.material);m.name='N16 Blender / '+name;m.userData.blenderSecurityReader=true;m.receiveShadow=true;m.castShadow=!compact;staged.push([m,target]);report.triangles+=(g.index?.count||g.attributes.position.count)/3;
  }
  if(disposed)throw Error('Reader disposed');
  // Shared original geometry/materials belong to security-art and may be used by other meshes; never dispose them here.
  for(const [m,target] of staged)target.add(m);for(const o of [...old,...face])o.removeFromParent();
  report.originalMeshCount=old.length+face.length;report.originalsRetained=false;report.active=true;
 }catch(e){for(const [m]of staged){m.removeFromParent();m.geometry.dispose();}staged=[];report.error=String(e);console.warn('N16 lecteur du sas original conservé',e.message);}
 finally{if(source)source.traverse(o=>{if(o.isMesh)o.geometry.dispose();});report.ready=true;}
 return report;})();
 return{report,ready,dispose(){disposed=true;const mats=new Set(),tex=new Set();for(const [m]of staged){m.removeFromParent();m.geometry.dispose();for(const ma of Array.isArray(m.material)?m.material:[m.material])mats.add(ma);}for(const ma of mats){for(const v of Object.values(ma))if(v?.isTexture)tex.add(v);ma.dispose();}for(const t of tex)t.dispose();staged=[];}};
}
