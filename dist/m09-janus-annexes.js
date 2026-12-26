// Authored Blender geometry in canonical world metres; physical mounting uses original collision layout.
// No interaction or collision changes. Existing rods and structural walls are retained.
export function attachN09JanusAnnexes(T,root,{low}){
 let disposed=false,asset=null;const report={active:false,ready:false,variant:low?'compact':'full',assemblies:0,triangles:0};
 const group=new T.Group();group.name='M09 · JANUS et annexes Blender';root.add(group);
 const release=g=>{const gs=new Set(),ms=new Set(),ts=new Set();g?.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());g?.removeFromParent();};
 const ready=(async()=>{try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const url=new URL('./assets/m09/obj/n09-janus-annexes'+(low?'-compact':'')+'.glb',import.meta.url);
  asset=(await new GLTFLoader().loadAsync(url.href)).scene;
  if(disposed){release(asset);asset=null;return;}
  asset.updateMatrixWorld(true);
  for(const name of ['JANUS_STRUCTURE','ANNEX_RESEARCH','ANNEX_CONTROL','ANNEX_EXTRACTION']){
   const node=asset.getObjectByName(name);if(!node)throw Error('Missing Blender assembly '+name);let n=0;
   node.traverse(o=>{if(!o.isMesh)return;n++;o.name='N09 Blender raccord · '+name;o.geometry.computeBoundingSphere();o.receiveShadow=true;o.userData.blenderJanusAnnex=true;report.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});
   if(!n)throw Error('Empty Blender assembly '+name);report.assemblies++;
  }
  group.add(asset);report.active=true;report.ready=true;
 }catch(e){if(asset)release(asset);asset=null;report.error=e.message;report.ready=true;console.warn('N09 Blender raccords fallback:',e.message);}})();
 return {ready,report,dispose(){disposed=true;release(group);}};
}
