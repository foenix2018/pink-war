import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Reduce draw submissions, not authored detail. All original instance matrices,
// materials and source geometry remain available to the architecture audit.
// Only the immutable root-level scenery batches are eligible. The merged copies
// are render-only, not an additional collision surface.
const isStaticBatch=o=>o?.isInstancedMesh&&o.matrixAutoUpdate===false&&o.visible&&o.children.length===0&&
 /^.+\|.+\|-?\d+\|-?\d+\|-?\d+$/.test(o.name||'')&&o.layers.mask===1;
function signature(g){
 if(!g?.index||g.morphAttributes&&Object.keys(g.morphAttributes).length||g.drawRange.start!==0||g.drawRange.count<g.index.count)return null;
 const names=Object.keys(g.attributes).sort();
 if(names.some(k=>{const a=g.attributes[k];return a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.usage!==35044||a.count!==g.attributes.position.count;}))return null;
 return names.map(k=>{const a=g.attributes[k];return k+':'+a.itemSize+':'+a.array.constructor.name+':'+a.normalized;}).join('|');
}
function opaque(m){
 return !!m?.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!m.transparent&&m.opacity===1&&m.alphaTest===0&&
 !m.wireframe&&!m.vertexColors&&!m.emissiveMap&&(!m.emissive||Math.max(m.emissive.r,m.emissive.g,m.emissive.b)*m.emissiveIntensity<.001);
}
export function batchN16StaticArt(T,root,{maxVertices=180000,maxPerSource=12000,maxPerMerge=20000,eligible=()=>true,prefix='N16'}={}){
 const matrix=new T.Matrix4(),groups=new Map(),restorations=[],copies=[];
 let vertices=0,triangles=0,instances=0,originalDraws=0;
 for(const o of root.children){
  if(!isStaticBatch(o)||!eligible(o)||!opaque(o.material))continue;
  const g=o.geometry,tag=signature(g),count=g?.attributes?.position?.count*o.count;
  if(!tag||!count||count>maxPerSource||o.count>16)continue;
  // Same original spatial sector: never enlarge the culling domain to the whole map.
  const key=o.name.split('|').slice(2).join('|')+'|'+o.material.id+'|'+tag+'|'+o.castShadow+'|'+o.receiveShadow+'|'+o.renderOrder;
  // Mirrored instance matrices require a winding change; leave them unchanged.
  let supported=o.matrix.equals(new T.Matrix4());
  for(let i=0;supported&&i<o.count;i++){o.getMatrixAt(i,matrix);supported=matrix.determinant()>0;}
  if(!supported)continue;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push({o,count});
 }
 // Prefer cheap collections with many original submissions. Avoid a giant
 // decoded-geometry copy just to save a single call (memory is shared on iPhone).
 const candidates=[...groups.values()].filter(a=>a.length>=2).sort((a,b)=>
  (b.length-1)/b.reduce((v,p)=>v+p.count,0)-(a.length-1)/a.reduce((v,p)=>v+p.count,0));
 for(const list of candidates){
  let group=[],sum=0;
  function flush(){
   if(group.length<2||vertices+sum>maxVertices){group=[];sum=0;return;}
   const geos=[];let merged;
   try{
    for(const {o} of group)for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,matrix);geos.push(o.geometry.clone().applyMatrix4(matrix));
    }
    merged=mergeGeometries(geos,false);
   }finally{for(const g of geos)g.dispose();}
   if(merged){
    merged.computeBoundingBox();merged.computeBoundingSphere();
    const first=group[0].o,copy=new T.Mesh(merged,first.material);
    copy.name=prefix+' / lot statique de rendu';copy.userData.noCeilingCollision=true;copy.userData.n16RenderBatch=true;
    copy.castShadow=first.castShadow;copy.receiveShadow=first.receiveShadow;copy.renderOrder=first.renderOrder;
    copy.matrixAutoUpdate=false;copy.updateMatrix();root.add(copy);copies.push(copy);
    for(const {o} of group){
     restorations.push({o,mask:o.layers.mask});o.layers.disable(0);
     originalDraws++;instances+=o.count;triangles+=o.geometry.index.count*o.count/3;
    }
    vertices+=sum;
   }
   group=[];sum=0;
  }
  for(const entry of list){if(sum+entry.count>maxPerMerge)flush();group.push(entry);sum+=entry.count;}
  flush();if(vertices>=maxVertices)break;
 }
 return {copies,stats:()=>({sourceDraws:originalDraws,mergedDraws:copies.length,savedDraws:originalDraws-copies.length,instances,triangles,vertices}),dispose(){for(const {o,mask} of restorations)o.layers.mask=mask;for(const m of copies){m.removeFromParent();m.geometry.dispose();}copies.length=0;}};
}

