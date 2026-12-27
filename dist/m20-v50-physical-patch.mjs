// N20: re-author the remaining fixed physical meshes without changing the existing packed game.
async function loadN20Physical(T,loader,low){
 const base=new URL('./assets/m20-final/',location.href),tag=low?'compact':'full';
 const report={variant:tag,quays:false,residualReady:false,active:false,expected:18,matched:0,unique:0,roles:{},error:[]};
 const out={report,main:null,link:null,post:null};
 const cache=new Map();
 function keyFor(g){let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};for(const k of ['position','normal','uv','uv1','uv2','color']){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0')+'_s';}
 async function fetchOK(name){const r=await fetch(new URL(name,base));if(!r.ok)throw Error('Missing '+name);return r;}
 function disposeSource(source){const gs=new Set(),ms=new Set(),ts=new Set();source.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}
 try{
  const {scene}=await loader.parseAsync(await (await fetchOK('quays-'+tag+'.glb')).arrayBuffer(),base.href);
  scene.updateMatrixWorld(true);
  for(const [k,n,label] of [['main','QUAY_MAIN','quai haut'],['link','QUAY_LINK','liaison'],['post','FENCE_POST','montant']]){const mesh=scene.getObjectByName(n);if(!mesh)throw Error('Missing Blender root '+n);const group=mesh.clone(true);group.name='N20 Blender / '+label;group.userData.blenderPhysicalN20=true;out[k]=group;}
  report.quays=true;
 }catch(e){out.main=out.link=out.post=null;report.error.push('quays: '+e.message);console.warn('Convergence : quais d’origine conservés',e.message);}
 let manifest=null;
 try{
  manifest=await (await fetchOK('n20-residual-compact.json')).json();
  for(const filename of new Set(Object.values(manifest.audit).map(r=>r.asset))){
   const response=await fetchOK(filename);
   const raw=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   const {scene}=await loader.parseAsync(raw,base.href);scene.updateMatrixWorld(true);
   try{for(const [key,r] of Object.entries(manifest.audit))if(r.asset===filename){if(r.parts.length!==1)throw Error('Unexpected mesh layout '+key);const n=scene.getObjectByName(r.parts[0].node);if(!n?.isMesh)throw Error('Missing '+r.parts[0].node);const g=n.geometry.clone().applyMatrix4(n.matrixWorld);for(const k of ['uv','uv1','uv2']){const a=g.attributes[k];if(a)for(let i=0;i<a.count;i++)a.setY(i,1-a.getY(i));}g.clearGroups();g.addGroup(0,g.index?.count||g.attributes.position.count,r.parts[0].materialIndex);g.computeBoundingBox();g.computeBoundingSphere();g.name='N20 Blender '+key;cache.set(key,{g,record:r});}}finally{disposeSource(scene);}
  }
  report.residualReady=cache.size===manifest.expectedMeshes;
  report.unique=cache.size;
 }catch(e){for(const x of cache.values())x.g.dispose();cache.clear();report.error.push('residual: '+e.message);console.warn('Convergence : structures d’origine conservées',e.message);}
 out.apply=(scene,primeArt,valley)=>{
  scene.userData.blenderPhysicalN20=report;
  if(!report.residualReady||report.active)return report.active;
  const candidates=[],add=(o,role)=>candidates.push({o,role,key:keyFor(o.geometry)});
  primeArt.chamber.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;for(let x=o;x;x=x.parent){if(!x.visible||x.userData.pwAuthoredSource)return;if(x===primeArt.chamber)break;}add(o,o.parent===primeArt.door?'arena-door':'arena-service');});
  valley.scene.traverse(o=>{if(o.isMesh&&o.name==='Socle haut — dégagement du détecteur')add(o,'decorative-pedestal');});
  const counts={};for(const {key} of candidates)counts[key]=(counts[key]||0)+1;
  const mismatch=Object.entries(manifest.instanceCounts).filter(([k,n])=>counts[k]!==n);
  if(candidates.length!==manifest.expectedPlacements||mismatch.length||Object.keys(counts).length!==cache.size||candidates.some(({key,role})=>cache.get(key)?.record.role!==role)){report.error.push('Unexpected source meshes; originals retained');report.mismatch=mismatch;return false;}
  const old=new Set();for(const {o,key,role} of candidates){const r=cache.get(key);old.add(o.geometry);o.geometry=r.g;o.userData.blenderResidualN20=true;report.matched++;report.roles[role]=(report.roles[role]||0)+1;}
  const live=new Set();scene.traverse(o=>{if(o.geometry)live.add(o.geometry);});for(const g of old)if(!live.has(g))g.dispose();
  report.active=true;return true;
 };
 return out;
}
export function patchM20Physical(files){
 const next={...files},change=(name,old,value)=>{const code=next[name];if(typeof code!=='string'||code.split(old).length!==2)throw Error('Unexpected original module '+name+': '+old.slice(0,70));next[name]=code.replace(old,value);};
 const entry='v32-campaign-entry.mjs',valley='m20-vallee-v14.mjs',patrol='vallee-nocturne/patrouilles-v8.mjs';
 change(entry,"import {optimizeStaticRender} from 'pw/m20-static-render-v39.mjs';","import {optimizeStaticRender} from 'pw/m20-static-render-v39.mjs';\nimport {loadN20Physical} from 'pw/m20-v51-physical-models.mjs';");
 change(entry,'let staticRoots=[],v39Optimization=null,performanceMeter=null;','let staticRoots=[],v39Optimization=null,performanceMeter=null,physical20=null;');
 change(entry,' stripV48Rock(model,key);',' model.userData.pwAuthoredSource=key;\n stripV48Rock(model,key);');
 change(entry,'landing=new T.Mesh(new T.BoxGeometry(3.60,.28,4.82),','landing=physical20?.link||new T.Mesh(new T.BoxGeometry(3.60,.28,4.82),');
 change(entry,'hud.setCharacter(selected);await virtualScene();','hud.setCharacter(selected);physical20=await loadN20Physical(T,loader,matchMedia(\'(pointer:coarse)\').matches);await virtualScene();');
 change(entry,'makeNativeValley(T,{loader,notice,loadBuilding:false,','makeNativeValley(T,{loader,notice,physical20,loadBuilding:false,');
 change(entry,'v39Optimization=optimizeStaticRender(T,scene,[...staticRoots,oldValley]);','physical20?.apply(scene,primeArt,valley);for(const name of ["N20 Blender / quai haut","N20 Blender / liaison"]){const authored=scene.getObjectByName(name);if(authored)staticRoots.push(authored);}\n  v39Optimization=optimizeStaticRender(T,scene,[...staticRoots,oldValley]);');
 change(valley,'inspection=false,loadPath=','inspection=false,physical20=null,loadPath=');
 change(valley,'const floor=new T.Mesh(new T.BoxGeometry(6.36,.5,9),','const floor=physical20?.main||new T.Mesh(new T.BoxGeometry(6.36,.5,9),');
 change(valley,'createValleyPatrols(T,scene,cfg,ground,scan.blocked,{notice})','createValleyPatrols(T,scene,cfg,ground,scan.blocked,{notice,physical20})');
 change(patrol,'cover,{notice=()=>{}}={})','cover,{notice=()=>{},physical20=null}={})');
 change(patrol,'posts.push(box(.31,2.56,.36,a*3.47,1.25+groundY-fence.position.y,0,frameMat,fence));','if(physical20?.post){const p=physical20.post.clone(true);p.position.set(a*3.47,1.25+groundY-fence.position.y,0);fence.add(p);posts.push(p);}else{posts.push(box(.31,2.56,.36,a*3.47,1.25+groundY-fence.position.y,0,frameMat,fence));}');
 next['m20-v51-physical-models.mjs']='export '+loadN20Physical.toString();
 return next;
}
