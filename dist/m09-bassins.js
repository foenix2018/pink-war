// N09 · waterworks modeled and textured in Blender against the existing metric plan.
// A single PBR normal tile drifts across the calm surfaces; foam scrolls separately.
// No reflections render target, refraction readback, extra renderer, light or per-frame geometry.
export function mountN09Hydraulics(T,root,{low=false,normalCascade,branchCascade,onReady=()=>{}}={}){
 const variant=low?'compact':'full';let disposed=false,model=null;
 const report={state:'loading',variant,basins:0,channels:0,cascades:0,meshes:0,triangles:0,bytes:0,reflectionPasses:0,animatedMaps:0};
 const meshset=new Set(),mats=new Set(),maps=new Set(),normalMaps=new Set(),foamMaps=new Set(),foamMeshes=[];
 let branchFoam=null;
 function own(scene){scene.traverse(o=>{if(!o.isMesh)return;meshset.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){mats.add(mat);for(const v of Object.values(mat))if(v?.isTexture)maps.add(v);}});}
 function drop(scene){scene?.removeFromParent();for(const g of meshset)g.dispose();for(const m of mats)m.dispose();for(const t of maps)t.dispose();meshset.clear();mats.clear();maps.clear();normalMaps.clear();foamMaps.clear();foamMeshes.length=0;branchFoam=null;}
 const ready=(async()=>{
  let parsed=null;
  try{
   const url=new URL('./assets/m09/bassins/bassins-'+variant+'.glb.gz',import.meta.url);
   const [r,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);if(!r.ok)throw Error('HTTP '+r.status);
   let bin=await r.arrayBuffer();report.bytes=bin.byteLength;if(new Uint8Array(bin,0,2)[0]===31){
    if(typeof DecompressionStream!=='undefined')bin=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    else{const{gunzipSync}=await import('./vendor/fflate.module.js');const u=gunzipSync(new Uint8Array(bin));bin=u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength);}
   }
   if(disposed)return false;
   parsed=(await new GLTFLoader().parseAsync(bin,url.href)).scene;own(parsed);if(disposed){drop(parsed);return false;}
   const basins=new Set(),channels=new Set(),cascades=new Set();
   parsed.traverse(o=>{if(!o.isMesh)return;
    const {N09_basin:id,N09_role:role,N09_fall:fall}=o.userData;
    if(!Number.isInteger(id)||id<0||id>9||!['solid','water','foam','cascade'].includes(role))throw Error('Métadonnées hydrauliques invalides');
    const m=o.material;o.geometry.computeBoundingSphere();o.castShadow=false;o.receiveShadow=role==='solid';
    report.meshes++;report.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
    if(role==='water'){
     (id<6?basins:channels).add(id);m.transparent=false;m.depthWrite=true;m.roughness=.28;m.metalness=.04;m.envMapIntensity=.88;m.side=T.FrontSide;
     if(m.normalMap){m.normalMap.wrapS=m.normalMap.wrapT=T.RepeatWrapping;m.normalMap.matrixAutoUpdate=true;normalMaps.add(m.normalMap);}
     o.userData.noWorldShadow=true;
    }else if(role==='cascade'){
     cascades.add(id);if(fall!==id-6||!normalCascade||!branchCascade)throw Error('Nappe ou matériau de flux incomplet');
     o.material=fall===3?branchCascade:normalCascade;o.userData.noWorldShadow=true;
    }else if(role==='foam'){
     // Branch follows the same irrigation state as the actual sheet above it. Other foam stays active.
     if(id===5){branchFoam=m.clone();mats.add(branchFoam);o.material=branchFoam;}
     const f=o.material;f.transparent=true;f.depthWrite=false;f.forceSinglePass=true;f.side=T.DoubleSide;f.opacity=.75;
     if(f.map){f.map.wrapS=f.map.wrapT=T.RepeatWrapping;f.map.matrixAutoUpdate=true;foamMaps.add(f.map);}
     o.userData.noWorldShadow=true;o.renderOrder=2;foamMeshes.push(o);
    }
   });
   if(basins.size!==6||channels.size!==4||cascades.size!==4||normalMaps.size!==1||!foamMaps.size)throw Error('Modèle hydraulique incomplet');
   report.basins=basins.size;report.channels=channels.size;report.cascades=cascades.size;report.animatedMaps=normalMaps.size+foamMaps.size;
   parsed.name='N09 · six bassins et quatre déversoirs Blender';root.add(parsed);model=parsed;onReady();report.state='ready';return true;
  }catch(e){if(parsed)drop(parsed);model=null;if(!disposed){report.state='fallback';report.error=String(e?.message||e);console.warn('M09 / bassins : géométrie hydraulique originale conservée',e);}return false;}
 })();
 return{ready,report,update(t,irrigationFlow){if(disposed||report.state!=='ready')return;
  const phase=Number.isFinite(t)?t:0;
  for(const n of normalMaps)n.offset.set((phase*.014)%1,(phase*.031)%1);
  for(const f of foamMaps)f.offset.set((phase*.027)%1,(-phase*.067)%1);
  if(branchFoam)branchFoam.opacity=.78*Math.max(.28,Math.min(1,irrigationFlow));
 },dispose(){if(disposed)return;disposed=true;drop(model);model=null;report.state='disposed';}};
}
