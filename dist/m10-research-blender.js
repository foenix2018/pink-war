// N10-only authored research station. Keep the actual live screen, status ring,
// hologram animation, clue reading interaction, transforms and collision unchanged.
export async function authorResearchPropsN10(T,postProps,{low}){
 const report={ready:false,active:false,variant:low?'compact':'full',objects:0,triangles:0,legacy:40,retained:'live screen + status ring + animated beam'};
 const group=postProps?.group,post=group?.getObjectByName('PosteDeRecherche'),book=group?.getObjectByName('CahierDePaillasse');let source=null,parts=new Map(),atlas=null;
 if(!post||!book){report.ready=true;report.error='Missing canonical research props';return report;}
 function freeSource(retain){const gs=new Set(),mats=new Set(),ts=new Set();source?.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){if(mat!==retain)mats.add(mat);}});gs.forEach(g=>g.dispose());mats.forEach(m=>{for(const t of Object.values(m))if(t?.isTexture)ts.add(t);m.dispose()});ts.forEach(t=>t.dispose());source=null;}
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const url=new URL('./assets/m10/obj/n10-research-post'+(low?'-compact':'')+'.glb',import.meta.url),res=await new GLTFLoader().loadAsync(url.href);source=res.scene;source.updateMatrixWorld(true);
  for(const name of ['RESEARCH_DESK','RESEARCH_NOTEBOOK','RESEARCH_SCREEN_FACE','RESEARCH_EMITTER_RING']){
   const n=source.getObjectByName(name),meshes=[];n?.traverse(o=>{if(o.isMesh)meshes.push(o)});if(meshes.length!==1)throw Error('Missing Blender model '+name);const o=meshes[0];
   if(atlas&&atlas!==o.material)throw Error('Unexpected non-atlased research asset');atlas=o.material;
   const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.computeBoundingBox();g.computeBoundingSphere();parts.set(name,g);
  }
  const screen=post.children.find(o=>o.isMesh&&Array.isArray(o.material)&&o.material.length===6),ring=post.children.find(o=>o.geometry?.type==='TorusGeometry'),beam=post.children.find(o=>o.geometry?.type==='ConeGeometry');
  if(!screen||!ring||!beam||!screen.material[4]?.map)throw Error('Original live screen or animated emitter absent');
  const screenMat=screen.material[4],keep=new Set([screenMat,ring.material,beam.material]),oldMats=new Set(),oldGeos=new Set();
  const discard=o=>{if(o.geometry)oldGeos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])if(!keep.has(m))oldMats.add(m);o.removeFromParent();};
  const old=post.children.slice(),oldBook=book.children.slice();
  // After verifying every model, retire only old visual meshes. The live texture
  // is deliberately reused, and its V axis matches native CanvasTexture.
  const g=parts.get('RESEARCH_SCREEN_FACE'),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));g.clearGroups();
  oldGeos.add(screen.geometry);screen.geometry=g;for(const m of screen.material)if(!keep.has(m))oldMats.add(m);screen.material=screenMat;screen.name='N10 · Écran dynamique Blender';screen.userData.blenderResearchN10=true;
  oldGeos.add(ring.geometry);ring.geometry=parts.get('RESEARCH_EMITTER_RING');ring.name='N10 · Anneau statut Blender';ring.userData.blenderResearchN10=true;ring.position.z=-.17;beam.position.z=-.17;
  for(const o of old)if(o!==screen&&o!==ring&&o!==beam)discard(o);
  for(const o of oldBook)discard(o);
  // Original cahier was 9.4 cm inside the real Blender tabletop. Vertical ray probes across
  // the clear aisle-side surface give y=13.144 m. Keep within the original reading radius.
  book.position.set(-24.68,13.145,-72.32);
  for(const [name,parent] of [['RESEARCH_DESK',post],['RESEARCH_NOTEBOOK',book]]){const mesh=new T.Mesh(parts.get(name),atlas);mesh.name='N10 · '+name+' Blender';mesh.userData.blenderResearchN10=true;mesh.receiveShadow=true;parent.add(mesh);}
  oldGeos.forEach(g=>g.dispose());oldMats.forEach(m=>m.dispose());freeSource(atlas);
  for(const g of parts.values())report.triangles+=(g.index?.count||g.attributes.position.count)/3;
  report.objects=4;report.active=true;report.ready=true;
 }catch(e){parts.forEach(g=>g.dispose());freeSource(null);report.error=e.message;report.ready=true;console.warn('HELIX poste de recherche: original conservé',e.message);}
 return report;
}
