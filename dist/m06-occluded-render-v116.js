// Rendu seulement : des équipements fixes précisément identifiés sont parfois
// soumis au GPU derrière les murs opaques de la fonderie. Le graphe, les
// colliders, les raycasts, le scénario, la lumière et l'animation restent entiers.
import {opaqueFoundryWallCovers} from './m06-foundry-equipment.js';
import {hasOnlyStandardGLShadowCallback} from './shadow-reach.js';
// Restrict to the fixed core equipment; the conveyor/rack set was rejected
// after three changed pixels in one LYLU camera probe.
const CORE=new Set(['M06 / colonne de coordination N-08','M06 / première travée du cœur N-08','M06 / entrée du cœur N-08','M06 / poste de contrôle Varenne','M06 / cabine du pont de Kim']);
export const m06OcclusionRoot=name=>CORE.has(name);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
// No broad phase from mutable gameplay obstacles: only the authored, unbroken
// brick spans in the static wall plan. Gaps and upper windows stay open.
export function m06OpaqueSpans(obstacles){return obstacles.filter(w=>w.kind==='wall'&&w.look==='brick'&&!w.door&&w.height>0&&[w.x,w.z,w.hx,w.hz,w.height,w.y??0].every(Number.isFinite)).map(w=>({...w}));}
function safeMaterial(T,m){return !!(m?.isMeshStandardMaterial&&!m.isNodeMaterial&&!m.transparent&&m.opacity===1&&m.depthTest===true&&m.depthWrite===true&&!m.displacementMap&&m.alphaTest===0&&(m.onBeforeCompile===T.Material.prototype.onBeforeCompile||hasOnlyStandardGLShadowCallback(m)));}
export function installM06OccludedRender(T,renderer,scene,camera,root,wallPlan){
 const walls=m06OpaqueSpans(wallPlan||[]),objects=new Map(),skip=new Set(),eye=new T.Vector3();let enabled=true,active=false,suppressed=0,triangles=0,cameraWorld=null;
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{
  const g=o.geometry,m=o.material;if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.isBatchedMesh||!g?.attributes.position||Object.keys(g.morphAttributes||{}).length||Array.isArray(m)||!safeMaterial(T,m))return;
  let candidate=false;for(let p=o;p&&p!==root;p=p.parent){if(m06OcclusionRoot(p.name))candidate=true;}
  if(!candidate)return;
  if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingBox)return;
  const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(box.isEmpty())return;
  objects.set(o,{box,g,m,compile:m.onBeforeCompile,world:o.matrixWorld.elements.slice(),pos:g.attributes.position,version:g.attributes.position.version,index:g.index,indexVersion:g.index?.version});
 });
 function valid(o,b){return o.geometry===b.g&&o.material===b.m&&b.m.onBeforeCompile===b.compile&&safeMaterial(T,b.m)&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!Object.keys(b.g.morphAttributes||{}).length&&b.g.attributes.position===b.pos&&b.pos.version===b.version&&b.g.index===b.index&&b.index?.version===b.indexVersion&&same(o.matrixWorld.elements,b.world);}
 function update(on=true){active=!!(on&&enabled&&!renderer.xr?.isPresenting&&camera.isPerspectiveCamera&&!camera.isArrayCamera&&camera.parent===scene);skip.clear();suppressed=triangles=0;if(!active)return;
  try{camera.getWorldPosition(eye);cameraWorld=camera.matrixWorld.elements.slice();if(![eye.x,eye.y,eye.z].every(Number.isFinite))return;
   for(const [o,b] of objects){o.updateWorldMatrix(true,false);if(valid(o,b)&&walls.some(w=>{const along=w.hx>w.hz,axis=along?'z':'x',thickness=along?w.hz:w.hx;return Math.abs(eye[axis]-w[axis])>thickness+.05&&opaqueFoundryWallCovers(b.box,eye,w);}))skip.add(o);}
  }catch{active=false;enabled=false;skip.clear();}
 }
 const original=renderer.renderBufferDirect;
 const wrapped=function(cam,sc,g,m,o,group){if(active&&cam===camera&&sc===scene&&!scene.overrideMaterial&&skip.has(o)&&same(camera.matrixWorld.elements,cameraWorld)&&g===o.geometry&&m===o.material&&valid(o,objects.get(o))){suppressed++;triangles+=(group?.count??g.index?.count??g.attributes.position.count)/3;return;}return original.call(this,cam,sc,g,m,o,group);};
 renderer.renderBufferDirect=wrapped;
 return {update,enable(v){enabled=!!v;if(!enabled){active=false;skip.clear();}},stats(){return {candidates:objects.size,occluded:skip.size,suppressed,triangles,active};},dispose(){active=false;skip.clear();objects.clear();if(renderer.renderBufferDirect===wrapped)renderer.renderBufferDirect=original;}};
}
