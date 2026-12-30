// Render-only exterior visibility budget. The early valley is separated from
// the underground complex and internal doors by the authored rock/outer shell.
// This does not change object visibility, collision/raycast state, lights,
// geometry, animation or the packed campaign's source assets. As soon as the
// ascending path raises the camera above 3 m, all original draws resume.
export function m20EarlyValleyBudget(valley,camera,renderer){
 const p=valley?.position,c=camera?.position;
 return !!(valley?.active&&p?.state==='walk'&&p.grounded!==false&&p.z>=220&&c&&c.z>=220&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.hypot(c.x-p.x,c.z-p.z)<=8&&c.y>=-5&&c.y<=3&&c.y-p.y<=3&&!renderer?.xr?.isPresenting&&!renderer?.shadowMap?.enabled);
}
const equipment=name=>/Équipements intérieurs|Noyau \/ arène sous la rotonde|Finitions du puits et de Prime/.test(name||'');
const internalDoor=name=>/^(POWER_|PRIME_|Sas_Vantail)/.test(name||'');
export function m20InteriorDrawCandidate({root,sub,staticRoot,box,safe}){
 if(!safe||!box||box.max.z>145)return false;
 if(/Vallée nocturne|PerspectiveCamera/.test(root||''))return false;
 const device=equipment(root)||(root==='Scene'&&internalDoor(sub));
 return device||(box.max.y< -6&&(staticRoot||root==='Scene'||root==='V39 · Rendu statique optimisé'));
}
export function installM20ValleyBudget(T,renderer,scene,camera,staticRoots,getValley){
 const staticSet=new Set(staticRoots||[]),objects=new Set(),box=new T.Box3();
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  const g=o.geometry,materials=Array.isArray(o.material)?o.material:[o.material];
  if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!g?.attributes.position||Object.keys(g.morphAttributes||{}).length)return;
  if(materials.some(m=>!m||m.isShaderMaterial||m.isRawShaderMaterial||m.displacementMap||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile))return;
  let staticRoot=false;const ancestors=[];for(let x=o;x&&x!==scene;x=x.parent){if(x===camera||x===getValley()?.scene)return;ancestors.unshift(x.name||x.type);if(staticSet.has(x))staticRoot=true;}
  if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingBox)return;
  box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(box.isEmpty())return;
  if(m20InteriorDrawCandidate({root:ancestors[0],sub:ancestors[1],staticRoot,box,safe:true}))objects.add(o);
 });
 let suppressed=0,enabled=true;const original=renderer.renderBufferDirect;
 const wrapped=function(cam,sc,g,m,o,group){
  if(enabled&&cam===camera&&objects.has(o)&&m20EarlyValleyBudget(getValley(),camera,renderer)){suppressed++;return;}
  return original.call(this,cam,sc,g,m,o,group);
 };
 renderer.renderBufferDirect=wrapped;
 return {get count(){return objects.size;},get suppressed(){return suppressed;},enable(v){enabled=!!v;},reset(){suppressed=0;},dispose(){enabled=false;objects.clear();if(renderer.renderBufferDirect===wrapped)renderer.renderBufferDirect=original;}};
}
export function patchM20ValleyBudget(files){
 const next={...files},name='v32-campaign-entry.mjs';let s=next[name];if(typeof s!=='string')throw Error('Convergence : entrée manquante');
 const replace=(old,value)=>{if(s.split(old).length!==2)throw Error('Convergence : ancre budget absente ou ambiguë '+old);s=s.replace(old,value);};
 replace('let staticRoots=[],v39Optimization=null,performanceMeter=null','let m20ValleyBudget=null;let staticRoots=[],v39Optimization=null,performanceMeter=null');
 replace('v39Optimization?.dispose();staticRoots=[];','m20ValleyBudget?.dispose();m20ValleyBudget=null;v39Optimization?.dispose();staticRoots=[];');
 replace('v39Optimization=optimizeStaticRender(T,scene,[...staticRoots,oldValley]);',`v39Optimization=optimizeStaticRender(T,scene,[...staticRoots,oldValley]);
 if(matchMedia('(pointer:coarse)').matches||['low','performance'].includes(params.get('quality'))){try{const m=await hostImport('m20-v114-valley-budget.js?v=1');m20ValleyBudget=m.installM20ValleyBudget(T,renderer,scene,camera,staticRoots,()=>valley);}catch(e){console.warn('Convergence : budget extérieur original conservé',e);}}
`);
 next[name]=s;return next;
}
