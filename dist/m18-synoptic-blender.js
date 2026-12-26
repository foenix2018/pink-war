// Canonical HELIX screen is a live texture, not replaced by Blender.
// The new physical assembly uses the exact original anchor and footprint.
export async function attachM18Synoptic(T,source,originals,{compact=false}={}){
 const report={ready:false,active:false,variant:compact?'compact':'full',triangles:0,batches:0,oldMeshes:originals.length,originalsRetained:true};let imported=null,attached=null;
 const dispose=()=>{if(attached){attached.removeFromParent();attached.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m?.dispose();}});attached=null;}};
 try{
  if(originals.length!==21||originals.some(o=>o.parent!==source))throw Error('Original synoptic physical mesh count '+originals.length);
  const base=new URL('./assets/m18/obj/',import.meta.url),res=await fetch(new URL('n18-synoptic-'+report.variant+'.glb.gz?v=1',base));if(!res.ok)throw Error('Synoptic Blender asset unavailable');
  let bytes=await res.arrayBuffer();if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='glTF'){
   if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   else{const {gunzipSync}=await import('./vendor/fflate.module.js');const u=gunzipSync(new Uint8Array(bytes));bytes=u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength);}
  }
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');imported=(await new GLTFLoader().parseAsync(bytes,base.href)).scene;imported.updateMatrixWorld(true);
  const meshes=[];imported.traverse(o=>{if(o.isMesh)meshes.push(o);});if(meshes.length!==5||meshes.some(o=>!o.name.startsWith('HELIX_SYNOPTIC_')))throw Error('Unexpected Blender synoptic assembly');
  const g=new T.Group();g.name='HELIX / matériel synoptique Blender';for(const o of meshes){const geom=o.geometry.clone().applyMatrix4(o.matrixWorld),m=new T.Mesh(geom,o.material);m.name=o.name;m.userData.blenderSynoptic=true;m.receiveShadow=true;m.castShadow=!compact;g.add(m);report.triangles+=(geom.index?.count||geom.attributes.position.count)/3;}
  const bounds=new T.Box3().setFromObject(g);if(bounds.min.x<-.92||bounds.max.x>.92||bounds.min.y<-.01||bounds.max.y>2.31||bounds.min.z<-.42||bounds.max.z>.11)throw Error('Blender synoptic exceeds existing footprint');
  source.add(g);attached=g;originals.forEach(o=>o.removeFromParent());report.batches=meshes.length;report.originalsRetained=false;report.active=true;
 }catch(e){dispose();report.error=String(e);console.warn('N18 synoptique original conservé',e.message);}
 finally{imported?.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});report.ready=true;}
 return{report,dispose};
}