// All faces of a genuinely flat pane are coplanar. DoubleSide renders its
// visible side in one pass; a curved glass shell still needs the two-pass sort.
export function singlePassN16Panes(T,root){
 const flat=new Map(),size=new T.Vector3();
 root.traverse(o=>{
  if(!o.isMesh||!o.material)return;
  const materials=Array.isArray(o.material)?o.material:[o.material];
  for(const m of materials){
   if(!m?.transparent||m.side!==T.DoubleSide||m.forceSinglePass||!m.isMeshPhysicalMaterial)continue;
   if(!o.geometry?.boundingBox)o.geometry?.computeBoundingBox?.();
   const b=o.geometry?.boundingBox;
   const planar=!!b&&Math.min(...b.getSize(size).toArray())<1e-5;
   flat.set(m,(flat.get(m)??true)&&planar);
  }
 });
 const changed=[];
 for(const [m,pass] of flat)if(pass){m.forceSinglePass=true;changed.push(m);}
 return {stats:()=>({planarMaterials:changed.length}),dispose(){for(const m of changed)m.forceSinglePass=false;}};
}

// Default Three culling uses bounding spheres. A long narrow batch can have
// a very wide sphere. An additional exact AABB/frustum test rejects only
// submissions certainly outside the actual camera. Shadow passes, XR and
// developer preview cameras retain the native path. No visibility flags change.
export function installN16TightDrawCull(T,renderer,root,camera,{eligible=()=>true,staticBatch=isStaticBatch}={}){
 if(!renderer?.isWebGLRenderer||typeof renderer.renderBufferDirect!=='function')return {begin(){},stats:()=>({candidates:0,skipped:0,triangles:0}),dispose(){}};
 root.updateMatrixWorld(true);
 const bounds=new WeakMap(),box=new T.Box3(),frustum=new T.Frustum(),projection=new T.Matrix4();
 let candidates=0,skipped=0,triangles=0,enabled=false;
 for(const o of root.children){
  if(o.layers.mask!==1||!eligible(o)||(!staticBatch(o)&&!o.userData?.n16RenderBatch))continue;
  if(o.isInstancedMesh)o.computeBoundingBox();else if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  const b=o.isInstancedMesh?o.boundingBox:o.geometry.boundingBox;
  if(!b||b.isEmpty())continue;
  box.copy(b).applyMatrix4(o.matrixWorld);bounds.set(o,box.clone());candidates++;
 }
 const original=renderer.renderBufferDirect;
 const wrapped=function(view,scene,geometry,material,object,group){
  if(enabled&&view===camera&&!renderer.xr?.isPresenting){
   const b=bounds.get(object);
   if(b&&!frustum.intersectsBox(b)){skipped++;triangles+=(group?.count??geometry.index?.count??geometry.attributes.position.count)/3*(object.isInstancedMesh?object.count:1);return;}
  }
  return original.call(this,view,scene,geometry,material,object,group);
 };
 renderer.renderBufferDirect=wrapped;
 return {begin(active=true){enabled=active;skipped=triangles=0;if(!active)return;projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projection);},stats:()=>({candidates,skipped,triangles}),dispose(){enabled=false;if(renderer.renderBufferDirect===wrapped)renderer.renderBufferDirect=original;}};
}
